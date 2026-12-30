
import express from "express";

import userController from "../controllers/userController.js";

import validate from "../middleware/validate.js";

import authMiddleware from "../middleware/authMiddleware.js";

import { updateUserSchema } from "../validations/userValidation.js";
import authorizeRole from "../middleware/authorizeRole.js";

const router = express.Router();

// Get all users
router.get(
  "/",
  authMiddleware,
  userController.getAllUsers
);

// Get single user
router.get(
  "/:id",
  authMiddleware,
  userController.getUserById
);

// Update user
router.put(
  "/:id",
  authMiddleware,
  validate(updateUserSchema),
  userController.updateUser
);

// Delete user

router.delete(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  userController.deleteUser
);

export default router;

