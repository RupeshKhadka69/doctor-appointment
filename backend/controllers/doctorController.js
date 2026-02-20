const Doctor = require("../models/Doctor");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const AppointmentRequest = require("../models/AppointmentRequest");
const {
  calculateWaitTime,
  getDoctorQueueStatus,
} = require("../utils/waitTime");
const { createNotification } = require("../utils/notifications");

const SALT_ROUNDS = 10;

exports.addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      department,
      startTime,
      endTime,
      slotDuration,
    } = req.body;

    // validate inputs
    if (
      !name ||
      !email ||
      !password ||
      !department ||
      !startTime ||
      !endTime ||
      !slotDuration
    ) {
      return res.status(400).json({ error: "Missing fields" });
    }

    // prevent duplicate email
    const existing = await User.findOne({
      email: String(email).toLowerCase().trim(),
    });
    if (existing) {
      return res.status(400).json({ error: "Email already in use" });
    }

    // create user account for doctor
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({
      name,
      email: String(email).toLowerCase().trim(),
      password: hashed,
      role: "doctor",
    });
    await user.save();

    // create doctor profile linked to user
    const doctor = new Doctor({
      name,
      userId: user._id,
      department,
      startTime,
      endTime,
      slotDuration,
    });

    try {
      await doctor.save();
    } catch (err) {
      // rollback created user if doctor creation fails
      await User.findByIdAndDelete(user._id).catch(() => {});
      throw err;
    }

    // return created doctor (populate userId email & name)
    const populated = await Doctor.findById(doctor._id).populate(
      "userId",
      "name email",
    );
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const list = await Doctor.find().sort({ name: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Doctor dashboard: return doctor-specific stats and scheduled requests
exports.doctorDashboard = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    // find doctor linked to this user
    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor)
      return res
        .status(404)
        .json({ error: "Doctor profile not found for user" });

    const doctorId = doctor._id;

    const pendingCount = await AppointmentRequest.countDocuments({
      doctor: doctorId,
      status: "pending",
    });

    const scheduledCount = await AppointmentRequest.countDocuments({
      doctor: doctorId,
      status: "scheduled",
    });

    const emergencyPending = await AppointmentRequest.countDocuments({
      doctor: doctorId,
      status: "pending",
      isEmergency: true,
    });

    const scheduledRequests = await AppointmentRequest.find({
      doctor: doctorId,
      status: "scheduled",
    })
      .populate("patient", "name email")
      .sort({ requestedAt: 1 });

    res.json({
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        department: doctor.department,
      },
      pendingCount,
      scheduledCount,
      emergencyPending,
      scheduledRequests,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Schedule the next pending request for this doctor using greedy algorithm
exports.scheduleNext = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    // find doctor linked to this user
    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor)
      return res
        .status(404)
        .json({ error: "Doctor profile not found for user" });

    // fetch pending requests for this doctor
    const pending = await AppointmentRequest.find({
      doctor: doctor._id,
      status: "pending",
    }).populate("patient", "name email");

    if (!pending || pending.length === 0)
      return res.status(404).json({ error: "No pending requests" });

    // sort by priority and requestedAt
    const { sortAppointmentRequests } = require("../utils/priority");
    const sorted = sortAppointmentRequests(pending);
    const nextReq = sorted[0];

    // gather already scheduled requests for this doctor to avoid overlap
    const scheduled = await AppointmentRequest.find({
      doctor: doctor._id,
      status: "scheduled",
    });

    const { generateSlotsForDay } = require("../utils/scheduler");

    // helper: check overlap
    function overlaps(aStart, aEnd, bStart, bEnd) {
      return aStart < bEnd && bStart < aEnd;
    }

    // start searching from preferredDate (if provided) or today
    const startDate = nextReq.preferredDate
      ? new Date(nextReq.preferredDate)
      : new Date();
    startDate.setHours(0, 0, 0, 0);

    let foundSlot = null;
    const maxDays = 30; // look ahead up to 30 days
    for (let d = 0; d <= maxDays; d++) {
      const day = new Date(startDate.getTime() + d * 24 * 60 * 60 * 1000);
      const slots = generateSlotsForDay(doctor, day);
      if (!slots || slots.length === 0) continue;

      // build occupied intervals from scheduled requests on this day
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      const occupied = [];
      scheduled.forEach((s) => {
        if (s.scheduledAt && s.scheduledEnd) {
          const sStart = new Date(s.scheduledAt);
          const sEnd = new Date(s.scheduledEnd);
          if (sEnd > dayStart && sStart < dayEnd) {
            occupied.push({ start: sStart, end: sEnd });
          }
        }
      });

      // find first slot not overlapping occupied
      for (const slot of slots) {
        const conflict = occupied.some((o) =>
          overlaps(
            o.start.getTime(),
            o.end.getTime(),
            slot.start.getTime(),
            slot.end.getTime(),
          ),
        );
        if (!conflict) {
          foundSlot = { start: slot.start, end: slot.end };
          break;
        }
      }

      if (foundSlot) break;
    }

    if (!foundSlot)
      return res
        .status(400)
        .json({ error: "No available slot in next 30 days" });

    // ensure the nextReq still pending (race conditions)
    const refreshReq = await AppointmentRequest.findById(nextReq._id);
    if (!refreshReq || refreshReq.status !== "pending")
      return res.status(400).json({ error: "Request no longer available" });

    // ensure doctor owns the request (redundant but safe)
    if (String(refreshReq.doctor) !== String(doctor._id))
      return res
        .status(403)
        .json({ error: "Cannot schedule requests for other doctors" });

    // update request to scheduled
    refreshReq.status = "scheduled";
    refreshReq.scheduledAt = foundSlot.start;
    refreshReq.scheduledEnd = foundSlot.end;
    await refreshReq.save();

    const populated = await AppointmentRequest.findById(refreshReq._id)
      .populate("patient", "name email")
      .populate("doctor", "name department");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Start appointment: Doctor begins seeing a patient
exports.startAppointment = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    const { id } = req.params;

    // Verify doctor owns this appointment
    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor) {
      return res.status(404).json({ error: "Doctor profile not found" });
    }

    const appointment = await AppointmentRequest.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    if (String(appointment.doctor) !== String(doctor._id)) {
      return res
        .status(403)
        .json({ error: "Not authorized to modify this appointment" });
    }

    if (appointment.status !== "scheduled") {
      return res
        .status(400)
        .json({ error: "Appointment is not in scheduled status" });
    }

    // Mark as in_progress and set actual start time
    appointment.status = "in_progress";
    appointment.actualStartTime = new Date();
    await appointment.save();

    const populated = await AppointmentRequest.findById(appointment._id)
      .populate("patient", "name email")
      .populate("doctor", "name department");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Complete appointment: Doctor finishes seeing a patient
exports.completeAppointment = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    const { id } = req.params;

    // Verify doctor owns this appointment
    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor) {
      return res.status(404).json({ error: "Doctor profile not found" });
    }

    const appointment = await AppointmentRequest.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    if (String(appointment.doctor) !== String(doctor._id)) {
      return res
        .status(403)
        .json({ error: "Not authorized to modify this appointment" });
    }

    if (appointment.status !== "in_progress") {
      return res.status(400).json({ error: "Appointment is not in progress" });
    }

    // Mark as completed and set actual end time
    appointment.status = "completed";
    appointment.actualEndTime = new Date();
    appointment.completedAt = new Date();
    await appointment.save();

    const populated = await AppointmentRequest.findById(appointment._id)
      .populate("patient", "name email")
      .populate("doctor", "name department");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Get queue status for this doctor (today's appointments with wait times)
exports.getQueueStatus = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor) {
      return res.status(404).json({ error: "Doctor profile not found" });
    }

    const queueStatus = await getDoctorQueueStatus(doctor._id);
    res.json(queueStatus);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};
