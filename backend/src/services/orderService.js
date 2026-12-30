
import db from "../config/db.js";

const createOrder = async (orderData) => {
  const { user_id, address_id, payment_method, items } = orderData;

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Order must contain at least one product");
    }

    let totalAmount = 0;
    const orderItems = [];

    // Step 1: Validate products and calculate total
    for (const item of items) {
      if (
        !item.product_id ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0
      ) {
        throw new Error("Invalid product or quantity");
      }

      const [products] = await connection.query(
        `SELECT id, price, stock, is_available
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [item.product_id]
      );

      if (products.length === 0) {
        throw new Error(`Product ${item.product_id} not found`);
      }

      const product = products[0];

      if (
        product.is_available === 0 ||
        product.is_available === false
      ) {
        throw new Error(`Product ${item.product_id} is not available`);
      }

      const quantity = Number(item.quantity);

      if (Number(product.stock) < quantity) {
        throw new Error(
          `Insufficient stock for product ${item.product_id}`
        );
      }

      const price = Number(product.price);

      totalAmount += price * quantity;

      orderItems.push({
        product_id: product.id,
        quantity,
        price,
      });
    }

    const deliveryFee = 0;

    // Step 2: Create Order
    const [orderResult] = await connection.query(
      `INSERT INTO orders
       (user_id, address_id, total_amount, delivery_fee, payment_method)
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, address_id, totalAmount, deliveryFee, payment_method]
    );

    const orderId = orderResult.insertId;

    // Step 3: Create Order Items and Deduct Stock
    for (const item of orderItems) {
      await connection.query(
        `INSERT INTO order_items
         (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price]
      );

      const [stockResult] = await connection.query(
        `UPDATE products
         SET stock = stock - ?
         WHERE id = ? AND stock >= ?`,
        [item.quantity, item.product_id, item.quantity]
      );

      if (stockResult.affectedRows === 0) {
        throw new Error(
          `Unable to update stock for product ${item.product_id}`
        );
      }
    }

    // Step 4: Assign Delivery to Rider
    const riderId = 3;

    const [riders] = await connection.query(
      `SELECT id
       FROM riders
       WHERE id = ?
       LIMIT 1`,
      [riderId]
    );

    if (riders.length === 0) {
      throw new Error("Assigned rider not found");
    }

    await connection.query(
      `INSERT INTO deliveries
       (order_id, rider_id, status)
       VALUES (?, ?, ?)`,
      [orderId, riderId, "ASSIGNED"]
    );

    // Step 5: Commit Transaction
    await connection.commit();

    return await getOrderById(orderId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Get All Orders
const getAllOrders = async () => {
  const [rows] = await db.query(`
    SELECT
      o.*,
      u.name AS customer_name,
      u.email AS customer_email
    FROM orders o
    JOIN users u ON o.user_id = u.id
    ORDER BY o.id DESC
  `);

  return rows;
};

// Get Orders By User
const getOrdersByUser = async (userId) => {
  const [rows] = await db.query(
    `SELECT *
     FROM orders
     WHERE user_id = ?
     ORDER BY id DESC`,
    [userId]
  );

  return rows;
};

// NEW: Get Orders By Seller's Shop
const getOrdersByShop = async (shopId) => {
  // Find orders containing products from this shop
  const [orders] = await db.query(
    `SELECT DISTINCT
       o.*,
       u.name AS customer_name,
       u.email AS customer_email,

       a.id AS delivery_address_id,
       a.name AS delivery_name,
       a.phone AS delivery_phone,
       a.address_line AS delivery_address_line,
       a.city AS delivery_city,
       a.state AS delivery_state,
       a.pincode AS delivery_pincode,

       d.status AS delivery_status

     FROM orders o

     INNER JOIN order_items oi
       ON o.id = oi.order_id

     INNER JOIN products p
       ON oi.product_id = p.id

     INNER JOIN users u
       ON o.user_id = u.id

     LEFT JOIN addresses a
       ON o.address_id = a.id

     LEFT JOIN deliveries d
       ON o.id = d.order_id

     WHERE p.shop_id = ?

     ORDER BY o.id DESC`,
    [shopId]
  );

  // Get only this seller's products from each order
  const sellerOrders = [];

  for (const order of orders) {
    const [items] = await db.query(
      `SELECT
         oi.*,
         p.name AS product_name,
         p.image AS product_image
       FROM order_items oi
       INNER JOIN products p
         ON oi.product_id = p.id
       WHERE oi.order_id = ?
       AND p.shop_id = ?`,
      [order.id, shopId]
    );

    const address = order.delivery_address_id
      ? {
          id: order.delivery_address_id,
          name: order.delivery_name,
          phone: order.delivery_phone,
          address_line: order.delivery_address_line,
          city: order.delivery_city,
          state: order.delivery_state,
          pincode: order.delivery_pincode,
        }
      : null;

    const {
      delivery_address_id,
      delivery_name,
      delivery_phone,
      delivery_address_line,
      delivery_city,
      delivery_state,
      delivery_pincode,
      ...orderDetails
    } = order;

    sellerOrders.push({
      ...orderDetails,
      address,
      items,
    });
  }

  return sellerOrders;
};

// Get Order By ID
const getOrderById = async (orderId) => {
  const [orders] = await db.query(
    `SELECT
       o.*,
       u.name AS customer_name,
       u.email AS customer_email,

       a.id AS delivery_address_id,
       a.name AS delivery_name,
       a.phone AS delivery_phone,
       a.address_line AS delivery_address_line,
       a.city AS delivery_city,
       a.state AS delivery_state,
       a.pincode AS delivery_pincode

     FROM orders o
     JOIN users u ON o.user_id = u.id
     LEFT JOIN addresses a ON o.address_id = a.id
     WHERE o.id = ?`,
    [orderId]
  );

  if (orders.length === 0) {
    return null;
  }

  const order = orders[0];

  const address = order.delivery_address_id
    ? {
        id: order.delivery_address_id,
        name: order.delivery_name,
        phone: order.delivery_phone,
        address_line: order.delivery_address_line,
        city: order.delivery_city,
        state: order.delivery_state,
        pincode: order.delivery_pincode,
      }
    : null;

  const {
    delivery_address_id,
    delivery_name,
    delivery_phone,
    delivery_address_line,
    delivery_city,
    delivery_state,
    delivery_pincode,
    ...orderDetails
  } = order;

  const [items] = await db.query(
    `SELECT
       oi.*,
       p.name AS product_name,
       p.image AS product_image
     FROM order_items oi
     LEFT JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  return {
    ...orderDetails,
    address,
    items,
  };
};

// Update Order Status
const updateOrderStatus = async (orderId, status) => {
  const [result] = await db.query(
    `UPDATE orders
     SET status = ?
     WHERE id = ?`,
    [status, orderId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Order not found");
  }

  return await getOrderById(orderId);
};

// Delete Order
const deleteOrder = async (orderId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [orders] = await connection.query(
      `SELECT id
       FROM orders
       WHERE id = ?
       FOR UPDATE`,
      [orderId]
    );

    if (orders.length === 0) {
      throw new Error("Order not found");
    }

    await connection.query(
      "DELETE FROM deliveries WHERE order_id = ?",
      [orderId]
    );

    await connection.query(
      "DELETE FROM order_items WHERE order_id = ?",
      [orderId]
    );

    await connection.query(
      "DELETE FROM orders WHERE id = ?",
      [orderId]
    );

    await connection.commit();

    return { id: Number(orderId) };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Get Orders By Seller
const getOrdersBySeller = async (ownerId) => {
  const [shops] = await db.query(
    `SELECT id
     FROM shops
     WHERE owner_id = ?
     LIMIT 1`,
    [ownerId]
  );

  if (shops.length === 0) {
    return [];
  }

  return await getOrdersByShop(shops[0].id);
};

export default {
  createOrder,
  getAllOrders,
  getOrdersByUser,
  getOrdersByShop,
  getOrdersBySeller, 
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};