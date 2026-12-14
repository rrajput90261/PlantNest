
import express from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Customer Routes
router.post("/", authMiddleware, createOrder);
router.get("/", authMiddleware, getMyOrders);

// Admin Routes
router.get("/admin/all", adminMiddleware, getAllOrders);

router.put(
  "/admin/:id",
  adminMiddleware,
  updateOrderStatus
);

export default router;
