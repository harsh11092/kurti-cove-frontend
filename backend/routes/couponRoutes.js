
const express = require("express");
const router = express.Router();

const {
  createCoupon,
  getCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
} = require("../controllers/couponController");

const { protect } = require("../middleware/authMiddleware");

// All Coupon Routes Protected
router.get("/", protect, getCoupons);
router.get("/:id", protect, getCouponById);
router.post("/", protect, createCoupon);
router.put("/:id", protect, updateCoupon);
router.delete("/:id", protect, deleteCoupon);

module.exports = router;
