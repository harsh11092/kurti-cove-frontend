
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const passwordRoutes = require("./routes/passwordRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// Check route imports
console.log("\n========== ROUTE CHECK ==========");
console.log("authRoutes:", typeof authRoutes);
console.log("passwordRoutes:", typeof passwordRoutes);
console.log("productRoutes:", typeof productRoutes);
console.log("categoryRoutes:", typeof categoryRoutes);
console.log("orderRoutes:", typeof orderRoutes);
console.log("=================================\n");

// Middleware
app.use(cors());
app.use(express.json());

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Kurti Cover Backend is running!",
  });
});

// Validate and register routes
const registerRoute = (path, route) => {
  if (typeof route !== "function") {
    throw new Error(
      `Invalid route import for ${path}. Expected an Express Router function.`
    );
  }

  app.use(path, route);
};

registerRoute("/api/auth", authRoutes);
registerRoute("/api/password", passwordRoutes);
registerRoute("/api/products", productRoutes);
registerRoute("/api/categories", categoryRoutes);
registerRoute("/api/orders", orderRoutes);

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Kurti Cover Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
