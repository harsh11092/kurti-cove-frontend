
const express = require("express");
const router = express.Router();

const {
  getInventory,
  updateStock,
  getStockHistory,
} = require("../controllers/inventoryController");

const { protect } = require("../middleware/authMiddleware");

// All inventory routes protected
router.get("/", protect, getInventory);
router.post("/update-stock", protect, updateStock);
router.get("/history", protect, getStockHistory);

module.exports = router;
