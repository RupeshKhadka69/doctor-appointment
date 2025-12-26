const mongoose = require("mongoose");

const DoctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    // link to User account for login/ownership
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    department: { type: String, required: true },
    // working hours as HH:MM strings (e.g. "09:00")
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    // slot duration in minutes
    slotDuration: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", DoctorSchema);
