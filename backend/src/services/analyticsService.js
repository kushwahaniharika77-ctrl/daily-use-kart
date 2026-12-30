import db from "../config/db.js";

// ==========================================
// ADMIN + MANAGER: PLATFORM-WIDE ANALYTICS
// ==========================================

const getDashboardAnalytics = async () => {
  const [users] = await db.query(`
    SELECT COUNT(*) AS totalUsers
    FROM users
  `);

  const [products] = await db.query(`
    SELECT COUNT(*) AS totalProducts
    FROM products
  `);

  const [orders] = await db.query(`
    SELECT COUNT(*) AS totalOrders
    FROM orders
  `);

  const [sales] = await db.query(`
    SELECT COALESCE(SUM(total_amount), 0) AS totalSales
    FROM orders
    WHERE status != 'CANCELLED'
  `);

  const [pendingOrders] = await db.query(`
    SELECT COUNT(*) AS pendingOrders
    FROM orders
    WHERE status IN ('PLACED', 'CONFIRMED', 'PREPARING')
  `);

  const [deliveredOrders] = await db.query(`
    SELECT COUNT(*) AS deliveredOrders
    FROM orders
    WHERE status = 'DELIVERED'
  `);

  const [shops] = await db.query(`
    SELECT COUNT(*) AS totalShops
    FROM shops
  `);

  const [riders] = await db.query(`
    SELECT COUNT(*) AS totalRiders
    FROM riders
  `);

  return {
    totalUsers: Number(users[0].totalUsers),
    totalProducts: Number(products[0].totalProducts),
    totalOrders: Number(orders[0].totalOrders),
    totalSales: Number(sales[0].totalSales),
    pendingOrders: Number(pendingOrders[0].pendingOrders),
    deliveredOrders: Number(deliveredOrders[0].deliveredOrders),
    totalShops: Number(shops[0].totalShops),
    totalRiders: Number(riders[0].totalRiders),
  };
};

const getSalesAnalytics = async () => {
  const [data] = await db.query(`
    SELECT
      DATE(created_at) AS date,
      COUNT(*) AS totalOrders,
      COALESCE(SUM(total_amount), 0) AS totalSales
    FROM orders
    WHERE status != 'CANCELLED'
    GROUP BY DATE(created_at)
    ORDER BY date DESC
  `);

  return data;
};

const getTopProducts = async () => {
  const [data] = await db.query(`
    SELECT
      p.id,
      p.name,
      SUM(oi.quantity) AS totalSold,
      SUM(oi.quantity * oi.price) AS totalRevenue
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    JOIN orders o ON oi.order_id = o.id
    WHERE o.status != 'CANCELLED'
    GROUP BY p.id, p.name
    ORDER BY totalSold DESC
    LIMIT 10
  `);

  return data;
};

const getOrderStatusAnalytics = async () => {
  const [data] = await db.query(`
    SELECT
      status,
      COUNT(*) AS total
    FROM orders
    GROUP BY status
    ORDER BY total DESC
  `);

  return data;
};

// ==========================================
// SELLER: OWN SHOP ANALYTICS
// ==========================================

const getSellerAnalytics = async (userId) => {
  const [shopStats] = await db.query(
    `
      SELECT
        COUNT(DISTINCT s.id) AS totalShops,
        COUNT(DISTINCT p.id) AS totalProducts
      FROM shops s
      LEFT JOIN products p ON p.shop_id = s.id
      WHERE s.owner_id = ?
    `,
    [userId]
  );

  const [orderStats] = await db.query(
    `
      SELECT
        COUNT(DISTINCT o.id) AS totalOrders,
        COUNT(DISTINCT CASE
          WHEN o.status IN ('PLACED', 'CONFIRMED', 'PREPARING')
          THEN o.id
        END) AS pendingOrders,
        COUNT(DISTINCT CASE
          WHEN o.status = 'DELIVERED'
          THEN o.id
        END) AS deliveredOrders,
        COALESCE(SUM(
          CASE
            WHEN o.status != 'CANCELLED'
            THEN oi.quantity * oi.price
            ELSE 0
          END
        ), 0) AS totalSales
      FROM shops s
      JOIN products p ON p.shop_id = s.id
      JOIN order_items oi ON oi.product_id = p.id
      JOIN orders o ON o.id = oi.order_id
      WHERE s.owner_id = ?
    `,
    [userId]
  );

  return {
    totalShops: Number(shopStats[0].totalShops),
    totalProducts: Number(shopStats[0].totalProducts),
    totalOrders: Number(orderStats[0].totalOrders),
    pendingOrders: Number(orderStats[0].pendingOrders),
    deliveredOrders: Number(orderStats[0].deliveredOrders),
    totalSales: Number(orderStats[0].totalSales),
  };
};

const getSellerSalesAnalytics = async (userId) => {
  const [data] = await db.query(
    `
      SELECT
        DATE(o.created_at) AS date,
        COUNT(DISTINCT o.id) AS totalOrders,
        COALESCE(
          SUM(oi.quantity * oi.price), 0
        ) AS totalSales
      FROM shops s
      JOIN products p ON p.shop_id = s.id
      JOIN order_items oi ON oi.product_id = p.id
      JOIN orders o ON o.id = oi.order_id
      WHERE s.owner_id = ?
        AND o.status != 'CANCELLED'
      GROUP BY DATE(o.created_at)
      ORDER BY date DESC
    `,
    [userId]
  );

  return data;
};

const getSellerTopProducts = async (userId) => {
  const [data] = await db.query(
    `
      SELECT
        p.id,
        p.name,
        SUM(oi.quantity) AS totalSold,
        SUM(oi.quantity * oi.price) AS totalRevenue
      FROM shops s
      JOIN products p ON p.shop_id = s.id
      JOIN order_items oi ON oi.product_id = p.id
      JOIN orders o ON o.id = oi.order_id
      WHERE s.owner_id = ?
        AND o.status != 'CANCELLED'
      GROUP BY p.id, p.name
      ORDER BY totalSold DESC
      LIMIT 10
    `,
    [userId]
  );

  return data;
};

const getSellerOrderStatusAnalytics = async (userId) => {
  const [data] = await db.query(
    `
      SELECT
        o.status,
        COUNT(DISTINCT o.id) AS total
      FROM shops s
      JOIN products p ON p.shop_id = s.id
      JOIN order_items oi ON oi.product_id = p.id
      JOIN orders o ON o.id = oi.order_id
      WHERE s.owner_id = ?
      GROUP BY o.status
      ORDER BY total DESC
    `,
    [userId]
  );

  return data;
};

// ==========================================
// MANAGER: SAME PLATFORM-WIDE DATA AS ADMIN
// ==========================================

const getManagerAnalytics = async () => {
  return getDashboardAnalytics();
};

const getManagerSalesAnalytics = async () => {
  return getSalesAnalytics();
};

const getManagerTopProducts = async () => {
  return getTopProducts();
};

const getManagerOrderStatusAnalytics = async () => {
  return getOrderStatusAnalytics();
};

export default {
  getDashboardAnalytics,
  getSalesAnalytics,
  getTopProducts,
  getOrderStatusAnalytics,

  getSellerAnalytics,
  getSellerSalesAnalytics,
  getSellerTopProducts,
  getSellerOrderStatusAnalytics,

  getManagerAnalytics,
  getManagerSalesAnalytics,
  getManagerTopProducts,
  getManagerOrderStatusAnalytics,
};