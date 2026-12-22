import express from "express";
import cors from "cors";
import departmentRoutes from "./routes/department.routes";
import pool from "./config/db";
import employeeRoutes from "./routes/employee.routes";
import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middleware/error.middleware";
import cookieParser from "cookie-parser";

const app = express();

const PORT = 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",

    credentials: true,
  }),
);
app.use(express.json());

app.use(cookieParser());

// Main route
app.get("/", (req, res) => {
  res.json({
    message: "StaffHub API is running",
  });
});

// Employee routes
app.use("/api/employees", employeeRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);

// Department routes
app.use("/api/departments", departmentRoutes);

// Error handling
app.use(errorHandler);

// Database connection test
app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      message: "Database connected successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
