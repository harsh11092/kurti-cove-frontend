
const Order = require("../models/Order");
const Product = require("../models/Product");
const Customer = require("../models/Customer");

const getReportSummary = async (req, res) => {
  try {
    const period = Math.min(
      Math.max(parseInt(req.query.period, 10) || 30, 1),
      365
    );

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - period);
    startDate.setHours(0, 0, 0, 0);

    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      periodOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
      cancelledOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Customer.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.find({
        createdAt: { $gte: startDate },
      }).lean(),
      Order.countDocuments({ status: "Pending" }),
      Order.countDocuments({ status: "Processing" }),
      Order.countDocuments({ status: "Completed" }),
      Order.countDocuments({ status: "Cancelled" }),
    ]);

    // Calculate revenue and daily sales
    let totalRevenue = 0;

    const dailyReports = {};

    periodOrders.forEach((order) => {
      const date = new Date(order.createdAt)
        .toISOString()
        .split("T")[0];

      if (!dailyReports[date]) {
        dailyReports[date] = {
          date,
          sales: 0,
          orders: 0,
        };
      }

      const amount = Number(
        order.totalAmount ||
        order.totalPrice ||
        order.grandTotal ||
        order.amount ||
        0
      );

      dailyReports[date].sales += amount;
      dailyReports[date].orders += 1;

      const status = String(order.status || "").toLowerCase();

      if (
        !["cancelled", "canceled", "failed"].includes(status)
      ) {
        totalRevenue += amount;
      }
    });

    // Fill missing dates with zero values
    const salesChart = [];
    const orderChart = [];

    for (let i = 0; i < period; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      const dateKey = date.toISOString().split("T")[0];

      const dayData = dailyReports[dateKey] || {
        date: dateKey,
        sales: 0,
        orders: 0,
      };

      salesChart.push({
        date: dateKey,
        sales: Math.round(dayData.sales),
      });

      orderChart.push({
        date: dateKey,
        orders: dayData.orders,
      });
    }

    res.status(200).json({
      success: true,
      report: {
        summary: {
          totalRevenue,
          totalOrders,
          totalProducts,
          totalCustomers,
          pendingOrders,
          processingOrders,
          completedOrders,
          cancelledOrders,
        },
        salesChart,
        orderChart,
      },
    });
  } catch (error) {
    console.error("Report Summary Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate reports.",
    });
  }
};

module.exports = {
  getReportSummary,
};
