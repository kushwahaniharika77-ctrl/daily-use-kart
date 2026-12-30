
import express from "express";

import earningsController from "../controllers/earningController.js";
import validate from "../middleware/validate.js";

import { earningSchema } from "../validations/earningValidation.js";

const router = express.Router();

// Create Earning
router.post(
  "/",
  validate(earningSchema),
  earningsController.addEarning
);

// Get All Earnings
router.get(
  "/",
  earningsController.getAllEarnings
);

// Get Earnings By Rider ID — specific route first
router.get(
  "/rider/:riderId",
  earningsController.getEarningsByRiderId
);

// Get Earning By ID
router.get(
  "/:id",
  earningsController.getEarningById
);

// Delete Earning
router.delete(
  "/:id",
  earningsController.deleteEarning
);
// Update Earning
router.put(
  "/:id",
  validate(earningSchema),
  earningsController.updateEarning
);

export default router;
