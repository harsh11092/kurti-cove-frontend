const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

// ADMIN LOGIN
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        profileImage: admin.profileImage,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login.",
    });
  }
};

// CREATE FIRST SUPER ADMIN
const createFirstSuperAdmin = async (req, res) => {
  try {
    const { name, email, password, setupKey } = req.body;

    if (setupKey !== process.env.ADMIN_SETUP_KEY) {
      return res.status(403).json({
        success: false,
        message: "Invalid setup key.",
      });
    }

    const adminCount = await Admin.countDocuments();

    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message: "Admin setup has already been completed.",
      });
    }

    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Valid name, email and password are required.",
      });
    }

    const existingAdmin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    const admin = await Admin.create({
      name,
      email: email.toLowerCase().trim(),
      password,
      role: "super_admin",
    });

    return res.status(201).json({
      success: true,
      message: "Super admin created successfully.",
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Create Super Admin Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create super admin.",
    });
  }
};

// UPDATE ADMIN PROFILE
const updateAdminProfile = async (req, res) => {
  try {
    const { name, email, phone, removeProfileImage } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    const existingAdmin = await Admin.findOne({
      email: email.toLowerCase().trim(),
      _id: { $ne: req.admin._id },
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Email is already being used.",
      });
    }

    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found.",
      });
    }

    admin.name = name.trim();
    admin.email = email.toLowerCase().trim();
    admin.phone = phone || "";

    if (removeProfileImage === "true" && admin.profileImage) {
      const oldImagePath = path.join(
        __dirname,
        "..",
        admin.profileImage.replace(/^\/+/, "")
      );

      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }

      admin.profileImage = "";
    }

    if (req.file) {
      const uploadDir = path.join(
        __dirname,
        "..",
        "uploads",
        "profiles"
      );

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const extension = path.extname(req.file.originalname) || ".jpg";
      const fileName = `profile-${admin._id}-${Date.now()}${extension}`;
      const filePath = path.join(uploadDir, fileName);

      fs.writeFileSync(filePath, req.file.buffer);

      if (admin.profileImage) {
        const oldImagePath = path.join(
          __dirname,
          "..",
          admin.profileImage.replace(/^\/+/, "")
        );

        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      admin.profileImage = `/uploads/profiles/${fileName}`;
    }

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        profileImage: admin.profileImage,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Update Admin Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};

// CHANGE ADMIN PASSWORD
const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password.",
      });
    }

    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found.",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    admin.password = newPassword;
    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change Admin Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password.",
    });
  }
};

// GET NOTIFICATION SETTINGS
const getNotificationSettings = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found.",
      });
    }

    const defaultSettings = {
      orderNotifications: true,
      customerNotifications: true,
      lowStockAlerts: true,
      emailNotifications: true,
      soundNotifications: false,
    };

    return res.status(200).json({
      success: true,
      settings: {
        ...defaultSettings,
        ...(admin.notificationSettings?.toObject?.() ||
          admin.notificationSettings ||
          {}),
      },
    });
  } catch (error) {
    console.error("Get Notification Settings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch notification settings.",
    });
  }
};

// UPDATE NOTIFICATION SETTINGS
const updateNotificationSettings = async (req, res) => {
  try {
    const allowedFields = [
      "orderNotifications",
      "customerNotifications",
      "lowStockAlerts",
      "emailNotifications",
      "soundNotifications",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (typeof req.body[field] === "boolean") {
        updates[`notificationSettings.${field}`] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Valid notification settings are required.",
      });
    }

    const admin = await Admin.findByIdAndUpdate(
      req.admin._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification settings saved successfully.",
      settings: admin.notificationSettings,
    });
  } catch (error) {
    console.error("Update Notification Settings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save notification settings.",
    });
  }
};

// EXPORT CONTROLLERS
module.exports = {
  loginAdmin,
  createFirstSuperAdmin,
  updateAdminProfile,
  changeAdminPassword,
  getNotificationSettings,
  updateNotificationSettings,
};