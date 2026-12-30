
import express from "express";

import {
  deliverySchema,
  assignRiderSchema,
} from "../validations/deliveryValidation.js";

import deliveryController from "../controllers/deliveryController.js";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";

const router = express.Router();

// Create Delivery - Admin and Manager
router.post(
  "/",
  authMiddleware,
  authorizeRole("admin", "manager"),
  validate(deliverySchema),
  deliveryController.createDelivery
);

// Get All Deliveries - Admin and Manager
router.get(
  "/",
  authMiddleware,
  authorizeRole("admin", "manager"),
  deliveryController.getAllDeliveries
);

// Rider - Get Own Deliveries
router.get(
  "/my-deliveries",
  authMiddleware,
  authorizeRole("rider"),
  deliveryController.getMyDeliveries
);

// Rider - Update Own Delivery Status
router.patch(
  "/my-deliveries/:id/status",
  authMiddleware,
  authorizeRole("rider"),
  deliveryController.updateMyDeliveryStatus
);

// Admin and Manager - Get Delivery By ID
router.get(
  "/:id",
  authMiddleware,
  authorizeRole("admin", "manager"),
  deliveryController.getDeliveryById
);

// Admin and Manager - Update Delivery
router.put(
  "/:id",
  authMiddleware,
  authorizeRole("admin", "manager"),
  validate(deliverySchema),
  deliveryController.updateDelivery
);

// Admin - Delete Delivery
router.delete(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  deliveryController.deleteDelivery
);

// Admin - Assign / Unassign Rider
router.patch(
  "/:id/assign-rider",
  authMiddleware,
  authorizeRole("admin"),
  validate(assignRiderSchema),
  deliveryController.assignRider
);

export default router;
