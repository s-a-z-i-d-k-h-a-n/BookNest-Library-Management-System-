# Library Management System

**Course:** CSE-2216 – Application Development Lab  
**Institution:** SIMT Engineering College (Department of CSE)

## Overview
A 3-tier web-based Library Management System featuring a catalogue of **24 free readable eBooks** across 6 categories, role-based access control (**Visitor**, **Member**, **Librarian**, **Super Admin**), and full physical-copy circulation support.

## Tech Stack
- **Frontend:** React 19 (Vite), React Router DOM, Axios, CSS3, Lucide React
- **Backend:** Node.js, Express.js, REST API, JWT, bcryptjs, CORS
- **Database:** MySQL (XAMPP / 11-table 3NF schema)

## Project Structure
- `frontend/` — React.js + Vite client (`http://localhost:5173`)
- `backend/` — Node.js + Express.js REST API (`http://localhost:5000`)
- `database/` — MySQL `schema.sql` and `seed.sql` (`localhost:3306`)

## Local Setup
1. Start **Apache** and **MySQL** in **XAMPP**.
2. Import `database/schema.sql` and `database/seed.sql` into phpMyAdmin.
3. Copy `backend/.env.example` to `backend/.env`, install dependencies (`npm.cmd install`), and run `npm.cmd run dev`.
4. Copy `frontend/.env.example` to `frontend/.env`, install dependencies (`npm.cmd install`), and run `npm.cmd run dev`.