-- ============================================================
--  STUDENT PLACEMENT MANAGEMENT SYSTEM
--  Schema: schema.sql
--  DBMS Capstone Project
--  Demonstrates: 1NF, 2NF, 3NF, PKs, FKs, Constraints,
--                Indexes, Views, Stored Procedures, Triggers,
--                Transactions, Joins, Nested Queries, Aggregates
-- ============================================================

DROP DATABASE IF EXISTS placement_db;
CREATE DATABASE placement_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE placement_db;

-- ============================================================
--  TABLE 1: departments
--  Stores master list of academic departments/branches.
--  3NF: department details stored once, referenced by FK.
-- ============================================================
CREATE TABLE IF NOT EXISTS departments (
    id          INT            AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)   NOT NULL UNIQUE,
    code        VARCHAR(20)    NOT NULL UNIQUE,
    created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  TABLE 2: roles
--  Master table for user roles (admin, placement_officer, student).
--  Keeps role strings normalized — no magic strings in users table.
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
    id          INT            AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(50)    NOT NULL UNIQUE,
    description VARCHAR(255)   DEFAULT NULL
);

-- ============================================================
--  TABLE 3: users
--  Central authentication table shared by all roles.
--  1NF: each column is atomic.
--  3NF: role details are in roles table (no transitive dependency).
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id              INT            AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(150)   NOT NULL UNIQUE,
    password_hash   VARCHAR(255)   NOT NULL,
    role_id         INT            NOT NULL,
    is_active       TINYINT(1)     NOT NULL DEFAULT 1,
    is_approved     TINYINT(1)     NOT NULL DEFAULT 0,  -- pending admin approval
    created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON UPDATE CASCADE
);

CREATE INDEX idx_users_email   ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);

-- ============================================================
--  TABLE 4: students
--  Extended profile for student users.
--  1:1 with users. 3NF: department stored via FK to departments.
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
    id                  INT             AUTO_INCREMENT PRIMARY KEY,
    user_id             INT             NOT NULL UNIQUE,
    enrollment_number   VARCHAR(50)     NOT NULL UNIQUE,
    full_name           VARCHAR(150)    NOT NULL,
    phone               VARCHAR(15)     DEFAULT NULL,
    department_id       INT             NOT NULL,
    semester            TINYINT         NOT NULL CHECK (semester BETWEEN 1 AND 8),
    cgpa                DECIMAL(4,2)    NOT NULL CHECK (cgpa BETWEEN 0.00 AND 10.00),
    resume_path         VARCHAR(500)    DEFAULT NULL,       -- relative path to uploaded PDF
    is_eligible         TINYINT(1)      NOT NULL DEFAULT 1, -- admin/officer can override
    is_placed           TINYINT(1)      NOT NULL DEFAULT 0,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_students_user       FOREIGN KEY (user_id)       REFERENCES users(id)       ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_students_department FOREIGN KEY (department_id) REFERENCES departments(id) ON UPDATE CASCADE
);

CREATE INDEX idx_students_cgpa          ON students(cgpa);
CREATE INDEX idx_students_department_id ON students(department_id);
CREATE INDEX idx_students_is_placed     ON students(is_placed);

-- ============================================================
--  TABLE 5: companies
--  Company profiles. Verification status managed by admin.
-- ============================================================
CREATE TABLE IF NOT EXISTS companies (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    user_id         INT             DEFAULT NULL UNIQUE,  -- NULL if admin-added, else self-registered
    name            VARCHAR(200)    NOT NULL,
    industry        VARCHAR(100)    DEFAULT NULL,
    location        VARCHAR(200)    DEFAULT NULL,
    website         VARCHAR(300)    DEFAULT NULL,
    description     TEXT            DEFAULT NULL,
    is_verified     TINYINT(1)      NOT NULL DEFAULT 0,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_companies_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_companies_is_verified ON companies(is_verified);

-- ============================================================
--  TABLE 6: skills
--  Master skill/technology list (normalized).
--  2NF: separating skills avoids repeating groups in students.
-- ============================================================
CREATE TABLE IF NOT EXISTS skills (
    id          INT            AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)   NOT NULL UNIQUE
);

-- ============================================================
--  TABLE 7: student_skills  (Junction Table — M:M)
--  Resolves many-to-many between students and skills.
-- ============================================================
CREATE TABLE IF NOT EXISTS student_skills (
    student_id  INT   NOT NULL,
    skill_id    INT   NOT NULL,

    PRIMARY KEY (student_id, skill_id),
    CONSTRAINT fk_ss_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_ss_skill   FOREIGN KEY (skill_id)   REFERENCES skills(id)   ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
--  TABLE 8: job_openings
--  Job postings created by companies or admin.
--  3NF: eligible departments and required skills are in
--       separate junction tables (not stored as CSV).
-- ============================================================
CREATE TABLE IF NOT EXISTS job_openings (
    id                  INT             AUTO_INCREMENT PRIMARY KEY,
    company_id          INT             NOT NULL,
    title               VARCHAR(200)    NOT NULL,
    description         TEXT            DEFAULT NULL,
    location            VARCHAR(200)    DEFAULT NULL,
    job_type            ENUM('full-time','internship') NOT NULL DEFAULT 'full-time',
    min_cgpa            DECIMAL(4,2)    NOT NULL DEFAULT 0.00 CHECK (min_cgpa BETWEEN 0.00 AND 10.00),
    salary_lpa          DECIMAL(10,2)   DEFAULT NULL,         -- CTC in LPA
    application_deadline DATE           DEFAULT NULL,
    status              ENUM('draft','published','closed') NOT NULL DEFAULT 'draft',
    posted_by           INT             DEFAULT NULL,         -- user_id of admin/officer who posted
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_jo_company   FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_jo_posted_by FOREIGN KEY (posted_by)  REFERENCES users(id)     ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_jo_status     ON job_openings(status);
CREATE INDEX idx_jo_company_id ON job_openings(company_id);
CREATE INDEX idx_jo_min_cgpa   ON job_openings(min_cgpa);

-- ============================================================
--  TABLE 9: job_eligible_departments  (Junction Table — M:M)
--  Resolves many-to-many between job openings and departments.
-- ============================================================
CREATE TABLE IF NOT EXISTS job_eligible_departments (
    job_id          INT   NOT NULL,
    department_id   INT   NOT NULL,

    PRIMARY KEY (job_id, department_id),
    CONSTRAINT fk_jed_job        FOREIGN KEY (job_id)        REFERENCES job_openings(id)  ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_jed_department FOREIGN KEY (department_id) REFERENCES departments(id)  ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
--  TABLE 10: job_required_skills  (Junction Table — M:M)
--  Resolves many-to-many between job openings and skills.
-- ============================================================
CREATE TABLE IF NOT EXISTS job_required_skills (
    job_id      INT   NOT NULL,
    skill_id    INT   NOT NULL,

    PRIMARY KEY (job_id, skill_id),
    CONSTRAINT fk_jrs_job   FOREIGN KEY (job_id)   REFERENCES job_openings(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_jrs_skill FOREIGN KEY (skill_id) REFERENCES skills(id)       ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
--  TABLE 11: applications
--  Student job applications.
--  UNIQUE constraint prevents duplicate applications.
--  CHECK constraint enforces valid statuses.
-- ============================================================
CREATE TABLE IF NOT EXISTS applications (
    id              INT         AUTO_INCREMENT PRIMARY KEY,
    student_id      INT         NOT NULL,
    job_id          INT         NOT NULL,
    status          ENUM('applied','interview_scheduled','selected','rejected','withdrawn')
                                NOT NULL DEFAULT 'applied',
    applied_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_application (student_id, job_id),   -- prevents duplicate applications

    CONSTRAINT fk_app_student FOREIGN KEY (student_id) REFERENCES students(id)     ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_app_job     FOREIGN KEY (job_id)     REFERENCES job_openings(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_app_status     ON applications(status);
CREATE INDEX idx_app_student_id ON applications(student_id);
CREATE INDEX idx_app_job_id     ON applications(job_id);

-- ============================================================
--  TABLE 12: application_status_history
--  Audit trail of every status change on an application.
--  Demonstrates: audit log, timestamps, historical records.
-- ============================================================
CREATE TABLE IF NOT EXISTS application_status_history (
    id              INT         AUTO_INCREMENT PRIMARY KEY,
    application_id  INT         NOT NULL,
    old_status      VARCHAR(50) DEFAULT NULL,
    new_status      VARCHAR(50) NOT NULL,
    changed_by      INT         DEFAULT NULL,  -- user_id who made the change
    remarks         TEXT        DEFAULT NULL,
    changed_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_ash_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_ash_changed_by  FOREIGN KEY (changed_by)     REFERENCES users(id)        ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_ash_application_id ON application_status_history(application_id);

-- ============================================================
--  TABLE 13: recruitment_drives
--  Logical grouping for a company's campus recruitment event.
-- ============================================================
CREATE TABLE IF NOT EXISTS recruitment_drives (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    company_id      INT             NOT NULL,
    title           VARCHAR(200)    NOT NULL,
    drive_date      DATE            DEFAULT NULL,
    venue           VARCHAR(300)    DEFAULT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_rd_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
--  TABLE 14: interview_rounds
--  Rounds (Aptitude, Technical, HR) under a recruitment drive.
-- ============================================================
CREATE TABLE IF NOT EXISTS interview_rounds (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    drive_id        INT             NOT NULL,
    round_number    TINYINT         NOT NULL,
    round_type      ENUM('aptitude','technical','group_discussion','hr','final') NOT NULL,
    description     VARCHAR(500)    DEFAULT NULL,
    round_date      DATE            DEFAULT NULL,

    UNIQUE KEY uq_drive_round (drive_id, round_number),

    CONSTRAINT fk_ir_drive FOREIGN KEY (drive_id) REFERENCES recruitment_drives(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
--  TABLE 15: round_results
--  Student result for each interview round.
-- ============================================================
CREATE TABLE IF NOT EXISTS round_results (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    round_id        INT             NOT NULL,
    student_id      INT             NOT NULL,
    result          ENUM('pass','fail','pending')   NOT NULL DEFAULT 'pending',
    score           DECIMAL(5,2)    DEFAULT NULL,
    feedback        TEXT            DEFAULT NULL,
    recorded_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_round_student (round_id, student_id),

    CONSTRAINT fk_rr_round   FOREIGN KEY (round_id)   REFERENCES interview_rounds(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_rr_student FOREIGN KEY (student_id) REFERENCES students(id)         ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
--  TABLE 16: placement_records
--  Auto-created by trigger when application.status = 'selected'.
--  Can hold multiple records per student (multiple offers).
-- ============================================================
CREATE TABLE IF NOT EXISTS placement_records (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    student_id      INT             NOT NULL,
    company_id      INT             NOT NULL,
    application_id  INT             NOT NULL UNIQUE,
    designation     VARCHAR(200)    NOT NULL,
    ctc_lpa         DECIMAL(10,2)   DEFAULT NULL,
    offer_status    ENUM('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
    selection_date  DATE            DEFAULT NULL,
    joining_date    DATE            DEFAULT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_pr_student     FOREIGN KEY (student_id)    REFERENCES students(id)     ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_pr_company     FOREIGN KEY (company_id)    REFERENCES companies(id)    ON UPDATE CASCADE,
    CONSTRAINT fk_pr_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_pr_student_id ON placement_records(student_id);
CREATE INDEX idx_pr_company_id ON placement_records(company_id);

-- ============================================================
--  TABLE 17: notifications
--  In-app notifications per user.
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id          INT             AUTO_INCREMENT PRIMARY KEY,
    user_id     INT             NOT NULL,
    title       VARCHAR(200)    NOT NULL,
    message     TEXT            NOT NULL,
    type        ENUM('job','application','placement','announcement','system') NOT NULL DEFAULT 'system',
    is_read     TINYINT(1)      NOT NULL DEFAULT 0,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_notif_user_id  ON notifications(user_id);
CREATE INDEX idx_notif_is_read  ON notifications(is_read);

-- ============================================================
--  TABLE 18: audit_logs
--  System-wide audit trail populated by triggers.
--  Records: who did what, to which table, when.
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    performed_by    INT             DEFAULT NULL,  -- user_id (NULL for system/trigger actions)
    action          VARCHAR(50)     NOT NULL,
    table_name      VARCHAR(100)    NOT NULL,
    record_id       INT             DEFAULT NULL,
    old_values      TEXT            DEFAULT NULL,  -- JSON snapshot
    new_values      TEXT            DEFAULT NULL,  -- JSON snapshot
    performed_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_audit_table_name   (table_name),
    INDEX idx_audit_performed_by (performed_by),
    INDEX idx_audit_performed_at (performed_at)
);

