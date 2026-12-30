
import cartService from "../services/cartService.js";

// Add product to cart
const addToCart = async (req, res) => {
  try {
    const userId = Number(req.body.user_id);
    const productId = Number(req.body.product_id);
    const quantity = Number(req.body.quantity ?? 1);

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid user, product, or quantity",
        data: null,
        message: "Invalid cart request",
      });
    }

    const data = await cartService.addToCart(
      userId,
      productId,
      quantity
    );

    return res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Product added to cart successfully",
    });
  } catch (err) {
    const status =
      err.message === "Product not found" ||
      err.message === "Cart item not found"
        ? 404
        : err.message.includes("stock") ||
            err.message === "Product is not available" ||
            err.message.startsWith("Invalid")
          ? 400
          : 500;

    return res.status(status).json({
      success: false,
      error: err.message,
      data: null,
      message: "Failed to add product to cart",
    });
  }
};

// Get user's cart
const getCartByUserId = async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid user ID",
        data: null,
        message: "Invalid user ID",
      });
    }

    const data = await cartService.getCartByUserId(userId);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Cart fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Failed to fetch cart",
    });
  }
};

// Update product quantity
const updateCartItem = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const productId = Number(req.params.productId);
    const quantity = Number(req.body.quantity);

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid user, product, or quantity",
        data: null,
        message: "Invalid cart update",
      });
    }

    const data = await cartService.updateCartItem(
      userId,
      productId,
      quantity
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Cart item updated successfully",
    });
  } catch (err) {
    const status =
      err.message === "Cart item not found" ||
      err.message === "Product not found"
        ? 404
        : err.message.includes("stock") ||
            err.message === "Product is not available" ||
            err.message.startsWith("Invalid")
          ? 400
          : 500;

    return res.status(status).json({
      success: false,
      error: err.message,
      data: null,
      message: "Failed to update cart item",
    });
  }
};

// Remove one product from cart
const deleteCartItem = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const productId = Number(req.params.productId);

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(productId) ||
      productId <= 0
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid user or product ID",
        data: null,
        message: "Invalid cart request",
      });
    }

    const data = await cartService.removeFromCart(
      userId,
      productId
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Product removed from cart successfully",
    });
  } catch (err) {
    const status =
      err.message === "Cart item not found" ? 404 : 500;

    return res.status(status).json({
      success: false,
      error: err.message,
      data: null,
      message: "Failed to remove product",
    });
  }
};

// Clear all items from cart
const clearCart = async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid user ID",
        data: null,
        message: "Invalid user ID",
      });
    }

    const data = await cartService.clearCart(userId);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Cart cleared successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Failed to clear cart",
    });
  }
};

export default {
  addToCart,
  getCartByUserId,
  updateCartItem,
  deleteCartItem,
  clearCart,
};
