
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../models/Order");
const Product = require("../models/Product");

// Generate unique order number
const generateOrderNumber = () => {
  return `CL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
};

// Create customer order
const createCustomerOrder = async (req, res) => {
  const reducedStock = [];

  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    const address = shippingAddress || req.body;

    const requiredFields = [
      "address",
      "city",
      "state",
      "pincode",
    ];

    for (const field of requiredFields) {
      if (
        typeof address[field] !== "string" ||
        !address[field].trim()
      ) {
        return res.status(400).json({
          success: false,
          message: `Please provide ${field}.`,
        });
      }
    }

    // Validate and normalize cart items
    const normalizedItems = [];

    for (const item of items) {
      const productId = item.productId || item.id;

      if (
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity in cart.",
        });
      }

      normalizedItems.push({
        productId: String(productId),
        quantity: Number(item.quantity),
        size: typeof item.size === "string" ? item.size.trim() : "",
      });
    }

    // Combine duplicate products for stock validation
    const quantityMap = new Map();

    for (const item of normalizedItems) {
      const current = quantityMap.get(item.productId) || 0;
      quantityMap.set(item.productId, current + item.quantity);
    }

    const productIds = [...quantityMap.keys()];

    const products = await Product.find({
      _id: { $in: productIds },
      status: "Active",
      isActive: true,
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products are unavailable.",
      });
    }

    const productMap = new Map(
      products.map((product) => [
        product._id.toString(),
        product,
      ])
    );

    // Validate selected sizes
    for (const item of normalizedItems) {
      const product = productMap.get(item.productId);

      if (
        product.sizes.length > 0 &&
        (!item.size || !product.sizes.includes(item.size))
      ) {
        return res.status(400).json({
          success: false,
          message: `Please select a valid size for ${product.name}.`,
        });
      }
    }

    // Atomically reduce stock for every product
    for (const [productId, quantity] of quantityMap.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          status: "Active",
          isActive: true,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity },
        },
        { new: true }
      );

      if (!updatedProduct) {
        throw new Error(
          "INSUFFICIENT_STOCK"
        );
      }

      reducedStock.push({
        productId,
        quantity,
      });
    }

    // Prepare order item snapshots using database prices
    const orderItems = normalizedItems.map((item) => {
      const product = productMap.get(item.productId);

      const actualPrice =
        product.discountPrice > 0
          ? product.discountPrice
          : product.price;

      return {
        product: product._id,
        name: product.name,
        price: actualPrice,
        quantity: item.quantity,
        size: item.size,
        image: product.images?.[0] || "",
      };
    });

    const subtotal = orderItems.reduce(
      (total, item) =>
        total + item.price * item.quantity,
      0
    );

    // Shipping charge is controlled by backend
    const shippingCharge = 0;
    const totalAmount = subtotal + shippingCharge;

    const normalizedPaymentMethod =
      String(paymentMethod || "COD").toUpperCase();

    if (
      !["COD", "ONLINE"].includes(normalizedPaymentMethod)
    ) {
      throw new Error("INVALID_PAYMENT_METHOD");
    }

    const customer = req.customer;

    if (!customer.phone && !req.body.phone) {
      throw new Error("CUSTOMER_PHONE_REQUIRED");
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),

      customerId: customer._id,

      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone || req.body.phone,
      },

      shippingAddress: {
        address: address.address.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        pincode: address.pincode.trim(),
      },

      items: orderItems,
      subtotal,
      shippingCharge,
      totalAmount,

      paymentMethod: normalizedPaymentMethod,

      // Online payment remains pending until a real gateway confirms it
      paymentStatus: "pending",
      orderStatus: "pending",

      statusHistory: [
        {
          status: "pending",
          note: "Order placed by customer.",
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });
  } catch (error) {
    // Restore stock if order creation fails
    for (const item of reducedStock.reverse()) {
      try {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.quantity } }
        );
      } catch (restoreError) {
        console.error(
          "Stock restoration failed:",
          restoreError.message
        );
      }
    }

    console.error("Customer order error:", error);

    if (error.message === "INSUFFICIENT_STOCK") {
      return res.status(409).json({
        success: false,
        message: "Some products are out of stock. Please update your cart.",
      });
    }

    if (error.message === "INVALID_PAYMENT_METHOD") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    if (error.message === "CUSTOMER_PHONE_REQUIRED") {
      return res.status(400).json({
        success: false,
        message: "Customer phone number is required.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to place your order. Please try again.",
    });
  }
};

// Get logged-in customer's orders
const getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customerId: req.customer._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get customer orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// Get one order belonging to logged-in customer
const getCustomerOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: id,
      customerId: req.customer._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get customer order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
};

module.exports = {
  createCustomerOrder,
  getCustomerOrders,
  getCustomerOrder,
};
