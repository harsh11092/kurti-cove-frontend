
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const customerSchema = new mongoose.Schema(
  {
    // Basic customer details
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },

    // Customer profile image
    profileImage: {
      type: String,
      default: "",
      trim: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    city: {
      type: String,
      default: "",
      trim: true,
    },

    state: {
      type: String,
      default: "",
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },

    // Customer authentication
    passwordHash: {
      type: String,
      select: false,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    termsAcceptedAt: {
      type: Date,
      default: null,
    },

    // Signup email verification OTP
    emailVerificationOtpHash: {
      type: String,
      default: null,
      select: false,
    },

    emailVerificationOtpExpires: {
      type: Date,
      default: null,
      select: false,
    },

    emailVerificationAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    emailVerificationOtpSentAt: {
      type: Date,
      default: null,
      select: false,
    },

    // Password reset OTP
    resetPasswordOtpHash: {
      type: String,
      default: null,
      select: false,
    },

    resetPasswordOtpExpires: {
      type: Date,
      default: null,
      select: false,
    },

    resetPasswordAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    resetPasswordOtpSentAt: {
      type: Date,
      default: null,
      select: false,
    },

    // One-time password reset token
    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    passwordResetTokenExpires: {
      type: Date,
      default: null,
      select: false,
    },

    // Customer account status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password whenever passwordHash changes
customerSchema.pre("save", async function () {
  if (!this.isModified("passwordHash") || !this.passwordHash) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

// Compare entered password with stored password hash
customerSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.passwordHash) {
    return false;
  }

  return bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model("Customer", customerSchema);
