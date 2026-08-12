
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db/database";
import authRoutes from "./routes/authRoutes";
import customerRoutes from "./routes/customerRoutes";
import productRoutes from "./routes/productRoutes";
import inventoryRoutes from "./routes/inventoryRoutes";
import orderRoutes from "./routes/orderRoutes";
import { requireAuth } from "./middleware/authMiddleware";

dotenv.config();

const app = express();

const allowedOrigin = process.env.CORS_ORIGIN;

app.use(
  cors(
    allowedOrigin
      ? { origin: allowedOrigin }
      : undefined
  )
);
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/customers", requireAuth, customerRoutes);
app.use("/api/products", requireAuth, productRoutes);
app.use("/api/inventory", requireAuth, inventoryRoutes);
app.use("/api/orders", requireAuth, orderRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Mini ERP Backend is running!"
  });
});

const PORT = process.env.PORT || 5000;

pool.query("SELECT NOW()")
  .then(() => {
    console.log("✅ Database connection successful");
  })
  .catch((error: Error) => {
    console.error("❌ Database connection failed:", error);
  });

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});