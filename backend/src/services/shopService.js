
import db from "../config/db.js";

const createShop = async (ownerId, shopData) => {
  const {
    name,
    description,
    address,
    phone,
    image,
  } = shopData;

  const [result] = await db.query(
    `INSERT INTO shops
    (owner_id, name, description, address, phone, image)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [
      ownerId,
      name,
      description || "",
      address || "",
      phone || "",
      image || "",
    ]
  );

  return getShopById(result.insertId);
};

const getAllShops = async () => {
  const [rows] = await db.query(`
    SELECT s.*, u.name AS owner_name
    FROM shops s
    LEFT JOIN users u ON s.owner_id = u.id
    ORDER BY s.id DESC
  `);

  return rows;
};

const getShopById = async (shopId) => {
  const [rows] = await db.query(
    `SELECT s.*, u.name AS owner_name
     FROM shops s
     LEFT JOIN users u ON s.owner_id = u.id
     WHERE s.id = ?`,
    [shopId]
  );

  return rows[0];
};

const getShopByOwnerId = async (ownerId) => {
  const [rows] = await db.query(
    `SELECT *
     FROM shops
     WHERE owner_id = ?
     ORDER BY id DESC
     LIMIT 1`,
    [ownerId]
  );

  return rows[0];
};

const updateShop = async (shopId, ownerId, shopData) => {
  const {
    name,
    description,
    address,
    phone,
    image,
    is_open,
  } = shopData;

  const [result] = await db.query(
    `UPDATE shops
     SET name = ?,
         description = ?,
         address = ?,
         phone = ?,
         image = ?,
         is_open = COALESCE(?, is_open)
     WHERE id = ? AND owner_id = ?`,
    [
      name,
      description || "",
      address || "",
      phone || "",
      image || "",
      is_open ?? null,
      shopId,
      ownerId,
    ]
  );

  if (result.affectedRows === 0) {
    throw new Error("Shop not found or access denied");
  }

  return getShopById(shopId);
};

const deleteShop = async (shopId, ownerId) => {
  const [result] = await db.query(
    `DELETE FROM shops
     WHERE id = ? AND owner_id = ?`,
    [shopId, ownerId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Shop not found or access denied");
  }

  return true;
};

// Seller Dashboard Statistics
const getDashboardStats = async (ownerId) => {
  const shop = await getShopByOwnerId(ownerId);

  if (!shop) {
    return null;
  }

  // 1. Product Statistics
  const [productStats] = await db.query(
    `SELECT
       COUNT(p.id) AS total_products,

       SUM(
         CASE
           WHEN p.stock <= COALESCE(
             (
               SELECT MAX(i.low_stock_limit)
               FROM inventory i
               WHERE i.product_id = p.id
             ),
             5
           )
           THEN 1
           ELSE 0
         END
       ) AS low_stock

     FROM products p
     WHERE p.shop_id = ?`,
    [shop.id]
  );

  // 2. Total Orders and Revenue
  const [orderStats] = await db.query(
    `SELECT
       COUNT(DISTINCT o.id) AS total_orders,

       COALESCE(
         SUM(oi.quantity * oi.price),
         0
       ) AS total_revenue,

       COALESCE(
         SUM(
           CASE
             WHEN DATE(o.created_at) = CURDATE()
             THEN oi.quantity * oi.price
             ELSE 0
           END
         ),
         0
       ) AS today_revenue

     FROM orders o

     INNER JOIN order_items oi
       ON oi.order_id = o.id

     INNER JOIN products p
       ON p.id = oi.product_id

     WHERE p.shop_id = ?
       AND o.status != 'CANCELLED'`,
    [shop.id]
  );

  // 3. Last 7 Days Revenue Graph
  const [salesOverview] = await db.query(
    `SELECT
       DATE_FORMAT(o.created_at, '%Y-%m-%d') AS date,

       COALESCE(
         SUM(oi.quantity * oi.price),
         0
       ) AS revenue

     FROM orders o

     INNER JOIN order_items oi
       ON oi.order_id = o.id

     INNER JOIN products p
       ON p.id = oi.product_id

     WHERE p.shop_id = ?
       AND o.status != 'CANCELLED'
       AND o.created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)

     GROUP BY DATE_FORMAT(o.created_at, '%Y-%m-%d')
     ORDER BY date ASC`,
    [shop.id]
  );

  // 4. Last 7 Days Orders Graph
  const [ordersOverview] = await db.query(
    `SELECT
       DATE_FORMAT(o.created_at, '%Y-%m-%d') AS date,

       COUNT(DISTINCT o.id) AS total_orders

     FROM orders o

     INNER JOIN order_items oi
       ON oi.order_id = o.id

     INNER JOIN products p
       ON p.id = oi.product_id

     WHERE p.shop_id = ?
       AND o.status != 'CANCELLED'
       AND o.created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)

     GROUP BY DATE_FORMAT(o.created_at, '%Y-%m-%d')
     ORDER BY date ASC`,
    [shop.id]
  );

  return {
    shop_id: shop.id,

    total_products: Number(
      productStats[0].total_products || 0
    ),

    low_stock: Number(
      productStats[0].low_stock || 0
    ),

    total_orders: Number(
      orderStats[0].total_orders || 0
    ),

    total_revenue: Number(
      orderStats[0].total_revenue || 0
    ),

    today_revenue: Number(
      orderStats[0].today_revenue || 0
    ),

    sales_overview: salesOverview.map((item) => ({
      date: item.date,
      revenue: Number(item.revenue || 0),
    })),

    orders_overview: ordersOverview.map((item) => ({
      date: item.date,
      total_orders: Number(item.total_orders || 0),
    })),
  };
};

export default {
  createShop,
  getAllShops,
  getShopById,
  getShopByOwnerId,
  updateShop,
  deleteShop,
  getDashboardStats,
};
