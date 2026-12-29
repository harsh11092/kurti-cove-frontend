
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
  if (!storedHash || !/^\d{6}$/.test(enteredOTP)) {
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

// REGISTER CUSTOMER
exports.registerCustomer = async (req, res) => {
  try {
    const { name, email, password, termsAccepted } = req.body || {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !isValidEmail(email) ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name, email and password are required.",
      });
    }

    if (typeof termsAccepted !== "boolean" || !termsAccepted) {
      return res.status(400).json({
        success: false,
        message: "Please accept the Terms and Conditions.",
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must contain 8 to 128 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingCustomer = await Customer.findOne({
      email: normalizedEmail,
    }).select("+passwordHash +emailVerificationOtpSentAt");

    if (existingCustomer?.emailVerified) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (
      existingCustomer?.emailVerificationOtpSentAt &&
      Date.now() -
        existingCustomer.emailVerificationOtpSentAt.getTime() <
        60 * 1000
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
      });
    }

    const otp = generateOTP();
    const now = new Date();

    let customer = existingCustomer;

    if (customer) {
      customer.name = name.trim();
      customer.passwordHash = password;
      customer.termsAcceptedAt = now;
      customer.emailVerificationOtpHash = hashOTP(otp);
      customer.emailVerificationOtpExpires = new Date(
        Date.now() + 5 * 60 * 1000
      );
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
        emailVerificationOtpExpires: new Date(
          Date.now() + 5 * 60 * 1000
        ),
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
      customer.emailVerificationOtpHash = null;
      customer.emailVerificationOtpExpires = null;
      customer.emailVerificationOtpSentAt = null;
      customer.emailVerificationAttempts = 0;

      await customer.save();
      throw emailError;
    }

    return res.status(201).json({
      success: true,
      message: "Verification OTP sent to your email.",
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Customer Registration Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create account. Please try again.",
    });
  }
};

// VERIFY SIGNUP OTP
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
        message: "Registration not found.",
      });
    }

    if (customer.emailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified. Please login.",
      });
    }

    if (customer.emailVerificationAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many attempts. Please request a new OTP.",
      });
    }

    if (
      !customer.emailVerificationOtpHash ||
      !customer.emailVerificationOtpExpires ||
      customer.emailVerificationOtpExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP.",
      });
    }

    if (!isOTPValid(otp, customer.emailVerificationOtpHash)) {
      customer.emailVerificationAttempts += 1;
      await customer.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    customer.emailVerified = true;
    customer.emailVerificationOtpHash = null;
    customer.emailVerificationOtpExpires = null;
    customer.emailVerificationAttempts = 0;
    customer.emailVerificationOtpSentAt = null;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. Please login.",
    });
  } catch (error) {
    console.error("Email Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify email.",
    });
  }
};

// RESEND SIGNUP OTP
exports.resendCustomerOTP = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Valid email is required.",
      });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationAttempts +emailVerificationOtpSentAt"
    );

    if (!customer || customer.emailVerified) {
      return res.status(400).json({
        success: false,
        message: "Unable to resend OTP. Please check your registration.",
      });
    }

    if (
      customer.emailVerificationOtpSentAt &&
      Date.now() -
        customer.emailVerificationOtpSentAt.getTime() <
        60 * 1000
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another OTP.",
      });
    }

    const otp = generateOTP();

    customer.emailVerificationOtpHash = hashOTP(otp);
    customer.emailVerificationOtpExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );
    customer.emailVerificationAttempts = 0;
    customer.emailVerificationOtpSentAt = new Date();

    await customer.save();

    try {
      await sendCustomerOTPEmail(
        customer.email,
        otp,
        "verification"
      );
    } catch (emailError) {
      customer.emailVerificationOtpHash = null;
      customer.emailVerificationOtpExpires = null;
      customer.emailVerificationOtpSentAt = null;

      await customer.save();
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend Customer OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP.",
    });
  }
};

// LOGIN CUSTOMER
exports.loginCustomer = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body || {};

    if (!isValidEmail(email) || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password are required.",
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

    if (!customer.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    if (!customer.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
        code: "EMAIL_NOT_VERIFIED",
      });
    }

    const passwordMatch = await customer.comparePassword(password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const shouldRemember = rememberMe === true;

    // Generate a cryptographically secure opaque session token.
    const sessionToken = crypto.randomBytes(32).toString("hex");
    const sessionTokenHash = hashSessionToken(sessionToken);

    const now = new Date();

    // Remember Me ON: 2 hours.
    // Remember Me OFF: 24-hour server-side safety expiry.
    const sessionDuration = shouldRemember
      ? 2 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;

    const expiresAt = new Date(now.getTime() + sessionDuration);

    await CustomerSession.create({
      customerId: customer._id,
      sessionTokenHash,
      expiresAt,
      rememberMe: shouldRemember,
      userAgent: req.get("user-agent") || "",
      ipAddress: req.ip || "",
    });

    const cookieOptions = getCustomerCookieOptions();

    // Persistent cookie only when Remember Me is enabled.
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
    console.error("Customer Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login. Please try again.",
    });
  }
};

// LOGOUT CUSTOMER
exports.logoutCustomer = async (req, res) => {
  try {
    const sessionToken = req.cookies?.[CUSTOMER_SESSION_COOKIE];

    if (sessionToken) {
      await CustomerSession.updateOne(
        {
          sessionTokenHash: hashSessionToken(sessionToken),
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
    console.error("Customer Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to logout. Please try again.",
    });
  }
};

// GET CUSTOMER PROFILE
exports.getCustomerProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      customer: customerResponse(req.customer),
    });
  } catch (error) {
    console.error("Get Customer Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
    });
  }
};

// UPDATE CUSTOMER PROFILE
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

    if (!req.customer.name) {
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
    console.error("Update Customer Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};

// UPLOAD CUSTOMER PROFILE IMAGE
exports.uploadCustomerProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile image.",
      });
    }

    const customer = await Customer.findById(req.customer._id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "cloths/customer-profiles",
          public_id: `customer_${customer._id}`,
          overwrite: true,
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });

    customer.profileImage = uploadResult.secure_url;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Profile image updated successfully.",
      customer: customerResponse(customer),
    });
  } catch (error) {
    console.error("Customer Profile Image Upload Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload profile image. Please try again.",
    });
  }
};

// CHANGE CUSTOMER PASSWORD
exports.changeCustomerPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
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
        message: "New password must contain 8 to 128 characters.",
      });
    }

    const customer = await Customer.findById(
      req.customer._id
    ).select("+passwordHash");

    if (!customer || !customer.passwordHash) {
      return res.status(400).json({
        success: false,
        message: "Password is not configured for this account.",
      });
    }

    const matches = await customer.comparePassword(currentPassword);

    if (!matches) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    customer.passwordHash = newPassword;
    await customer.save();

    // Revoke all existing customer sessions.
    await revokeCustomerSessions(customer._id);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    console.error("Change Customer Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password.",
    });
  }
};

// FORGOT PASSWORD
exports.forgotCustomerPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Valid email is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const customer = await Customer.findOne({
      email: normalizedEmail,
      emailVerified: true,
      isActive: true,
    }).select(
      "+resetPasswordOtpHash +resetPasswordOtpExpires +resetPasswordAttempts +resetPasswordOtpSentAt"
    );

    const genericMessage =
      "If an active account exists, a password reset OTP will be sent.";

    if (!customer) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    if (
      customer.resetPasswordOtpSentAt &&
      Date.now() -
        customer.resetPasswordOtpSentAt.getTime() <
        60 * 1000
    ) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    const otp = generateOTP();

    customer.resetPasswordOtpHash = hashOTP(otp);
    customer.resetPasswordOtpExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );
    customer.resetPasswordAttempts = 0;
    customer.resetPasswordOtpSentAt = new Date();

    customer.passwordResetTokenHash = null;
    customer.passwordResetTokenExpires = null;

    await customer.save();

    try {
      await sendCustomerOTPEmail(
        normalizedEmail,
        otp,
        "reset"
      );
    } catch (emailError) {
      customer.resetPasswordOtpHash = null;
      customer.resetPasswordOtpExpires = null;
      customer.resetPasswordOtpSentAt = null;

      await customer.save();
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Forgot Customer Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};

// VERIFY PASSWORD RESET OTP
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

    if (!customer || !customer.resetPasswordOtpHash) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP.",
      });
    }

    if (customer.resetPasswordAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many attempts. Request a new OTP.",
      });
    }

    if (
      !customer.resetPasswordOtpExpires ||
      customer.resetPasswordOtpExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new one.",
      });
    }

    if (!isOTPValid(otp, customer.resetPasswordOtpHash)) {
      customer.resetPasswordAttempts += 1;
      await customer.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    customer.passwordResetTokenHash = hashResetToken(resetToken);
    customer.passwordResetTokenExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    customer.resetPasswordOtpHash = null;
    customer.resetPasswordOtpExpires = null;
    customer.resetPasswordAttempts = 0;
    customer.resetPasswordOtpSentAt = null;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified. You can reset your password.",
      resetToken,
    });
  } catch (error) {
    console.error("Verify Reset OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify reset OTP.",
    });
  }
};

// RESET PASSWORD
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
        message: "Password must contain 8 to 128 characters.",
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
        message:
          "Reset session expired or already used. Please request a new OTP.",
      });
    }

    customer.passwordHash = newPassword;
    await customer.save();

    // Revoke all existing customer sessions after password reset.
    await revokeCustomerSessions(customer._id);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login.",
    });
  } catch (error) {
    console.error("Reset Customer Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};