const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const appointmentsRouter = require("./routes/appointments");
const authRouter = require("./routes/auth");
const doctorsRouter = require("./routes/doctors");
const adminRouter = require("./routes/admin");
const appointmentRequestsRouter = require("./routes/appointmentRequests");
const { initializeMonitoring } = require("./utils/monitoring");

const app = express();
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "api running successfully" });
});

app.use("/api/appointments", appointmentsRouter);
app.use("/api/auth", authRouter);
app.use("/api/doctors", doctorsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/appointment-requests", appointmentRequestsRouter);

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://mongo:27017/doctor-appointments";

mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("Connected to MongoDB");

    // Initialize monitoring services (cron jobs)
    initializeMonitoring();

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
  });
