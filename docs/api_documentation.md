# HostelFix AI REST API Documentation

## Base URL
`/api` (mounted on application server)

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Creates a new student, admin, or staff user account.
```json
// Request Body
{
  "email": "student@hostel.edu",
  "password": "Password123!",
  "full_name": "Arun Kumar",
  "role": "student",
  "hostel_block": "Block A",
  "room_number": "214"
}
```

### `POST /api/auth/login`
Authenticates credentials and returns a Bearer JWT token and user profile.
```json
// Response
{
  "access_token": "eyJhbGciOi...",
  "token_type": "bearer",
  "user": {
    "id": "usr-uuid-1",
    "email": "student@hostel.edu",
    "full_name": "Arun Kumar",
    "role": "student",
    "hostel_block": "Block A",
    "room_number": "214"
  }
}
```

### `GET /api/auth/me`
Retrieves current user profile from token.

---

## 2. Complaint Endpoints

### `POST /api/complaints`
Submits a complaint with automatic NLP classification, priority estimation, and safety hazard detection.
```json
// Request
{
  "title": "Continuous tap leakage under sink",
  "description": "The washbasin tap in room 214 has been leaking water since 8 AM and pooling on tiles.",
  "hostel_block": "Block A",
  "location_details": "Room 214 Bathroom"
}
```

### `GET /api/complaints/my`
Returns list of complaints submitted by the authenticated student.

### `GET /api/complaints/:id`
Retrieves full complaint details, prediction confidence breakdown, and status timeline.

### `POST /api/complaints/:id/feedback`
Allows students to submit satisfaction ratings (1-5 stars) and optionally request reopening of an inadequately resolved issue.

---

## 3. Administrator Endpoints

### `GET /api/admin/complaints`
Retrieves all hostel complaints with multi-criteria filtering:
- Query parameters: `category`, `priority`, `status`, `hostel_block`, `search`, `page`, `limit`.

### `PATCH /api/admin/complaints/:id`
Allows administrator to:
- Override category or priority.
- Reassign department.
- Update status to `in_progress`, `resolved`, or `rejected`.
- Add internal administrative resolution notes.

### `GET /api/admin/analytics`
Returns aggregate statistics:
- Total, pending, in-progress, resolved counts.
- Category distribution.
- Priority distribution.
- Monthly / weekly complaint trends.
- Department workload statistics.
- Average resolution time (hours).
- Hostel block complaint density heatmap.

### `GET /api/admin/export-csv`
Downloads complete complaints database as a CSV file for college reporting.

---

## 4. Maintenance Staff Endpoints

### `GET /api/staff/complaints`
Returns active tickets assigned to the logged-in technician's department.

### `PATCH /api/staff/complaints/:id/status`
Updates status (e.g., mark as `in_progress` upon arrival, `resolved` upon repair) with mandatory technician remarks.

---

## 5. Machine Learning Endpoints

### `POST /api/ml/predict`
Live text inference without submitting a ticket:
```json
{
  "text": "Ceiling fan making loud grinding noise and wobbling violently"
}
```

### `POST /api/ml/duplicate-check`
Runs TF-IDF cosine similarity to check if similar issues were recently filed for the same block.

### `GET /api/ml/metrics`
Returns current model comparison metrics, confusion matrices, and test accuracy.

### `POST /api/ml/retrain`
Accepts a newly uploaded CSV dataset, validates schema, retrains the models, and updates model version.
