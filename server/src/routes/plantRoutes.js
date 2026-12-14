
import express from "express";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
  createPlant,
  getPlants,
  findPlants,
  getPlantById,
  updatePlant,
  deletePlant,
} from "../controllers/plantController.js";

const router = express.Router();

// Public routes
router.get("/", getPlants);
router.get("/find", findPlants);
router.get("/:id", getPlantById);

// Admin protected routes
router.post("/", adminMiddleware, createPlant);
router.put("/:id", adminMiddleware, updatePlant);
router.delete("/:id", adminMiddleware, deletePlant);

export default router;
