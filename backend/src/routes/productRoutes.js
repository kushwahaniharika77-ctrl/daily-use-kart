
import express from "express";

import productController from "../controllers/productController.js";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";

import { productSchema } from "../validations/productValidation.js";

const router = express.Router();

// Public routes
router.get("/", productController.getAllProducts);

// Protected seller routes
// Keep these routes BEFORE /:id
router.get(
  "/my-products",
  authMiddleware,
  productController.getMyProducts
);

router.get(
  "/available",
  authMiddleware,
  productController.getAvailableProducts
);

router.post(
  "/:id/assign",
  authMiddleware,
  productController.assignExistingProduct
);

// Public single product route
router.get("/:id", productController.getProductById);

// Add New Product
router.post(
  "/",
  authMiddleware,
  validate(productSchema),
  productController.addProduct
);

// Update Product
router.put(
  "/:id",
  authMiddleware,
  validate(productSchema),
  productController.updateProduct
);

// Delete Product
router.delete(
  "/:id",
  authMiddleware,
  productController.deleteProduct
);

export default router;
