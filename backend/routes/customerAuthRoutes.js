
const express = require("express");
const router = express.Router();

const {
  registerCustomer,
  verifyCustomerEmail,
  resendCustomerOTP,
  loginCustomer,
  logoutCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  changeCustomerPassword,
  forgotCustomerPassword,
  verifyCustomerResetOTP,
  resetCustomerPassword,
  uploadCustomerProfileImage,
} = require("../controllers/customerAuthController");

const {
  protectCustomer,
} = require("../middleware/customerAuthMiddleware");

const upload = require("../middleware/uploadMiddleware");

// Customer registration
router.post("/register", registerCustomer);

// Email verification
router.post("/verify-email", verifyCustomerEmail);

// Resend signup OTP
router.post("/resend-otp", resendCustomerOTP);

// Customer login
router.post("/login", loginCustomer);

// Customer logout
router.post("/logout", logoutCustomer);

// Forgot password
router.post("/forgot-password", forgotCustomerPassword);

// Verify password reset OTP
router.post("/verify-reset-otp", verifyCustomerResetOTP);

// Reset password
router.post("/reset-password", resetCustomerPassword);

// Protected customer profile
router.get("/me", protectCustomer, getCustomerProfile);

// Update customer profile
router.put("/profile", protectCustomer, updateCustomerProfile);

// Upload customer profile image
router.put(
  "/profile-image",
  protectCustomer,
  upload.single("profileImage"),
  uploadCustomerProfileImage
);

// Change customer password
router.put(
  "/change-password",
  protectCustomer,
  changeCustomerPassword
);

module.exports = router;
