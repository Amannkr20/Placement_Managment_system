# Entity-Relationship (ER) Diagram
## Student Placement Management System (DBMS Capstone)

The diagram below maps all **18 normalized entities (3NF)** and their referential integrity constraints.

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"
    DEPARTMENTS ||--o{ STUDENTS : "belongs to"
    DEPARTMENTS ||--o{ JOB_ELIGIBLE_DEPARTMENTS : "eligible for"
    USERS ||--o| STUDENTS : "profile"
    USERS ||--o| COMPANIES : "representative"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "performed by"
    USERS ||--o{ JOB_OPENINGS : "posted by"
    USERS ||--o{ APPLICATION_STATUS_HISTORY : "changed by"

    COMPANIES ||--o{ JOB_OPENINGS : "posts"
    COMPANIES ||--o{ RECRUITMENT_DRIVES : "hosts"
    COMPANIES ||--o{ PLACEMENT_RECORDS : "hires"

    SKILLS ||--o{ STUDENT_SKILLS : "acquired"
    STUDENTS ||--o{ STUDENT_SKILLS : "has"

    JOB_OPENINGS ||--o{ JOB_ELIGIBLE_DEPARTMENTS : "restricts"
    JOB_OPENINGS ||--o{ JOB_REQUIRED_SKILLS : "requires"
    SKILLS ||--o{ JOB_REQUIRED_SKILLS : "needed in"

    STUDENTS ||--o{ APPLICATIONS : "submits"
    JOB_OPENINGS ||--o{ APPLICATIONS : "receives"

    APPLICATIONS ||--o{ APPLICATION_STATUS_HISTORY : "tracks"
    APPLICATIONS ||--o| PLACEMENT_RECORDS : "creates on selection"
    STUDENTS ||--o{ PLACEMENT_RECORDS : "placed as"

    RECRUITMENT_DRIVES ||--o{ INTERVIEW_ROUNDS : "consists of"
    INTERVIEW_ROUNDS ||--o{ ROUND_RESULTS : "evaluates"
    STUDENTS ||--o{ ROUND_RESULTS : "participates in"

    ROLES {
        int id PK
        string name UK
        string description
    }

    USERS {
        int id PK
        string email UK
        string password_hash
        int role_id FK
        boolean is_active
        boolean is_approved
        timestamp created_at
    }

    DEPARTMENTS {
        int id PK
        string name UK
        string code UK
    }

    STUDENTS {
        int id PK
        int user_id FK,UK
        string enrollment_number UK
        string full_name
        string phone
        int department_id FK
        tinyint semester
        decimal cgpa
        string resume_path
        boolean is_eligible
        boolean is_placed
    }

    COMPANIES {
        int id PK
        int user_id FK,UK
        string name
        string industry
        string location
        string website
        text description
        boolean is_verified
    }

    JOB_OPENINGS {
        int id PK
        int company_id FK
        string title
        text description
        string location
        enum job_type
        decimal min_cgpa
        decimal salary_lpa
        date application_deadline
        enum status
        int posted_by FK
    }

    APPLICATIONS {
        int id PK
        int student_id FK
        int job_id FK
        enum status
        timestamp applied_at
    }

    PLACEMENT_RECORDS {
        int id PK
        int student_id FK
        int company_id FK
        int application_id FK,UK
        string designation
        decimal ctc_lpa
        enum offer_status
        date selection_date
        date joining_date
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        string title
        text message
        enum type
        boolean is_read
    }

    AUDIT_LOGS {
        bigint id PK
        int performed_by FK
        enum action
        string table_name
        int record_id
        text old_values
        text new_values
        timestamp performed_at
    }
```

---

## Key Relational Integrity Notes
1. **Many-to-Many Resolutions**:
   - `students` ↔ `skills` resolved by `student_skills`
   - `job_openings` ↔ `departments` resolved by `job_eligible_departments`
   - `job_openings` ↔ `skills` resolved by `job_required_skills`
2. **One-to-One Relationships**:
   - `users` (1:1) `students`
   - `applications` (1:1) `placement_records` (enforced via `UNIQUE (application_id)`)
3. **Duplicate Prevention**:
   - `applications` enforces `UNIQUE (student_id, job_id)` so no candidate can apply twice for the same vacancy.

