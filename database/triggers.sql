-- ============================================================
--  TRIGGERS
--  Demonstrates: AFTER INSERT, AFTER UPDATE, BEFORE DELETE
--                Automatic audit logging, cascade logic
-- ============================================================

USE placement_db;

DELIMITER $$

-- -------------------------------------------------------
-- Trigger 1: Auto-create placement record when application
--            status changes to 'selected'
-- -------------------------------------------------------
CREATE TRIGGER trg_application_selected
AFTER UPDATE ON applications
FOR EACH ROW
BEGIN
    -- Only fire when status transitions to 'selected'
    IF OLD.status <> 'selected' AND NEW.status = 'selected' THEN

        -- Insert placement record if not already exists
        INSERT IGNORE INTO placement_records
            (student_id, company_id, application_id, designation, offer_status, selection_date)
        SELECT
            NEW.student_id,
            jo.company_id,
            NEW.id,
            jo.title,          -- default designation = job title
            'pending',
            CURDATE()
        FROM job_openings jo
        WHERE jo.id = NEW.job_id;

        -- Auto-create audit log
        INSERT INTO audit_logs (action, table_name, record_id, old_values, new_values)
        VALUES (
            'UPDATE',
            'applications',
            NEW.id,
            JSON_OBJECT('status', OLD.status),
            JSON_OBJECT('status', NEW.status)
        );

    END IF;
END$$

-- -------------------------------------------------------
-- Trigger 2: Log every new application to audit_logs
-- -------------------------------------------------------
CREATE TRIGGER trg_audit_application_insert
AFTER INSERT ON applications
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (action, table_name, record_id, new_values)
    VALUES (
        'INSERT',
        'applications',
        NEW.id,
        JSON_OBJECT(
            'student_id', NEW.student_id,
            'job_id',     NEW.job_id,
            'status',     NEW.status
        )
    );
END$$

-- -------------------------------------------------------
-- Trigger 3: Audit log for student profile updates
-- -------------------------------------------------------
CREATE TRIGGER trg_audit_student_update
AFTER UPDATE ON students
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (action, table_name, record_id, old_values, new_values)
    VALUES (
        'UPDATE',
        'students',
        NEW.id,
        JSON_OBJECT(
            'cgpa',       OLD.cgpa,
            'is_placed',  OLD.is_placed,
            'is_eligible', OLD.is_eligible
        ),
        JSON_OBJECT(
            'cgpa',       NEW.cgpa,
            'is_placed',  NEW.is_placed,
            'is_eligible', NEW.is_eligible
        )
    );
END$$

-- -------------------------------------------------------
-- Trigger 4: Auto-record status history when application
--            status is updated by officer/admin
-- -------------------------------------------------------
CREATE TRIGGER trg_application_status_history
AFTER UPDATE ON applications
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO application_status_history
            (application_id, old_status, new_status, changed_by, remarks)
        VALUES
            (NEW.id, OLD.status, NEW.status, NULL, 'Status updated by system trigger');
    END IF;
END$$

-- -------------------------------------------------------
-- Trigger 5: Audit log for user inserts (new registrations)
-- -------------------------------------------------------
CREATE TRIGGER trg_audit_user_insert
AFTER INSERT ON users
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (action, table_name, record_id, new_values)
    VALUES (
        'INSERT',
        'users',
        NEW.id,
        JSON_OBJECT('email', NEW.email, 'role_id', NEW.role_id)
    );
END$$

-- -------------------------------------------------------
-- Trigger 6: Audit log for company verification changes
-- -------------------------------------------------------
CREATE TRIGGER trg_audit_company_update
AFTER UPDATE ON companies
FOR EACH ROW
BEGIN
    IF OLD.is_verified <> NEW.is_verified THEN
        INSERT INTO audit_logs (action, table_name, record_id, old_values, new_values)
        VALUES (
            'UPDATE',
            'companies',
            NEW.id,
            JSON_OBJECT('is_verified', OLD.is_verified),
            JSON_OBJECT('is_verified', NEW.is_verified)
        );
    END IF;
END$$

DELIMITER ;

