const express = require("express");
const router = express.Router();

const {
  getOrders,
  getOrderStats,
  getOrder,
  updateOrder,
  deleteOrder,
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getOrders);

// Stats route must be before /:id
router.get("/stats", protect, getOrderStats);

router.get("/:id", protect, getOrder);
router.put("/:id", protect, updateOrder);
router.delete("/:id", protect, deleteOrder);

module.exports = router;