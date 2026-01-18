const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

function generateToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      tokenVersion: user.tokenVersion,
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    console.log("name", name);
    if (!name || !email || !password)
      return res.status(400).json({ error: "Missing fields" });
    const existing = await User.findOne({ email });
    console.log("existing", existing);
    if (existing) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const hashed = await bcrypt.hash(password, 10);
    console.log("hashed", hashed);
    const user = new User({ name, email, password: hashed, role });
    console.log("userrr", user);
    await user.save();
    console.log("user", user);
    const token = generateToken(user);
    const safe = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    res.status(201).json({ user: safe, token });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Missing fields" });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });

    const token = generateToken(user);
    const safe = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    res.json({ user: safe, token });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = req.user; // from middleware
    const { name, password } = req.body;
    if (name) user.name = name;
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }
    await user.save();
    const safe = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    res.json({ user: safe });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Logout: increment tokenVersion to invalidate existing tokens
exports.logout = async (req, res) => {
  try {
    const user = req.user;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};
