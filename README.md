# PRODIGY_Task_02 — Employee Management System

A full-stack Employee Management System built with **React (Vite)**, **Node.js**, **Express**, and **SQLite** for the Prodigy InfoTech Full-Stack Web Development internship.

## Features
- **Secure Admin Authentication:** JWT stored in HttpOnly cookies with `bcryptjs` password hashing and Helmet headers.
- **Full CRUD Operations:** Create, Read, Update, and Delete employee records with live search and filtering.
- **Input Validation:** Client-side HTML5 validation and server-side validation using `express-validator`.

## Tech Stack
- **Frontend:** React (Vite), CSS3
- **Backend:** Node.js, Express, `express-validator`, `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `helmet`
- **Database:** SQLite3

## Getting Started

1. **Install backend dependencies & configure `.env`**
   ```bash
   npm install
   ## Frontend Setup

Navigate to the client directory:

```bash
cd client
npm install
```

Start the frontend development server:

```bash
npm run dev
```

## Backend Setup

From the project root directory, install the dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference and configure the required environment variables.

Start the backend server using the appropriate command from `package.json`.

## Running Tests

Run the test file using:

```bash
node test.js
```

Ensure the backend dependencies and required environment variables are configured before running the tests.

## Technologies Used

- React (Vite)
- Node.js
- Express.js
- SQLite
- JWT Authentication
- bcryptjs

## Security Features

- Password hashing
- JWT-based authentication
- HttpOnly cookies
- Admin authorization middleware
- Input validation
- Parameterized SQL queries

## Author

Developed as part of the Prodigy Infotech Full-Stack Web Development Internship.
