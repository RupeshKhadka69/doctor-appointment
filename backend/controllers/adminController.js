const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const AppointmentRequest = require("../models/AppointmentRequest");

// Admin overview: total doctors, appointments today, emergency pending count
exports.overview = async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments();

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const appointmentsToday = await Appointment.countDocuments({
      start: { $gte: start, $lte: end },
    });

    const emergencyCount = await AppointmentRequest.countDocuments({
      isEmergency: true,
      status: "pending",
    });

    res.json({ totalDoctors, appointmentsToday, emergencyCount });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};
