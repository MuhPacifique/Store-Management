# DAB Enterprise LTD — Store Management System (SMS)

## Project Structure
```
FirstName_LastName_National_Practical_Exam_2026/
├── backend/      Node.js + Express + MySQL
└── frontend/     React + Vite
```

## Prerequisites
- Node.js installed
- MySQL Server running (XAMPP / MySQL Workbench)

## Setup & Run

### 1. Database
MySQL database and tables are created automatically on first backend start.
Make sure MySQL is running. Update `backend/.env` if your credentials differ:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=        ← set your MySQL password here
DB_NAME=SMS
```

### 2. Backend
```bash
cd backend
npm install
npm start
# Runs on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### 4. Open App
Visit: http://localhost:5173
- Register a new user account, then login.

## Features
- Session-based login / logout
- Stock In: Add, Edit, Delete, Search received items
- Stock Out: Add, Edit, Delete, Search issued items
- Dashboard: Live stock overview with status badges
- Report: Daily stock status — total received, total issued, remaining quantity per item
- Responsive design (mobile + desktop)

## Items Managed
Steel bars, Wheelbarrows, Ceramic tiles, Cement, Painting brush, Color Paint, Masonry nails, Iron sheets
