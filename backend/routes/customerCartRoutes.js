
const express = require("express");
const router = express.Router();

const {
  getCustomerCart,
  addToCustomerCart,
  updateCustomerCartItem,
  removeFromCustomerCart,
  clearCustomerCart,
  mergeGuestCart,
} = require("../controllers/customerCartController");

const {
  protectCustomer,
} = require("../middleware/customerAuthMiddleware");

// All cart routes require customer authentication
router.use(protectCustomer);

// Get logged-in customer's cart
router.get("/", getCustomerCart);

// Add product to cart
router.post("/add", addToCustomerCart);

// Update product quantity
router.put("/update", updateCustomerCartItem);

// Remove product from cart
router.delete("/remove", removeFromCustomerCart);

// Clear complete cart
router.delete("/clear", clearCustomerCart);

// Merge guest cart after login
router.post("/merge", mergeGuestCart);

module.exports = router;
