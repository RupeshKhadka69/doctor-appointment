const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config();

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://mongo:27017/doctor-appointments";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");

    // Remove existing users (optional)
    await User.deleteMany({});
    console.log("Existing users cleared");

    const users = [
      {
        name: "Admin User",
        email: "admin@example.com",
        password: await bcrypt.hash("admin123", 10),
        role: "admin",
      },
      {
        name: "Dr. John Doe",
        email: "doctor@example.com",
        password: await bcrypt.hash("doctor123", 10),
        role: "doctor",
      },
      {
        name: "Patient Jane",
        email: "patient@example.com",
        password: await bcrypt.hash("patient123", 10),
        role: "patient",
      },
    ];

    for (const u of users) {
      const user = new User(u);
      await user.save();
      console.log(`Created user: ${user.name} (${user.role})`);
    }

    console.log("Seeding completed");
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

seed();
