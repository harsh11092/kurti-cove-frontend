
const crypto = require("crypto");
const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary");

const Customer = require("../models/Customer");
const CustomerSession = require("../models/CustomerSession");
const sendCustomerOTPEmail = require("../utils/sendCustomerOTPEmail");

const CUSTOMER_SESSION_COOKIE = "cloths-customer-session";

// Generate 6-digit OTP
const generateOTP = () =>
  crypto.randomInt(100000, 1000000).toString();

// Hash OTP
const hashOTP = (otp) =>
  crypto.createHash("sha256").update(otp).digest("hex");

// Hash reset token
const hashResetToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Hash customer session token
const hashSessionToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Verify OTP securely
const isOTPValid = (enteredOTP, storedHash) => {
  if (
    typeof enteredOTP !== "string" ||
    !storedHash ||
    !/^\d{6}$/.test(enteredOTP)
  ) {
    return false;
  }

  const enteredHash = Buffer.from(hashOTP(enteredOTP), "hex");
  const savedHash = Buffer.from(storedHash, "hex");

  return (
    enteredHash.length === savedHash.length &&
    crypto.timingSafeEqual(enteredHash, savedHash)
  );
};

// Validate email
const isValidEmail = (email) => {
  return (
    typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
};

// Customer session cookie options
const getCustomerCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

// Revoke all active sessions of a customer
const revokeCustomerSessions = async (customerId) => {
  await CustomerSession.updateMany(
    {
      customerId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    }
  );
};

// Safe customer response
const customerResponse = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  profileImage: customer.profileImage || "",
  phone: customer.phone,
  address: customer.address,
  city: customer.city,
  state: customer.state,
  pincode: customer.pincode,
  emailVerified: customer.emailVerified,
});

// ==========================================
// REGISTER CUSTOMER
// ==========================================

exports.registerCustomer = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      termsAccepted,
    } = req.body || {};

    if (
      !name?.trim() ||
      !isValidEmail(email) ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid registration details.",
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters.",
      });
    }

    if (termsAccepted !== true) {
      return res.status(400).json({
        success: false,
        message: "Please accept the terms and conditions.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    let customer = await Customer.findOne({
      email: normalizedEmail,
    }).select(
      "+passwordHash +emailVerificationOtpSentAt"
    );

    if (customer?.emailVerified) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const now = new Date();

    if (
      customer?.emailVerificationOtpSentAt &&
      now - customer.emailVerificationOtpSentAt < 60000
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
      });
    }

    const otp = generateOTP();

    if (customer) {
      customer.name = name.trim();
      customer.passwordHash = password;
      customer.termsAcceptedAt = now;
      customer.emailVerificationOtpHash = hashOTP(otp);
      customer.emailVerificationOtpExpires =
        new Date(now.getTime() + 5 * 60 * 1000);
      customer.emailVerificationAttempts = 0;
      customer.emailVerificationOtpSentAt = now;
    } else {
      customer = new Customer({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash: password,
        emailVerified: false,
        termsAcceptedAt: now,
        emailVerificationOtpHash: hashOTP(otp),
        emailVerificationOtpExpires:
          new Date(now.getTime() + 5 * 60 * 1000),
        emailVerificationAttempts: 0,
        emailVerificationOtpSentAt: now,
      });
    }

    await customer.save();

    try {
      await sendCustomerOTPEmail(
        normalizedEmail,
        otp,
        "verification"
      );
    } catch (emailError) {
      customer.emailVerificationOtpHash = undefined;
      customer.emailVerificationOtpExpires = undefined;
      customer.emailVerificationOtpSentAt = undefined;
      await customer.save();
      throw emailError;
    }

    return res.status(201).json({
      success: true,
      message: "Verification OTP sent to your email.",
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Register customer error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to register customer.",
    });
  }
};

// ==========================================
// VERIFY CUSTOMER EMAIL
// ==========================================

exports.verifyCustomerEmail = async (req, res) => {
  try {
    const { email, otp } = req.body || {};

    if (!isValidEmail(email) || typeof otp !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid email and OTP are required.",
      });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationAttempts"
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    if (customer.emailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified.",
      });
    }

    if ((customer.emailVerificationAttempts || 0) >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many incorrect OTP attempts.",
      });
    }

    if (
      !customer.emailVerificationOtpHash ||
      !customer.emailVerificationOtpExpires ||
      customer.emailVerificationOtpExpires <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (
      !isOTPValid(
        otp,
        customer.emailVerificationOtpHash
      )
    ) {
      customer.emailVerificationAttempts =
        (customer.emailVerificationAttempts || 0) + 1;

      await customer.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    customer.emailVerified = true;
    customer.emailVerificationOtpHash = undefined;
    customer.emailVerificationOtpExpires = undefined;
    customer.emailVerificationAttempts = 0;
    customer.emailVerificationOtpSentAt = undefined;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully.",
    });
  } catch (error) {
    console.error("Verify customer email error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify email.",
    });
  }
};

// ==========================================
// RESEND CUSTOMER OTP
// ==========================================

exports.resendCustomerOTP = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const customer = await Customer.findOne({
      email: normalizedEmail,
    }).select(
      "+emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationAttempts +emailVerificationOtpSentAt"
    );

    if (!customer || customer.emailVerified) {
      return res.status(400).json({
        success: false,
        message: "Unable to resend verification OTP.",
      });
    }

    const now = new Date();

    if (
      customer.emailVerificationOtpSentAt &&
      now - customer.emailVerificationOtpSentAt < 60000
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
      });
    }

    const otp = generateOTP();

    customer.emailVerificationOtpHash = hashOTP(otp);
    customer.emailVerificationOtpExpires =
      new Date(now.getTime() + 5 * 60 * 1000);
    customer.emailVerificationAttempts = 0;
    customer.emailVerificationOtpSentAt = now;

    await customer.save();

    try {
      await sendCustomerOTPEmail(
        normalizedEmail,
        otp,
        "verification"
      );
    } catch (emailError) {
      customer.emailVerificationOtpHash = undefined;
      customer.emailVerificationOtpExpires = undefined;
      customer.emailVerificationOtpSentAt = undefined;
      await customer.save();
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "Verification OTP sent successfully.",
    });
  } catch (error) {
    console.error("Resend customer OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP.",
    });
  }
};

// ==========================================
// LOGIN CUSTOMER
// ==========================================

exports.loginCustomer = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body || {};

    if (
      !isValidEmail(email) ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    }).select("+passwordHash");

    if (!customer || !customer.passwordHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (customer.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    if (!customer.emailVerified) {
      return res.status(403).json({
        success: false,
        code: "EMAIL_NOT_VERIFIED",
        message: "Please verify your email first.",
      });
    }

    const passwordMatch =
      await customer.comparePassword(password);

    console.log("LOGIN DEBUG:", {
      customerFound: true,
      passwordHashPresent: !!customer.passwordHash,
      passwordMatch,
    });

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const shouldRemember = rememberMe === true;

    const sessionToken = crypto
      .randomBytes(32)
      .toString("hex");

    const sessionTokenHash =
      hashSessionToken(sessionToken);

    const now = new Date();

    const sessionDuration = shouldRemember
      ? 2 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;

    await CustomerSession.create({
      customerId: customer._id,
      sessionTokenHash,
      expiresAt: new Date(now.getTime() + sessionDuration),
      rememberMe: shouldRemember,
      userAgent: req.get("user-agent") || "",
      ipAddress: req.ip || "",
    });

    const cookieOptions = getCustomerCookieOptions();

    if (shouldRemember) {
      cookieOptions.maxAge = 2 * 60 * 60 * 1000;
    }

    res.cookie(
      CUSTOMER_SESSION_COOKIE,
      sessionToken,
      cookieOptions
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      customer: customerResponse(customer),
    });
  } catch (error) {
    console.error("Login customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login.",
    });
  }
};

// ==========================================
// LOGOUT CUSTOMER
// ==========================================

exports.logoutCustomer = async (req, res) => {
  try {
    const sessionToken =
      req.cookies?.[CUSTOMER_SESSION_COOKIE];

    if (sessionToken) {
      await CustomerSession.updateOne(
        {
          sessionTokenHash:
            hashSessionToken(sessionToken),
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        }
      );
    }

    res.clearCookie(
      CUSTOMER_SESSION_COOKIE,
      getCustomerCookieOptions()
    );

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to logout.",
    });
  }
};

// ==========================================
// GET CUSTOMER PROFILE
// ==========================================

exports.getCustomerProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      customer: customerResponse(req.customer),
    });
  } catch (error) {
    console.error("Get customer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch customer profile.",
    });
  }
};

// ==========================================
// UPDATE CUSTOMER PROFILE
// ==========================================

exports.updateCustomerProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "phone",
      "address",
      "city",
      "state",
      "pincode",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}.`,
          });
        }

        req.customer[field] = req.body[field].trim();
      }
    }

    if (!req.customer.name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    await req.customer.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      customer: customerResponse(req.customer),
    });
  } catch (error) {
    console.error("Update customer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};

// ==========================================
// UPLOAD CUSTOMER PROFILE IMAGE
// ==========================================

exports.uploadCustomerProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    const customer = await Customer.findById(
      req.customer._id
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const uploadResult = await new Promise(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "cloths/customer-profiles",
            public_id: `customer_${customer._id}`,
            overwrite: true,
            resource_type: "image",
          },
          (error, result) => {
            if (error) {
              return reject(error);
            }

            resolve(result);
          }
        );

        streamifier
          .createReadStream(req.file.buffer)
          .pipe(stream);
      }
    );

    customer.profileImage = uploadResult.secure_url;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Profile image updated successfully.",
      customer: customerResponse(customer),
    });
  } catch (error) {
    console.error("Upload customer profile image error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload profile image.",
    });
  }
};

// ==========================================
// CHANGE CUSTOMER PASSWORD
// ==========================================

exports.changeCustomerPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      typeof newPassword !== "string" ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current and new passwords are required.",
      });
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({
        success: false,
        message: "New password must be between 8 and 128 characters.",
      });
    }

    const customer = await Customer.findById(
      req.customer._id
    ).select("+passwordHash");

    if (!customer || !customer.passwordHash) {
      return res.status(400).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    const passwordMatch =
      await customer.comparePassword(currentPassword);

    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    customer.passwordHash = newPassword;

    await customer.save();

    await revokeCustomerSessions(customer._id);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    console.error("Change customer password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password.",
    });
  }
};

// ==========================================
// FORGOT CUSTOMER PASSWORD
// ==========================================

exports.forgotCustomerPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const genericResponse = {
      success: true,
      message:
        "If an eligible account exists, a password reset OTP has been sent.",
    };

    const customer = await Customer.findOne({
      email: normalizedEmail,
      emailVerified: true,
      isActive: true,
    }).select(
      "+resetPasswordOtpHash +resetPasswordOtpExpires +resetPasswordAttempts +resetPasswordOtpSentAt"
    );

    if (!customer) {
      return res.status(200).json(genericResponse);
    }

    const now = new Date();

    if (
      customer.resetPasswordOtpSentAt &&
      now - customer.resetPasswordOtpSentAt < 60000
    ) {
      return res.status(200).json(genericResponse);
    }

    const otp = generateOTP();

    customer.resetPasswordOtpHash = hashOTP(otp);
    customer.resetPasswordOtpExpires =
      new Date(now.getTime() + 5 * 60 * 1000);
    customer.resetPasswordAttempts = 0;
    customer.resetPasswordOtpSentAt = now;

    customer.passwordResetTokenHash = undefined;
    customer.passwordResetTokenExpires = undefined;

    await customer.save();

    try {
      await sendCustomerOTPEmail(
        normalizedEmail,
        otp,
        "reset"
      );
    } catch (emailError) {
      customer.resetPasswordOtpHash = undefined;
      customer.resetPasswordOtpExpires = undefined;
      customer.resetPasswordOtpSentAt = undefined;
      await customer.save();
      throw emailError;
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("Forgot customer password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};

// ==========================================
// VERIFY PASSWORD RESET OTP
// ==========================================

exports.verifyCustomerResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body || {};

    if (!isValidEmail(email) || typeof otp !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid email and OTP are required.",
      });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
      emailVerified: true,
      isActive: true,
    }).select(
      "+resetPasswordOtpHash +resetPasswordOtpExpires +resetPasswordAttempts"
    );

    if (!customer) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP.",
      });
    }

    if ((customer.resetPasswordAttempts || 0) >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many incorrect OTP attempts.",
      });
    }

    if (
      !customer.resetPasswordOtpHash ||
      !customer.resetPasswordOtpExpires ||
      customer.resetPasswordOtpExpires <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (
      !isOTPValid(
        otp,
        customer.resetPasswordOtpHash
      )
    ) {
      customer.resetPasswordAttempts =
        (customer.resetPasswordAttempts || 0) + 1;

      await customer.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    customer.passwordResetTokenHash =
      hashResetToken(resetToken);

    customer.passwordResetTokenExpires =
      new Date(Date.now() + 10 * 60 * 1000);

    customer.resetPasswordOtpHash = undefined;
    customer.resetPasswordOtpExpires = undefined;
    customer.resetPasswordAttempts = 0;
    customer.resetPasswordOtpSentAt = undefined;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
      resetToken,
    });
  } catch (error) {
    console.error("Verify customer reset OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify reset OTP.",
    });
  }
};

// ==========================================
// RESET CUSTOMER PASSWORD
// ==========================================

exports.resetCustomerPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body || {};

    if (
      typeof resetToken !== "string" ||
      typeof newPassword !== "string" ||
      !resetToken ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required.",
      });
    }

    if (!/^[a-f0-9]{64}$/i.test(resetToken)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token.",
      });
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters.",
      });
    }

    const tokenHash = hashResetToken(resetToken);

    const customer = await Customer.findOneAndUpdate(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetTokenExpires: {
          $gt: new Date(),
        },
        emailVerified: true,
        isActive: true,
      },
      {
        $unset: {
          passwordResetTokenHash: "",
          passwordResetTokenExpires: "",
        },
      },
      {
        new: true,
      }
    ).select("+passwordHash");

    if (!customer) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token.",
      });
    }

    customer.passwordHash = newPassword;

    await customer.save();

    // Temporary diagnostic: verify the saved password
    const savedCustomer = await Customer.findById(
      customer._id
    ).select("+passwordHash");

    const resetPasswordMatches = savedCustomer
      ? await savedCustomer.comparePassword(newPassword)
      : false;

    console.log(
      "RESET PASSWORD VERIFY:",
      resetPasswordMatches
    );

    await revokeCustomerSessions(customer._id);

    if (!resetPasswordMatches) {
      return res.status(500).json({
        success: false,
        message: "Password reset verification failed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login.",
    });
  } catch (error) {
    console.error("Reset customer password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};
