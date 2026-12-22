import { useState, useEffect, useMemo } from "react";

const emptyForm = {
  emp_code: "",
  full_name: "",
  email: "",
  department: "",
  role: "",
  salary: ""
};

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Employee state
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ text: "", isError: false });
  const [submitting, setSubmitting] = useState(false);

  async function fetchEmployees() {
    try {
      const res = await fetch("/api/employees");
      if (res.status === 401 || res.status === 403) {
        setIsLoggedIn(false);
        return;
      }
      const data = await res.json();
      setEmployees(data);
      setIsLoggedIn(true);
    } catch {
      setMessage({ text: "Network error. Unable to reach the server.", isError: true });
    } finally {
      setCheckingAuth(false);
    }
  }

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Login failed.");
        return;
      }
      setIsLoggedIn(true);
      await fetchEmployees();
    } catch {
      setLoginError("Network error. Check if the server is running.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setIsLoggedIn(false);
    setEmployees([]);
    setForm(emptyForm);
    setEditingId(null);
    setMessage({ text: "", isError: false });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editingId ? `/api/employees/${editingId}` : "/api/employees";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ text: data.error || "Action failed.", isError: true });
        return;
      }

      setMessage({
        text: editingId ? "Employee updated successfully." : "New employee added.",
        isError: false
      });
      setForm(emptyForm);
      setEditingId(null);
      await fetchEmployees();
    } catch {
      setMessage({ text: "Network error. Please try again.", isError: true });
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(emp) {
    setEditingId(emp.id);
    setForm({
      emp_code: emp.emp_code,
      full_name: emp.full_name,
      email: emp.email,
      department: emp.department,
      role: emp.role,
      salary: emp.salary
    });
    setMessage({ text: "", isError: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!confirm("Delete this employee record?")) return;
    try {
      const res = await fetch(`/api/employees/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessage({ text: "Employee removed.", isError: false });
        await fetchEmployees();
      } else {
        const data = await res.json();
        setMessage({ text: data.error || "Delete failed.", isError: true });
      }
    } catch {
      setMessage({ text: "Network error. Could not delete record.", isError: true });
    }
  }

  const stats = useMemo(() => {
    const total = employees.length;
    const departments = new Set(employees.map((e) => e.department.trim().toLowerCase())).size;
    const payroll = employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
    const avg = total ? Math.round(payroll / total) : 0;
    return { total, departments, payroll, avg };
  }, [employees]);

  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    return (
      e.emp_code.toLowerCase().includes(q) ||
      e.full_name.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q)
    );
  });

  if (checkingAuth) {
    return (
      <div className="login-wrap" style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <p style={{ color: "#64748b", fontWeight: 500 }}>Loading...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="login-page">
        <div className="login-hero">
          <div className="brand-pill">EMS • Admin Portal</div>
          <div className="hero-copy">
            <h1>Manage your team with clarity and security.</h1>
            <p>
              A streamlined Employee Management System built with React, Express,
              and SQLite—featuring JWT-protected CRUD operations and live validation.
            </p>
          </div>
          <div className="hero-features">
            <span>✓ JWT HttpOnly Auth</span>
            <span>✓ Server Validation</span>
            <span>✓ Live Search & Stats</span>
          </div>
        </div>

        <div className="login-form-side">
          <div className="login-card">
            <h2>Welcome back</h2>
            <p className="subtitle">Sign in with your administrator credentials.</p>
            <form onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="email">Admin Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="admin@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loggingIn}>
                {loggingIn ? "Signing in..." : "Sign In to Dashboard"}
              </button>
              {loginError && (
                <div className="toast error" style={{ marginTop: "1rem" }}>
                  {loginError}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">EM</div>
            <div>
              <h1>Employee Management</h1>
              <span>Admin Control Center</span>
            </div>
          </div>
          <div className="topbar-right">
            <span className="admin-badge">Administrator</span>
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Employees</div>
              <div className="stat-value">{stats.total}</div>
            </div>
            <div className="stat-icon">👥</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Departments</div>
              <div className="stat-value">{stats.departments}</div>
            </div>
            <div className="stat-icon">🏢</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Payroll</div>
              <div className="stat-value">₹{stats.payroll.toLocaleString()}</div>
            </div>
            <div className="stat-icon">💰</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Average Salary</div>
              <div className="stat-value">₹{stats.avg.toLocaleString()}</div>
            </div>
            <div className="stat-icon">📊</div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              {editingId ? `Edit Employee (${form.emp_code})` : "Add New Employee"}
            </h2>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div>
                <label>Employee ID</label>
                <input
                  type="text"
                  placeholder="EMP001"
                  value={form.emp_code}
                  onChange={(e) => setForm({ ...form, emp_code: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Priya Kumar"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="priya@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Department</label>
                <input
                  type="text"
                  placeholder="Engineering"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Job Role</label>
                <input
                  type="text"
                  placeholder="Software Engineer"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Salary (₹)</label>
                <input
                  type="number"
                  placeholder="65000"
                  min="0"
                  step="0.01"
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : editingId ? "Save Changes" : "+ Add Employee"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>
              )}
              {message.text && (
                <span className={`toast ${message.isError ? "error" : "ok"}`}>
                  {message.text}
                </span>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              Employee Directory <span className="pill-count">{filtered.length}</span>
            </h2>
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search name, ID, role, dept..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      <strong>No employee records found</strong>
                      Try adding a new employee above or clearing your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <span className="code-badge">{emp.emp_code}</span>
                      </td>
                      <td>
                        <div className="emp-cell">
                          <div className="avatar">{getInitials(emp.full_name)}</div>
                          <div>
                            <div className="emp-name">{emp.full_name}</div>
                            <div className="emp-email">{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="dept-badge">{emp.department}</span>
                      </td>
                      <td>{emp.role}</td>
                      <td className="salary-cell">
                        ₹{Number(emp.salary).toLocaleString()}
                      </td>
                      <td>
                        <button
                          className="btn btn-edit btn-sm"
                          onClick={() => handleEdit(emp)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-delete btn-sm"
                          onClick={() => handleDelete(emp.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}