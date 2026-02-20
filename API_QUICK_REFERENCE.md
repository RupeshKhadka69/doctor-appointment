# API Quick Reference: Wait Time System

## Doctor Workflow Endpoints

### 1. Start Patient Appointment

```
POST /api/doctors/start-appointment/:appointmentId
Authorization: Bearer {doctor-token}
Content-Type: application/json

Success (200):
{
  "_id": "...",
  "status": "in_progress",
  "actualStartTime": "2026-02-20T10:05:00Z",
  ...
}

Error (400): "Appointment is not in scheduled status"
Error (403): "Not authorized to modify this appointment"
Error (404): "Appointment not found"
```

### 2. Complete Patient Appointment

```
POST /api/doctors/complete-appointment/:appointmentId
Authorization: Bearer {doctor-token}
Content-Type: application/json

Success (200):
{
  "_id": "...",
  "status": "completed",
  "actualStartTime": "2026-02-20T10:05:00Z",
  "actualEndTime": "2026-02-20T10:30:00Z",
  "completedAt": "2026-02-20T10:30:00Z",
  ...
}

Error (400): "Appointment is not in progress"
Error (403): "Not authorized to modify this appointment"
Error (404): "Appointment not found"
```

### 3. Get Doctor's Queue Status

```
GET /api/doctors/queue-status
Authorization: Bearer {doctor-token}

Success (200):
{
  "currentPatient": {
    "_id": "507f...",
    "patientName": "John Doe",
    "patientEmail": "john@example.com",
    "scheduledAt": "2026-02-20T10:00:00Z",
    "scheduledEnd": "2026-02-20T10:30:00Z",
    "actualStartTime": "2026-02-20T10:05:00Z",
    "actualEndTime": null,
    "status": "in_progress",
    "estimatedWaitTime": null,
    "doctorDelay": 0,
    "patientsAhead": 0
  },
  "allAppointments": [
    {
      "_id": "507f...",
      "patientName": "John Doe",
      "patientEmail": "john@example.com",
      "scheduledAt": "2026-02-20T10:00:00Z",
      "scheduledEnd": "2026-02-20T10:30:00Z",
      "actualStartTime": "2026-02-20T10:05:00Z",
      "actualEndTime": null,
      "status": "in_progress",
      "estimatedWaitTime": null,
      "doctorDelay": 0,
      "patientsAhead": 0
    },
    {
      "_id": "507f...",
      "patientName": "Jane Smith",
      "patientEmail": "jane@example.com",
      "scheduledAt": "2026-02-20T10:30:00Z",
      "scheduledEnd": "2026-02-20T11:00:00Z",
      "actualStartTime": null,
      "actualEndTime": null,
      "status": "scheduled",
      "estimatedWaitTime": 5,
      "doctorDelay": 0,
      "patientsAhead": 1
    }
  ]
}

Error (404): "Doctor profile not found"
Error (500): "Server error"
```

---

## Wait Time Endpoints

### 4. Get Appointment Wait Time

```
GET /api/appointment-requests/:appointmentId/wait-time
Authorization: Bearer {any authenticated user}
Content-Type: application/json

Success (200):
{
  "estimatedWaitTime": 25,
  "doctorDelay": 5,
  "patientsAhead": 2
}

OR (if not yet scheduled):
{
  "estimatedWaitTime": null,
  "doctorDelay": 0,
  "patientsAhead": 0,
  "message": "Appointment not yet scheduled"
}

Error (500): "Server error"
```

---

## Status Transitions

### Appointment Status Flow

```
pending
  ↓ (doctor schedules)
scheduled
  ↓ (doctor starts)
in_progress
  ↓ (doctor completes)
completed
```

OR at any point:

```
cancelled (existing flow)
```

---

## Notification System

### Automatic Notifications (No API calls needed)

System creates notifications automatically every 5 minutes:

| Trigger                     | Status        | Type    | Message                                                               |
| --------------------------- | ------------- | ------- | --------------------------------------------------------------------- |
| Wait time increases >15 min | Any scheduled | warning | "Your appointment wait time has increased to approximately X minutes" |
| Appointment in ~10 minutes  | Scheduled     | info    | "Your appointment with Dr. X is starting in about 10 minutes"         |
| Doctor running >45 min late | Any scheduled | alert   | "Doctor is running X minutes behind schedule"                         |

### Retrieve Notifications

(Add this endpoint to your user routes):

```
GET /api/users/notifications
Authorization: Bearer {patient-token}

Response: user.notifications array (filtered for that user)
```

### Mark Notification as Read

(Add this endpoint to your user routes):

```
PATCH /api/users/notifications/:notificationId/read
Authorization: Bearer {patient-token}

Response: { success: true }
```

---

## Example Workflow

### Step 1: Doctor Views Queue

```bash
curl -X GET "http://localhost:5000/api/doctors/queue-status" \
  -H "Authorization: Bearer doctor_token"
```

Response shows John Doe is next (scheduled), Jane Smith is 2nd.

### Step 2: Doctor Starts with John Doe

```bash
curl -X POST "http://localhost:5000/api/doctors/start-appointment/john_appointment_id" \
  -H "Authorization: Bearer doctor_token" \
  -H "Content-Type: application/json"
```

John's appointment now shows status="in_progress", actualStartTime is recorded.

### Step 3: Jane Smith Checks Wait Time

```bash
curl -X GET "http://localhost:5000/api/appointment-requests/jane_appointment_id/wait-time" \
  -H "Authorization: Bearer jane_token"
```

Response: `{ estimatedWaitTime: 25, doctorDelay: 0, patientsAhead: 1 }`

### Step 4: Notification System

- Cron job runs every 5 minutes
- Checks Jane's wait time
- If wait increased >15 min or delay >45 min, creates notification
- If appointment starts in ~10 min, creates reminder

### Step 5: Doctor Completes with John Doe

```bash
curl -X POST "http://localhost:5000/api/doctors/complete-appointment/john_appointment_id" \
  -H "Authorization: Bearer doctor_token" \
  -H "Content-Type: application/json"
```

John's status now="completed", actualEndTime is recorded.

### Step 6: Doctor Starts with Jane Smith

```bash
curl -X POST "http://localhost:5000/api/doctors/start-appointment/jane_appointment_id" \
  -H "Authorization: Bearer doctor_token" \
  -H "Content-Type: application/json"
```

Jane's appointment now in_progress.

---

## Error Handling

All endpoints return appropriate HTTP status codes:

| Code | Meaning      | Example                               |
| ---- | ------------ | ------------------------------------- |
| 200  | Success      | Data returned                         |
| 400  | Bad Request  | Invalid status for operation          |
| 401  | Unauthorized | Missing or invalid token              |
| 403  | Forbidden    | Not authorized (wrong role/ownership) |
| 404  | Not Found    | Resource doesn't exist                |
| 500  | Server Error | Unexpected error                      |

All error responses follow format:

```json
{ "error": "descriptive message", "details": "..." }
```

---

## Rate Limiting Notes

- No rate limiting implemented (suitable for college project)
- Cron jobs run every 5 minutes (low overhead)
- Consider adding rate limiting in production

---

## Testing Commands

### Test as Doctor User

1. **Login**

```bash
curl -X POST "http://localhost:5000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@example.com","password":"password"}'
```

Save token from response.

2. **Start appointment**

```bash
curl -X POST "http://localhost:5000/api/doctors/start-appointment/APPOINTMENT_ID" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json"
```

3. **Check queue**

```bash
curl "http://localhost:5000/api/doctors/queue-status" \
  -H "Authorization: Bearer {token}"
```

4. **Complete appointment**

```bash
curl -X POST "http://localhost:5000/api/doctors/complete-appointment/APPOINTMENT_ID" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json"
```

### Test as Patient User

1. **Login**

```bash
curl -X POST "http://localhost:5000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"patient@example.com","password":"password"}'
```

2. **Check wait time**

```bash
curl "http://localhost:5000/api/appointment-requests/APPOINTMENT_ID/wait-time" \
  -H "Authorization: Bearer {token}"
```

---

## Integration Checklist

- [x] Models updated
- [x] Utilities created
- [x] Controllers modified
- [x] Routes configured
- [x] Monitoring enabled
- [ ] Frontend integration (optional)
- [ ] User notification endpoints (optional)
- [ ] Documentation (done!)

---

## Key Implementation Details

### Wait Time Algorithm

```
1. Get all appointments for doctor today sorted by scheduledAt
2. Find current patient position
3. Sum duration of patients ahead who aren't completed
4. Add doctor's observed/estimated delay
5. Return total as estimated wait time
```

### Doctor Delay Calculation

```
For completed patients:
  actual_duration - scheduled_duration = delay

Average delay ≈ estimated for current patients

Fallback: 5 minutes default if no history
```

### Notification Logic

```
Every 5 minutes:
  For each scheduled appointment:
    calcWaitTime()
    if waitTime > previousWaitTime + 15 min → warning
    if appointment starts in 8-12 min → info
    if doctorDelay > 45 min → alert
```

---

## Support

For questions on specific logic:

1. Check `WAIT_TIME_SYSTEM.md` for full documentation
2. Check `IMPLEMENTATION_GUIDE.md` for examples
3. Review code comments in `utils/*.js`
4. Check controller method documentation

Good luck! 🚀
