const express = require("express");
const router = express.Router();

const {
  submitRegistrationRequest,
  resendRegistrationOTP,
  verifyRegistrationOTP,
  getPendingRequests,
  approveRegistrationRequest,
  rejectRegistrationRequest,
} = require("../controllers/registrationController");

const { protect } = require("../middleware/authMiddleware");

// ======================================
// PUBLIC REGISTRATION ROUTES
// ======================================

// Submit registration and send OTP
router.post("/", submitRegistrationRequest);

// Resend OTP
router.post("/resend-otp", resendRegistrationOTP);

// Verify OTP
router.post("/verify-otp", verifyRegistrationOTP);

// ======================================
// SUPER ADMIN ROUTES
// ======================================

router.get("/pending", protect, getPendingRequests);

router.put("/approve/:id", protect, approveRegistrationRequest);

router.put("/reject/:id", protect, rejectRegistrationRequest);

module.exports = router;