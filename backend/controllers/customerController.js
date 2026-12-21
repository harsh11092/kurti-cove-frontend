
const Customer = require("../models/Customer");
const Order = require("../models/Order");

// GET ALL CUSTOMERS + SUMMARY FILTERS
const getCustomers = async (req, res) => {
  try {
    const {
      search = "",
      page = 1,
      limit = 10,
      filter = "all",
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.max(1, Number(limit) || 10);

    const searchRegex = new RegExp(search, "i");

    const filterCondition =
      filter === "withOrders"
        ? { totalOrders: { $gt: 0 } }
        : filter === "withSpending"
          ? { totalSpent: { $gt: 0 } }
          : {};

    const result = await Customer.aggregate([
      {
        $match: {
          isActive: true,
          $or: [
            { name: searchRegex },
            { email: searchRegex },
            { phone: searchRegex },
          ],
        },
      },
      {
        $lookup: {
          from: "orders",
          let: { customerEmail: "$email" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: [
                    { $toLower: "$customer.email" },
                    { $toLower: "$$customerEmail" },
                  ],
                },
              },
            },
          ],
          as: "orders",
        },
      },
      {
        $addFields: {
          totalOrders: {
            $size: "$orders",
          },
          totalSpent: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: "$orders",
                    as: "order",
                    cond: {
                      $ne: [
                        "$$order.orderStatus",
                        "cancelled",
                      ],
                    },
                  },
                },
                as: "order",
                in: "$$order.totalAmount",
              },
            },
          },
        },
      },
      {
        $project: {
          orders: 0,
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $facet: {
          customers: [
            ...(Object.keys(filterCondition).length
              ? [{ $match: filterCondition }]
              : []),
            {
              $skip: (currentPage - 1) * perPage,
            },
            {
              $limit: perPage,
            },
          ],

          totalCount: [
            ...(Object.keys(filterCondition).length
              ? [{ $match: filterCondition }]
              : []),
            {
              $count: "count",
            },
          ],

          allCount: [
            {
              $count: "count",
            },
          ],

          summary: [
            {
              $group: {
                _id: null,
                totalOrders: {
                  $sum: "$totalOrders",
                },
                totalSpent: {
                  $sum: "$totalSpent",
                },
              },
            },
          ],
        },
      },
    ]);

    const data = result[0];

    const totalCustomers =
      data.totalCount[0]?.count || 0;

    const allCustomers =
      data.allCount[0]?.count || 0;

    const summary = data.summary[0] || {
      totalOrders: 0,
      totalSpent: 0,
    };

    return res.status(200).json({
      success: true,
      customers: data.customers,
      totalCustomers,
      totalPages: Math.ceil(
        totalCustomers / perPage
      ),
      currentPage,

      stats: {
        totalCustomers: allCustomers,
        totalOrders: summary.totalOrders,
        totalSpent: summary.totalSpent,
      },
    });
  } catch (error) {
    console.error("Get Customers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch customers.",
    });
  }
};

// GET CUSTOMER DETAILS
const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(
      req.params.id
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const orders = await Order.find({
      "customer.email": customer.email,
    }).sort({ createdAt: -1 });

    const activeOrders = orders.filter(
      (order) => order.orderStatus !== "cancelled"
    );

    return res.status(200).json({
      success: true,
      customer,
      totalOrders: orders.length,
      totalSpent: activeOrders.reduce(
        (total, order) =>
          total + (order.totalAmount || 0),
        0
      ),
      orders,
    });
  } catch (error) {
    console.error("Get Customer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch customer details.",
    });
  }
};

// CREATE CUSTOMER
const createCustomer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      pincode,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    const existingCustomer = await Customer.findOne({
      email: normalizedEmail,
    });

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message:
          "Customer with this email already exists.",
      });
    }

    const customer = await Customer.create({
      name,
      email: normalizedEmail,
      phone,
      address,
      city,
      state,
      pincode,
    });

    return res.status(201).json({
      success: true,
      message: "Customer created successfully.",
      customer,
    });
  } catch (error) {
    console.error("Create Customer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create customer.",
    });
  }
};

// UPDATE CUSTOMER
const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully.",
      customer,
    });
  } catch (error) {
    console.error("Update Customer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update customer.",
    });
  }
};

// DELETE CUSTOMER (SOFT DELETE)
const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Customer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete customer.",
    });
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};