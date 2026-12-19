
const express = require("express");
const router = express.Router();

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Public routes
router.get("/", getProducts);
router.get("/:id", getProduct);

// Temporary Debug Middleware
const debugProductRequest = (req, res, next) => {
  console.log("\n========== ROUTE DEBUG ==========");
  console.log("REQUEST BODY:", req.body);
  console.log("REQUEST FILES:", req.files?.length);
  console.log("REQUEST FILE DETAILS:", req.files?.map(file => ({
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
  })));
  console.log("=================================\n");

  next();
};

// Protected admin routes
router.post(
  "/",
  protect,
  upload.array("images", 5),
  debugProductRequest,
  createProduct
);

router.put(
  "/:id",
  protect,
  upload.array("images", 5),
  updateProduct
);

router.delete("/:id", protect, deleteProduct);

module.exports = router;
