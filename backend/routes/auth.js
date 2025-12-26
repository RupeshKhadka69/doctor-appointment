const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const controller = require("../controllers/authController");

// POST /api/auth/register
router.post("/register", controller.register);

// POST /api/auth/login
router.post("/login", controller.login);

// PUT /api/auth/profile - update profile (protected)
router.put("/profile", auth, controller.updateProfile);

// POST /api/auth/logout - protected
router.post("/logout", auth, controller.logout);

module.exports = router;
