const cron = require("node-cron");
const AppointmentRequest = require("../models/AppointmentRequest");
const User = require("../models/User");
const { calculateWaitTime } = require("./waitTime");
const { createNotification } = require("./notifications");

// Track last wait time for each appointment to detect increases
const lastWaitTimes = new Map();

/**
 * Run wait time monitoring every 5 minutes
 * Triggers notifications for:
 * - Wait time increased > 15 minutes
 * - Appointment starting in 10 minutes
 * - Doctor delay > 45 minutes
 */
function startWaitTimeMonitoring() {
  // Run every 5 minutes
  cron.schedule("*/5 * * * *", async () => {
    try {
      console.log("[Cron] Running wait time monitoring...");

      // Get all scheduled appointments for today and upcoming
      const now = new Date();
      const dayStart = new Date(now);
      dayStart.setHours(0, 0, 0, 0);

      const appointments = await AppointmentRequest.find({
        status: { $in: ["scheduled", "in_progress"] },
        scheduledAt: { $gte: dayStart },
      }).populate("patient");

      for (const appointment of appointments) {
        const appointmentId = appointment._id.toString();
        const patientId = appointment.patient._id;

        // Calculate wait time
        const waitData = await calculateWaitTime(appointmentId);

        // Check for wait time increase > 15 minutes
        const lastWait = lastWaitTimes.get(appointmentId) || 0;
        if (
          waitData.estimatedWaitTime &&
          waitData.estimatedWaitTime > lastWait + 15
        ) {
          await createNotification(
            patientId,
            `Your appointment wait time has increased to approximately ${waitData.estimatedWaitTime} minutes.`,
            "warning",
            appointmentId,
          );
        }

        // Update last wait time
        if (waitData.estimatedWaitTime !== null) {
          lastWaitTimes.set(appointmentId, waitData.estimatedWaitTime);
        }

        // Check if appointment starts in ~10 minutes (within 12-8 minute window)
        const timeUntilAppointment =
          (appointment.scheduledAt - now) / (1000 * 60);
        if (timeUntilAppointment > 8 && timeUntilAppointment <= 12) {
          await createNotification(
            patientId,
            `Your appointment with Dr. ${appointment.doctor?.name || "the doctor"} is starting in about 10 minutes.`,
            "info",
            appointmentId,
          );
        }

        // Check for doctor delay > 45 minutes
        if (waitData.doctorDelay > 45) {
          await createNotification(
            patientId,
            `Doctor is running ${waitData.doctorDelay} minutes behind schedule.`,
            "alert",
            appointmentId,
          );
        }
      }

      console.log(
        `[Cron] Wait time monitoring completed for ${appointments.length} appointments`,
      );
    } catch (err) {
      console.error("[Cron] Error in wait time monitoring:", err);
    }
  });

  console.log("[Cron] Wait time monitoring service started");
}

/**
 * Clear old completed appointments from wait time tracking periodically
 */
function startCleanupMonitoring() {
  // Run every day at 2 AM
  cron.schedule("0 2 * * *", async () => {
    try {
      console.log("[Cron] Running cleanup of completed appointments...");

      // Get appointments completed more than 7 days ago
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const oldAppointments = await AppointmentRequest.find({
        status: "completed",
        completedAt: { $lt: sevenDaysAgo },
      });

      // Remove from wait time tracking
      oldAppointments.forEach((app) => {
        lastWaitTimes.delete(app._id.toString());
      });

      console.log(
        `[Cron] Cleaned up ${oldAppointments.length} old appointments from tracking`,
      );
    } catch (err) {
      console.error("[Cron] Error in cleanup monitoring:", err);
    }
  });

  console.log("[Cron] Cleanup monitoring service started");
}

/**
 * Clear old notifications from users periodically
 */
function startNotificationCleanup() {
  // Run every week on Monday at 3 AM
  cron.schedule("0 3 * * 1", async () => {
    try {
      console.log("[Cron] Running notification cleanup...");

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Remove notifications older than 30 days
      const result = await User.updateMany(
        { notifications: { $exists: true } },
        {
          $pull: {
            notifications: {
              createdAt: { $lt: thirtyDaysAgo },
            },
          },
        },
      );

      console.log(
        `[Cron] Notification cleanup completed: modified ${result.modifiedCount} users`,
      );
    } catch (err) {
      console.error("[Cron] Error in notification cleanup:", err);
    }
  });

  console.log("[Cron] Notification cleanup service started");
}

/**
 * Initialize all monitoring services
 */
function initializeMonitoring() {
  startWaitTimeMonitoring();
  startCleanupMonitoring();
  startNotificationCleanup();
  console.log("[Cron] All monitoring services initialized");
}

module.exports = {
  initializeMonitoring,
  startWaitTimeMonitoring,
  startCleanupMonitoring,
  startNotificationCleanup,
};
