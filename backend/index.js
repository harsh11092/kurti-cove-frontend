import dotenv from "dotenv";
dotenv.config();

import express from "express";
import connectDB from "./config/db.js";

const app = express();

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Express server is running!");
});

// Database status
app.get("/db-status", async (req, res) => {
  try {
    await connectDB.query("SELECT 1");
    res.json({ message: "Database connected successfully!" });
  } catch (error) {
    res.status(500).json({
      message: "Database not connected",
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB.query("SELECT 1");
    console.log("Database connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MySQL connection error:", error.message);
    process.exit(1);
  }
}

startServer();