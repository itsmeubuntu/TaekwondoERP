js
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const PASSWORD_MIN_LENGTH = 12;

function isStrongPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= PASSWORD_MIN_LENGTH &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

async function initializeSuperAdmin() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not configured");
    }

    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;
    const superAdminName =
      process.env.SUPER_ADMIN_NAME?.trim() || "Super Administrator";
    const superAdminPhone = process.env.SUPER_ADMIN_PHONE?.trim() || "";

    if (!superAdminEmail || !superAdminPassword) {
      throw new Error(
        "Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in server/.env before running this script."
      );
    }

    if (!isStrongPassword(superAdminPassword)) {
      throw new Error(
        "SUPER_ADMIN_PASSWORD must be at least 12 characters and contain uppercase, lowercase, number, and special character."
      );
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const existingSuperAdmin = await User.findOne({
      role: "super_admin",
    });

    if (existingSuperAdmin) {
      console.log("✅ Super Admin already exists.");
      console.log(`   Email: ${existingSuperAdmin.email}`);
      console.log(`   Name: ${existingSuperAdmin.fullName}`);

      await mongoose.disconnect();
      return;
    }

    const hashedPassword = await bcrypt.hash(superAdminPassword, 12);

    const superAdmin = await User.create({
      fullName: superAdminName,
      email: superAdminEmail,
      password: hashedPassword,
      role: "super_admin",
      status: "active",
      phone: superAdminPhone,
    });

    console.log("✅ Super Admin created successfully!");
    console.log(`   Email: ${superAdmin.email}`);
    console.log(`   Name: ${superAdmin.fullName}`);
    console.log("   Password: [hidden]");
    console.log("⚠️  Keep the SUPER_ADMIN_PASSWORD value secure.");

    await mongoose.disconnect();
    console.log("✅ Database connection closed");
  } catch (error) {
    console.error("❌ Error initializing Super Admin:", error.message);

    try {
      await mongoose.disconnect();
    } catch (_) {
      // Ignore disconnect errors during failure handling.
    }

    process.exit(1);
  }
}

initializeSuperAdmin();

