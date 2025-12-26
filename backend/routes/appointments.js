const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const auth = require("../middleware/auth");
const appointmentRequestController = require("../controllers/appointmentRequestController");
const requireRole = require("../middleware/role");

// POST /api/appointments/request - create appointment request (patient)
router.post("/request", auth, appointmentRequestController.createRequest);

// GET /api/appointments - list all
router.get("/", async (req, res) => {
  try {
    const items = await Appointment.find().sort({ start: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/appointments/:id
// GET /api/appointments/requests/queue?doctorId=... - list pending requests (admin only)
router.get(
  "/requests/queue",
  auth,
  requireRole("admin"),
  appointmentRequestController.listQueue
);
// GET /api/appointments/requests/mine - list logged-in user's requests
router.get(
  "/requests/mine",
  auth,
  appointmentRequestController.listMineRequests
);
// GET /api/appointments/requests/scheduled - list scheduled requests (doctors)
router.get(
  "/requests/scheduled",
  auth,
  requireRole("doctor"),
  appointmentRequestController.listScheduledRequests
);

// PATCH /api/appointments/requests/:id/complete - doctor marks request completed
router.patch(
  "/requests/:id/complete",
  auth,
  requireRole("doctor"),
  appointmentRequestController.completeRequest
);
router.get("/:id", async (req, res) => {
  try {
    const item = await Appointment.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/appointments - create
router.post("/", async (req, res) => {
  try {
    const { patientName, doctorName, start, end, notes } = req.body;
    const appt = new Appointment({
      patientName,
      doctorName,
      start,
      end,
      notes,
    });
    await appt.save();
    res.status(201).json(appt);
  } catch (err) {
    res.status(400).json({ error: "Invalid data", details: err.message });
  }
});

// DELETE /api/appointments/:id
router.delete("/:id", async (req, res) => {
  try {
    const removed = await Appointment.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
