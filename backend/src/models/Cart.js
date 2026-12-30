
import db from "../config/db.js";

// Create cart for user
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

// Get cart by user ID
const getCartByUser = async (userId) => {
  const [rows] = await db.query(
    "SELECT * FROM cart WHERE user_id = ? LIMIT 1",
    [userId]
  );

  return rows[0] || null;
};

// Get cart items
const getCartItems = async (cartId) => {
  const [items] = await db.query(
    `SELECT
       ci.id,
       ci.cart_id,
       ci.product_id,
       ci.quantity,
       p.name,
       p.price,
       p.image,
       p.stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?`,
    [cartId]
  );

  return items;
};

// Add product to cart
const addCartItem = async (cartId, productId, quantity) => {
  const [existing] = await db.query(
    `SELECT id, quantity FROM cart_items
     WHERE cart_id = ? AND product_id = ?`,
    [cartId, productId]
  );

  if (existing.length > 0) {
    await db.query(
      "UPDATE cart_items SET quantity = quantity + ? WHERE id = ?",
      [quantity, existing[0].id]
    );
  } else {
    await db.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES (?, ?, ?)`,
      [cartId, productId, quantity]
    );
  }
};

// Update cart item
const updateCartItem = async (cartId, productId, quantity) => {
  const [result] = await db.query(
    `UPDATE cart_items
     SET quantity = ?
     WHERE cart_id = ? AND product_id = ?`,
    [quantity, cartId, productId]
  );

  return result;
};

// Delete cart item
const deleteCartItem = async (cartId, productId) => {
  const [result] = await db.query(
    `DELETE FROM cart_items
     WHERE cart_id = ? AND product_id = ?`,
    [cartId, productId]
  );

  return result;
};

// Clear cart
const clearCart = async (cartId) => {
  const [result] = await db.query(
    "DELETE FROM cart_items WHERE cart_id = ?",
    [cartId]
  );

  return result;
};

export default {
  createCart,
  getCartByUser,
  getCartItems,
  addCartItem,
  updateCartItem,
  deleteCartItem,
  clearCart,
};
