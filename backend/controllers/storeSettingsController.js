
const StoreSettings = require("../models/StoreSettings");
const fs = require("fs");
const path = require("path");

// ========================================
// GET STORE SETTINGS
// ========================================
const getStoreSettings = async (req, res) => {
  try {
    let settings = await StoreSettings.findOne();

    if (!settings) {
      settings = await StoreSettings.create({
        storeName: "Kurti Cover",
        updatedBy: req.admin?._id || null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Store settings fetched successfully",
      settings,
    });
  } catch (error) {
    console.error("Get Store Settings Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch store settings",
    });
  }
};

// ========================================
// UPDATE STORE SETTINGS
// ========================================
const updateStoreSettings = async (req, res) => {
  try {
    const {
      storeName,
      email,
      phone,
      address,
      currency,
    } = req.body;

   

    // Validate Store Name
    if (!storeName || !storeName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Store name is required",
      });
    }

    // Validate Currency
    if (!["INR", "USD", "EUR"].includes(currency)) {
      return res.status(400).json({
        success: false,
        message: "Invalid currency",
      });
    }

    let settings = await StoreSettings.findOne();

    const updateData = {
      storeName: storeName.trim(),
      email: email || "",
      phone: phone || "",
      address: address || "",
      currency,
      updatedBy: req.admin?._id || null,
    };

    // ========================================
    // SAVE STORE LOGO PERMANENTLY
    // ========================================
    if (req.file) {
      const uploadDir = path.join(__dirname, "../uploads");

      // Create uploads folder if not exists
      await fs.promises.mkdir(uploadDir, {
        recursive: true,
      });

      // Allowed image formats
      const extensionMap = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
      };

      const extension = extensionMap[req.file.mimetype];

      if (!extension) {
        return res.status(400).json({
          success: false,
          message: "Only JPG, PNG and WEBP images are allowed",
        });
      }

      // Generate unique filename
      const fileName = `store-logo-${Date.now()}-${Math.round(
        Math.random() * 100000
      )}${extension}`;

      const filePath = path.join(uploadDir, fileName);

      // Write image buffer to uploads folder
      await fs.promises.writeFile(filePath, req.file.buffer);

      // Save image path in MongoDB
      updateData.logo = `/uploads/${fileName}`;
    }

    // ========================================
    // CREATE OR UPDATE DATABASE RECORD
    // ========================================
    if (!settings) {
      settings = await StoreSettings.create(updateData);
    } else {
      settings = await StoreSettings.findByIdAndUpdate(
        settings._id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );
    }

    res.status(200).json({
      success: true,
      message: "Store settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("Update Store Settings Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update store settings",
      error: error.message,
    });
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================
module.exports = {
  getStoreSettings,
  updateStoreSettings,
};
