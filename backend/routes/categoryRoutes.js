
const express = require("express");
const router = express.Router();

const {
  addCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const upload = require("../middleware/uploadMiddleware");

// Add category with image upload
router.post("/", upload.single("image"), addCategory);

// Get all categories
router.get("/", getCategories);

// Get single category
router.get("/:id", getCategoryById);

// Update category with optional image upload
router.put("/:id", upload.single("image"), updateCategory);

// Delete category
router.delete("/:id", deleteCategory);

module.exports = router;
