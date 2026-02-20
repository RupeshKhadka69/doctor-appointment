# Dynamic Wait Time and Queue Tracking System

## Overview

A minimal yet effective wait time prediction and queue management system for the doctor appointment scheduler. This system tracks patient queues, predicts wait times, and provides real-time notifications to keep patients informed.

## Architecture

### Database Models

#### AppointmentRequest (Updated)

```javascript
{
  // ... existing fields ...
  status: "pending" | "scheduled" | "in_progress" | "completed",
  scheduledAt: Date,
  scheduledEnd: Date,
  actualStartTime: Date,  // NEW: when doctor starts seeing patient
  actualEndTime: Date,    // NEW: when doctor finishes with patient
}
```

#### User (Updated)

```javascript
{
  // ... existing fields ...
  notifications: [
    {
      message: String,
      type: "info" | "warning" | "alert",
      appointmentId: ObjectId,
      read: Boolean,
      createdAt: Date,
    },
  ];
}
```

## Core Utilities

### 1. Wait Time Calculator (`utils/waitTime.js`)

**Function: `calculateWaitTime(appointmentId)`**

Calculates estimated wait time for a patient in the queue.

Algorithm (O(n) complexity):

1. Get today's scheduled appointments for the doctor
2. Find current patient's position in queue
3. Sum duration of all patients ahead who aren't completed
4. Add estimated doctor delay
5. Return estimated wait time in minutes

**Returns:**

```javascript
{
  estimatedWaitTime: Number,  // minutes
  doctorDelay: Number,         // minutes
  patientsAhead: Number
}
```

**Function: `getDoctorQueueStatus(doctorId)`**

Gets complete queue view for a doctor.

**Returns:**

```javascript
{
  currentPatient: { /* appointment details with wait time */ },
  allAppointments: [
    {
      _id: ObjectId,
      patientName: String,
      patientEmail: String,
      scheduledAt: Date,
      scheduledEnd: Date,
      status: String,
      estimatedWaitTime: Number,
      doctorDelay: Number,
      patientsAhead: Number
    }
  ]
}
```

### 2. Notifications (`utils/notifications.js`)

**Function: `createNotification(userId, message, type, appointmentId)`**

- Creates and saves notification for user
- Types: "info", "warning", "alert"

**Function: `markNotificationAsRead(userId, notificationId)`**

- Marks a notification as read

**Function: `getUnreadNotifications(userId)`**

- Retrieves unread notifications sorted by newest first

**Function: `clearOldNotifications(userId, daysToKeep)`**

- Removes notifications older than specified days (default: 30)

### 3. Monitoring Service (`utils/monitoring.js`)

Runs periodic cron jobs (requires node-cron):

#### Wait Time Monitoring (every 5 minutes)

Checks all scheduled and in-progress appointments and triggers notifications:

- **Wait time increase > 15 min**: Notifies patient
- **Appointment in ~10 min**: Reminder notification
- **Doctor delay > 45 min**: Alert notification

#### Cleanup (daily at 2 AM)

Removes completed appointments > 7 days old from tracking

#### Notification Cleanup (weekly, Monday 3 AM)

Removes notifications > 30 days old from user records

## API Endpoints

### Doctor Workflow Endpoints

#### Start Appointment

```
POST /api/doctors/start-appointment/:appointmentId
```

- Doctor role only (verifies ownership)
- Sets status to "in_progress"
- Records actualStartTime

**Response:**

```javascript
{
  /* updated appointment */
}
```

#### Complete Appointment

```
POST /api/doctors/complete-appointment/:appointmentId
```

- Doctor role only (verifies ownership)
- Sets status to "completed"
- Records actualEndTime and completedAt

**Response:**

```javascript
{
  /* updated appointment */
}
```

#### Get Queue Status

```
GET /api/doctors/queue-status
```

- Doctor role only
- Returns today's queue with wait times for each patient

**Response:**

```javascript
{
  currentPatient: { /* appointment */ },
  allAppointments: [ /* array of appointments */ ]
}
```

### Wait Time Endpoints

#### Get Wait Time for Appointment

```
GET /api/appointment-requests/:id/wait-time
```

- Authenticated users
- Returns estimated wait for a specific appointment

**Response:**

```javascript
{
  estimatedWaitTime: 25,    // minutes
  doctorDelay: 5,           // minutes
  patientsAhead: 2
}
```

### Notification Endpoints (via User routes)

Can be added to user routes as needed:

- GET /api/users/notifications - Get unread notifications
- PATCH /api/users/notifications/:id/read - Mark notification as read

## Notification Triggers

The system automatically creates notifications when:

| Trigger                     | Type    | Message                                                               |
| --------------------------- | ------- | --------------------------------------------------------------------- |
| Wait time increases >15 min | warning | "Your appointment wait time has increased to approximately X minutes" |
| Appointment in ~10 minutes  | info    | "Your appointment with Dr. X is starting in about 10 minutes"         |
| Doctor delay >45 minutes    | alert   | "Doctor is running X minutes behind schedule"                         |

## Usage Example

### Doctor Starting an Appointment

```bash
POST /api/doctors/start-appointment/507f1f77bcf86cd799439011
Authorization: Bearer {token}
```

### Checking Queue Status

```bash
GET /api/doctors/queue-status
Authorization: Bearer {token}
```

Response shows all patients for the day with their wait times.

### Patient Check Wait Time

```bash
GET /api/appointment-requests/507f1f77bcf86cd799439011/wait-time
Authorization: Bearer {token}
```

## Algorithm Complexity

- **calculateWaitTime()**: O(n) where n = appointments for doctor that day
- **getDoctorQueueStatus()**: O(n²) due to calculating wait time for each appointment
- **Cron jobs**: Run every 5 minutes, efficient enough for typical clinic load

## Simple & Clean Code

- All functions are under 150 lines
- Single responsibility principle
- Clear variable names and comments
- No complex data structures
- Easy to test and modify

## Installation

```bash
cd backend
npm install
```

This installs `node-cron` (already added to package.json).

## Starting the Server

Monitoring automatically starts when MongoDB connects:

```bash
npm run dev
```

Console output:

```
Connected to MongoDB
[Cron] Wait time monitoring service started
[Cron] Cleanup monitoring service started
[Cron] Notification cleanup service started
[Cron] All monitoring services initialized
Server running on port 5000
```

## Testing with curl

### Start appointment

```bash
curl -X POST http://localhost:5000/api/doctors/start-appointment/APPOINTMENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### Complete appointment

```bash
curl -X POST http://localhost:5000/api/doctors/complete-appointment/APPOINTMENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### Get doctor's queue

```bash
curl http://localhost:5000/api/doctors/queue-status \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Check wait time

```bash
curl http://localhost:5000/api/appointment-requests/APPOINTMENT_ID/wait-time \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Integration with Frontend

The frontend can:

1. **Call wait time endpoint** in appointment detail view
2. **Poll queue-status endpoint** for doctor dashboard
3. **Display notifications** from user's notification array
4. **Show estimated wait** prominently to patients

## Future Enhancements

- Machine learning for doctor delay prediction
- WebSocket for real-time wait time updates
- SMS/Email notifications
- Waiting room display screens
- Historical wait time analytics
- Doctor performance metrics
