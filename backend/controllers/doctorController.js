const Doctor = require("../models/Doctor");

exports.addDoctor = async (req, res) => {
  try {
    const { name, department, startTime, endTime, slotDuration } = req.body;
    if (!name || !department || !startTime || !endTime || !slotDuration) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const doctor = new Doctor({
      name,
      department,
      startTime,
      endTime,
      slotDuration,
    });
    await doctor.save();
    res.status(201).json(doctor);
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
