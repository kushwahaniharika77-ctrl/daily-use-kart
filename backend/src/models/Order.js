import db from "../config/db.js";

const createOrder = async (orderData) => {
  const {
    user_id,
    address_id,
    total_amount,
    delivery_fee,
    payment_method
  } = orderData;

  const [result] = await db.query(
    `INSERT INTO orders
    (user_id, address_id, total_amount, delivery_fee, payment_method)
    VALUES (?, ?, ?, ?, ?)`,
    [
      user_id,
      address_id,
      total_amount,
      delivery_fee,
      payment_method
    ]
  );

  return result;
};


const getAllOrders = async () => {
  const [orders] = await db.query(
    `SELECT * FROM orders
     ORDER BY id DESC`
  );

  return orders;
};


const getOrderById = async (id) => {
  const [order] = await db.query(
    `SELECT * FROM orders
     WHERE id = ?`,
    [id]
  );

  return order[0];
};


const getOrdersByUser = async (userId) => {
  const [orders] = await db.query(
    `SELECT * FROM orders
     WHERE user_id = ?
     ORDER BY id DESC`,
    [userId]
  );

  return orders;
};


const updateOrderStatus = async (id, status) => {
  const [result] = await db.query(
    `UPDATE orders
     SET status = ?
     WHERE id = ?`,
    [status, id]
  );

  return result;
};


const updatePaymentStatus = async (id, payment_status) => {
  const [result] = await db.query(
    `UPDATE orders
     SET payment_status = ?
     WHERE id = ?`,
    [payment_status, id]
  );

  return result;
};


const deleteOrder = async (id) => {
  const [result] = await db.query(
    `DELETE FROM orders
     WHERE id = ?`,
    [id]
  );

  return result;
};


export default {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrdersByUser,
  updateOrderStatus,
  updatePaymentStatus,
  deleteOrder
};