# Student Placement Management System
## Viva Q&A Preparation Sheet

> Covers: Database Design, Normalization, SQL, Backend, Frontend, Security

---

## SECTION 1: Database & DBMS Concepts

**Q1. What is a DBMS? How is it different from a file system?**

A DBMS (Database Management System) is software that manages data with features like data integrity, concurrent access, security, and query support. Unlike file systems, DBMS provides:
- Structured query language (SQL) for data retrieval
- Transaction management (ACID properties)
- Referential integrity and constraints
- Concurrent multi-user access with locking
- Data abstraction from application code

**Q2. What is normalization? Why did you normalize your database?**

Normalization is the process of organizing a database schema to reduce data redundancy and improve data integrity. I normalized to 3NF to:
- Eliminate duplicate data (e.g., department name stored only in `departments` table)
- Prevent update/delete/insert anomalies
- Ensure each fact is stored in exactly one place

**Q3. Explain 1NF, 2NF, 3NF with examples from your project.**

- **1NF:** All column values are atomic. Example: student skills are not stored as a CSV in `students` table — they're in `student_skills` junction table (one skill per row).
- **2NF:** No partial dependencies. In `applications`, `applied_at` and `status` depend on both `student_id` and `job_id` — not just one. Student name is in `students`, not in `applications`.
- **3NF:** No transitive dependencies. `students.department_id` FK → `departments.name`. Department name doesn't transitively flow through `students`.

**Q4. What is a primary key? What is a candidate key? What is a surrogate key?**

- **Primary Key:** Uniquely identifies each row. Example: `students.id`
- **Candidate Key:** Any column that could be a primary key. Example: `students.enrollment_number` and `students.id` are both candidates
- **Surrogate Key:** Artificially generated PK (auto-increment integer) with no business meaning. Example: `id` in every table in this project

**Q5. What is a foreign key? What is referential integrity?**

A foreign key is a column that references the primary key of another table. Referential integrity means you can't have an `applications` row with a `student_id` that doesn't exist in `students`. MySQL enforces this via `CONSTRAINT ... FOREIGN KEY ... REFERENCES`.

**Q6. Explain the ER diagram of your project.**

The system has 18 tables. Key relationships:
- `users` ←1:1→ `students` (one user account per student)
- `departments` ←1:M→ `students` (many students per department)
- `companies` ←1:M→ `job_openings` (company posts many jobs)
- `students` ←M:M→ `job_openings` via `applications` (students apply to multiple jobs)
- `students` ←M:M→ `skills` via `student_skills` junction table
- `job_openings` ←M:M→ `departments` via `job_eligible_departments` junction table
- `applications` ←1:1→ `placement_records` (selected application creates placement record)

**Q7. What is a junction table? Why did you create them?**

A junction table (also called associative or bridge table) resolves a Many-to-Many relationship into two One-to-Many relationships. In MySQL, you can't directly store M:M in a single table without violating 1NF (repeating groups).

Example: A student can have many skills, and a skill can belong to many students → `student_skills` table with `(student_id, skill_id)` composite PK.

**Q8. What indexes did you create and why?**

| Index | Table | Reason |
|---|---|---|
| `idx_students_cgpa` | students | Frequently filtered in eligibility checks |
| `idx_students_department_id` | students | Join condition in eligibility queries |
| `idx_jo_status` | job_openings | Published jobs filter runs on every student login |
| `idx_app_status` | applications | Dashboard counts filter by status |
| `idx_users_email` | users | Login lookup by email |

Indexes speed up SELECT but slow down INSERT/UPDATE slightly — a justified trade-off for a read-heavy application.

**Q9. What views did you create? Why use views?**

I created 5 views:
1. `vw_eligible_students` — pre-joined student + department + user data
2. `vw_placement_summary` — joins placement records with student/company/dept
3. `vw_dept_placement_stats` — aggregate stats per department (uses COUNT, AVG, MAX)
4. `vw_company_recruitment_stats` — aggregate stats per company
5. `vw_application_details` — 5-table join for the applications dashboard

Views simplify complex queries, provide a security layer (grant SELECT on view, not base tables), and act as a logical abstraction layer.

**Q10. Explain the stored procedures you created.**

I created 4 stored procedures:
1. `sp_get_eligible_jobs(student_id)` — returns jobs matching student's CGPA and department using nested subquery
2. `sp_accept_offer(placement_id, user_id)` — transaction: marks offer accepted + student as placed + inserts audit log
3. `sp_dashboard_summary()` — single call returning all dashboard aggregate stats
4. `sp_submit_application(student_id, job_id, user_id)` — checks for duplicate, inserts application + status history in one transaction

Stored procedures reduce network round-trips and encapsulate complex business logic at the database level.

**Q11. What triggers did you create? Explain their purpose.**

I created 6 triggers:
1. `trg_application_selected` — AFTER UPDATE on applications: when status → 'selected', auto-creates a placement record and audit log
2. `trg_audit_application_insert` — AFTER INSERT on applications: logs new application to audit_logs
3. `trg_audit_student_update` — AFTER UPDATE on students: logs CGPA/eligibility/placed status changes
4. `trg_application_status_history` — AFTER UPDATE on applications: logs every status change to application_status_history
5. `trg_audit_user_insert` — AFTER INSERT on users: logs new user registration
6. `trg_audit_company_update` — AFTER UPDATE on companies: logs verification status changes

**Q12. What is a transaction? How did you use COMMIT and ROLLBACK?**

A transaction is a unit of work that must be treated as a whole — either all operations succeed (COMMIT) or all are rolled back on failure (ROLLBACK).

Example in `sp_accept_offer`:
```sql
START TRANSACTION;
  UPDATE placement_records SET offer_status = 'accepted' WHERE id = p_placement_id;
  UPDATE students SET is_placed = 1 WHERE id = v_student_id;
  INSERT INTO audit_logs ...;
COMMIT;
-- If any fails, DECLARE EXIT HANDLER triggers ROLLBACK
```

**Q13. What are ACID properties?**

- **Atomicity:** All-or-nothing execution (enforced by ROLLBACK)
- **Consistency:** Database moves from one valid state to another (enforced by constraints)
- **Isolation:** Concurrent transactions don't interfere (MySQL uses locking)
- **Durability:** Committed data survives crashes (InnoDB write-ahead log)

**Q14. Write a query to find students who have NOT applied to any job.**

```sql
SELECT s.full_name, s.enrollment_number
FROM students s
WHERE s.id NOT IN (
    SELECT DISTINCT student_id FROM applications
);
```

**Q15. Write a query to find the top 3 companies by number of placements.**

```sql
SELECT c.name, COUNT(pr.id) AS placements
FROM companies c
JOIN placement_records pr ON pr.company_id = c.id
WHERE pr.offer_status = 'accepted'
GROUP BY c.id, c.name
ORDER BY placements DESC
LIMIT 3;
```

**Q16. How did you prevent SQL injection?**

By using parameterized queries (prepared statements) via the `mysql2` Node.js driver. Example:
```javascript
// ✅ Safe: parameterized
const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [id]);

// ❌ Unsafe: string concatenation
const [rows] = await pool.query(`SELECT * FROM students WHERE id = ${id}`);
```

---

## SECTION 2: Backend & API

**Q17. What is REST API? How does it work in your project?**

REST (Representational State Transfer) is an architectural style for APIs using HTTP methods:
- GET — Read data
- POST — Create data
- PUT/PATCH — Update data
- DELETE — Remove data

In this project, the React frontend calls Express.js endpoints like `POST /api/applications` to submit a job application, and the backend responds with JSON.

**Q18. What is JWT? How is authentication implemented?**

JWT (JSON Web Token) is a stateless authentication mechanism. After login:
1. Server verifies credentials, signs a JWT with a secret key
2. Client stores token in localStorage
3. Every subsequent request includes `Authorization: Bearer <token>` header
4. Middleware (`authenticate`) verifies and decodes the token on each protected route

Payload contains: user id, email, role — no password ever stored in token.

**Q19. How did you implement role-based access control?**

Two Express middleware functions:
- `authenticate` — verifies JWT, attaches decoded user to `req.user`
- `authorize(...roles)` — checks if `req.user.role` is in the allowed roles list

Example:
```javascript
router.delete('/:id', authenticate, authorize('admin'), deleteStudent);
```
Students cannot access admin routes even with a valid token.

**Q20. How does the resume upload work?**

Using Multer middleware:
- `diskStorage`: files saved to `backend/uploads/` with timestamp prefix
- `fileFilter`: rejects non-PDF MIME types
- Size limit: 5MB
- `resume_path` column in `students` table stores the relative file path
- Frontend downloads via `/api/students/:id/resume` endpoint

---

## SECTION 3: Frontend

**Q21. What is React? Why did you use it?**

React is a JavaScript library for building user interfaces using reusable components. I chose it because:
- Component-based architecture → reusable Table, Modal, Badge components
- Virtual DOM → efficient re-rendering when data changes
- Large ecosystem (React Router, Recharts, React Hook Form)
- Industry-standard for modern web UIs

**Q22. How does protected routing work in your app?**

A `ProtectedRoute` HOC (Higher-Order Component) wraps all authenticated pages. It checks:
1. Is there a JWT token in localStorage? If not → redirect to /login
2. Does the user's role match the required role? If not → redirect to their own dashboard

**Q23. How do you fetch data from the backend in React?**

Using Axios with a central API instance:
```javascript
// api.js — adds JWT header automatically
axios.interceptors.request.use(config => {
  config.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
  return config;
});
```
Data is fetched in `useEffect` hooks and stored in `useState`.

---

## SECTION 4: General System Design

**Q24. How does the application flow work for a student applying to a job?**

1. Student logs in → JWT issued, role = 'student'
2. Student visits "Browse Jobs" → frontend calls `GET /api/jobs` → backend calls `sp_get_eligible_jobs(student_id)` → returns only eligible jobs
3. Student clicks "Apply" → `POST /api/applications` → backend calls `sp_submit_application` → transaction: insert application + status history
4. Placement officer updates status to 'interview_scheduled' → `PATCH /api/applications/:id/status` → backend: UPDATE applications + INSERT status_history + CREATE notification
5. Status updated to 'selected' → trigger `trg_application_selected` fires → auto-creates placement_record
6. Student accepts offer → `sp_accept_offer` → marks student.is_placed = 1

**Q25. How many tables does your database have and can you name them all?**

18 tables:
1. departments
2. roles
3. users
4. students
5. companies
6. skills
7. student_skills
8. job_openings
9. job_eligible_departments
10. job_required_skills
11. applications
12. application_status_history
13. recruitment_drives
14. interview_rounds
15. round_results
16. placement_records
17. notifications
18. audit_logs

---

## SECTION 5: Quick SQL Demos

```sql
-- 1. JOIN: Students with their departments
SELECT s.full_name, s.cgpa, d.name AS department
FROM students s JOIN departments d ON s.department_id = d.id;

-- 2. Aggregate: Placement stats
SELECT COUNT(*) AS total, AVG(ctc_lpa) AS avg_pkg, MAX(ctc_lpa) AS highest
FROM placement_records WHERE offer_status = 'accepted';

-- 3. Nested Query: Students eligible for job ID 1
SELECT full_name FROM students
WHERE cgpa >= (SELECT min_cgpa FROM job_openings WHERE id = 1)
AND department_id IN (SELECT department_id FROM job_eligible_departments WHERE job_id = 1);

-- 4. GROUP BY: Applications per company
SELECT c.name, COUNT(a.id) AS applications
FROM companies c JOIN job_openings jo ON jo.company_id = c.id
JOIN applications a ON a.job_id = jo.id
GROUP BY c.id, c.name ORDER BY applications DESC;

-- 5. View query
SELECT * FROM vw_dept_placement_stats;

-- 6. Transaction demo
START TRANSACTION;
UPDATE applications SET status = 'selected' WHERE id = 1;
INSERT INTO placement_records (student_id, company_id, application_id, designation) VALUES (1, 1, 1, 'Software Engineer');
COMMIT;
```

