# PRODIGY_Task_02 — Employee Management System

A full-stack **Employee Management System** built for the **Prodigy InfoTech Full-Stack Web Development Internship (Task-02)**. Administrators can securely authenticate and perform full CRUD operations on employee records with live search, KPI summaries, and client/server input validation.

## Features
- **Secure Admin Authentication:** JWT stored in `HttpOnly` cookies (with `Secure` flag enabled in production), `bcryptjs` password hashing, and `helmet` security headers.
- **Full Employee CRUD:** Create, read, update, and delete employee records with real-time search and filtering by name, ID, department, role, or email.
- **Live KPI Summary:** Dynamic dashboard cards tracking total employees, departments, total payroll, and average salary.
- **Input Validation & Error Handling:** HTML5 client-side constraints paired with `express-validator` server-side validation and consistent SQLite error responses.
- **Responsive UI:** Clean teal-themed React interface with split-screen admin login, initials avatars, department badges, loading indicators, and toast feedback.

## Tech Stack
- **Frontend:** React (Vite), CSS3
- **Backend:** Node.js, Express, `express-validator`, `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `helmet`, `dotenv`
- **Database:** SQLite3

## Project Structure
```text
PRODIGY_Task_02/
├── client/               # React (Vite) frontend
│   ├── src/
│   │   ├── App.jsx
│   │   └── index.css
│   └── vite.config.js
├── .env.example          # Environment variable template
├── .gitignore
├── package.json
├── server.js             # Express API, auth middleware, SQLite setup
└── test.js               # Automated API & auth test suite