const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const controller = require("../controllers/doctorController");

// POST /api/doctors - add a doctor (admin only)
router.post("/", auth, requireRole("admin"), controller.addDoctor);

// GET /api/doctors/dashboard - doctor dashboard (doctor only)
router.get(
  "/dashboard",
  auth,
  requireRole("doctor"),
  controller.doctorDashboard,
);

// POST /api/doctors/schedule-next - schedule next pending request for this doctor
router.post(
  "/schedule-next",
  auth,
  requireRole("doctor"),
  controller.scheduleNext,
);

// GET /api/doctors/queue-status - get today's queue with wait times (doctor only)
router.get(
  "/queue-status",
  auth,
  requireRole("doctor"),
  controller.getQueueStatus,
);

// POST /api/doctors/start-appointment/:id - mark appointment as in_progress (doctor only)
router.post(
  "/start-appointment/:id",
  auth,
  requireRole("doctor"),
  controller.startAppointment,
);

// POST /api/doctors/complete-appointment/:id - mark appointment as completed (doctor only)
router.post(
  "/complete-appointment/:id",
  auth,
  requireRole("doctor"),
  controller.completeAppointment,
);

// GET /api/doctors - list doctors (authenticated users)
router.get("/", auth, controller.getDoctors);

module.exports = router;
