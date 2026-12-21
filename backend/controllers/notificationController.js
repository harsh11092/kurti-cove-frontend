
const Order = require("../models/Order");
const Product = require("../models/Product");
const Customer = require("../models/Customer");

// Get notification counts
const getNotificationSummary = async (req, res) => {
  try {
    const last24Hours = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const [
      totalOrders,
      newOrders,
      totalProducts,
      newProducts,
      totalCustomers,
      newCustomers,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({
        createdAt: { $gte: last24Hours },
      }),

      Product.countDocuments(),
      Product.countDocuments({
        createdAt: { $gte: last24Hours },
      }),

      Customer.countDocuments({ isActive: true }),
      Customer.countDocuments({
        isActive: true,
        createdAt: { $gte: last24Hours },
      }),
    ]);

    res.status(200).json({
      success: true,
      notifications: {
        orders: {
          total: totalOrders,
          new: newOrders,
        },
        products: {
          total: totalProducts,
          new: newProducts,
        },
        customers: {
          total: totalCustomers,
          new: newCustomers,
        },
        totalNew:
          newOrders + newProducts + newCustomers,
      },
    });
  } catch (error) {
    console.error("Notification Summary Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch notification summary.",
    });
  }
};

module.exports = {
  getNotificationSummary,
};
