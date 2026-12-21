
const mongoose = require("mongoose");
const Coupon = require("../models/Coupon");

// Validate Coupon ID
const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Validate Coupon Details
const validateCoupon = (data, isUpdate = false) => {
  const {
    code,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscount,
    expiryDate,
    usageLimit,
    isActive,
  } = data;

  if (!isUpdate) {
    if (!code || !discountType || discountValue === undefined || !expiryDate) {
      return "Please provide all required fields.";
    }
  }

  if (discountType !== undefined) {
    if (!["Percentage", "Fixed"].includes(discountType)) {
      return "Invalid discount type.";
    }
  }

  if (discountValue !== undefined) {
    const value = Number(discountValue);

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (discountType === "Percentage" && value > 100)
    ) {
      return "Invalid discount value.";
    }
  }

  if (minOrderAmount !== undefined) {
    const amount = Number(minOrderAmount);

    if (!Number.isFinite(amount) || amount < 0) {
      return "Minimum order amount must be zero or greater.";
    }
  }

  if (maxDiscount !== undefined && maxDiscount !== null) {
    const amount = Number(maxDiscount);

    if (!Number.isFinite(amount) || amount < 0) {
      return "Maximum discount must be zero or greater.";
    }
  }

  if (usageLimit !== undefined && usageLimit !== null) {
    const limit = Number(usageLimit);

    if (!Number.isInteger(limit) || limit < 1) {
      return "Usage limit must be a positive whole number.";
    }
  }

  if (expiryDate !== undefined) {
    const date = new Date(expiryDate);

    if (Number.isNaN(date.getTime())) {
      return "Invalid expiry date.";
    }

    if (date <= new Date()) {
      return "Expiry date must be in the future.";
    }
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    return "Invalid coupon status.";
  }

  return null;
};

// Create Coupon
const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      expiryDate,
      usageLimit,
      isActive,
    } = req.body;

    const validationError = validateCoupon(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const normalizedCode = String(code).trim().toUpperCase();

    if (!normalizedCode) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required.",
      });
    }

    const existingCoupon = await Coupon.findOne({
      code: normalizedCode,
    });

    if (existingCoupon) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists.",
      });
    }

    const coupon = await Coupon.create({
      code: normalizedCode,
      discountType,
      discountValue: Number(discountValue),
      minOrderAmount:
        minOrderAmount !== undefined ? Number(minOrderAmount) : 0,
      maxDiscount:
        maxDiscount !== undefined && maxDiscount !== null
          ? Number(maxDiscount)
          : null,
      expiryDate,
      usageLimit:
        usageLimit !== undefined && usageLimit !== null
          ? Number(usageLimit)
          : null,
      isActive: isActive !== undefined ? isActive : true,
    });

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully.",
      coupon,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Coupons
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: coupons.length,
      coupons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Coupon
const getCouponById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID.",
      });
    }

    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.status(200).json({
      success: true,
      coupon,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Coupon
const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID.",
      });
    }

    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    const allowedFields = [
      "code",
      "discountType",
      "discountValue",
      "minOrderAmount",
      "maxDiscount",
      "expiryDate",
      "usageLimit",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedData = {
      ...coupon.toObject(),
      ...updates,
    };

    const validationError = validateCoupon(updatedData, true);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (updates.code !== undefined) {
      updates.code = String(updates.code).trim().toUpperCase();

      if (!updates.code) {
        return res.status(400).json({
          success: false,
          message: "Coupon code is required.",
        });
      }

      const existingCoupon = await Coupon.findOne({
        code: updates.code,
        _id: { $ne: id },
      });

      if (existingCoupon) {
        return res.status(409).json({
          success: false,
          message: "Coupon code already exists.",
        });
      }
    }

    if (updates.discountValue !== undefined) {
      updates.discountValue = Number(updates.discountValue);
    }

    if (updates.minOrderAmount !== undefined) {
      updates.minOrderAmount = Number(updates.minOrderAmount);
    }

    if (updates.maxDiscount !== undefined && updates.maxDiscount !== null) {
      updates.maxDiscount = Number(updates.maxDiscount);
    }

    if (updates.usageLimit !== undefined && updates.usageLimit !== null) {
      updates.usageLimit = Number(updates.usageLimit);
    }

    if (
      updates.usageLimit !== undefined &&
      updates.usageLimit !== null &&
      updates.usageLimit < coupon.usedCount
    ) {
      return res.status(400).json({
        success: false,
        message: `Usage limit cannot be less than coupons already used (${coupon.usedCount}).`,
      });
    }

    Object.assign(coupon, updates);

    await coupon.save();

    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully.",
      coupon,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Coupon
const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID.",
      });
    }

    const coupon = await Coupon.findByIdAndDelete(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Coupon deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCoupon,
  getCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
};
