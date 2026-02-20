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

/* ----------- OPEN CORS FOR TESTING ----------- */
app.use(cors());
app.use(express.json());

/* ----------- HEALTH CHECK ----------- */
app.get("/", (req, res) => {
  res.json({ message: "API running successfully" });
});

/* ----------- ROUTES ----------- */
app.use("/api/appointments", appointmentsRouter);
app.use("/api/auth", authRouter);
app.use("/api/doctors", doctorsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/appointment-requests", appointmentRequestsRouter);

/* ----------- PORT ----------- */
const PORT = process.env.PORT || 5000;

/* ----------- START SERVER ----------- */
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

/* ----------- MONGO ----------- */
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas");
    initializeMonitoring();
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
  });