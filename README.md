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