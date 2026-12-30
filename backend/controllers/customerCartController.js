
const mongoose = require("mongoose");

const Cart = require("../models/cart");
const Product = require("../models/Product");
const { getRedisClient } = require("../config/redis");

const CART_CACHE_TTL = 300;
const CART_CACHE_PREFIX = "customer-cart:";

// Redis cache key
const getCartCacheKey = (customerId) => {
  return `${CART_CACHE_PREFIX}${customerId}`;
};

// Clear customer's Redis cart cache
const invalidateCartCache = async (customerId) => {
  try {
    const redis = getRedisClient();

    if (redis && redis.status === "ready") {
      await redis.del(getCartCacheKey(customerId));
    }
  } catch (error) {
    console.error("Cart Cache Invalidation Error:", error.message);
  }
};

// Validate product and selected size
const validateProduct = async (productId, size) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID.");
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
    status: "Active",
  });

  if (!product) {
    throw new Error("Product is unavailable.");
  }

  if (product.sizes.length > 0) {
    if (!size || !product.sizes.includes(size)) {
      throw new Error("Please select a valid product size.");
    }
  }

  if (product.stock < 1) {
    throw new Error("Product is out of stock.");
  }

  return product;
};

// Get customer's cart
const getCustomerCart = async (req, res) => {
  try {
    const customerId = req.customer._id;
    const redis = getRedisClient();
    const cacheKey = getCartCacheKey(customerId);

    if (redis && redis.status === "ready") {
      try {
        const cachedCart = await redis.get(cacheKey);

        if (cachedCart) {
          console.log("CUSTOMER CART CACHE HIT");

          return res.status(200).json({
            success: true,
            cart: JSON.parse(cachedCart),
          });
        }
      } catch (error) {
        console.error("Cart Redis Read Error:", error.message);
      }
    }

    console.log("CUSTOMER CART CACHE MISS");

    let cart = await Cart.findOne({ customerId }).populate({
      path: "items.productId",
      select: "name price mrp discount discountPrice images stock sizes colors slug status isActive",
    });

    if (!cart) {
      cart = await Cart.create({
        customerId,
        items: [],
      });

      cart = await Cart.findById(cart._id).populate({
        path: "items.productId",
        select: "name price mrp discount discountPrice images stock sizes colors slug status isActive",
      });
    }

    const cartData = cart.toObject();

    if (redis && redis.status === "ready") {
      try {
        await redis.set(
          cacheKey,
          JSON.stringify(cartData),
          "EX",
          CART_CACHE_TTL
        );
      } catch (error) {
        console.error("Cart Redis Write Error:", error.message);
      }
    }

    return res.status(200).json({
      success: true,
      cart: cartData,
    });
  } catch (error) {
    console.error("Get Customer Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your cart.",
    });
  }
};

// Add product to customer's cart
const addToCustomerCart = async (req, res) => {
  try {
    const customerId = req.customer._id;
    const { productId, quantity = 1, size = "" } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid product quantity.",
      });
    }

    const product = await validateProduct(productId, size);

    let cart = await Cart.findOne({ customerId });

    if (!cart) {
      cart = new Cart({
        customerId,
        items: [],
      });
    }

    const existingQuantity = cart.items
      .filter(
        (item) => item.productId.toString() === productId
      )
      .reduce((total, item) => total + item.quantity, 0);

    if (existingQuantity + quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock.",
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.productId.toString() === productId &&
        item.size === size
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId,
        quantity,
        size,
      });
    }

    await cart.save();
    await invalidateCartCache(customerId);

    return res.status(200).json({
      success: true,
      message: "Product added to cart.",
    });
  } catch (error) {
    console.error("Add Customer Cart Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to add product to cart.",
    });
  }
};

// Update product quantity
const updateCustomerCartItem = async (req, res) => {
  try {
    const customerId = req.customer._id;
    const { productId, quantity, size = "" } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity.",
      });
    }

    const product = await validateProduct(productId, size);

    const cart = await Cart.findOne({ customerId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.productId.toString() === productId &&
        item.size === size
    );

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart.",
      });
    }

    const otherQuantity = cart.items
      .filter(
        (item) =>
          item.productId.toString() === productId &&
          item.size !== size
      )
      .reduce((total, item) => total + item.quantity, 0);

    if (otherQuantity + quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock.",
      });
    }

    existingItem.quantity = quantity;

    await cart.save();
    await invalidateCartCache(customerId);

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated.",
    });
  } catch (error) {
    console.error("Update Customer Cart Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update cart.",
    });
  }
};

// Remove product from cart
const removeFromCustomerCart = async (req, res) => {
  try {
    const customerId = req.customer._id;
    const { productId, size = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const cart = await Cart.findOne({ customerId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    cart.items = cart.items.filter(
      (item) =>
        !(
          item.productId.toString() === productId &&
          item.size === size
        )
    );

    await cart.save();
    await invalidateCartCache(customerId);

    return res.status(200).json({
      success: true,
      message: "Product removed from cart.",
    });
  } catch (error) {
    console.error("Remove Customer Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove product from cart.",
    });
  }
};

// Clear customer's cart
const clearCustomerCart = async (req, res) => {
  try {
    const customerId = req.customer._id;

    await Cart.findOneAndUpdate(
      { customerId },
      { $set: { items: [] } },
      { upsert: true, new: true }
    );

    await invalidateCartCache(customerId);

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully.",
    });
  } catch (error) {
    console.error("Clear Customer Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to clear cart.",
    });
  }
};

// Merge guest cart into customer's saved cart
const mergeGuestCart = async (req, res) => {
  try {
    const customerId = req.customer._id;
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: "Invalid guest cart.",
      });
    }

    if (items.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Too many cart items.",
      });
    }

    let cart = await Cart.findOne({ customerId });

    if (!cart) {
      cart = new Cart({
        customerId,
        items: [],
      });
    }

    for (const guestItem of items) {
      const productId = String(
        guestItem.productId || guestItem.id || ""
      );

      const quantity = guestItem.quantity;
      const size = guestItem.size || "";

      if (
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        continue;
      }

      let product;

      try {
        product = await validateProduct(productId, size);
      } catch {
        continue;
      }

      const existingItem = cart.items.find(
        (item) =>
          item.productId.toString() === productId &&
          item.size === size
      );

      const existingQuantity = cart.items
        .filter(
          (item) => item.productId.toString() === productId
        )
        .reduce((total, item) => total + item.quantity, 0);

      const allowedQuantity = Math.max(
        0,
        product.stock - existingQuantity
      );

      const quantityToAdd = Math.min(
        quantity,
        allowedQuantity
      );

      if (quantityToAdd < 1) continue;

      if (existingItem) {
        existingItem.quantity += quantityToAdd;
      } else {
        cart.items.push({
          productId,
          quantity: quantityToAdd,
          size,
        });
      }
    }

    await cart.save();
    await invalidateCartCache(customerId);

    return res.status(200).json({
      success: true,
      message: "Guest cart merged successfully.",
    });
  } catch (error) {
    console.error("Merge Guest Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to merge guest cart.",
    });
  }
};

module.exports = {
  getCustomerCart,
  addToCustomerCart,
  updateCustomerCartItem,
  removeFromCustomerCart,
  clearCustomerCart,
  mergeGuestCart,
};
