# HostelFix AI Database Entity-Relationship (ER) Specification

## 1. Relational Schema Summary

The database is designed with standard 3NF relational normalization to ensure referential integrity, auditing, and role-based data isolation.

```
+--------------------+        1:N         +------------------------------+
|       users        |------------------->|          complaints          |
|--------------------|                    |------------------------------|
| id (PK, UUID)      |                    | id (PK, UUID)                |
| email (Unique)     |                    | reference_id (Unique)        |
| password_hash      |                    | title                        |
| full_name          |                    | description                  |
| role (Enum)        |                    | hostel_block                 |
| hostel_block       |                    | location_details             |
| room_number        |                    | student_id (FK -> users.id)  |
| department         |                    | category_id (FK)             |
| created_at         |                    | predicted_category           |
| updated_at         |                    | category_confidence          |
+--------------------+                    | priority (Enum)              |
          |                               | predicted_priority           |
          | 1:N                           | priority_confidence          |
          v                               | department_id (FK)           |
+--------------------+                    | status (Enum)                |
|     audit_logs     |                    | safety_alert (Boolean)       |
|--------------------|                    | safety_hazard_type           |
| id (PK)            |                    | created_at                   |
| user_id (FK)       |                    | updated_at                   |
| action             |                    | resolved_at                  |
| entity_id          |                    | resolution_time_hours        |
| timestamp          |                    +------------------------------+
+--------------------+                               |             |
                                                     | 1:N         | 1:1
                                                     v             v
                              +----------------------------+  +----------------------------+
                              |  complaint_status_history  |  |     complaint_feedback     |
                              |----------------------------|  |----------------------------|
                              | id (PK, UUID)              |  | id (PK, UUID)              |
                              | complaint_id (FK)          |  | complaint_id (FK, Unique)  |
                              | changed_by_id (FK -> users)|  | student_id (FK -> users)   |
                              | old_status                 |  | rating (1-5)               |
                              | new_status                 |  | comments                   |
                              | remarks                    |  | is_reopened (Boolean)      |
                              | timestamp                  |  | created_at                 |
                              +----------------------------+  +----------------------------+
```

---

## 2. Table Definitions & Constraints

### `users`
- `id`: VARCHAR(36) PRIMARY KEY
- `email`: VARCHAR(255) UNIQUE NOT NULL (Index)
- `password_hash`: VARCHAR(255) NOT NULL
- `full_name`: VARCHAR(100) NOT NULL
- `role`: ENUM('student', 'admin', 'staff') NOT NULL
- `hostel_block`: VARCHAR(50) NULL
- `room_number`: VARCHAR(20) NULL
- `department`: VARCHAR(100) NULL (For maintenance technicians)
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

### `complaints`
- `id`: VARCHAR(36) PRIMARY KEY
- `reference_id`: VARCHAR(20) UNIQUE NOT NULL (Indexed, e.g. `HF-1042`)
- `title`: VARCHAR(200) NOT NULL
- `description`: TEXT NOT NULL
- `hostel_block`: VARCHAR(50) NOT NULL (Indexed)
- `location_details`: VARCHAR(100) NULL
- `student_id`: VARCHAR(36) NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE
- `category`: VARCHAR(50) NOT NULL
- `predicted_category`: VARCHAR(50) NOT NULL
- `category_confidence`: FLOAT NOT NULL
- `priority`: ENUM('Low', 'Medium', 'High') NOT NULL (Indexed)
- `predicted_priority`: VARCHAR(20) NOT NULL
- `priority_confidence`: FLOAT NOT NULL
- `department`: VARCHAR(100) NOT NULL
- `status`: ENUM('pending', 'in_progress', 'resolved', 'rejected') DEFAULT 'pending' (Indexed)
- `safety_alert`: BOOLEAN DEFAULT FALSE
- `safety_hazard_type`: VARCHAR(50) NULL
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP (Indexed)
- `resolved_at`: TIMESTAMP NULL
- `resolution_time_hours`: FLOAT NULL

### `model_versions`
- `id`: VARCHAR(36) PRIMARY KEY
- `version_tag`: VARCHAR(50) NOT NULL
- `algorithm`: VARCHAR(100) NOT NULL
- `accuracy`: FLOAT NOT NULL
- `macro_f1`: FLOAT NOT NULL
- `trained_samples`: INTEGER NOT NULL
- `is_active`: BOOLEAN DEFAULT TRUE
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
