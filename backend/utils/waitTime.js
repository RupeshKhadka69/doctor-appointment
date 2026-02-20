const AppointmentRequest = require("../models/AppointmentRequest");
const Doctor = require("../models/Doctor");

// DOCTOR_DELAY_MINUTES: default assumption for how much a doctor is typically running behind
// Can be updated based on actual data if needed
const DOCTOR_DELAY_MINUTES = 5;

/**
 * Calculate estimated wait time for a patient in queue
 * @param {string} appointmentId - The appointment request ID
 * @returns {Promise<object>} - { estimatedWaitTime, doctorDelay, patientsAhead }
 */
async function calculateWaitTime(appointmentId) {
  try {
    // Get the appointment request
    const appointment =
      await AppointmentRequest.findById(appointmentId).populate("doctor");

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    // If not scheduled yet, wait time is unknown
    if (!appointment.scheduledAt || appointment.status === "pending") {
      return {
        estimatedWaitTime: null,
        doctorDelay: 0,
        patientsAhead: 0,
        message: "Appointment not yet scheduled",
      };
    }

    const doctorId = appointment.doctor._id;
    const appointmentDate = new Date(appointment.scheduledAt);
    const dayStart = new Date(appointmentDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    // Get all scheduled appointments for this doctor today
    const todaysAppointments = await AppointmentRequest.find({
      doctor: doctorId,
      status: { $in: ["scheduled", "in_progress", "completed"] },
      scheduledAt: { $gte: dayStart, $lt: dayEnd },
    }).sort({ scheduledAt: 1 });

    // Find current patient position
    let currentIndex = -1;
    let patientsAhead = 0;
    let totalWaitTime = 0;

    for (let i = 0; i < todaysAppointments.length; i++) {
      const app = todaysAppointments[i];

      if (app._id.toString() === appointmentId) {
        currentIndex = i;
        break;
      }

      // Count patients ahead who are not yet completed
      if (app.status !== "completed") {
        patientsAhead++;
      }

      // Add duration of patients ahead
      if (app.scheduledAt && app.scheduledEnd) {
        const duration = (app.scheduledEnd - app.scheduledAt) / (1000 * 60);
        totalWaitTime += duration;
      }
    }

    if (currentIndex === -1) {
      return {
        estimatedWaitTime: null,
        doctorDelay: 0,
        patientsAhead: 0,
        message: "Appointment not found in doctor's schedule",
      };
    }

    // Check if appointment is in progress or completed, has actual start time
    let doctorDelay = 0;
    if (
      appointment.status === "in_progress" ||
      appointment.status === "completed"
    ) {
      // Doctor is already seeing this patient or is past them
      if (appointment.actualStartTime) {
        const scheduledStart = new Date(appointment.scheduledAt);
        const actualStart = new Date(appointment.actualStartTime);
        doctorDelay = Math.max(0, (actualStart - scheduledStart) / (1000 * 60));
      }
    } else {
      // For scheduled appointments, estimate doctor delay from previous patients
      // Look at patients before current one who have been completed
      let observedDelay = 0;
      let completedCount = 0;

      for (let i = 0; i < currentIndex; i++) {
        const prevApp = todaysAppointments[i];
        if (
          prevApp.status === "completed" &&
          prevApp.actualStartTime &&
          prevApp.actualEndTime
        ) {
          const scheduledDuration =
            (prevApp.scheduledEnd - prevApp.scheduledAt) / (1000 * 60);
          const actualDuration =
            (prevApp.actualEndTime - prevApp.actualStartTime) / (1000 * 60);
          if (actualDuration > scheduledDuration) {
            observedDelay += actualDuration - scheduledDuration;
            completedCount++;
          }
        }
      }

      // Use observed delay or default
      if (completedCount > 0) {
        doctorDelay = Math.round(observedDelay / completedCount);
      } else {
        doctorDelay = DOCTOR_DELAY_MINUTES;
      }
    }

    const estimatedWaitTime = Math.max(0, totalWaitTime + doctorDelay);

    return {
      estimatedWaitTime: Math.round(estimatedWaitTime),
      doctorDelay: Math.round(doctorDelay),
      patientsAhead,
    };
  } catch (err) {
    console.error("Error calculating wait time:", err);
    throw err;
  }
}

/**
 * Get queue status for a doctor (all appointments for today with wait times)
 * @param {string} doctorId - The doctor ID
 * @returns {Promise<object>} - { currentPatient, allAppointments: [{...}, ...] }
 */
async function getDoctorQueueStatus(doctorId) {
  try {
    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    // Get all scheduled appointments for this doctor today
    const todaysAppointments = await AppointmentRequest.find({
      doctor: doctorId,
      status: { $in: ["scheduled", "in_progress", "completed"] },
      scheduledAt: { $gte: dayStart, $lt: dayEnd },
    })
      .populate("patient", "name email")
      .sort({ scheduledAt: 1 });

    // Find current patient (in_progress or the next scheduled one)
    let currentPatient = null;
    let allAppointments = [];

    for (const app of todaysAppointments) {
      const waitData = await calculateWaitTime(app._id.toString());

      const appData = {
        _id: app._id,
        patientName: app.patient ? app.patient.name : "Unknown",
        patientEmail: app.patient ? app.patient.email : "",
        scheduledAt: app.scheduledAt,
        scheduledEnd: app.scheduledEnd,
        actualStartTime: app.actualStartTime,
        actualEndTime: app.actualEndTime,
        status: app.status,
        estimatedWaitTime: waitData.estimatedWaitTime,
        doctorDelay: waitData.doctorDelay,
        patientsAhead: waitData.patientsAhead,
      };

      allAppointments.push(appData);

      // Current patient is the one in_progress
      if (app.status === "in_progress" && !currentPatient) {
        currentPatient = appData;
      }
    }

    // If no one is in_progress, current is the first scheduled
    if (!currentPatient && allAppointments.length > 0) {
      const first = allAppointments[0];
      if (first.status === "scheduled") {
        currentPatient = first;
      }
    }

    return {
      currentPatient,
      allAppointments,
    };
  } catch (err) {
    console.error("Error getting queue status:", err);
    throw err;
  }
}

module.exports = {
  calculateWaitTime,
  getDoctorQueueStatus,
  DOCTOR_DELAY_MINUTES,
};
