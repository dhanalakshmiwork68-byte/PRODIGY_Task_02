const test = require("node:test");
const assert = require("node:assert/strict");

const BASE = "http://localhost:3000";
let authCookie = "";
let createdId = null;

test("1. Unauthorized access to /api/employees returns 401", async () => {
  const res = await fetch(`${BASE}/api/employees`);
  assert.equal(res.status, 401);
});

test("2. Invalid admin login returns 401", async () => {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@company.com", password: "wrongpassword" })
  });
  assert.equal(res.status, 401);
});

test("3. Valid admin login returns 200 and sets HttpOnly cookie", async () => {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL || "admin@company.com",
      password: process.env.ADMIN_PASSWORD || "Admin@123"
    })
  });
  assert.equal(res.status, 200);
  const setCookie = res.headers.get("set-cookie");
  assert.ok(setCookie && setCookie.includes("token="));
  authCookie = setCookie.split(";")[0];
});

test("4. Invalid employee input fails validation with 400", async () => {
  const res = await fetch(`${BASE}/api/employees`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: authCookie },
    body: JSON.stringify({
      emp_code: "",
      full_name: "A",
      email: "not-an-email",
      department: "IT",
      role: "Dev",
      salary: -500
    })
  });
  assert.equal(res.status, 400);
});

test("5. CRUD lifecycle: Create -> Read -> Update -> Delete", async () => {
  const createRes = await fetch(`${BASE}/api/employees`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: authCookie },
    body: JSON.stringify({
      emp_code: "TEST999",
      full_name: "Test Employee",
      email: "test999@company.com",
      department: "QA",
      role: "Tester",
      salary: 45000
    })
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  createdId = created.id;
  assert.ok(createdId);

  const readRes = await fetch(`${BASE}/api/employees`, {
    headers: { Cookie: authCookie }
  });
  assert.equal(readRes.status, 200);
  const list = await readRes.json();
  assert.ok(list.some((e) => e.id === createdId));

  const updateRes = await fetch(`${BASE}/api/employees/${createdId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: authCookie },
    body: JSON.stringify({
      emp_code: "TEST999",
      full_name: "Test Employee Updated",
      email: "test999@company.com",
      department: "Engineering",
      role: "Senior Tester",
      salary: 55000
    })
  });
  assert.equal(updateRes.status, 200);

  const delRes = await fetch(`${BASE}/api/employees/${createdId}`, {
    method: "DELETE",
    headers: { Cookie: authCookie }
  });
  assert.equal(delRes.status, 200);
});
