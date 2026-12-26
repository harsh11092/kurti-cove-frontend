
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// EMAIL TRANSPORTER
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// HASH HELPER
const hashValue = (value) => {
  return crypto.createHash("sha256").update(value).digest("hex");
};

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

// FORGOT PASSWORD - SEND OTP
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const admin = await Admin.findOne({
      email: normalizedEmail,
      isActive: true,
    });

    // Generic response to avoid revealing registered emails
    if (!admin) {
      return res.status(200).json({
        success: true,
        message: "If this email is registered, an OTP will be sent.",
      });
    }

    // Resend cooldown: 60 seconds
    if (
      admin.resetPasswordOtpSentAt &&
      Date.now() - admin.resetPasswordOtpSentAt.getTime() < 60000
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another OTP.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    admin.resetPasswordOtpHash = hashValue(otp);
    admin.resetPasswordOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    admin.resetPasswordOtpAttempts = 0;
    admin.resetPasswordOtpSentAt = new Date();

    await admin.save();

    try {
      await transporter.sendMail({
        from: `"Kurti Cover Admin" <${process.env.EMAIL_USER}>`,
        to: admin.email,
        subject: "Password Reset OTP",
        text: `Your password reset OTP is ${otp}. It is valid for 10 minutes. Do not share this OTP with anyone.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:25px;border:1px solid #eee;border-radius:12px;">
            <h2 style="color:#7c3aed;">Kurti Cover Admin</h2>
            <p>You requested a password reset.</p>
            <p>Your OTP is:</p>
            <h1 style="letter-spacing:8px;color:#7c3aed;">${otp}</h1>
            <p>This OTP is valid for <strong>10 minutes</strong>.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error("OTP Email Error:", emailError);

      admin.resetPasswordOtpHash = null;
      admin.resetPasswordOtpExpires = null;
      admin.resetPasswordOtpAttempts = 0;
      admin.resetPasswordOtpSentAt = null;
      await admin.save();

      return res.status(500).json({
        success: false,
        message: "Unable to send OTP email. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "If this email is registered, an OTP will be sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};

// VERIFY RESET OTP
const verifyResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit OTP.",
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
      isActive: true,
    });

    if (!admin || !admin.resetPasswordOtpHash) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP.",
      });
    }

    if (
      !admin.resetPasswordOtpExpires ||
      admin.resetPasswordOtpExpires.getTime() < Date.now()
    ) {
      admin.resetPasswordOtpHash = null;
      admin.resetPasswordOtpExpires = null;
      admin.resetPasswordOtpAttempts = 0;
      await admin.save();

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (admin.resetPasswordOtpAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    const submittedHash = hashValue(String(otp));

    if (submittedHash !== admin.resetPasswordOtpHash) {
      admin.resetPasswordOtpAttempts += 1;
      await admin.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    // Generate a one-time reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store token hash in the OTP hash field
    admin.resetPasswordOtpHash = hashValue(resetToken);
    await admin.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
      resetToken,
    });
  } catch (error) {
    console.error("Verify Reset OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP.",
    });
  }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
  try {
    const { email, resetToken, newPassword, confirmPassword } = req.body;

    if (!email || !resetToken || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
      isActive: true,
    });

    if (!admin || !admin.resetPasswordOtpHash) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset session.",
      });
    }

    if (
      !admin.resetPasswordOtpExpires ||
      admin.resetPasswordOtpExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Reset session expired. Please start again.",
      });
    }

    if (hashValue(resetToken) !== admin.resetPasswordOtpHash) {
      return res.status(400).json({
        success: false,
        message: "Invalid reset token.",
      });
    }

    admin.password = newPassword;

    // Clear OTP and reset data after successful password change
    admin.resetPasswordOtpHash = null;
    admin.resetPasswordOtpExpires = null;
    admin.resetPasswordOtpAttempts = 0;
    admin.resetPasswordOtpSentAt = null;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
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
  forgotPassword,
  verifyResetOtp,
  resetPassword,
};
