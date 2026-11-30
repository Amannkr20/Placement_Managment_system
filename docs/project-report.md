# Student Placement Management System
## Project Report

**Project Type:** DBMS Capstone Project  
**Technology Stack:** React.js + Node.js + Express.js + MySQL  
**Academic Level:** Undergraduate Final Year

---

## 1. Introduction

The Student Placement Management System is a comprehensive full-stack web application designed to digitize and streamline the campus placement process. Traditional placement processes suffer from manual record-keeping, lack of centralized data, difficulty tracking application statuses, and inefficient communication. This system addresses all these challenges through a well-designed relational database backed by a modern web application.

### 1.1 Objectives
- Build a centralized platform managing students, companies, job openings, applications, and placement records
- Demonstrate advanced DBMS concepts including normalization, stored procedures, triggers, views, and transactions
- Implement role-based access control for three distinct user roles
- Provide real-time analytics and reporting for placement officers and administrators

---

## 2. System Requirements

### 2.1 Functional Requirements

| Module | Features |
|---|---|
| Authentication | Login, Register, JWT-based session, Role-based redirect |
| Student Management | CRUD operations, Resume upload, CSV bulk import, Profile management |
| Company Management | CRUD operations, Admin verification workflow |
| Job Opening Management | Create/publish jobs, Eligibility criteria, Department filtering |
| Application Management | Apply to jobs, Status tracking, Withdrawal, Status history timeline |
| Placement Records | Auto-creation on selection, Offer acceptance, Placement statistics |
| Dashboard Analytics | Real-time stats, Department/company-wise charts |
| Notifications | In-app + Email notifications on key events |
| Audit Logs | Full audit trail of all major database changes |

### 2.2 Non-Functional Requirements

- **Security:** JWT authentication, bcrypt password hashing, parameterized SQL queries
- **Performance:** Database indexes on frequently queried columns
- **Usability:** Responsive design, role-based navigation, search/filter/sort on all tables
- **Maintainability:** Modular architecture (MVC pattern), clean code

---

## 3. Technology Stack

### Frontend
- **React.js 18** — Component-based UI with hooks
- **Tailwind CSS v3** — Utility-first CSS framework
- **React Router v6** — Client-side routing with protected routes
- **Axios** — HTTP client for REST API communication
- **Recharts** — Data visualization (bar charts, pie charts)
- **Lucide React** — Icon library

### Backend
- **Node.js** — JavaScript runtime
- **Express.js** — Web framework for REST API
- **mysql2** — MySQL driver with promise support
- **bcryptjs** — Password hashing (salt rounds: 12)
- **jsonwebtoken** — JWT generation and verification
- **Multer** — File upload handling (PDF resumes)
- **Nodemailer** — Email notifications
- **express-validator** — Input validation and sanitization

### Database
- **MySQL 8.0** — Relational DBMS
- **MySQL Workbench** — GUI for database management
- Storage Engine: **InnoDB** (supports FK constraints and transactions)

---

## 4. Database Design

### 4.1 Entity-Relationship Overview

The database consists of **18 tables** organized around these core entities:

**Primary Entities:** departments, roles, users, students, companies, skills, job_openings

**Junction Tables (M:M resolvers):** student_skills, job_eligible_departments, job_required_skills

**Transaction Tables:** applications, application_status_history, placement_records

**Supporting Tables:** recruitment_drives, interview_rounds, round_results

**System Tables:** notifications, audit_logs

### 4.2 Key Design Decisions

**Separation of Users and Students:** The `users` table handles authentication for all roles. The `students` table stores domain-specific student data. This 1:1 relationship allows the same authentication mechanism to serve all roles while keeping concerns separated.

**Junction Tables for M:M:** Skills and eligible departments are stored in separate junction tables rather than comma-separated strings, satisfying 1NF and enabling efficient queries with SQL JOINs.

**Surrogate Keys:** All tables use auto-increment integer primary keys (`id`) as surrogate keys. Business identifiers like `enrollment_number` and `email` have UNIQUE constraints but are not PKs, allowing updates without breaking FK chains.

**Audit via Triggers:** Rather than relying on the application layer for audit logging, MySQL triggers automatically capture changes at the database level — ensuring no change goes unlogged even if made directly in MySQL Workbench.

### 4.3 Normalization

The schema is normalized to **Third Normal Form (3NF)**:

- **1NF:** All column values are atomic (no arrays, no repeating groups)
- **2NF:** No partial dependencies — junction table attributes depend on the full composite key
- **3NF:** No transitive dependencies — department names are in `departments` table, not embedded in `students`

### 4.4 DBMS Concepts Implemented

| Concept | Implementation Count | Details |
|---|---|---|
| Tables | 18 | Full entity coverage |
| Primary Keys | 18 | Every table |
| Foreign Keys | 20+ | All relationships |
| UNIQUE Constraints | 8 | email, enrollment_number, (student_id, job_id), etc. |
| CHECK Constraints | 3 | CGPA range, semester range, job_type enum |
| Indexes | 10 | On frequently queried columns |
| Views | 5 | Summary, eligibility, stats views |
| Stored Procedures | 4 | Eligibility, submission, dashboard, offer acceptance |
| Triggers | 6 | Auto placement record, audit logging, status history |
| Transactions | Used in 3 procedures | With COMMIT/ROLLBACK and EXIT HANDLER |
| Cascading Rules | 15+ FK constraints | ON DELETE CASCADE / SET NULL |

---

## 5. System Architecture

### 5.1 Three-Tier Architecture

```
[Presentation Layer]          [Application Layer]       [Data Layer]
  React.js Frontend   ←API→   Node.js + Express   ←SQL→   MySQL Database
  (Browser / Port 5173)        (Port 5000)               (Port 3306)
```

### 5.2 Backend MVC Pattern

```
Routes → Controllers → Models → Database
         (validation)  (SQL queries)
```

Middleware layers:
- `authenticate` — JWT verification
- `authorize(roles)` — Role-based access control
- `uploadResume` — Multer file processing
- `errorHandler` — Centralized error responses

### 5.3 Frontend Component Architecture

```
App (Router)
├── ProtectedRoute (Auth Guard)
│   ├── DashboardLayout
│   │   ├── Sidebar (role-based nav)
│   │   ├── Navbar (notifications)
│   │   └── Page Component
│   │       ├── Table (reusable)
│   │       ├── Modal (reusable)
│   │       └── StatCard / Badge / etc.
└── Public Routes (Login, Register)
```

---

## 6. Security Implementation

| Threat | Countermeasure |
|---|---|
| Password theft | bcrypt hashing with 12 salt rounds |
| Session hijacking | Short-lived JWT (1 hour) |
| SQL injection | Parameterized queries via mysql2 |
| Unauthorized access | JWT + role-based middleware on every protected route |
| Malicious file uploads | Multer: PDF-only filter, 5MB size limit |
| Brute force | express-rate-limit on /api/auth routes |
| CORS attacks | CORS configured to allow only localhost:5173 |

---

## 7. Sample SQL Queries

### 7.1 Eligibility Check (Nested Query + JOIN)
```sql
SELECT jo.*, c.name AS company
FROM job_openings jo
JOIN companies c ON jo.company_id = c.id
WHERE jo.status = 'published'
  AND jo.min_cgpa <= (SELECT cgpa FROM students WHERE id = 1)
  AND jo.id IN (
    SELECT job_id FROM job_eligible_departments
    WHERE department_id = (SELECT department_id FROM students WHERE id = 1)
  );
```

### 7.2 Placement Analytics (Aggregate Functions + GROUP BY)
```sql
SELECT d.name, COUNT(s.id) AS total, SUM(s.is_placed) AS placed,
       ROUND(SUM(s.is_placed)*100/COUNT(s.id), 2) AS pct,
       AVG(pr.ctc_lpa) AS avg_pkg
FROM departments d
LEFT JOIN students s ON s.department_id = d.id
LEFT JOIN placement_records pr ON pr.student_id = s.id
GROUP BY d.id, d.name;
```

---

## 8. Testing

| Test Type | Method |
|---|---|
| API Testing | Postman collection (all endpoints) |
| Authentication | Tested with valid/invalid/expired tokens |
| Database | SQL scripts verified in MySQL Workbench |
| Role-based Access | Tested each role's access to protected routes |
| Duplicate Prevention | Attempted duplicate application — blocked by UNIQUE constraint |
| Trigger Verification | Updated application status to 'selected' — placement record auto-created |

---

## 9. Conclusion

The Student Placement Management System successfully demonstrates full-stack web development integrated with comprehensive DBMS concepts. The system implements 18 normalized tables satisfying 3NF, 5 views, 4 stored procedures, 6 triggers, and multiple transactions — covering all required DBMS concepts. The three-role architecture (Admin, Placement Officer, Student) with JWT-based RBAC provides a production-ready security model. The project serves both as a functional placement management tool and as a demonstration of database design principles.

