
const express = require("express");
const router = express.Router();

const {
  getStoreSettings,
  updateStoreSettings,
} = require("../controllers/storeSettingsController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Get Store Settings
router.get("/", protect, getStoreSettings);

// Update Store Settings with Logo
router.put(
  "/",
  protect,
  upload.single("logo"),
  updateStoreSettings
);

module.exports = router;
