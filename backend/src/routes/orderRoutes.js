
import express from "express";
import orderController from "../controllers/orderController.js";
import validate from "../middleware/validate.js";
import {
  orderSchema,
  updateOrderStatusSchema,
} from "../validations/orderValidation.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";

const router = express.Router();

// Create order
router.post("/", validate(orderSchema), orderController.addOrder);

// Get all orders
router.get("/", orderController.getAllOrders);

// Get orders for logged-in seller
// Keep this route BEFORE /:id
router.get(
  "/seller",
  authMiddleware,
  authorizeRole("shop_owner"),
  orderController.getSellerOrders
);

// Get orders for a specific user
router.get("/user/:userId", orderController.getOrdersByUserId);

// Get single order with items
router.get("/:id", orderController.getOrderById);

// Update order status
router.put(
  "/:id",
  validate(updateOrderStatusSchema),
  orderController.updateOrder
);

// Delete order
router.delete("/:id", orderController.deleteOrder);

export default router;
