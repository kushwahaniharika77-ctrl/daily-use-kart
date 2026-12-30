
import express from "express";
import cartController from "../controllers/cartController.js";
import validate from "../middleware/validate.js";
import { cartSchema } from "../validations/cartValidation.js";

const router = express.Router();

// Add product to cart
router.post("/", validate(cartSchema), cartController.addToCart);

// Get user's cart
router.get("/:userId", cartController.getCartByUserId);

// Clear all items from user's cart
router.delete("/:userId/clear", cartController.clearCart);

// Update cart item quantity
router.put(
  "/:userId/:productId",
  cartController.updateCartItem
);

// Remove one product from cart
router.delete(
  "/:userId/:productId",
  cartController.deleteCartItem
);

export default router;
