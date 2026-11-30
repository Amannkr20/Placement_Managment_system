-- ============================================================
--  SEED DATA
--  Sample data for live demo and viva
--  Covers all 18 tables
-- ============================================================

USE placement_db;

-- -------------------------------------------------------
-- Roles
-- -------------------------------------------------------
INSERT INTO roles (name, description) VALUES
('admin',             'Full system administrator'),
('placement_officer', 'Manages recruitment and applications'),
('student',           'Student user');

-- -------------------------------------------------------
-- Departments
-- -------------------------------------------------------
INSERT INTO departments (name, code) VALUES
('Computer Science & Engineering',      'CSE'),
('Electronics & Communication',         'ECE'),
('Mechanical Engineering',              'ME'),
('Information Technology',              'IT'),
('Civil Engineering',                   'CE');

-- -------------------------------------------------------
-- Users  (passwords: all are "Password@123" hashed with bcrypt)
-- The hash below is a valid bcrypt hash of "Password@123"
-- -------------------------------------------------------
INSERT INTO users (email, password_hash, role_id, is_active, is_approved) VALUES
-- Admin
('admin@placement.edu',    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 1, 1, 1),
-- Placement Officers
('officer1@placement.edu', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 2, 1, 1),
('officer2@placement.edu', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 2, 1, 1),
-- Students
('rahul.sharma@student.edu',   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1),
('priya.patel@student.edu',    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1),
('amit.kumar@student.edu',     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1),
('sneha.reddy@student.edu',    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1),
('vikas.gupta@student.edu',    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1),
('anjali.singh@student.edu',   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1),
('rohit.joshi@student.edu',    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1),
('meera.nair@student.edu',     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS', 3, 1, 1);

-- -------------------------------------------------------
-- Students (user_ids 4-11)
-- -------------------------------------------------------
INSERT INTO students (user_id, enrollment_number, full_name, phone, department_id, semester, cgpa, is_eligible, is_placed) VALUES
(4,  'CSE2021001', 'Rahul Sharma',  '9876543210', 1, 8, 8.75, 1, 0),
(5,  'CSE2021002', 'Priya Patel',   '9876543211', 1, 8, 9.10, 1, 1),
(6,  'ECE2021001', 'Amit Kumar',    '9876543212', 2, 8, 7.80, 1, 0),
(7,  'CSE2021003', 'Sneha Reddy',   '9876543213', 1, 8, 8.50, 1, 0),
(8,  'IT2021001',  'Vikas Gupta',   '9876543214', 4, 8, 7.20, 1, 0),
(9,  'CSE2021004', 'Anjali Singh',  '9876543215', 1, 8, 9.30, 1, 1),
(10, 'ME2021001',  'Rohit Joshi',   '9876543216', 3, 8, 6.90, 1, 0),
(11, 'ECE2021002', 'Meera Nair',    '9876543217', 2, 8, 8.20, 1, 0);

-- -------------------------------------------------------
-- Companies
-- -------------------------------------------------------
INSERT INTO companies (name, industry, location, website, description, is_verified) VALUES
('TechNova Solutions',    'Information Technology',  'Bangalore',  'https://technova.io',     'Leading software services company',           1),
('InfyEdge Technologies', 'Software Services',       'Hyderabad',  'https://infyedge.com',    'Digital transformation and cloud solutions',  1),
('CoreSystems Ltd',       'Embedded Systems',        'Pune',       'https://coresystems.in',  'Semiconductor and embedded systems firm',      1),
('DataBridge Analytics',  'Data & Analytics',        'Chennai',    'https://databridge.ai',   'Big data and ML solutions provider',          1),
('AutoMech Industries',   'Manufacturing',           'Mumbai',     'https://automech.in',     'Automotive engineering and manufacturing',     1);

-- -------------------------------------------------------
-- Skills
-- -------------------------------------------------------
INSERT INTO skills (name) VALUES
('Java'), ('Python'), ('JavaScript'), ('React'), ('Node.js'),
('MySQL'), ('MongoDB'), ('C++'), ('Data Structures'), ('Machine Learning'),
('AWS'), ('Docker'), ('Git'), ('REST APIs'), ('SQL');

-- -------------------------------------------------------
-- Student Skills (junction)
-- -------------------------------------------------------
INSERT INTO student_skills (student_id, skill_id) VALUES
(1, 1), (1, 3), (1, 4), (1, 5), (1, 6),  -- Rahul: Java, JS, React, Node, MySQL
(2, 2), (2, 10),(2, 6), (2, 15),           -- Priya: Python, ML, MySQL, SQL
(3, 8), (3, 9), (3, 7),                    -- Amit: C++, DS, MongoDB
(4, 1), (4, 6), (4, 14),(4, 13),           -- Sneha: Java, MySQL, REST, Git
(5, 3), (5, 4), (5, 5), (5, 12),           -- Vikas: JS, React, Node, Docker
(6, 2), (6, 10),(6, 11),(6, 15),           -- Anjali: Python, ML, AWS, SQL
(7, 8), (7, 9), (7, 1),                    -- Rohit: C++, DS, Java
(8, 2), (8, 6), (8, 15),(8, 14);           -- Meera: Python, MySQL, SQL, REST

-- -------------------------------------------------------
-- Job Openings (posted by admin user_id=1)
-- -------------------------------------------------------
INSERT INTO job_openings (company_id, title, description, location, job_type, min_cgpa, salary_lpa, application_deadline, status, posted_by) VALUES
(1, 'Software Engineer',          'Full-stack web development role using React and Node.js', 'Bangalore', 'full-time',  7.00, 8.50,  '2026-11-30', 'published', 1),
(1, 'Frontend Developer Intern',  'UI development internship using React and Tailwind CSS',  'Remote',    'internship', 6.50, 3.00,  '2026-11-20', 'published', 1),
(2, 'Backend Developer',          'Node.js / Java backend services development',              'Hyderabad', 'full-time',  7.50, 9.00,  '2026-11-25', 'published', 1),
(3, 'Embedded Systems Engineer',  'Firmware development for IoT devices using C++',          'Pune',      'full-time',  6.00, 7.00,  '2026-11-28', 'published', 1),
(4, 'Data Analyst',               'SQL and Python-based data analysis and reporting',         'Chennai',   'full-time',  7.00, 7.50,  '2026-12-05', 'published', 1),
(4, 'ML Engineer',                'Machine learning model development and deployment',        'Remote',    'full-time',  8.00, 12.00, '2026-12-01', 'published', 1),
(5, 'Mechanical Design Intern',   'CAD design and product development internship',            'Mumbai',    'internship', 6.00, 2.50,  '2026-11-22', 'published', 1),
(2, 'DevOps Engineer',            'CI/CD pipelines, Docker, AWS cloud infrastructure',       'Hyderabad', 'full-time',  7.00, 10.00, '2026-11-30', 'published', 1);

-- -------------------------------------------------------
-- Job Eligible Departments (junction)
-- -------------------------------------------------------
INSERT INTO job_eligible_departments (job_id, department_id) VALUES
(1, 1), (1, 4),               -- Software Engineer: CSE, IT
(2, 1), (2, 4),               -- Frontend Intern: CSE, IT
(3, 1), (3, 4), (3, 2),       -- Backend Dev: CSE, IT, ECE
(4, 2), (4, 3),               -- Embedded: ECE, ME
(5, 1), (5, 4), (5, 2),       -- Data Analyst: CSE, IT, ECE
(6, 1), (6, 4),               -- ML Engineer: CSE, IT
(7, 3),                        -- Mech Intern: ME only
(8, 1), (8, 4), (8, 2);       -- DevOps: CSE, IT, ECE

-- -------------------------------------------------------
-- Job Required Skills (junction)
-- -------------------------------------------------------
INSERT INTO job_required_skills (job_id, skill_id) VALUES
(1, 4), (1, 5), (1, 6),        -- SE: React, Node, MySQL
(2, 4), (2, 3),                -- FE Intern: React, JS
(3, 1), (3, 5), (3, 14),       -- Backend: Java, Node, REST
(4, 8), (4, 9),                -- Embedded: C++, DS
(5, 2), (5, 15),(5, 6),        -- Data Analyst: Python, SQL, MySQL
(6, 2), (6, 10),(6, 11),       -- ML: Python, ML, AWS
(8, 12),(8, 11),(8, 13);       -- DevOps: Docker, AWS, Git

-- -------------------------------------------------------
-- Applications (student_id, job_id mapping)
-- student 1=Rahul(CSE,8.75), 2=Priya(CSE,9.10), 3=Amit(ECE,7.80)
-- student 4=Sneha(CSE,8.50), 5=Vikas(IT,7.20),  6=Anjali(CSE,9.30)
-- student 7=Rohit(ME,6.90),  8=Meera(ECE,8.20)
-- -------------------------------------------------------
INSERT INTO applications (student_id, job_id, status, applied_at) VALUES
(1, 1, 'interview_scheduled', '2026-10-15 10:00:00'),  -- Rahul → SE at TechNova
(1, 2, 'applied',             '2026-10-16 11:00:00'),  -- Rahul → FE Intern
(2, 1, 'selected',            '2026-10-14 09:00:00'),  -- Priya → SE at TechNova (selected)
(2, 6, 'applied',             '2026-10-20 14:00:00'),  -- Priya → ML Engineer
(3, 3, 'applied',             '2026-10-18 10:30:00'),  -- Amit → Backend Dev
(3, 4, 'interview_scheduled', '2026-10-19 09:00:00'),  -- Amit → Embedded Eng
(4, 1, 'applied',             '2026-10-20 15:00:00'),  -- Sneha → SE
(4, 3, 'rejected',            '2026-10-17 11:00:00'),  -- Sneha → Backend (rejected)
(5, 2, 'applied',             '2026-10-21 10:00:00'),  -- Vikas → FE Intern
(5, 8, 'applied',             '2026-10-22 09:00:00'),  -- Vikas → DevOps
(6, 6, 'selected',            '2026-10-15 08:00:00'),  -- Anjali → ML Engineer (selected)
(6, 1, 'applied',             '2026-10-16 10:00:00'),  -- Anjali → SE
(7, 7, 'applied',             '2026-10-20 12:00:00'),  -- Rohit → Mech Intern
(8, 5, 'interview_scheduled', '2026-10-18 10:00:00'),  -- Meera → Data Analyst
(8, 3, 'applied',             '2026-10-19 11:00:00');  -- Meera → Backend Dev

-- -------------------------------------------------------
-- Application Status History
-- -------------------------------------------------------
INSERT INTO application_status_history (application_id, old_status, new_status, changed_by, remarks) VALUES
(1, 'applied',            'interview_scheduled', 2, 'Shortlisted for technical interview'),
(3, 'applied',            'interview_scheduled', 2, 'Cleared aptitude round'),
(3, 'interview_scheduled','selected',            2, 'Cleared all rounds - SELECTED'),
(4, NULL,                 'applied',             4, 'Application submitted'),
(8, 'applied',            'rejected',            2, 'Did not meet technical requirements'),
(11,'applied',            'interview_scheduled', 2, 'Shortlisted for interview'),
(11,'interview_scheduled','selected',            2, 'Outstanding performance - SELECTED');

-- -------------------------------------------------------
-- Placement Records (auto-created by trigger, but seeding manually)
-- student_id 2 (Priya) → app 3 → company 1 (TechNova)
-- student_id 6 (Anjali) → app 11 → company 4 (DataBridge)
-- -------------------------------------------------------
INSERT INTO placement_records (student_id, company_id, application_id, designation, ctc_lpa, offer_status, selection_date, joining_date) VALUES
(2, 1, 3,  'Software Engineer',  8.50,  'accepted', '2026-10-25', '2027-07-01'),
(6, 4, 11, 'ML Engineer',        12.00, 'accepted', '2026-10-25', '2027-07-15');

-- Mark Priya and Anjali as placed
UPDATE students SET is_placed = 1 WHERE id IN (2, 6);

-- -------------------------------------------------------
-- Recruitment Drives
-- -------------------------------------------------------
INSERT INTO recruitment_drives (company_id, title, drive_date, venue) VALUES
(1, 'TechNova Campus Drive 2026',    '2026-10-20', 'Main Auditorium'),
(4, 'DataBridge Analytics Drive',    '2026-10-18', 'Seminar Hall A');

-- -------------------------------------------------------
-- Interview Rounds
-- -------------------------------------------------------
INSERT INTO interview_rounds (drive_id, round_number, round_type, description, round_date) VALUES
(1, 1, 'aptitude',   'Online aptitude and coding test',                '2026-10-20'),
(1, 2, 'technical',  'Data structures, algorithms, system design',     '2026-10-21'),
(1, 3, 'hr',         'HR discussion and offer rollout',                '2026-10-22'),
(2, 1, 'aptitude',   'Statistics, SQL, and Python test',               '2026-10-18'),
(2, 2, 'technical',  'ML concepts, case study discussion',             '2026-10-19');

-- -------------------------------------------------------
-- Round Results
-- -------------------------------------------------------
INSERT INTO round_results (round_id, student_id, result, score, feedback) VALUES
(1, 1, 'pass',    82.00, 'Good performance in aptitude'),
(1, 2, 'pass',    91.00, 'Excellent aptitude score'),
(1, 4, 'pass',    78.00, 'Cleared cutoff'),
(2, 1, 'pass',    75.00, 'Good DSA, needs to work on system design'),
(2, 2, 'pass',    88.00, 'Outstanding technical skills'),
(2, 4, 'fail',    55.00, 'Weak in system design concepts'),
(3, 2, 'pass',    NULL,  'Great communication, offer extended'),
(4, 6, 'pass',    94.00, 'Top scorer in batch'),
(4, 8, 'pass',    80.00, 'Good statistical knowledge'),
(5, 6, 'pass',    90.00, 'Deep ML knowledge, offer extended'),
(5, 8, 'pass',    72.00, 'Good conceptual understanding');

-- -------------------------------------------------------
-- Notifications
-- -------------------------------------------------------
INSERT INTO notifications (user_id, title, message, type, is_read) VALUES
(4, 'New Job Posted',         'TechNova Solutions posted Software Engineer role. Check your eligibility!', 'job',         0),
(4, 'Application Update',     'Your application for Software Engineer is shortlisted for interview.',     'application', 0),
(5, 'Application Selected',   'Congratulations! You are selected for Software Engineer at TechNova.',     'placement',   0),
(7, 'Offer Accepted',         'You have accepted the ML Engineer offer from DataBridge Analytics.',       'placement',   1),
(8, 'Interview Scheduled',    'Your interview for Embedded Systems Engineer is scheduled on Oct 21.',     'application', 0),
(9, 'Application Rejected',   'Your application for Backend Developer at InfyEdge was not shortlisted.',  'application', 1),
(2, 'New Job Posted',         'DataBridge Analytics posted ML Engineer role. Apply now!',                 'job',         1);

