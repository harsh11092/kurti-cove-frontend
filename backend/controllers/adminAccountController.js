const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const Admin = require("../models/Admin");
const AdminOTP = require("../models/AdminOTP");
const sendOTPEmail = require("../utils/sendOTPEmail");

// Send OTP and save pending account details
const sendAdminOTP = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Name, email, password and role are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    // Only allow these roles to be assigned
    if (!["admin", "staff"].includes(role)) {
      return res.status(400).json({
        message: "Invalid account role.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    const passwordHash = await bcrypt.hash(password, 10);

    await AdminOTP.deleteMany({ email: normalizedEmail });

    await AdminOTP.create({
      email: normalizedEmail,
      otpHash,
      pendingAdmin: {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || "",
        role,
        passwordHash,
      },
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      attempts: 0,
    });

    try {
      await sendOTPEmail(normalizedEmail, otp);
    } catch (emailError) {
      await AdminOTP.deleteMany({ email: normalizedEmail });

      return res.status(500).json({
        message: "OTP email could not be sent. Please try again.",
      });
    }

    return res.status(200).json({
      message: "OTP sent successfully. Please verify your email.",
    });
  } catch (error) {
    console.error("Send Admin OTP Error:", error);

    return res.status(500).json({
      message: "Something went wrong while sending OTP.",
    });
  }
};


// Verify OTP and create Admin account
const verifyAdminOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and OTP are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const otpRecord = await AdminOTP.findOne({
      email: normalizedEmail,
    });

    if (!otpRecord) {
      return res.status(400).json({
        message: "OTP not found. Please request a new OTP.",
      });
    }

    if (otpRecord.expiresAt <= new Date()) {
      await AdminOTP.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        message: "OTP has expired. Please request a new one.",
      });
    }

    if (otpRecord.attempts >= 5) {
      await AdminOTP.deleteOne({ _id: otpRecord._id });

      return res.status(429).json({
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    const enteredHash = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    const isCorrect =
      enteredHash.length === otpRecord.otpHash.length &&
      crypto.timingSafeEqual(
        Buffer.from(enteredHash),
        Buffer.from(otpRecord.otpHash)
      );

    if (!isCorrect) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        message: "Incorrect OTP.",
        attemptsLeft: 5 - otpRecord.attempts,
      });
    }

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      await AdminOTP.deleteOne({ _id: otpRecord._id });

      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const pending = otpRecord.pendingAdmin;

    await Admin.collection.insertOne({
      name: pending.name,
      email: pending.email,
      phone: pending.phone,
      role: pending.role,
      password: pending.passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await AdminOTP.deleteOne({ _id: otpRecord._id });

    return res.status(201).json({
      message: "Email verified and admin account created successfully.",
    });
  } catch (error) {
    console.error("Verify Admin OTP Error:", error);

    return res.status(500).json({
      message: "Something went wrong while verifying OTP.",
    });
  }
};

module.exports = {
  sendAdminOTP,
  verifyAdminOTP,
};