const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const controller = require("../controllers/doctorController");

// POST /api/doctors - add a doctor (admin only)
router.post("/", auth, requireRole("admin"), controller.addDoctor);

// GET /api/doctors - list doctors (authenticated users)
router.get("/", auth, controller.getDoctors);

module.exports = router;
