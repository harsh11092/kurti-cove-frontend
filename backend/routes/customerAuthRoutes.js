
const express = require("express");
const router = express.Router();

const customerAuthController = require("../controllers/customerAuthController");
const customerAuthMiddleware = require("../middleware/customerAuthMiddleware");
const createRedisRateLimiter = require("../middleware/redisRateLimitMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Controller exports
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
} = customerAuthController;

// Middleware exports
const { protectCustomer } = customerAuthMiddleware;

// Validate required handlers
const requiredHandlers = {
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
  protectCustomer,
};

for (const [name, handler] of Object.entries(requiredHandlers)) {
  if (typeof handler !== "function") {
    throw new TypeError(
      `Customer auth route error: "${name}" is not a function. Check its export.`
    );
  }
}

if (!upload || typeof upload.single !== "function") {
  throw new TypeError(
    "Customer auth route error: uploadMiddleware must export a Multer instance."
  );
}

// Redis rate limiters
const loginLimiter = createRedisRateLimiter({
  windowSeconds: 15 * 60,
  maxRequests: 5,
  keyPrefix: "customer-login",
  message: "Too many login attempts. Please try again after 15 minutes.",
});

const registerLimiter = createRedisRateLimiter({
  windowSeconds: 15 * 60,
  maxRequests: 5,
  keyPrefix: "customer-register",
  message: "Too many registration attempts. Please try again later.",
});

const otpVerificationLimiter = createRedisRateLimiter({
  windowSeconds: 15 * 60,
  maxRequests: 5,
  keyPrefix: "customer-otp-verify",
  message: "Too many OTP verification attempts. Please try again later.",
});

const resendOtpLimiter = createRedisRateLimiter({
  windowSeconds: 15 * 60,
  maxRequests: 3,
  keyPrefix: "customer-resend-otp",
  message: "Too many OTP requests. Please try again after 15 minutes.",
});

const forgotPasswordLimiter = createRedisRateLimiter({
  windowSeconds: 15 * 60,
  maxRequests: 3,
  keyPrefix: "customer-forgot-password",
  message: "Too many password reset requests. Please try again later.",
});

const resetPasswordLimiter = createRedisRateLimiter({
  windowSeconds: 15 * 60,
  maxRequests: 5,
  keyPrefix: "customer-reset-password",
  message: "Too many password reset attempts. Please try again later.",
});

// Customer registration
router.post("/register", registerLimiter, registerCustomer);

// Email verification
router.post(
  "/verify-email",
  otpVerificationLimiter,
  verifyCustomerEmail
);

// Resend signup OTP
router.post("/resend-otp", resendOtpLimiter, resendCustomerOTP);

// Customer login
router.post("/login", loginLimiter, loginCustomer);

// Customer logout
router.post("/logout", logoutCustomer);

// Forgot password
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotCustomerPassword
);

// Verify password reset OTP
router.post(
  "/verify-reset-otp",
  otpVerificationLimiter,
  verifyCustomerResetOTP
);

// Reset password
router.post(
  "/reset-password",
  resetPasswordLimiter,
  resetCustomerPassword
);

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
