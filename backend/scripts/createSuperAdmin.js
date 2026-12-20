require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

const createSuperAdmin = async () => {
  try {
    const { SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } =
      process.env;

    if (!SUPER_ADMIN_NAME || !SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD) {
      throw new Error("Super Admin details missing in .env file.");
    }

    await connectDB();

    const email = SUPER_ADMIN_EMAIL.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log("An account with this email already exists.");
      return;
    }

    const superAdmin = await Admin.create({
      name: SUPER_ADMIN_NAME,
      email,
      password: SUPER_ADMIN_PASSWORD,
      role: "superadmin",
    });

    console.log("Super Admin created successfully!");
    console.log("Email:", superAdmin.email);
    console.log("Role:", superAdmin.role);

  } catch (error) {
    console.error("Super Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createSuperAdmin();