
const express = require("express");
const router = express.Router();

const {
  getNotificationSummary,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

router.get("/summary", protect, getNotificationSummary);

module.exports = router;
