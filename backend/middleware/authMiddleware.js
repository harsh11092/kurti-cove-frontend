
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

// ======================================
// VERIFY LOGIN TOKEN + ACTIVE ACCOUNT
// ======================================

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const admin = await Admin.findById(decoded.id)
      .select("-password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Admin account not found.",
      });
    }

    // Block deactivated accounts, including old tokens
    if (admin.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Contact Super Admin.",
      });
    }

    req.admin = admin;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// ======================================
// ONLY SUPER ADMIN ACCESS
// ======================================

const requireSuperAdmin = (req, res, next) => {
  if (
    !req.admin ||
    req.admin.role !== "super_admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only Super Admin can perform this action.",
    });
  }

  next();
};

// ======================================
// EXPORT MIDDLEWARE
// ======================================

module.exports = {
  protect,
  requireSuperAdmin,
};
