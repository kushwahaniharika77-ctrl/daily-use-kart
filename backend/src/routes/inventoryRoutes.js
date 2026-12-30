
import express from "express";

import inventoryController from "../controllers/inventoryController.js";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";

import { inventorySchema } from "../validations/inventoryValidation.js";

const router = express.Router();

// All inventory routes require seller authentication
router.use(authMiddleware, authorizeRole("shop_owner"));

// Seller - Add Inventory
router.post(
  "/",
  validate(inventorySchema),
  inventoryController.addInventory
);

// Seller - Get All Inventory
router.get(
  "/",
  inventoryController.getAllInventory
);

// Seller - Get Inventory By Product ID
router.get(
  "/product/:productId",
  inventoryController.getInventoryByProductId
);

// Seller - Update Inventory
router.put(
  "/product/:productId",
  validate(inventorySchema),
  inventoryController.updateInventory
);

// Seller - Delete Inventory
router.delete(
  "/:id",
  inventoryController.deleteInventory
);

export default router;
