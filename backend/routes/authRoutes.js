
const express = require("express");
const router = express.Router();

const {
  loginAdmin,
  updateAdminProfile,
  createFirstSuperAdmin,
  changeAdminPassword,
  getNotificationSettings,
  updateNotificationSettings,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// SUPER ADMIN SETUP
router.post("/setup-super-admin", createFirstSuperAdmin);

// ADMIN LOGIN
router.post("/login", loginAdmin);

// FORGOT PASSWORD - SEND OTP
router.post("/forgot-password", forgotPassword);

// VERIFY PASSWORD RESET OTP
router.post("/verify-reset-otp", verifyResetOtp);

// RESET PASSWORD
router.post("/reset-password", resetPassword);

// GET LOGGED-IN ADMIN
router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    success: true,
    admin: {
      _id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      phone: req.admin.phone,
      profileImage: req.admin.profileImage,
      role: req.admin.role,
    },
  });
});

// UPDATE ADMIN PROFILE
router.put(
  "/profile",
  protect,
  upload.single("profileImage"),
  updateAdminProfile
);

// CHANGE PASSWORD
router.put("/change-password", protect, changeAdminPassword);

// GET NOTIFICATION SETTINGS
router.get("/notifications", protect, getNotificationSettings);

// UPDATE NOTIFICATION SETTINGS
router.put("/notifications", protect, updateNotificationSettings);

module.exports = router;
