
const Admin = require("../models/Admin");

// ======================================
// GET APPROVED USERS
// ======================================
const getApprovedUsers = async (req, res) => {
  try {
    const users = await Admin.find({
      role: { $in: ["admin", "manager"] },
      isActive: { $ne: false },
    })
      .select("-password")
      .populate("deactivatedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get approved users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch approved users.",
    });
  }
};

// ======================================
// GET DEACTIVATED USERS
// ======================================
const getDeactivatedUsers = async (req, res) => {
  try {
    const users = await Admin.find({
      role: { $in: ["admin", "manager"] },
      isActive: false,
    })
      .select("-password")
      .populate("deactivatedBy", "name email")
      .sort({ deactivatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get deactivated users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch deactivated users.",
    });
  }
};

// ======================================
// CHANGE USER ROLE
// ======================================
const changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const { id } = req.params;

    if (!["admin", "manager"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be admin or manager.",
      });
    }

    const user = await Admin.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Super Admin role cannot be changed.",
      });
    }

    if (user.isActive === false) {
      return res.status(400).json({
        success: false,
        message: "Reactivate this account before changing its role.",
      });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User role changed to ${role} successfully.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Change user role error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to change user role.",
    });
  }
};

// ======================================
// DEACTIVATE USER
// ======================================
const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.admin._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const user = await Admin.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Super Admin account cannot be deactivated.",
      });
    }

    if (user.isActive === false) {
      return res.status(400).json({
        success: false,
        message: "This account is already deactivated.",
      });
    }

    user.isActive = false;
    user.deactivatedAt = new Date();
    user.deactivatedBy = req.admin._id;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User account deactivated successfully.",
    });
  } catch (error) {
    console.error("Deactivate user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate user.",
    });
  }
};

// ======================================
// REACTIVATE USER
// ======================================
const reactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await Admin.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Super Admin account cannot be managed here.",
      });
    }

    if (user.isActive !== false) {
      return res.status(400).json({
        success: false,
        message: "This account is already active.",
      });
    }

    user.isActive = true;
    user.deactivatedAt = null;
    user.deactivatedBy = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User account reactivated successfully.",
    });
  } catch (error) {
    console.error("Reactivate user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reactivate user.",
    });
  }
};

// ======================================
// PERMANENTLY DELETE USER
// ======================================
const deleteUserPermanently = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.admin._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    const user = await Admin.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Super Admin account cannot be deleted.",
      });
    }

    if (user.isActive !== false) {
      return res.status(400).json({
        success: false,
        message: "Deactivate the account before permanent deletion.",
      });
    }

    await Admin.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User permanently deleted successfully.",
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user.",
    });
  }
};

// ======================================
// EXPORT CONTROLLERS
// ======================================
module.exports = {
  getApprovedUsers,
  getDeactivatedUsers,
  changeUserRole,
  deactivateUser,
  reactivateUser,
  deleteUserPermanently,
};
