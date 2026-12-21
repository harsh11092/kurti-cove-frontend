
const express = require("express");
const router = express.Router();

const {
  getReportSummary,
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");

router.get("/summary", protect, getReportSummary);

module.exports = router;
