# Student Placement Management System
## Normalization Documentation (1NF → 2NF → 3NF)

---

## What is Normalization?

Normalization is the process of organizing a relational database to:
- Reduce data redundancy
- Improve data integrity
- Eliminate anomalies (insert, update, delete)

---

## First Normal Form (1NF)

**Rule:** Every column must hold atomic (indivisible) values. No repeating groups or arrays.

### ❌ Violation Example (Before 1NF)
| student_id | name | skills | eligible_jobs |
|---|---|---|---|
| 1 | Rahul | Java, Python, React | SE, Backend |

Problems:
- `skills` stores multiple values in one cell → not atomic
- `eligible_jobs` is a repeating group

### ✅ After Applying 1NF
Separate `skills` into the `skills` master table.  
Create `student_skills` junction table (one skill per row).  
Remove `eligible_jobs` from student record — derived via query.

| student_id | skill_id |
|---|---|
| 1 | 1 (Java) |
| 1 | 2 (Python) |
| 1 | 4 (React) |

**All 18 tables in this schema satisfy 1NF** — every column holds a single, atomic value.

---

## Second Normal Form (2NF)

**Rule:** Must be in 1NF AND every non-key attribute must be fully functionally dependent on the **entire** primary key (no partial dependencies).

*Applies to tables with composite primary keys.*

### ❌ Violation Example (Before 2NF)
Consider a hypothetical combined table:

| student_id | job_id | student_name | company_name | status |
|---|---|---|---|---|

Here `student_name` depends only on `student_id`, and `company_name` depends only on `job_id` — both are **partial dependencies** on the composite key `(student_id, job_id)`.

### ✅ After Applying 2NF

**`applications` table** (composite key concept: student_id + job_id):
- Only stores: `student_id`, `job_id`, `status`, `applied_at` — all fully dependent on both keys

Student name → in `students` table (depends only on student_id)  
Company name → in `companies` table (depends only on company_id)  
Job title → in `job_openings` table (depends only on job_id)

**Junction tables** (`student_skills`, `job_eligible_departments`, `job_required_skills`) have composite PKs and store ONLY the junction — no extra attributes that partially depend on one key.

**All junction tables satisfy 2NF.**

---

## Third Normal Form (3NF)

**Rule:** Must be in 2NF AND no non-key attribute should transitively depend on the primary key through another non-key attribute.

### ❌ Violation Example (Before 3NF)

A denormalized `students` table with department details embedded:

| student_id | enrollment | name | department_id | dept_name | dept_code |
|---|---|---|---|---|---|

Dependency chain:  
`student_id → department_id → dept_name` (transitive!)  
`dept_name` depends on `department_id`, not directly on `student_id`.

### ✅ After Applying 3NF

Split into two tables:

**`students`** table:
| student_id | enrollment | name | department_id | cgpa |
|---|---|---|---|---|

**`departments`** table:
| department_id | name | code |
|---|---|---|

`students.department_id` is a FK referencing `departments.id`. No transitive dependency.

### More 3NF Examples in Our Schema

| Table | Potential Transitive Dependency | Resolution |
|---|---|---|
| `applications` | job_id → company_id → company_name | company data in `companies` table |
| `students` | user_id → email → role | role data in `roles` table, email in `users` |
| `placement_records` | application_id → job_id → company_id | company_id stored directly + FK |
| `users` | role_id → role_name | role details in `roles` table |

**All 18 tables in this schema satisfy 3NF.**

---

## Summary Table

| Normal Form | Requirement | Status in Our Schema |
|---|---|---|
| 1NF | Atomic values, no repeating groups | ✅ All tables comply |
| 2NF | No partial dependencies on composite PK | ✅ All junction tables comply |
| 3NF | No transitive dependencies | ✅ All tables comply |

---

## Referential Integrity

All foreign key relationships enforce referential integrity:

| Relationship | FK Constraint | On Delete | On Update |
|---|---|---|---|
| students → users | fk_students_user | CASCADE | CASCADE |
| students → departments | fk_students_department | RESTRICT | CASCADE |
| applications → students | fk_app_student | CASCADE | CASCADE |
| applications → job_openings | fk_app_job | CASCADE | CASCADE |
| placement_records → applications | fk_pr_application | CASCADE | CASCADE |
| student_skills → students | fk_ss_student | CASCADE | CASCADE |
| job_eligible_departments → job_openings | fk_jed_job | CASCADE | CASCADE |
| audit_logs → users | (SET NULL) | SET NULL | CASCADE |

---

## Constraints Demonstrated

```sql
-- CHECK constraint: CGPA range
cgpa DECIMAL(4,2) NOT NULL CHECK (cgpa BETWEEN 0.00 AND 10.00)

-- CHECK constraint: Semester range
semester TINYINT NOT NULL CHECK (semester BETWEEN 1 AND 8)

-- ENUM constraint: job type validation
job_type ENUM('full-time','internship') NOT NULL

-- UNIQUE constraint: prevents duplicate applications
UNIQUE KEY uq_application (student_id, job_id)

-- UNIQUE constraint: enrollment number
enrollment_number VARCHAR(50) NOT NULL UNIQUE

-- DEFAULT constraint: timestamps, status defaults
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
status ENUM(...) NOT NULL DEFAULT 'draft'

-- NOT NULL: mandatory fields enforced at DB level
full_name VARCHAR(150) NOT NULL
password_hash VARCHAR(255) NOT NULL
```

