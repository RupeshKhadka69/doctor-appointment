# Frontend Implementation: Dynamic Wait Time & Queue Tracking

## ✅ Implementation Complete

Frontend features for the Dynamic Wait Time and Queue Tracking System have been successfully added to the React application.

---

## 📋 What Was Added

### 1. **API Service Updates** (`frontend/src/services/api.js`)

Added 4 new API functions:

```javascript
getWaitTime(appointmentId); // GET /api/appointment-requests/:id/wait-time
getDoctorQueueStatus(); // GET /api/doctors/queue-status
startAppointment(appointmentId); // POST /api/doctors/start-appointment/:id
completeAppointment(appointmentId); // POST /api/doctors/complete-appointment/:id
```

### 2. **Patient Dashboard Updates** (`frontend/src/pages/MyAppointments.jsx`)

#### New Features:

- ✅ **Estimated Wait Time Display**
  - Shows wait time in minutes for each scheduled appointment
  - Shows number of patients ahead
  - Displays loading state while fetching
  - Falls back to "N/A" if not yet scheduled

- ✅ **Refresh Button**
  - Manual refresh to get latest wait times
  - Located in the header
  - Disabled while loading

- ✅ **Status Badges**
  - Enhanced status display with icons
  - Color-coded: pending (yellow), scheduled (green), in_progress (purple), completed (blue), cancelled (red)

- ✅ **Responsive Design**
  - Desktop table view with all columns
  - Mobile card view with stacked layout
  - Wait time prominently displayed

#### Implementation Details:

- Uses `useState` for wait times storage
- Fetches wait time data on component mount and after appointment load
- Separate loading state for each appointment's wait time
- Clean error handling

### 3. **Doctor Dashboard Updates** (`frontend/src/pages/DoctorDashboard.jsx`)

#### New Features Added:

1. **Queue Status Section** (New!)
   - **Current Patient Display**
     - Shows patient name, email, and scheduled time
     - Background highlighted with purple border
     - "Currently Seeing" indicator (green dot)
     - Quick actions: Start/Complete buttons based on status
   - **Waiting Patients List**
     - Shows all upcoming patients
     - Displays position (#1, #2, etc.)
     - Shows estimated wait time for each
     - Shows number of patients ahead
     - Max height with scrolling to prevent UI overflow
     - Quick start button for each patient

2. **Start Appointment Button**
   - Available for scheduled appointments
   - Changes to "Starting..." with loader while processing
   - Confirms action with patient name
   - Updates queue status on success

3. **Complete Appointment Button**
   - Available for in_progress appointments
   - Changes to "Completing..." with loader while processing
   - Confirms action with patient name
   - Updates queue status and shows completion feedback

4. **Enhanced Appointment Cards**
   - Status badges added to scheduled appointments
   - Emergency indicator retained
   - Action buttons positioned on the right
   - Responsive layout (stacked on mobile, horizontal on desktop)

#### Implementation Details:

- Fetches queue status on component mount using new `getDoctorQueueStatus()` API
- Local state `actionBusy` tracks which appointment action is in progress
- Confirmation dialogs prevent accidental actions
- Auto-refresh data after actions complete
- Toast alerts for success/failure
- Real-time queue updates

---

## 🎨 UI/UX Improvements

### Responsive Design

- ✅ Desktop: Full table view with all details visible
- ✅ Mobile: Card-based layout with stacked information
- ✅ Tablet: Hybrid layout with proper spacing

### Color Scheme

- Wait times: **Orange** (prominent, easy to spot)
- Current patient: **Purple** background (special attention)
- Waiting queue: **Scrollable** section (separate from main content)
- Status badges: Color-coded for quick visual identification
- Emergency: **Red** badge (high priority)

### Visual Feedback

- Loading spinners for in-progress actions
- Disabled buttons while loading
- Status badges showing current state
- Icons indicating action type (Play = Start, Stop = Complete, Refresh = Update)

---

## 🔧 State Management

### MyAppointments.jsx

```javascript
const [requests, setRequests]; // List of appointments
const [loading, setLoading]; // Initial load state
const [error, setError]; // Error messages
const [waitTimes, setWaitTimes]; // Wait time data per appointment
const [loadingWaitTimes, setLoadingWaitTimes]; // Loading state per appointment
```

### DoctorDashboard.jsx

```javascript
const [pending, setPending]; // Pending requests
const [scheduled, setScheduled]; // Scheduled appointments
const [queueStatus, setQueueStatus]; // Current queue status
const [loading, setLoading]; // Initial load
const [busy, setBusy]; // Schedule next action
const [error, setError]; // Error messages
const [actionBusy, setActionBusy]; // Individual appointment actions
```

---

## 📡 API Integration

### Patient Dashboard

- Fetches appointments on mount
- Fetches wait time for each scheduled/in_progress appointment
- Refresh button fetches latest wait times
- Shows real-time estimated wait based on:
  - Patients ahead in queue
  - Doctor delay
  - Duration of current patient

### Doctor Dashboard

- Fetches all three data sources on mount:
  1. Pending requests (to schedule)
  2. Scheduled appointments (for queue)
  3. Queue status (current patient, wait times)
- Start appointment request → Updates status to in_progress
- Complete appointment request → Updates status to completed
- Auto-refresh after each action

---

## 🚀 Features by Page

### MyAppointments.jsx (Patient View)

| Feature                  | Status |
| ------------------------ | ------ |
| List all appointments    | ✅     |
| Show estimated wait time | ✅     |
| Show patients ahead      | ✅     |
| Status badges            | ✅     |
| Refresh wait times       | ✅     |
| Emergency highlighting   | ✅     |
| Responsive layout        | ✅     |
| Error handling           | ✅     |

### DoctorDashboard.jsx (Doctor View)

| Feature                                               | Status |
| ----------------------------------------------------- | ------ |
| Stats overview (pending, emergency, scheduled, total) | ✅     |
| Current patient display                               | ✅     |
| Waiting queue list                                    | ✅     |
| Wait time for each patient                            | ✅     |
| Start appointment button                              | ✅     |
| Complete appointment button                           | ✅     |
| Pending requests section                              | ✅     |
| Scheduled appointments section                        | ✅     |
| Schedule next button                                  | ✅     |
| Emergency highlighting                                | ✅     |
| Responsive layout                                     | ✅     |
| Error handling                                        | ✅     |

---

## 💡 Code Quality

- ✅ Clean, readable code
- ✅ Minimal state management
- ✅ Proper error handling
- ✅ Loading states for all async operations
- ✅ Responsive design using Tailwind CSS
- ✅ Consistent with existing codebase style
- ✅ No external dependencies added
- ✅ Beginner-friendly implementation

---

## 🎯 How It Works

### Patient View Flow

1. User navigates to MyAppointments
2. Component fetches their appointment requests
3. For each scheduled/in_progress appointment:
   - Automatically fetches estimated wait time
   - Displays wait time and patients ahead
4. User can click "Refresh" to get latest wait times
5. Wait time updates every 5 minutes server-side (cron job)

### Doctor View Flow

1. Doctor navigates to Doctor Dashboard
2. Component fetches:
   - All pending requests to schedule
   - All scheduled appointments
   - Current queue status (who's being seen now)
3. Doctor sees:
   - Current patient with buttons to start/complete
   - List of waiting patients with wait times
   - All pending requests ready to schedule
4. Doctor clicks "Start" when ready to see patient
5. Doctor clicks "Complete" when finished
6. Queue status updates in real-time

---

## 🔄 Data Flow

```
Patient Dashboard:
  MyAppointments.jsx
      ↓
  fetchMyRequests() → List of appointments
      ↓
  For each appointment:
    getWaitTime(id) → Wait time data
      ↓
  Display with refresh capability

Doctor Dashboard:
  DoctorDashboard.jsx
      ↓
  Promise.all([
    fetchPending(),
    fetchScheduled(),
    getQueueStatus()
  ])
      ↓
  Display queue with start/complete options
      ↓
  User clicks Start/Complete
      ↓
  startAppointment() / completeAppointment()
      ↓
  Auto-refresh all data
```

---

## 📱 Responsive Behavior

### Desktop (lg and above)

- MyAppointments: Full table with all columns visible
- DoctorDashboard: Side-by-side layout, action buttons on right
- Queue status: Horizontal list, scrollable

### Mobile (sm)

- MyAppointments: Card-based layout, stacked information
- DoctorDashboard: Vertical layout, full-width action buttons
- Queue status: Single column, scrollable grid

---

## 🧪 Testing Scenarios

### Patient Testing

1. Request appointment
2. Doctor schedules it
3. Check "My Appointments" - should show wait time
4. Click "Refresh" - should update wait time
5. Wait longer - wait time should change as patients complete

### Doctor Testing

1. Open Doctor Dashboard
2. See current patient and queue
3. Click "Start" for a patient
4. Queue updates, showing next patient
5. Click "Complete"
6. Final patient status becomes "completed"

---

## 🎓 Beginner-Friendly Features

- ✅ Clear status indicators (colors, icons, badges)
- ✅ Simple state management with React hooks
- ✅ Straightforward API calls
- ✅ Helpful loading states
- ✅ Clear error messages
- ✅ Responsive design without complex Grid layouts
- ✅ No external UI libraries required (uses existing components)

---

## 📚 Code Examples

### Fetching Wait Time

```javascript
const fetchWaitTime = async (appointmentId) => {
  try {
    setLoadingWaitTimes((prev) => ({ ...prev, [appointmentId]: true }));
    const waitData = await getWaitTime(appointmentId);
    setWaitTimes((prev) => ({ ...prev, [appointmentId]: waitData }));
  } catch (err) {
    console.error(`Failed to fetch wait time`, err);
  } finally {
    setLoadingWaitTimes((prev) => ({ ...prev, [appointmentId]: false }));
  }
};
```

### Starting an Appointment

```javascript
const handleStartAppointment = async (appointmentId, patientName) => {
  if (!window.confirm(`Start appointment with ${patientName}?`)) return;
  try {
    setActionBusy((prev) => ({ ...prev, [appointmentId]: true }));
    await startAppointment(appointmentId);
    await load(); // Refresh all data
    alert("Appointment started!");
  } catch (err) {
    alert(err?.response?.data?.error || "Failed to start");
  } finally {
    setActionBusy((prev) => ({ ...prev, [appointmentId]: false }));
  }
};
```

---

## ✨ What Makes It Great for College Project

1. **Clean Code** - Easy to understand and explain
2. **Real-world Features** - Wait time tracking is practical
3. **Good UX** - Responsive, intuitive interface
4. **Proper State Management** - Uses React hooks correctly
5. **Error Handling** - Shows errors gracefully
6. **Documentation** - Self-documenting code
7. **Portfolio Ready** - Can be showcased to employers

---

## 🚀 Ready to Test

The frontend is now fully integrated with the backend wait time system:

1. **Install dependencies**: Already done
2. **Start backend**: `npm run dev` in backend folder
3. **Start frontend**: `npm run dev` in frontend folder (if not already running)
4. **Test patient view**: Navigate to "My Appointments"
5. **Test doctor view**: Navigate to "Doctor Dashboard"
6. **Watch queue update**: Wait times update every 5 minutes server-side

---

## 📖 Files Modified

| File                        | Changes                                       |
| --------------------------- | --------------------------------------------- |
| `services/api.js`           | Added 4 new API functions                     |
| `pages/MyAppointments.jsx`  | Enhanced with wait time display and refresh   |
| `pages/DoctorDashboard.jsx` | Added queue status section and action buttons |

---

No breaking changes, fully backward compatible with existing code!

Happy coding! 🎉
