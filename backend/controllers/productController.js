
const Product = require("../models/Product");
const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");
const mongoose = require("mongoose");
const { getRedisClient } = require("../config/redis");

const PRODUCT_LIST_CACHE_KEY = "products:all";
const PRODUCT_CACHE_PREFIX = "product:";
const CACHE_TTL = 60;

// Redis cache helpers
const getCache = async (key) => {
  try {
    const redis = getRedisClient();

    if (!redis || redis.status !== "ready") {
      return null;
    }

    const cachedData = await redis.get(key);

    if (!cachedData) {
      return null;
    }

    return JSON.parse(cachedData);
  } catch (error) {
    console.error("Redis Cache Read Error:", error.message);
    return null;
  }
};

const setCache = async (key, data) => {
  try {
    const redis = getRedisClient();

    if (!redis || redis.status !== "ready") {
      return;
    }

    await redis.set(
      key,
      JSON.stringify(data),
      "EX",
      CACHE_TTL
    );
  } catch (error) {
    console.error("Redis Cache Write Error:", error.message);
  }
};

const invalidateProductCache = async (productId = null) => {
  try {
    const redis = getRedisClient();

    if (!redis || redis.status !== "ready") {
      return;
    }

    const keys = [PRODUCT_LIST_CACHE_KEY];

    if (productId) {
      keys.push(`${PRODUCT_CACHE_PREFIX}${productId}`);
    }

    await redis.del(...keys);

    console.log("Product cache invalidated successfully.");
  } catch (error) {
    console.error("Redis Cache Invalidation Error:", error.message);
  }
};

// Upload image buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "kurti-cover/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result.secure_url);
      }
    );

    uploadStream.end(fileBuffer);
  });
};

// Parse array fields from FormData
const parseArray = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value;
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
};

// Create slug
const createSlug = (name) => {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    Date.now()
  );
};

// Get All Products
const getProducts = async (req, res) => {
  try {
    const cachedProducts = await getCache(PRODUCT_LIST_CACHE_KEY);

    if (cachedProducts) {
      console.log("PRODUCTS CACHE HIT - Redis se data mila");

      return res.status(200).json(cachedProducts);
    }

    console.log("PRODUCTS CACHE MISS - MongoDB se data aa raha hai");

    const products = await Product.find()
      .populate("category", "name")
      .sort({ createdAt: -1 });

    const response = {
      success: true,
      count: products.length,
      products,
    };

    await setCache(PRODUCT_LIST_CACHE_KEY, response);

    res.status(200).json(response);
  } catch (error) {
    console.error("Get Products Error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Product
const getProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const cacheKey = `${PRODUCT_CACHE_PREFIX}${req.params.id}`;

    const cachedProduct = await getCache(cacheKey);

    if (cachedProduct) {
      console.log("SINGLE PRODUCT CACHE HIT:", req.params.id);

      return res.status(200).json(cachedProduct);
    }

    console.log("SINGLE PRODUCT CACHE MISS:", req.params.id);

    const product = await Product.findById(req.params.id)
      .populate("category", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const response = {
      success: true,
      product,
    };

    await setCache(cacheKey, response);

    res.status(200).json(response);
  } catch (error) {
    console.error("Get Product Error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create Product
const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      brand,
      gender,
      description,
      price,
      mrp,
      stock,
      status,
      date,
    } = req.body;

    if (!name || !category || price === undefined || mrp === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, category, price and MRP are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: "Selected category does not exist.",
      });
    }

    const sellingPrice = Number(price);
    const mrpPrice = Number(mrp);
    const stockCount = Number(stock || 0);

    if (
      !Number.isFinite(sellingPrice) ||
      !Number.isFinite(mrpPrice) ||
      !Number.isFinite(stockCount) ||
      sellingPrice < 0 ||
      mrpPrice < sellingPrice ||
      stockCount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid price, MRP and stock values.",
      });
    }

    if (req.files && req.files.length > 5) {
      return res.status(400).json({
        success: false,
        message: "Maximum 5 images are allowed.",
      });
    }

    const images = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const imageUrl = await uploadToCloudinary(file.buffer);
        images.push(imageUrl);
      }
    }

    const discount =
      mrpPrice > 0
        ? Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100)
        : 0;

    const product = await Product.create({
      name: name.trim(),
      sku: sku || undefined,
      slug: createSlug(name),
      category,
      brand: brand || "Kurti Cover",
      gender: gender || "Female",
      description: description || "",
      price: sellingPrice,
      mrp: mrpPrice,
      discount,
      discountPrice: sellingPrice,
      stock: stockCount,
      sizes: parseArray(req.body.sizes),
      colors: parseArray(req.body.colors),
      tags: parseArray(req.body.tags),
      images,
      date: date || Date.now(),
      status: status || "Active",
      isActive: (status || "Active") === "Active",
    });

    await invalidateProductCache();

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    console.error("Create Product Error:", error.message);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Product
const updateProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const updates = { ...req.body };

    delete updates.images;

    if (updates.category) {
      if (!mongoose.Types.ObjectId.isValid(updates.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID.",
        });
      }

      const categoryExists = await Category.findById(updates.category);

      if (!categoryExists) {
        return res.status(400).json({
          success: false,
          message: "Selected category does not exist.",
        });
      }
    }

    if (updates.name) {
      updates.slug = createSlug(updates.name);
    }

    ["price", "mrp", "stock"].forEach((field) => {
      if (updates[field] !== undefined) {
        updates[field] = Number(updates[field]);
      }
    });

    if (updates.price !== undefined || updates.mrp !== undefined) {
      const newPrice =
        updates.price !== undefined ? updates.price : product.price;

      const newMrp =
        updates.mrp !== undefined ? updates.mrp : product.mrp;

      if (
        !Number.isFinite(newPrice) ||
        !Number.isFinite(newMrp) ||
        newPrice < 0 ||
        newMrp < newPrice
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter valid price and MRP values.",
        });
      }

      updates.discount =
        newMrp > 0
          ? Math.round(((newMrp - newPrice) / newMrp) * 100)
          : 0;

      updates.discountPrice = newPrice;
    }

    if (updates.stock !== undefined && updates.stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock cannot be negative.",
      });
    }

    ["sizes", "colors", "tags"].forEach((field) => {
      if (updates[field] !== undefined) {
        updates[field] = parseArray(updates[field]);
      }
    });

    if (updates.status !== undefined) {
      if (!["Active", "Draft", "Inactive"].includes(updates.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product status.",
        });
      }

      updates.isActive = updates.status === "Active";
    }

    if (req.files && req.files.length > 0) {
      if (product.images.length + req.files.length > 5) {
        return res.status(400).json({
          success: false,
          message: "Maximum 5 images are allowed in total.",
        });
      }

      const uploadedImages = [];

      for (const file of req.files) {
        const imageUrl = await uploadToCloudinary(file.buffer);
        uploadedImages.push(imageUrl);
      }

      updates.images = [...product.images, ...uploadedImages];
    }

    Object.assign(product, updates);

    await product.save();

    await invalidateProductCache(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error.message);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Product
const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await invalidateProductCache(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Product Error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
