-- ============================================================
--  STORED PROCEDURES
--  Demonstrates: CREATE PROCEDURE, IN/OUT params,
--                DECLARE, cursors, conditional logic
-- ============================================================

USE placement_db;

DELIMITER $$

-- -------------------------------------------------------
-- Procedure 1: Get eligible jobs for a student
-- Uses: nested query, joins, eligibility filtering
-- -------------------------------------------------------
CREATE PROCEDURE sp_get_eligible_jobs(IN p_student_id INT)
BEGIN
    DECLARE v_cgpa         DECIMAL(4,2);
    DECLARE v_dept_id      INT;

    -- Fetch student's CGPA and department
    SELECT cgpa, department_id
    INTO   v_cgpa, v_dept_id
    FROM   students
    WHERE  id = p_student_id;

    -- Return jobs where:
    --   1. CGPA meets minimum requirement
    --   2. Student's department is in eligible departments list
    --   3. Job is currently published and deadline not passed
    SELECT
        jo.id,
        jo.title,
        jo.job_type,
        jo.salary_lpa,
        jo.application_deadline,
        c.name  AS company_name,
        c.location,
        jo.min_cgpa,
        (SELECT a.id FROM applications a
         WHERE a.student_id = p_student_id AND a.job_id = jo.id
         LIMIT 1) AS already_applied_id
    FROM job_openings jo
    JOIN companies c ON jo.company_id = c.id
    WHERE jo.status = 'published'
      AND jo.min_cgpa <= v_cgpa
      AND (jo.application_deadline IS NULL OR jo.application_deadline >= CURDATE())
      AND jo.id IN (
            SELECT jed.job_id
            FROM   job_eligible_departments jed
            WHERE  jed.department_id = v_dept_id
      );
END$$

-- -------------------------------------------------------
-- Procedure 2: Mark student as placed when offer accepted
-- Uses: transaction, UPDATE, conditional logic
-- -------------------------------------------------------
CREATE PROCEDURE sp_accept_offer(
    IN  p_placement_id  INT,
    IN  p_user_id       INT,
    OUT p_success       TINYINT,
    OUT p_message       VARCHAR(255)
)
BEGIN
    DECLARE v_student_id INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_success = 0;
        SET p_message = 'Transaction failed — rolled back.';
    END;

    START TRANSACTION;

        -- Get student_id from placement record
        SELECT student_id INTO v_student_id
        FROM   placement_records
        WHERE  id = p_placement_id;

        -- Update offer status
        UPDATE placement_records
        SET    offer_status = 'accepted',
               updated_at   = CURRENT_TIMESTAMP
        WHERE  id = p_placement_id;

        -- Mark student as placed
        UPDATE students
        SET    is_placed  = 1,
               updated_at = CURRENT_TIMESTAMP
        WHERE  id = v_student_id;

        -- Log to audit
        INSERT INTO audit_logs (performed_by, action, table_name, record_id, new_values)
        VALUES (p_user_id, 'UPDATE', 'placement_records', p_placement_id,
                JSON_OBJECT('offer_status', 'accepted'));

    COMMIT;

    SET p_success = 1;
    SET p_message = 'Offer accepted and student marked as placed.';
END$$

-- -------------------------------------------------------
-- Procedure 3: Dashboard analytics summary
-- Uses: aggregate functions (COUNT, AVG, MAX, MIN)
-- -------------------------------------------------------
CREATE PROCEDURE sp_dashboard_summary()
BEGIN
    SELECT
        (SELECT COUNT(*) FROM students)                                           AS total_students,
        (SELECT COUNT(*) FROM students WHERE is_placed = 1)                       AS placed_students,
        (SELECT COUNT(*) FROM companies WHERE is_verified = 1)                    AS verified_companies,
        (SELECT COUNT(*) FROM job_openings WHERE status = 'published')            AS active_jobs,
        (SELECT COUNT(*) FROM applications)                                        AS total_applications,
        (SELECT COUNT(*) FROM applications WHERE status = 'selected')             AS selected_applications,
        (SELECT ROUND(AVG(ctc_lpa), 2) FROM placement_records WHERE offer_status = 'accepted') AS avg_package,
        (SELECT MAX(ctc_lpa)           FROM placement_records WHERE offer_status = 'accepted') AS highest_package,
        (SELECT MIN(ctc_lpa)           FROM placement_records
         WHERE offer_status = 'accepted' AND ctc_lpa > 0)                        AS lowest_package,
        ROUND(
            (SELECT COUNT(*) FROM students WHERE is_placed = 1) * 100.0
            / NULLIF((SELECT COUNT(*) FROM students), 0), 2
        )                                                                          AS placement_percentage;
END$$

-- -------------------------------------------------------
-- Procedure 4: Submit application (with duplicate check)
-- Uses: transaction, duplicate prevention, INSERT
-- -------------------------------------------------------
CREATE PROCEDURE sp_submit_application(
    IN  p_student_id    INT,
    IN  p_job_id        INT,
    IN  p_user_id       INT,
    OUT p_success       TINYINT,
    OUT p_message       VARCHAR(255),
    OUT p_app_id        INT
)
BEGIN
    DECLARE v_exists    TINYINT DEFAULT 0;
    DECLARE v_eligible  TINYINT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_success = 0;
        SET p_message = 'Application submission failed.';
    END;

    -- Check for duplicate
    SELECT COUNT(*) INTO v_exists
    FROM   applications
    WHERE  student_id = p_student_id AND job_id = p_job_id;

    IF v_exists > 0 THEN
        SET p_success = 0;
        SET p_message = 'You have already applied for this job.';
    ELSE
        START TRANSACTION;

            INSERT INTO applications (student_id, job_id, status)
            VALUES (p_student_id, p_job_id, 'applied');

            SET p_app_id = LAST_INSERT_ID();

            -- Insert first status history record
            INSERT INTO application_status_history
                (application_id, old_status, new_status, changed_by, remarks)
            VALUES
                (p_app_id, NULL, 'applied', p_user_id, 'Application submitted');

        COMMIT;

        SET p_success = 1;
        SET p_message = 'Application submitted successfully.';
    END IF;
END$$

DELIMITER ;

