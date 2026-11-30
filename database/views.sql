-- ============================================================
--  VIEWS
--  Demonstrates: CREATE VIEW, complex JOINs, nested queries
-- ============================================================

USE placement_db;

-- View 1: Eligible students summary (used in job eligibility checks)
CREATE OR REPLACE VIEW vw_eligible_students AS
SELECT
    s.id              AS student_id,
    s.full_name,
    s.enrollment_number,
    s.cgpa,
    s.is_eligible,
    s.is_placed,
    d.name            AS department,
    d.code            AS dept_code,
    u.email
FROM students s
JOIN departments d ON s.department_id = d.id
JOIN users      u ON s.user_id       = u.id
WHERE u.is_active = 1 AND s.is_eligible = 1;

-- View 2: Placement summary (admin dashboard)
CREATE OR REPLACE VIEW vw_placement_summary AS
SELECT
    pr.id,
    s.full_name            AS student_name,
    s.enrollment_number,
    d.name                 AS department,
    c.name                 AS company_name,
    pr.designation,
    pr.ctc_lpa,
    pr.offer_status,
    pr.selection_date,
    pr.joining_date
FROM placement_records pr
JOIN students    s ON pr.student_id  = s.id
JOIN companies   c ON pr.company_id  = c.id
JOIN departments d ON s.department_id = d.id;

-- View 3: Department-wise placement statistics
CREATE OR REPLACE VIEW vw_dept_placement_stats AS
SELECT
    d.id                                    AS department_id,
    d.name                                  AS department,
    COUNT(DISTINCT s.id)                    AS total_students,
    COUNT(DISTINCT CASE WHEN s.is_placed = 1 THEN s.id END) AS placed_students,
    ROUND(
        COUNT(DISTINCT CASE WHEN s.is_placed = 1 THEN s.id END) * 100.0
        / NULLIF(COUNT(DISTINCT s.id), 0), 2
    )                                       AS placement_percentage,
    COALESCE(AVG(pr.ctc_lpa), 0)           AS avg_ctc_lpa,
    COALESCE(MAX(pr.ctc_lpa), 0)           AS max_ctc_lpa
FROM departments d
LEFT JOIN students        s  ON s.department_id = d.id
LEFT JOIN placement_records pr ON pr.student_id = s.id AND pr.offer_status = 'accepted'
GROUP BY d.id, d.name;

-- View 4: Company-wise recruitment statistics
CREATE OR REPLACE VIEW vw_company_recruitment_stats AS
SELECT
    c.id                                AS company_id,
    c.name                              AS company_name,
    COUNT(DISTINCT jo.id)              AS total_jobs_posted,
    COUNT(DISTINCT a.id)               AS total_applications,
    COUNT(DISTINCT pr.id)              AS total_placements,
    COALESCE(AVG(pr.ctc_lpa), 0)      AS avg_package_lpa,
    COALESCE(MAX(pr.ctc_lpa), 0)      AS max_package_lpa
FROM companies c
LEFT JOIN job_openings      jo ON jo.company_id  = c.id
LEFT JOIN applications       a ON a.job_id       = jo.id
LEFT JOIN placement_records  pr ON pr.company_id = c.id
GROUP BY c.id, c.name;

-- View 5: Full application details (joins 5 tables)
CREATE OR REPLACE VIEW vw_application_details AS
SELECT
    a.id                AS application_id,
    s.full_name         AS student_name,
    s.enrollment_number,
    s.cgpa,
    d.name              AS department,
    jo.title            AS job_title,
    jo.job_type,
    jo.salary_lpa,
    c.name              AS company_name,
    a.status            AS application_status,
    a.applied_at,
    a.updated_at
FROM applications a
JOIN students     s  ON a.student_id  = s.id
JOIN job_openings jo ON a.job_id      = jo.id
JOIN companies    c  ON jo.company_id = c.id
JOIN departments  d  ON s.department_id = d.id;

