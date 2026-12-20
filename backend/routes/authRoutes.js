const express = require("express");
const router = express.Router();

const {
  loginAdmin,
  updateAdminProfile,
  createFirstSuperAdmin,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// First Super Admin Setup
router.post("/setup-super-admin", createFirstSuperAdmin);

// Admin Login
router.post("/login", loginAdmin);

// Get Logged-in Admin
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      phone: req.admin.phone,
      role: req.admin.role,
      profileImage: req.admin.profileImage,
    },
  });
});

// Update Admin Profile with Profile Image
router.put(
  "/profile",
  protect,
  upload.single("profileImage"),
  updateAdminProfile
);

module.exports = router;