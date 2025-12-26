const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const appointmentRequestController = require("../controllers/appointmentRequestController");

// GET /api/appointment-requests/pending - pending requests for logged-in doctor
router.get(
  "/pending",
  auth,
  requireRole("doctor"),
  appointmentRequestController.listPendingForDoctor
);

// GET /api/appointment-requests/scheduled - scheduled requests for logged-in doctor
router.get(
  "/scheduled",
  auth,
  requireRole("doctor"),
  appointmentRequestController.listScheduledForDoctor
);

module.exports = router;
