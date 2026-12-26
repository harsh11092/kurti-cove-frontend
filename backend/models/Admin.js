
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const notificationSettingsSchema = new mongoose.Schema(
  {
    orderNotifications: { type: Boolean, default: true },
    customerNotifications: { type: Boolean, default: true },
    lowStockAlerts: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    soundNotifications: { type: Boolean, default: false },
  },
  { _id: false }
);

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    profileImage: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["super_admin", "admin", "manager"],
      default: "admin",
    },

    notificationSettings: {
      type: notificationSettingsSchema,
      default: () => ({}),
    },

    isActive: {
      type: Boolean,
      default: true,
    },

        resetPasswordOtpHash: {
      type: String,
      default: null,
    },

    resetPasswordOtpExpires: {
      type: Date,
      default: null,
    },

    resetPasswordOtpAttempts: {
      type: Number,
      default: 0,
    },

    resetPasswordOtpSentAt: {
      type: Date,
      default: null,
    },

    deactivatedAt: {
      type: Date,
      default: null,
    },

    deactivatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  { timestamps: true }
);

adminSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model("Admin", adminSchema);
