
import db from "../config/db.js";

// Find existing cart or create a new one
const createCart = async (userId) => {
  const [existing] = await db.query(
    "SELECT * FROM cart WHERE user_id = ? LIMIT 1",
    [userId]
  );

  if (existing.length > 0) {
    return existing[0];
  }

  const [result] = await db.query(
    "INSERT INTO cart (user_id) VALUES (?)",
    [userId]
  );

  return {
    id: result.insertId,
    user_id: userId,
  };
};

// Get cart and its products
const getCartByUserId = async (userId) => {
  const [carts] = await db.query(
    "SELECT * FROM cart WHERE user_id = ? LIMIT 1",
    [userId]
  );

  if (carts.length === 0) {
    return {
      user_id: userId,
      items: [],
    };
  }

  const cart = carts[0];

  const [items] = await db.query(
    `SELECT
       ci.id,
       ci.cart_id,
       ci.product_id,
       ci.quantity,
       p.name,
       p.price,
       p.image,
       p.stock,
       p.is_available
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     WHERE ci.cart_id = ?
     ORDER BY ci.id DESC`,
    [cart.id]
  );

  return {
    ...cart,
    items,
  };
};

// Add product to cart
const addToCart = async (userId, productId, quantity = 1) => {
  if (
    !Number.isInteger(userId) ||
    userId <= 0 ||
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    throw new Error("Invalid user, product, or quantity");
  }

  const [products] = await db.query(
    `SELECT id, stock, is_available
     FROM products
     WHERE id = ?`,
    [productId]
  );

  if (products.length === 0) {
    throw new Error("Product not found");
  }

  const product = products[0];

  if (
    product.is_available === 0 ||
    product.is_available === false
  ) {
    throw new Error("Product is not available");
  }

  const stock = Number(product.stock);

  if (quantity > stock) {
    throw new Error("Requested quantity exceeds available stock");
  }

  const cart = await createCart(userId);

  const [existing] = await db.query(
    `SELECT id, quantity
     FROM cart_items
     WHERE cart_id = ? AND product_id = ?`,
    [cart.id, productId]
  );

  const currentQuantity =
    existing.length > 0 ? Number(existing[0].quantity) : 0;

  if (currentQuantity + quantity > stock) {
    throw new Error("Requested quantity exceeds available stock");
  }

  if (existing.length > 0) {
    await db.query(
      `UPDATE cart_items
       SET quantity = quantity + ?
       WHERE id = ?`,
      [quantity, existing[0].id]
    );
  } else {
    await db.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES (?, ?, ?)`,
      [cart.id, productId, quantity]
    );
  }

  return getCartByUserId(userId);
};

// Update product quantity
const updateCartItem = async (userId, productId, quantity) => {
  if (
    !Number.isInteger(userId) ||
    userId <= 0 ||
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    throw new Error("Invalid user, product, or quantity");
  }

  const [products] = await db.query(
    `SELECT stock, is_available
     FROM products
     WHERE id = ?`,
    [productId]
  );

  if (products.length === 0) {
    throw new Error("Product not found");
  }

  const product = products[0];

  if (
    product.is_available === 0 ||
    product.is_available === false
  ) {
    throw new Error("Product is not available");
  }

  if (quantity > Number(product.stock)) {
    throw new Error("Requested quantity exceeds available stock");
  }

  const [carts] = await db.query(
    "SELECT id FROM cart WHERE user_id = ? LIMIT 1",
    [userId]
  );

  if (carts.length === 0) {
    throw new Error("Cart item not found");
  }

  const [result] = await db.query(
    `UPDATE cart_items
     SET quantity = ?
     WHERE cart_id = ? AND product_id = ?`,
    [quantity, carts[0].id, productId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Cart item not found");
  }

  return getCartByUserId(userId);
};

// Remove one product from cart
const removeFromCart = async (userId, productId) => {
  const [carts] = await db.query(
    "SELECT id FROM cart WHERE user_id = ? LIMIT 1",
    [userId]
  );

  if (carts.length === 0) {
    throw new Error("Cart item not found");
  }

  const [result] = await db.query(
    `DELETE FROM cart_items
     WHERE cart_id = ? AND product_id = ?`,
    [carts[0].id, productId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Cart item not found");
  }

  return getCartByUserId(userId);
};

// Clear all items from user's cart
const clearCart = async (userId) => {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid user ID");
  }

  const [carts] = await db.query(
    "SELECT id FROM cart WHERE user_id = ? LIMIT 1",
    [userId]
  );

  if (carts.length === 0) {
    return {
      user_id: userId,
      items: [],
    };
  }

  await db.query(
    "DELETE FROM cart_items WHERE cart_id = ?",
    [carts[0].id]
  );

  return {
    user_id: userId,
    items: [],
  };
};

export default {
  createCart,
  getCartByUserId,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
