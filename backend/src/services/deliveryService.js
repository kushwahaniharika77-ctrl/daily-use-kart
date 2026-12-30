
import db from "../config/db.js";

// Allowed delivery status transitions
const allowedTransitions = {
  ASSIGNED: "PICKED_UP",
  PICKED_UP: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
};

const validDeliveryStatuses = [
  "ASSIGNED",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const normalizeStatus = (status) => {
  if (typeof status !== "string") return "";
  return status.trim().toUpperCase();
};

// Fetch products belonging to each order separately.
const attachOrderItems = async (deliveries) => {
  if (!deliveries.length) return deliveries;

  const orderIds = [
    ...new Set(deliveries.map((delivery) => Number(delivery.order_id))),
  ];

  const placeholders = orderIds.map(() => "?").join(", ");

  const [items] = await db.query(
    `SELECT
      oi.id AS order_item_id,
      oi.order_id,
      oi.product_id,
      oi.quantity,
      oi.price AS order_item_price,
      p.name AS product_name,
      p.image AS product_image
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id IN (${placeholders})
    ORDER BY oi.id ASC`,
    orderIds
  );

  const itemsByOrder = {};

  for (const item of items) {
    const orderId = Number(item.order_id);

    if (!itemsByOrder[orderId]) {
      itemsByOrder[orderId] = [];
    }

    itemsByOrder[orderId].push({
      id: item.order_item_id,
      product_id: item.product_id,
      name: item.product_name || "Product unavailable",
      image: item.product_image || null,
      quantity: Number(item.quantity),
      price: Number(item.order_item_price),
      subtotal:
        Number(item.quantity) * Number(item.order_item_price),
    });
  }

  return deliveries.map((delivery) => ({
    ...delivery,
    products: itemsByOrder[Number(delivery.order_id)] || [],
  }));
};

// Create Delivery
const createDelivery = async (deliveryData) => {
  const {
    order_id,
    rider_id = null,
    pickup_time = null,
    picked_up_time = null,
    delivered_time = null,
    estimated_time = null,
    status = "ASSIGNED",
  } = deliveryData;

  const normalizedStatus = normalizeStatus(status);

  if (!validDeliveryStatuses.includes(normalizedStatus)) {
    throw new Error("Invalid delivery status");
  }

  if (!order_id) {
    throw new Error("Order ID is required");
  }

  const [result] = await db.query(
    `INSERT INTO deliveries (
      order_id,
      rider_id,
      pickup_time,
      picked_up_time,
      delivered_time,
      estimated_time,
      status
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      order_id,
      rider_id,
      pickup_time,
      picked_up_time,
      delivered_time,
      estimated_time,
      normalizedStatus,
    ]
  );

  return getDeliveryById(result.insertId);
};

// Get All Deliveries
const getAllDeliveries = async () => {
  const [data] = await db.query(`
    SELECT
      d.*,
      u.name AS rider_name,
      u.phone AS rider_phone,
      o.user_id,
      o.address_id,
      o.total_amount AS order_amount,
      o.payment_method,
      o.payment_status,
      o.status AS order_status
    FROM deliveries d
    LEFT JOIN riders r ON d.rider_id = r.id
    LEFT JOIN users u ON r.user_id = u.id
    LEFT JOIN orders o ON d.order_id = o.id
    ORDER BY d.id DESC
  `);

  return data;
};

// Get Delivery By ID
const getDeliveryById = async (deliveryId) => {
  const [data] = await db.query(
    `SELECT
      d.*,
      u.name AS rider_name,
      u.phone AS rider_phone,
      o.user_id,
      o.address_id,
      o.total_amount AS order_amount,
      o.payment_method,
      o.payment_status,
      o.status AS order_status
    FROM deliveries d
    LEFT JOIN riders r ON d.rider_id = r.id
    LEFT JOIN users u ON r.user_id = u.id
    LEFT JOIN orders o ON d.order_id = o.id
    WHERE d.id = ?`,
    [deliveryId]
  );

  return data[0] || null;
};

// Get Deliveries Assigned to Logged-in Rider
const getMyDeliveries = async (userId) => {
  const [riders] = await db.query(
    `SELECT id
     FROM riders
     WHERE user_id = ?
     LIMIT 1`,
    [userId]
  );

  if (riders.length === 0) {
    throw new Error("Rider not found");
  }

  const riderId = riders[0].id;

  const [deliveries] = await db.query(
    `SELECT
      d.*,
      o.user_id,
      o.address_id,
      o.total_amount AS order_amount,
      o.delivery_fee,
      o.payment_method,
      o.payment_status,
      o.status AS order_status,
      o.created_at AS order_created_at,
      a.name AS customer_name,
      a.phone AS customer_phone,
      a.address_line,
      a.city,
      a.state,
      a.pincode
    FROM deliveries d
    INNER JOIN orders o ON d.order_id = o.id
    LEFT JOIN addresses a ON o.address_id = a.id
    WHERE d.rider_id = ?
    ORDER BY d.id DESC`,
    [riderId]
  );

  return attachOrderItems(deliveries);
};

// Update Delivery Status by Assigned Rider
const updateMyDeliveryStatus = async (
  deliveryId,
  userId,
  newStatus
) => {
  const normalizedStatus = normalizeStatus(newStatus);

  if (!validDeliveryStatuses.includes(normalizedStatus)) {
    throw new Error(
      `Invalid requested status: ${newStatus}. Valid statuses: ${validDeliveryStatuses.join(", ")}`
    );
  }

  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // Lock only the delivery assigned to this rider.
    const [deliveries] = await connection.query(
      `SELECT
        d.id,
        d.order_id,
        d.status,
        d.rider_id,
        r.user_id
      FROM deliveries d
      INNER JOIN riders r ON d.rider_id = r.id
      WHERE d.id = ?
        AND r.user_id = ?
      FOR UPDATE`,
      [deliveryId, userId]
    );

    if (deliveries.length === 0) {
      const [existing] = await connection.query(
        `SELECT id
         FROM deliveries
         WHERE id = ?`,
        [deliveryId]
      );

      if (existing.length === 0) {
        throw new Error("Delivery not found");
      }

      throw new Error("You are not assigned to this delivery");
    }

    const delivery = deliveries[0];
    const currentStatus = normalizeStatus(delivery.status);

    if (currentStatus === "DELIVERED") {
      throw new Error("This delivery has already been delivered");
    }

    const expectedStatus = allowedTransitions[currentStatus];

    if (!expectedStatus) {
      throw new Error(
        `Cannot update delivery from current status: ${currentStatus}`
      );
    }

    if (expectedStatus !== normalizedStatus) {
      throw new Error(
        `Invalid delivery status transition. Current: ${currentStatus}, requested: ${normalizedStatus}, expected: ${expectedStatus}`
      );
    }

    if (normalizedStatus === "PICKED_UP") {
      await connection.query(
        `UPDATE deliveries
         SET status = ?,
             picked_up_time = NOW()
         WHERE id = ?`,
        [normalizedStatus, deliveryId]
      );
    } else if (normalizedStatus === "DELIVERED") {
      await connection.query(
        `UPDATE deliveries
         SET status = ?,
             delivered_time = NOW()
         WHERE id = ?`,
        [normalizedStatus, deliveryId]
      );
    } else {
      await connection.query(
        `UPDATE deliveries
         SET status = ?
         WHERE id = ?`,
        [normalizedStatus, deliveryId]
      );
    }

    // Update only the order linked to this delivery.
    await connection.query(
      `UPDATE orders
       SET status = ?
       WHERE id = ?`,
      [normalizedStatus, delivery.order_id]
    );

    const [updatedRows] = await connection.query(
      `SELECT
        d.*,
        u.name AS rider_name,
        u.phone AS rider_phone,
        o.user_id,
        o.address_id,
        o.total_amount AS order_amount,
        o.payment_method,
        o.payment_status,
        o.status AS order_status
      FROM deliveries d
      LEFT JOIN riders r ON d.rider_id = r.id
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN orders o ON d.order_id = o.id
      WHERE d.id = ?`,
      [deliveryId]
    );

    await connection.commit();
    transactionStarted = false;

    return updatedRows[0] || null;
  } catch (err) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw err;
  } finally {
    connection.release();
  }
};

// Update Delivery (general CRUD method)
const updateDelivery = async (deliveryId, deliveryData) => {
  const {
    order_id,
    rider_id = null,
    pickup_time = null,
    picked_up_time = null,
    delivered_time = null,
    estimated_time = null,
    status = "ASSIGNED",
  } = deliveryData;

  const normalizedStatus = normalizeStatus(status);

  if (!validDeliveryStatuses.includes(normalizedStatus)) {
    throw new Error("Invalid delivery status");
  }

  const [result] = await db.query(
    `UPDATE deliveries
     SET order_id = ?,
         rider_id = ?,
         pickup_time = ?,
         picked_up_time = ?,
         delivered_time = ?,
         estimated_time = ?,
         status = ?
     WHERE id = ?`,
    [
      order_id,
      rider_id,
      pickup_time,
      picked_up_time,
      delivered_time,
      estimated_time,
      normalizedStatus,
      deliveryId,
    ]
  );

  if (result.affectedRows === 0) {
    const existing = await getDeliveryById(deliveryId);

    if (!existing) {
      throw new Error("Delivery not found");
    }
  }

  return getDeliveryById(deliveryId);
};

// Delete Delivery
const deleteDelivery = async (deliveryId) => {
  const [result] = await db.query(
    `DELETE FROM deliveries
     WHERE id = ?`,
    [deliveryId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Delivery not found");
  }

  return true;
};

export default {
  createDelivery,
  getAllDeliveries,
  getDeliveryById,
  getMyDeliveries,
  updateMyDeliveryStatus,
  updateDelivery,
  deleteDelivery,
};
