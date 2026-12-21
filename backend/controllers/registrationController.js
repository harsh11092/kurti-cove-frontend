
const mongoose = require("mongoose");
const crypto = require("crypto");

const RegistrationRequest = require("../models/RegistrationRequest");
const RegistrationOTP = require("../models/RegistrationOTP");
const Admin = require("../models/Admin");

const sendOTPEmail = require("../utils/sendOTPEmail");

// ======================================
// CHECK SUPER ADMIN PERMISSION
// ======================================

const checkSuperAdmin = (req, res) => {
  if (!req.admin || req.admin.role !== "super_admin") {
    res.status(403).json({
      success: false,
      message: "Only Super Admin can perform this action",
    });

    return false;
  }

  return true;
};

// ======================================
// GENERATE AND SEND REGISTRATION OTP
// ======================================

const createAndSendOTP = async (email) => {
  const existingOTP = await RegistrationOTP.findOne({ email });

  if (
    existingOTP &&
    existingOTP.createdAt &&
    Date.now() - new Date(existingOTP.createdAt).getTime() < 60000
  ) {
    throw new Error(
      "Please wait 60 seconds before requesting another OTP."
    );
  }

  const otp = crypto.randomInt(100000, 1000000).toString();

  const otpHash = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  if (existingOTP) {
    existingOTP.otpHash = otpHash;
    existingOTP.expiresAt = expiresAt;
    existingOTP.attempts = 0;
    existingOTP.verified = false;

    await existingOTP.save();
  } else {
    await RegistrationOTP.create({
      email,
      otpHash,
      expiresAt,
      attempts: 0,
      verified: false,
    });
  }

  await sendOTPEmail(email, otp);
};

// ======================================
// 1. SUBMIT REGISTRATION REQUEST
// ======================================

const submitRegistrationRequest = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    const existingRequest = await RegistrationRequest.findOne({
      email: normalizedEmail,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message:
          "A registration request already exists. Please verify your OTP.",
      });
    }

    const registrationRequest = await RegistrationRequest.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash: password,
      phone: phone || "",
      requestedRole: "user",
      assignedRole: "user",
      status: "pending",
      emailVerified: false,
    });

    await createAndSendOTP(normalizedEmail);

    return res.status(201).json({
      success: true,
      message:
        "Registration submitted. Please check your email for the verification OTP.",
      requestId: registrationRequest._id,
      status: "verification_required",
    });
  } catch (error) {
    console.error("Registration Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Unable to submit registration request",
    });
  }
};

// ======================================
// 2. RESEND REGISTRATION OTP
// ======================================

const resendRegistrationOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const request = await RegistrationRequest.findOne({
      email: normalizedEmail,
      status: "pending",
      emailVerified: false,
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending unverified registration request not found",
      });
    }

    await createAndSendOTP(normalizedEmail);

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email",
    });
  } catch (error) {
    console.error("Resend OTP Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to resend OTP",
    });
  }
};

// ======================================
// 3. VERIFY REGISTRATION OTP
// ======================================

const verifyRegistrationOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit OTP",
      });
    }

    const request = await RegistrationRequest.findOne({
      email: normalizedEmail,
      status: "pending",
      emailVerified: false,
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending unverified registration request not found",
      });
    }

    const otpRecord = await RegistrationOTP.findOne({
      email: normalizedEmail,
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP.",
      });
    }

    if (otpRecord.verified) {
      return res.status(400).json({
        success: false,
        message: "This OTP has already been used",
      });
    }

    if (new Date() > otpRecord.expiresAt) {
      await RegistrationOTP.deleteOne({
        _id: otpRecord._id,
      });

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (otpRecord.attempts >= 5) {
      await RegistrationOTP.deleteOne({
        _id: otpRecord._id,
      });

      return res.status(429).json({
        success: false,
        message:
          "Maximum OTP attempts reached. Please request a new OTP.",
      });
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    const submittedBuffer = Buffer.from(submittedHash, "hex");
    const storedBuffer = Buffer.from(otpRecord.otpHash, "hex");

    const isCorrect =
      submittedBuffer.length === storedBuffer.length &&
      crypto.timingSafeEqual(submittedBuffer, storedBuffer);

    if (!isCorrect) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        success: false,
        message: `Incorrect OTP. ${5 - otpRecord.attempts} attempts remaining.`,
      });
    }

    request.emailVerified = true;
    await request.save();

    otpRecord.verified = true;
    await otpRecord.save();

    return res.status(200).json({
      success: true,
      message:
        "Email verified successfully. Your registration is now awaiting Super Admin approval.",
    });
  } catch (error) {
    console.error("OTP Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP",
    });
  }
};

// ======================================
// 4. GET VERIFIED PENDING REQUESTS
// ======================================

const getPendingRequests = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const requests = await RegistrationRequest.find({
      status: "pending",
      emailVerified: true,
    })
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Pending Requests Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch pending requests",
    });
  }
};

// ======================================
// 5. APPROVE REGISTRATION REQUEST
// ======================================

const approveRegistrationRequest = async (req, res) => {
  let insertedAdminId = null;

  try {
    if (!checkSuperAdmin(req, res)) return;

    const { id } = req.params;

    const role = String(req.body?.role || "")
      .trim()
      .toLowerCase();

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration request ID",
      });
    }

    if (!["admin", "manager"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Please select Admin or Manager.",
      });
    }

    const request = await RegistrationRequest.findOne({
      _id: id,
      status: "pending",
      emailVerified: true,
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Verified pending registration request not found",
      });
    }

    const normalizedEmail = String(request.email)
      .trim()
      .toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    if (!request.passwordHash) {
      return res.status(400).json({
        success: false,
        message:
          "Registration password is missing. The request cannot be approved.",
      });
    }

    const now = new Date();

    // Password is already hashed in RegistrationRequest.
    // Direct insert prevents double hashing.
    const result = await Admin.collection.insertOne({
      name: request.name,
      email: normalizedEmail,
      password: request.passwordHash,
      phone: request.phone || "",
      profileImage: "",
      role,

      // Account management fields
      isActive: true,
      deactivatedAt: null,
      deactivatedBy: null,

      createdAt: now,
      updatedAt: now,
    });

    insertedAdminId = result.insertedId;

    request.status = "approved";
    request.assignedRole = role;
    request.reviewedBy = req.admin._id;
    request.reviewedAt = now;

    await request.save();

    await RegistrationOTP.deleteOne({
      email: normalizedEmail,
    });

    return res.status(200).json({
      success: true,
      message: "Registration request approved successfully",
      adminId: insertedAdminId,
      assignedRole: role,
    });
  } catch (error) {
    console.error("Approval Error:", error);

    if (insertedAdminId) {
      try {
        await Admin.collection.deleteOne({
          _id: insertedAdminId,
        });
      } catch (rollbackError) {
        console.error("Approval Rollback Error:", rollbackError);
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        error.message || "Unable to approve registration request",
    });
  }
};

// ======================================
// 6. REJECT REGISTRATION REQUEST
// ======================================

const rejectRegistrationRequest = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration request ID",
      });
    }

    const request = await RegistrationRequest.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending registration request not found",
      });
    }

    request.status = "rejected";
    request.reviewedBy = req.admin._id;
    request.reviewedAt = new Date();

    await request.save();

    await RegistrationOTP.deleteOne({
      email: request.email,
    });

    return res.status(200).json({
      success: true,
      message: "Registration request rejected successfully",
    });
  } catch (error) {
    console.error("Rejection Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject registration request",
    });
  }
};

// ======================================
// EXPORT CONTROLLERS
// ======================================

module.exports = {
  submitRegistrationRequest,
  resendRegistrationOTP,
  verifyRegistrationOTP,
  getPendingRequests,
  approveRegistrationRequest,
  rejectRegistrationRequest,
};
