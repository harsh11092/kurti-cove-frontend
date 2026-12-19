
const Product = require("../models/Product");
const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");
const mongoose = require("mongoose");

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
    const products = await Product.find()
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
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

    const product = await Product.findById(req.params.id)
      .populate("category", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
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

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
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
      const uploadedImages = [];

      for (const file of req.files) {
        const imageUrl = await uploadToCloudinary(file.buffer);
        uploadedImages.push(imageUrl);
      }

      updates.images = [...product.images, ...uploadedImages];

      if (updates.images.length > 5) {
        return res.status(400).json({
          success: false,
          message: "Maximum 5 images are allowed in total.",
        });
      }
    }

    Object.assign(product, updates);

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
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

    res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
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
