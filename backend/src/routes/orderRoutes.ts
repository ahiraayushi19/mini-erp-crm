import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  getOrdersByCustomer
} from "../controllers/orderController";

const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.get("/customer/:customerId", getOrdersByCustomer);

export default router;