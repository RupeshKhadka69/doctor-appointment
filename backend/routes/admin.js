const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/role");
const adminController = require("../controllers/adminController");

// GET /api/admin/overview - returns counts for admin overview
router.get("/overview", auth, requireRole("admin"), adminController.overview);

module.exports = router;
