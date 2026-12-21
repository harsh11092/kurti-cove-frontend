
const Product = require("../models/Product");
const StockHistory = require("../models/StockHistory");
const mongoose = require("mongoose");

// Get Inventory Dashboard
const getInventory = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name")
      .sort({ updatedAt: -1 });

    const totalProducts = products.length;

    const totalStock = products.reduce(
      (total, product) => total + product.stock,
      0
    );

    const lowStockProducts = products.filter(
      (product) => product.stock > 0 && product.stock <= 10
    );

    const outOfStockProducts = products.filter(
      (product) => product.stock === 0
    );

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        totalStock,
        lowStock: lowStockProducts.length,
        outOfStock: outOfStockProducts.length,
      },
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Stock
const updateStock = async (req, res) => {
  try {
    const { productId, type, quantity, note } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!["Stock In", "Stock Out"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock operation.",
      });
    }

    const stockQuantity = Number(quantity);

    if (!Number.isInteger(stockQuantity) || stockQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number.",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const previousStock = product.stock;

    const newStock =
      type === "Stock In"
        ? previousStock + stockQuantity
        : previousStock - stockQuantity;

    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Insufficient stock available.",
      });
    }

    product.stock = newStock;
    await product.save();

    const history = await StockHistory.create({
      product: product._id,
      type,
      quantity: stockQuantity,
      previousStock,
      newStock,
      note: note || "",
      updatedBy: req.user?._id || null,
    });

    res.status(200).json({
      success: true,
      message: "Stock updated successfully.",
      product,
      history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Stock History
const getStockHistory = async (req, res) => {
  try {
    const history = await StockHistory.find()
      .populate("product", "name sku images")
      .populate("updatedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getInventory,
  updateStock,
  getStockHistory,
};
