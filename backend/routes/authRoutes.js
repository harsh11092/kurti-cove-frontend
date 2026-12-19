const express = require("express");
const router = express.Router();

const { loginAdmin } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Admin Login
router.post("/login", loginAdmin);

// Verify Logged-in Admin
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
});module.exports = router;