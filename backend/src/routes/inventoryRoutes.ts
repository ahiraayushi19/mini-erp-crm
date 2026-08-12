import express from "express";

import {
  stockIn,
  stockOut,
  getInventoryHistory
} from "../controllers/inventoryController";

const router = express.Router();

router.post("/stock-in", stockIn);
router.post("/stock-out", stockOut);
router.get("/history", getInventoryHistory);

export default router;