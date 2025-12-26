const AppointmentRequest = require("../models/AppointmentRequest");
const Doctor = require("../models/Doctor");
const { sortAppointmentRequests } = require("../utils/priority");
const { attachWaitingTimes } = require("../utils/waiting");

// Create a new appointment request
exports.createRequest = async (req, res) => {
  try {
    const user = req.user; // from auth middleware
    // only patients (or admins) should create requests; doctors cannot
    if (!user) return res.status(401).json({ error: "Authorization required" });
    if (user.role === "doctor")
      return res
        .status(403)
        .json({ error: "Doctors may not create appointment requests" });

    const { doctorId, isEmergency = false, notes, preferredDate } = req.body;
    if (!doctorId)
      return res.status(400).json({ error: "doctorId is required" });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ error: "Doctor not found" });

    const reqDoc = new AppointmentRequest({
      patient: user._id,
      doctor: doctor._id,
      isEmergency: !!isEmergency,
      preferredDate: preferredDate ? new Date(preferredDate) : undefined,
      notes,
    });

    await reqDoc.save();
    // return populated minimal info
    const populated = await AppointmentRequest.findById(reqDoc._id)
      .populate("patient", "name email")
      .populate("doctor", "name department");

    // compute waiting time for this request by inspecting current pending queue
    const pending = await AppointmentRequest.find({
      doctor: doctor._id,
      status: "pending",
    })
      .populate("patient", "name email")
      .populate("doctor", "name department");
    const sortedPending = sortAppointmentRequests(pending);
    const withWaiting = attachWaitingTimes(sortedPending, doctor.slotDuration);
    const createdObj =
      typeof populated.toObject === "function"
        ? populated.toObject()
        : Object.assign({}, populated);
    const found = withWaiting.find(
      (w) => String(w._id) === String(createdObj._id)
    );
    createdObj.waitingTimeMinutes = found ? found.waitingTimeMinutes : 0;

    res.status(201).json(createdObj);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// List pending requests for a doctor (sorted by priority)
exports.listQueue = async (req, res) => {
  try {
    const { doctorId } = req.query;
    if (!doctorId)
      return res.status(400).json({ error: "doctorId query param required" });

    // only pending requests
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ error: "Doctor not found" });

    const list = await AppointmentRequest.find({
      doctor: doctorId,
      status: "pending",
    })
      .populate("patient", "name email")
      .populate("doctor", "name department requestedAt");

    const sorted = sortAppointmentRequests(list);
    const withWaiting = attachWaitingTimes(sorted, doctor.slotDuration);
    res.json(withWaiting);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// List requests for the logged-in user and attach waiting times per doctor queue
exports.listMineRequests = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    const myRequests = await AppointmentRequest.find({ patient: user._id })
      .populate("doctor", "name department slotDuration")
      .populate("patient", "name email");

    // group by doctorId to compute waiting times per doctor's pending queue
    const byDoctor = {};
    myRequests.forEach((r) => {
      const did = String(r.doctor._id);
      if (!byDoctor[did]) byDoctor[did] = [];
      byDoctor[did].push(r);
    });

    const results = [];
    for (const did of Object.keys(byDoctor)) {
      const doctor = await Doctor.findById(did);
      const pending = await AppointmentRequest.find({
        doctor: did,
        status: "pending",
      })
        .populate("patient", "name email")
        .populate("doctor", "name department");
      const sorted = sortAppointmentRequests(pending);
      const withWaiting = attachWaitingTimes(
        sorted,
        doctor ? doctor.slotDuration : 0
      );
      const map = {};
      withWaiting.forEach((w) => {
        map[String(w._id)] = w.waitingTimeMinutes;
      });

      // attach waitingTime to user's requests for this doctor
      for (const r of byDoctor[did]) {
        const obj =
          typeof r.toObject === "function"
            ? r.toObject()
            : Object.assign({}, r);
        obj.waitingTimeMinutes = map[String(obj._id)] || 0;
        results.push(obj);
      }
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// List scheduled requests (for doctors) so they can act on them
exports.listScheduledRequests = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    // find doctor for this user
    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor)
      return res
        .status(404)
        .json({ error: "Doctor profile not found for user" });

    const list = await AppointmentRequest.find({
      doctor: doctor._id,
      status: "scheduled",
    })
      .populate("patient", "name email")
      .populate("doctor", "name department");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// New: List pending requests for the authenticated doctor
exports.listPendingForDoctor = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });

    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor)
      return res
        .status(404)
        .json({ error: "Doctor profile not found for user" });

    const list = await AppointmentRequest.find({
      doctor: doctor._id,
      status: "pending",
    })
      .populate("patient", "name email")
      .populate("doctor", "name department");

    const sorted = sortAppointmentRequests(list);
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// New: List scheduled requests for the authenticated doctor (wrapper)
exports.listScheduledForDoctor = async (req, res) => {
  try {
    // reuse existing scheduled logic which already scopes by user
    return exports.listScheduledRequests(req, res);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Mark a request as completed (doctors only)
exports.completeRequest = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authorization required" });
    if (user.role !== "doctor")
      return res
        .status(403)
        .json({ error: "Only doctors may complete requests" });

    const { id } = req.params;
    const reqDoc = await AppointmentRequest.findById(id);
    if (!reqDoc) return res.status(404).json({ error: "Request not found" });

    // ensure doctor owns this request
    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor)
      return res
        .status(404)
        .json({ error: "Doctor profile not found for user" });
    if (String(reqDoc.doctor) !== String(doctor._id))
      return res
        .status(403)
        .json({ error: "Cannot complete requests for other doctors" });

    // Only allow transition from 'scheduled' -> 'completed'
    if (reqDoc.status === "completed")
      return res.status(400).json({ error: "Request already completed" });
    if (reqDoc.status !== "scheduled")
      return res
        .status(400)
        .json({ error: "Only scheduled requests can be completed" });

    reqDoc.status = "completed";
    reqDoc.completedAt = new Date();
    await reqDoc.save();

    const populated = await AppointmentRequest.findById(reqDoc._id)
      .populate("patient", "name email")
      .populate("doctor", "name department");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};
