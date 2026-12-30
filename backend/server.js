
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");
const { connectRedis } = require("./config/redis");

const authRoutes = require("./routes/authRoutes");
const passwordRoutes = require("./routes/passwordRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/orderRoutes");
const customerRoutes = require("./routes/customerRoutes");
const adminAccountRoutes = require("./routes/adminAccountRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const userManagementRoutes = require("./routes/userManagementRoutes");
const storeSettingsRoutes = require("./routes/storeSettingsRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const couponRoutes = require("./routes/couponRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const reportRoutes = require("./routes/reportRoutes");
const customerAuthRoutes = require("./routes/customerAuthRoutes");
const customerOrderRoutes = require("./routes/customerOrderRoutes");
const customerCartRoutes = require("./routes/customerCartRoutes");

const app = express();

// CORS Configuration
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Serve uploaded images
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Kurti Cover Backend is running!",
  });
});

// Register API Routes
app.use("/api/auth", authRoutes);
app.use("/api/password", passwordRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/customers", customerRoutes);
app.use("/api/customer-auth", customerAuthRoutes);
app.use("/api/customer-orders", customerOrderRoutes);
app.use("/api/customer-cart", customerCartRoutes);

app.use("/api/admin-accounts", adminAccountRoutes);
app.use("/api/registration", registrationRoutes);
app.use("/api/users", userManagementRoutes);
app.use("/api/store-settings", storeSettingsRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

app.use("/api/inventory", inventoryRoutes);

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();

    app.listen(PORT, () => {
      console.log(`Kurti Cover Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
