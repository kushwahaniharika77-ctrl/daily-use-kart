
import express from "express";

import shopController from "../controllers/shopController.js";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";

import { shopSchema } from "../validations/shopValidation.js";

const router = express.Router();

// Create Shop
router.post(
  "/",
  authMiddleware,
  validate(shopSchema),
  shopController.addShop
);

// Get All Shops
router.get(
  "/",
  shopController.getAllShops
);

// Get Logged-in Seller's Shop
router.get(
  "/my",
  authMiddleware,
  shopController.getMyShop
);

// Get Seller Dashboard Statistics
router.get(
  "/dashboard/stats",
  authMiddleware,
  shopController.getDashboardStats
);

// Get Shop By ID
router.get(
  "/:id",
  shopController.getShopById
);

// Update Shop
router.put(
  "/:id",
  authMiddleware,
  validate(shopSchema),
  shopController.updateShop
);

// Delete Shop
router.delete(
  "/:id",
  authMiddleware,
  shopController.deleteShop
);

export default router;
