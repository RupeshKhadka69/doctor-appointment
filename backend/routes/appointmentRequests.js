const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const appointmentRequestController = require("../controllers/appointmentRequestController");
const { calculateWaitTime } = require("../utils/waitTime");

// GET /api/appointment-requests/pending - pending requests for logged-in doctor
router.get(
  "/pending",
  auth,
  requireRole("doctor"),
  appointmentRequestController.listPendingForDoctor,
);

// GET /api/appointment-requests/scheduled - scheduled requests for logged-in doctor
router.get(
  "/scheduled",
  auth,
  requireRole("doctor"),
  appointmentRequestController.listScheduledForDoctor,
);

// GET /api/appointment-requests/:id/wait-time - get wait time for an appointment
router.get("/:id/wait-time", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const waitData = await calculateWaitTime(id);
    res.json(waitData);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

module.exports = router;
