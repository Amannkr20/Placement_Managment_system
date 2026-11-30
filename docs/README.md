# Student Placement Management System
## Installation & Setup Guide

---

## Prerequisites

Ensure the following are installed on your machine:

| Tool | Version | Download |
|---|---|---|
| Node.js | v18+ | https://nodejs.org |
| MySQL Server | v8.0+ | https://dev.mysql.com/downloads/ |
| MySQL Workbench | v8.0+ | https://dev.mysql.com/downloads/workbench/ |
| Git | Latest | https://git-scm.com |

---

## Step 1 — Clone or Open the Project

```bash
cd /path/to/Abhisekh_Capstone
```

---

## Step 2 — Set Up the Database

1. Open **MySQL Workbench**
2. Connect to your local MySQL server (usually `root` on port `3306`)
3. Open and execute the SQL scripts **in this exact order**:

```
File → Open SQL Script → Run (⚡ button or Ctrl+Shift+Enter)
```

| Order | File | Purpose |
|---|---|---|
| 1 | `database/schema.sql` | Creates database + all 18 tables |
| 2 | `database/views.sql` | Creates 5 database views |
| 3 | `database/procedures.sql` | Creates 4 stored procedures |
| 4 | `database/triggers.sql` | Creates 6 triggers |
| 5 | `database/seed.sql` | Inserts sample data for demo |

> ⚠️ Run each file separately. Wait for "X row(s) affected" before proceeding to the next.

---

## Step 3 — Configure the Backend

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in your values:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_ROOT_PASSWORD
DB_NAME=placement_db
JWT_SECRET=placement_secret_key_2024_change_this
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_SECRET=refresh_placement_secret_2024
REFRESH_TOKEN_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
FRONTEND_URL=http://localhost:5173
```

> **Gmail App Password:** Go to Google Account → Security → 2-Step Verification → App Passwords → Generate one for "Mail".

---

## Step 4 — Install & Run Backend

```bash
cd backend
npm install
npm run dev
```

You should see:
```
Server running on port 5000
Database connected successfully
```

---

## Step 5 — Install & Run Frontend

Open a **new terminal window**:

```bash
cd frontend
npm install
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

---

## Step 6 — Open the Application

Visit: **http://localhost:5173**

---

## Demo Login Credentials

> All accounts use the password: **`Password@123`**

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@placement.edu | Password@123 |
| **Placement Officer** | officer1@placement.edu | Password@123 |
| **Student (Not Placed)** | rahul.sharma@student.edu | Password@123 |
| **Student (Placed)** | priya.patel@student.edu | Password@123 |

---

## Project Structure

```
Abhisekh_Capstone/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── config/             # DB and email config
│   │   ├── controllers/        # Request handlers
│   │   ├── middleware/         # Auth, upload, error
│   │   ├── models/             # DB query functions
│   │   ├── routes/             # Express routers
│   │   ├── services/           # Business logic
│   │   └── utils/              # Helpers
│   ├── uploads/                # Uploaded resume PDFs
│   ├── .env                    # Environment variables
│   └── package.json
│
├── frontend/                   # React + Tailwind SPA
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Role-based pages
│   │   ├── context/            # Auth context
│   │   ├── services/           # Axios API calls
│   │   └── utils/              # Formatters, constants
│   └── package.json
│
├── database/
│   ├── schema.sql              # CREATE TABLE statements (18 tables)
│   ├── views.sql               # 5 database views
│   ├── procedures.sql          # 4 stored procedures
│   ├── triggers.sql            # 6 triggers
│   └── seed.sql                # Sample data
│
└── docs/
    ├── normalization.md        # 1NF–3NF walkthrough
    ├── viva-qa.md              # Viva preparation
    ├── project-report.md       # Project report
    └── README.md               # This file
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `ER_ACCESS_DENIED_ERROR` | Check DB_USER and DB_PASSWORD in `.env` |
| `ECONNREFUSED 3306` | Start MySQL Server (Windows: Services, Mac: System Preferences) |
| `Port 5000 already in use` | Change PORT in `.env` or kill the process |
| `npm install` fails | Delete `node_modules` and `package-lock.json`, then retry |
| Trigger error on seed.sql | Make sure triggers.sql was run BEFORE seed.sql |
| Email not sending | Use Gmail App Password (not account password). Enable 2FA first. |

