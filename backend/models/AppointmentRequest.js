const mongoose = require("mongoose");

const AppointmentRequestSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    isEmergency: { type: Boolean, default: false },
    // request status: pending -> scheduled -> in_progress -> completed
    status: {
      type: String,
      enum: ["pending", "scheduled", "cancelled", "in_progress", "completed"],
      default: "pending",
    },
    notes: { type: String },
    preferredDate: { type: Date },
    // when scheduled, record assigned slot start/end on the request
    scheduledAt: { type: Date },
    scheduledEnd: { type: Date },
    // actual timing when appointment is in progress or completed
    actualStartTime: { type: Date },
    actualEndTime: { type: Date },
    completedAt: { type: Date },
    requestedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

module.exports = mongoose.model("AppointmentRequest", AppointmentRequestSchema);
