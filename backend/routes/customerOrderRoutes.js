
const express = require("express");
const router = express.Router();

const {
  createCustomerOrder,
  getCustomerOrders,
  getCustomerOrder,
} = require("../controllers/customerOrderController");

const {
  protectCustomer,
} = require("../middleware/customerAuthMiddleware");

// All customer order routes require authentication
router.use(protectCustomer);

// Place new order
router.post("/", createCustomerOrder);

// Get logged-in customer's orders
router.get("/", getCustomerOrders);

// Get single order details
router.get("/:id", getCustomerOrder);

module.exports = router;
