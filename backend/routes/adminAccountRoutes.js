const express = require("express");
const router = express.Router();

const {
  sendAdminOTP,
  verifyAdminOTP,
} = require("../controllers/adminAccountController");

const {
  protect,
  requireSuperAdmin,
} = require("../middleware/authMiddleware");

// Send OTP - Super Admin only
router.post(
  "/send-otp",
  protect,
  requireSuperAdmin,
  sendAdminOTP
);

// Verify OTP and create account - Super Admin only
router.post(
  "/verify-otp",
  protect,
  requireSuperAdmin,
  verifyAdminOTP
);

module.exports = router;