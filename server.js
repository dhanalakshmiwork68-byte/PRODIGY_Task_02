require("dotenv").config();
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const path = require("path");
const { body, param, validationResult } = require("express-validator");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "client", "dist")));

// Database setup
const db = new sqlite3.Database("./employees.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin'
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emp_code TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      department TEXT NOT NULL,
      role TEXT NOT NULL,
      salary REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed default admin from .env
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  db.get("SELECT id FROM admins WHERE email = ?", [adminEmail], async (err, row) => {
    if (!row) {
      const hash = await bcrypt.hash(adminPassword, 10);
      db.run("INSERT INTO admins (email, password, role) VALUES (?, ?, 'admin')", [adminEmail, hash]);
      console.log(`Seeded admin: ${adminEmail}`);
    }
  });
});

// Auth middleware
function requireAdmin(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Please sign in first" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "admin") return res.status(403).json({ error: "Admin access required" });
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session" });
  }
}

// Validation helpers
const employeeRules = [
  body("emp_code").trim().notEmpty().withMessage("Employee ID is required"),
  body("full_name").trim().isLength({ min: 2 }).withMessage("Full name must be at least 2 characters"),
  body("email").trim().isEmail().normalizeEmail().withMessage("Enter a valid email"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("role").trim().notEmpty().withMessage("Role is required"),
  body("salary").isFloat({ min: 0 }).withMessage("Salary must be a positive number")
];

function checkValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  next();
}

// --- Auth Routes ---
app.post(
  "/api/auth/login",
  body("email").trim().isEmail().withMessage("Valid email required"),
  body("password").notEmpty().withMessage("Password required"),
  checkValidation,
  (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT * FROM admins WHERE email = ?", [email], async (err, admin) => {
      if (err || !admin) return res.status(401).json({ error: "Invalid credentials" });

      const match = await bcrypt.compare(password, admin.password);
      if (!match) return res.status(401).json({ error: "Invalid credentials" });

      const token = jwt.sign({ id: admin.id, email: admin.email, role: admin.role }, JWT_SECRET, { expiresIn: "2h" });
      res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
      res.json({ message: "Login successful", email: admin.email });
    });
  }
);

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

// --- Employee CRUD Routes ---
app.get("/api/employees", requireAdmin, (req, res) => {
  db.all("SELECT * FROM employees ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(rows);
  });
});

app.post("/api/employees", requireAdmin, employeeRules, checkValidation, (req, res) => {
  const { emp_code, full_name, email, department, role, salary } = req.body;
  db.run(
    "INSERT INTO employees (emp_code, full_name, email, department, role, salary) VALUES (?, ?, ?, ?, ?, ?)",
    [emp_code, full_name, email, department, role, Number(salary)],
    function (err) {
      if (err) {
        if (err.message.includes("UNIQUE")) return res.status(409).json({ error: "Employee ID or email already exists" });
        return res.status(500).json({ error: "Failed to add employee" });
      }
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.put(
  "/api/employees/:id",
  requireAdmin,
  param("id").isInt({ min: 1 }).withMessage("Invalid ID"),
  employeeRules,
  checkValidation,
  (req, res) => {
    const { emp_code, full_name, email, department, role, salary } = req.body;
    db.run(
      "UPDATE employees SET emp_code=?, full_name=?, email=?, department=?, role=?, salary=? WHERE id=?",
      [emp_code, full_name, email, department, role, Number(salary), req.params.id],
      function (err) {
        if (err) {
          if (err.message.includes("UNIQUE")) return res.status(409).json({ error: "Employee ID or email already exists" });
          return res.status(500).json({ error: "Failed to update employee" });
        }
        if (this.changes === 0) return res.status(404).json({ error: "Employee not found" });
        res.json({ message: "Updated" });
      }
    );
  }
);

app.delete(
  "/api/employees/:id",
  requireAdmin,
  param("id").isInt({ min: 1 }).withMessage("Invalid ID"),
  checkValidation,
  (req, res) => {
    db.run("DELETE FROM employees WHERE id = ?", [req.params.id], function (err) {
      if (err) return res.status(500).json({ error: "Failed to delete employee" });
      if (this.changes === 0) return res.status(404).json({ error: "Employee not found" });
      res.json({ message: "Deleted" });
    });
  }
);

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));