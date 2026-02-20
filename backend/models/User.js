const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["patient", "doctor", "admin"],
      default: "patient",
    },
    tokenVersion: { type: Number, default: 0 },
    notifications: [
      {
        message: { type: String, required: true },
        type: {
          type: String,
          enum: ["info", "warning", "alert"],
          default: "info",
        },
        appointmentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "AppointmentRequest",
        },
        read: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", UserSchema);
