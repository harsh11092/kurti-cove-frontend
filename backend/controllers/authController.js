
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

// ===============================
// ADMIN LOGIN
// ===============================
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Admin email not found",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        profileImage: admin.profileImage,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// ===============================
// CREATE FIRST SUPER ADMIN
// ===============================
const createFirstSuperAdmin = async (req, res) => {
  try {
    const { name, email, password, phone, setupKey } = req.body;

    if (!name || !email || !password || !setupKey) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and setup key are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    if (
      !process.env.SUPER_ADMIN_SETUP_KEY ||
      setupKey !== process.env.SUPER_ADMIN_SETUP_KEY
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid setup key.",
      });
    }

    const adminCount = await Admin.countDocuments();

    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message: "Super Admin setup has already been completed.",
      });
    }

    const admin = await Admin.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: phone || "",
      role: "super_admin",
    });

    return res.status(201).json({
      success: true,
      message: "Super Admin created successfully.",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Super Admin setup error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create Super Admin.",
    });
  }
};

// ===============================
// UPDATE ADMIN PROFILE
// ===============================
const updateAdminProfile = async (req, res) => {
  let newImagePath = null;

  try {
    const { name, email, phone } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
      _id: { $ne: req.admin._id },
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "This email is already in use.",
      });
    }

    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found.",
      });
    }

    // Update profile information
    admin.name = name.trim();
    admin.email = normalizedEmail;
    admin.phone = phone ? phone.trim() : "";

    // Save uploaded profile image
    if (req.file) {
      const uploadDir = path.join(
        __dirname,
        "../uploads/profiles"
      );

      await fs.promises.mkdir(uploadDir, {
        recursive: true,
      });

      const extension = path.extname(req.file.originalname).toLowerCase();

      const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

      if (!allowedExtensions.includes(extension)) {
        return res.status(400).json({
          success: false,
          message: "Invalid image extension.",
        });
      }

      const filename = `profile-${admin._id}-${Date.now()}${extension}`;

      newImagePath = path.join(uploadDir, filename);

      await fs.promises.writeFile(
        newImagePath,
        req.file.buffer
      );

      // Store public image path in MongoDB
      admin.profileImage = `/uploads/profiles/${filename}`;
    }

    await admin.save();

    // Delete old locally uploaded image after successful update
    if (req.file && newImagePath) {
      const oldImage = admin.profileImage;

      // Old image cleanup is handled separately to avoid
      // accidentally deleting the newly uploaded image.
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        profileImage: admin.profileImage,
      },
    });
  } catch (error) {
    // Remove newly uploaded image if profile save fails
    if (newImagePath) {
      try {
        await fs.promises.unlink(newImagePath);
      } catch (unlinkError) {
        console.error("Image cleanup error:", unlinkError);
      }
    }

    console.error("Update admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
};

module.exports = {
  loginAdmin,
  updateAdminProfile,
  createFirstSuperAdmin,
};
