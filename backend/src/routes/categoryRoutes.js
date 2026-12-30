
import express from "express";

import categoryController from "../controllers/categoryController.js";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";

import { categorySchema } from "../validations/categoryValidation.js";

const router = express.Router();

// Public - Get All Categories
router.get(
  "/",
  categoryController.getAllCategories
);

// Public - Get Category By ID
router.get(
  "/:id",
  categoryController.getCategoryById
);

// Admin - Add Category
router.post(
  "/",
  authMiddleware,
  authorizeRole("admin"),
  validate(categorySchema),
  categoryController.addCategory
);

// Admin - Update Category
router.put(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  validate(categorySchema),
  categoryController.updateCategory
);

// Admin - Delete Category
router.delete(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  categoryController.deleteCategory
);

export default router;
