
const express = require("express");
const router = express.Router();

const {
  getApprovedUsers,
  getDeactivatedUsers,
  changeUserRole,
  deactivateUser,
  reactivateUser,
  deleteUserPermanently,
} = require("../controllers/userManagementController");

const {
  protect,
  requireSuperAdmin,
} = require("../middleware/authMiddleware");

// All routes require Super Admin authentication
router.use(protect, requireSuperAdmin);

// Approved users
router.get("/approved", getApprovedUsers);

// Deactivated users
router.get("/deactivated", getDeactivatedUsers);

// Change Admin / Manager role
router.put("/:id/role", changeUserRole);

// Deactivate account
router.put("/:id/deactivate", deactivateUser);

// Reactivate account
router.put("/:id/reactivate", reactivateUser);

// Permanently delete deactivated account
router.delete("/:id", deleteUserPermanently);

module.exports = router;
