
import db from "../config/db.js";
import orderService from "../services/orderService.js";
// Get Admin Dashboard Statistics
const getAdminStats = async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT COUNT(*) AS totalUsers FROM users"
    );

    const [shops] = await db.query(
      "SELECT COUNT(*) AS totalShops FROM shops"
    );

    const [products] = await db.query(
      "SELECT COUNT(*) AS totalProducts FROM products"
    );

    const [orders] = await db.query(
      "SELECT COUNT(*) AS totalOrders FROM orders"
    );

    return res.status(200).json({
      success: true,
      message: "Admin statistics fetched successfully",
      data: {
        totalUsers: users[0].totalUsers,
        totalShops: shops[0].totalShops,
        totalProducts: products[0].totalProducts,
        totalOrders: orders[0].totalOrders,
      },
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin statistics",
    });
  }
};

// Get All Users
const getAdminUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT id, name, email, role
      FROM users
      ORDER BY id DESC
    `);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    console.error("Admin Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

// Delete User
const deleteAdminUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const currentAdminId = Number(req.user.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (userId === currentAdminId) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete your own admin account",
      });
    }

    const [users] = await db.query(
      "SELECT id, role FROM users WHERE id = ?",
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (users[0].role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be deleted",
      });
    }

    await db.query("DELETE FROM users WHERE id = ?", [userId]);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Admin Delete User Error:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message: "This user has related records and cannot be deleted",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
};

// Get All Sellers
const getAdminSellers = async (req, res) => {
  try {
    const [sellers] = await db.query(`
  SELECT
    s.id,
    s.name AS shop_name,
    s.approval_status,
    u.id AS owner_id,
    u.name AS owner_name,
    u.email AS owner_email
  FROM shops s
  INNER JOIN users u ON s.owner_id = u.id
  WHERE u.role = 'shop_owner'
  ORDER BY s.id DESC
`);

    return res.status(200).json({
      success: true,
      message: "Sellers fetched successfully",
      data: sellers,
    });
  } catch (error) {
    console.error("Admin Sellers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch sellers",
    });
  }
};

const updateSellerStatus = async (req, res) => {
  try {
    const shopId = Number(req.params.id);
    const { approval_status } = req.body;

    if (!Number.isInteger(shopId) || shopId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid shop ID",
      });
    }

    if (!["APPROVED", "REJECTED"].includes(approval_status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval status",
      });
    }

    const [shops] = await db.query(
      "SELECT id FROM shops WHERE id = ?",
      [shopId]
    );

    if (shops.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    await db.query(
      "UPDATE shops SET approval_status = ? WHERE id = ?",
      [approval_status, shopId]
    );

    return res.status(200).json({
      success: true,
      message: `Seller ${approval_status.toLowerCase()} successfully`,
    });
  } catch (error) {
    console.error("Update Seller Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update seller status",
    });
  }
};
const getAdminShops = async (req, res) => {
  try {
    const [shops] = await db.query(`
      SELECT
        s.id,
        s.owner_id,
        s.name,
        s.description,
        s.address,
        s.phone,
        s.is_open,
        s.approval_status,
        u.name AS owner_name,
        u.email AS owner_email
      FROM shops s
      LEFT JOIN users u ON s.owner_id = u.id
      ORDER BY s.id DESC
    `);

    return res.status(200).json({
      success: true,
      message: "Shops fetched successfully",
      data: shops,
    });
  } catch (error) {
    console.error("Admin Shops Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch shops",
    });
  }
};
const getAdminProducts = async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT
        p.id,
        p.shop_id,
        p.category_id,
        p.name,
        p.description,
        p.price,
        p.image,
        p.badge,
        p.rating,
        p.reviews,
        p.stock,
        p.is_available,
        p.created_at,
        p.updated_at,
        c.name AS category_name,
        s.name AS shop_name,
        s.approval_status,
        u.id AS owner_id,
        u.name AS owner_name,
        u.email AS owner_email
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN shops s ON p.shop_id = s.id
      LEFT JOIN users u ON s.owner_id = u.id
      ORDER BY p.id DESC
    `);

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: products,
    });
  } catch (error) {
    console.error("Admin Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};


// Admin - Get All Orders
const getAdminOrders = async (req, res) => {
  try {
    const data = await orderService.getAllOrders();

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Orders fetched successfully",
    });
  } catch (error) {
    console.error("Admin Orders Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch orders",
    });
  }
};

// Admin - Get Order Details
const getAdminOrderDetails = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid order ID",
        data: null,
        message: "Invalid order ID",
      });
    }

    const data = await orderService.getOrderById(orderId);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Order details fetched successfully",
    });
  } catch (error) {
    console.error("Admin Order Details Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch order details",
    });
  }
};


// Admin - Get All Riders
const getAdminRiders = async (req, res) => {
  try {
    const [riders] = await db.query(`
      SELECT
        r.id AS rider_id,
        r.user_id,
        u.name,
        u.email,
        u.phone
      FROM riders r
      INNER JOIN users u ON r.user_id = u.id
      ORDER BY r.id DESC
    `);

    return res.status(200).json({
      success: true,
      error: null,
      data: riders,
      message: "Riders fetched successfully",
    });
  } catch (error) {
    console.error("Admin Riders Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch riders",
    });
  }
};

// Admin - Get Global Inventory (All Shops)
const getAdminInventory = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        p.id AS product_id,
        p.name AS product_name,
        p.description,
        p.price,
        p.image,
        p.stock AS quantity,
        p.is_available,
        p.category_id,
        c.name AS category_name,

        s.id AS shop_id,
        s.name AS shop_name,

        u.id AS owner_id,
        u.name AS owner_name,

        i.id AS inventory_id,
        COALESCE(i.low_stock_limit, 5) AS low_stock_limit,

        CASE
          WHEN p.stock = 0 THEN 'OUT_OF_STOCK'
          WHEN p.stock <= COALESCE(i.low_stock_limit, 5)
            THEN 'LOW_STOCK'
          ELSE 'IN_STOCK'
        END AS stock_status

      FROM products p
      INNER JOIN shops s ON p.shop_id = s.id
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN inventory i ON i.product_id = p.id

      ORDER BY p.id DESC
    `);

    return res.status(200).json({
      success: true,
      error: null,
      data: rows,
      message: "Global inventory fetched successfully",
    });
  } catch (error) {
    console.error("Admin Inventory Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch global inventory",
    });
  }
};

// Admin - Get Inventory Statistics
const getAdminInventoryStats = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        COUNT(*) AS total_products,

        COALESCE(SUM(
          CASE WHEN p.stock = 0 THEN 1 ELSE 0 END
        ), 0) AS out_of_stock,

        COALESCE(SUM(
          CASE
            WHEN p.stock > 0
             AND p.stock <= COALESCE(i.low_stock_limit, 5)
            THEN 1
            ELSE 0
          END
        ), 0) AS low_stock,

        COALESCE(SUM(
          CASE
            WHEN p.stock > COALESCE(i.low_stock_limit, 5)
            THEN 1
            ELSE 0
          END
        ), 0) AS in_stock

      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
    `);

    return res.status(200).json({
      success: true,
      error: null,
      data: rows[0],
      message: "Inventory statistics fetched successfully",
    });
  } catch (error) {
    console.error("Admin Inventory Stats Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch inventory statistics",
    });
  }
};

// Admin - Update Stock for Any Shop Product
const updateAdminInventoryStock = async (req, res) => {
  const productId = Number(req.params.productId);
  const { quantity, low_stock_limit } = req.body;

  if (
    !Number.isInteger(productId) ||
    productId <= 0
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid product ID",
      data: null,
      message: "Invalid product ID",
    });
  }

  const stockQuantity = Number(quantity);

  if (
    quantity === undefined ||
    quantity === null ||
    !Number.isInteger(stockQuantity) ||
    stockQuantity < 0
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid quantity",
      data: null,
      message: "Quantity must be a non-negative integer",
    });
  }

  if (
    low_stock_limit !== undefined &&
    (
      !Number.isInteger(Number(low_stock_limit)) ||
      Number(low_stock_limit) < 0
    )
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid stock limit",
      data: null,
      message: "Stock limit must be a non-negative integer",
    });
  }

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    // Check product existence and lock its row
    const [products] = await connection.query(
      `SELECT id
       FROM products
       WHERE id = ?
       FOR UPDATE`,
      [productId]
    );

    if (products.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Product not found",
      });
    }

    // Get existing stock limit
    const [existingInventory] = await connection.query(
      `SELECT low_stock_limit
       FROM inventory
       WHERE product_id = ?
       LIMIT 1`,
      [productId]
    );

    const stockLimit =
      low_stock_limit !== undefined
        ? Number(low_stock_limit)
        : existingInventory[0]?.low_stock_limit ?? 5;

    // Update product stock
    await connection.query(
      `UPDATE products
       SET stock = ?
       WHERE id = ?`,
      [stockQuantity, productId]
    );

    // Create or update inventory record
    await connection.query(
      `INSERT INTO inventory
       (product_id, quantity, low_stock_limit)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         quantity = ?,
         low_stock_limit = ?`,
      [
        productId,
        stockQuantity,
        stockLimit,
        stockQuantity,
        stockLimit,
      ]
    );

    await connection.commit();

    // Fetch updated product details
    const [rows] = await db.query(
      `SELECT
         p.id AS product_id,
         p.name AS product_name,
         p.stock AS quantity,
         p.price,
         COALESCE(i.low_stock_limit, 5) AS low_stock_limit,
         CASE
           WHEN p.stock = 0 THEN 'OUT_OF_STOCK'
           WHEN p.stock <= COALESCE(i.low_stock_limit, 5)
             THEN 'LOW_STOCK'
           ELSE 'IN_STOCK'
         END AS stock_status
       FROM products p
       LEFT JOIN inventory i ON i.product_id = p.id
       WHERE p.id = ?`,
      [productId]
    );

    return res.status(200).json({
      success: true,
      error: null,
      data: rows[0],
      message: "Product stock updated successfully",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Admin Stock Update Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to update product stock",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
// Admin - Get All Payments
const getAdminPayments = async (req, res) => {
  try {
    const [payments] = await db.query(`
      SELECT
        o.id AS order_id,
        o.user_id,
        o.total_amount,
        o.delivery_fee,
        o.payment_method,
        o.payment_status,
        o.status AS order_status,
        o.created_at,
        u.name AS customer_name,
        u.email AS customer_email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.id DESC
    `);

    return res.status(200).json({
      success: true,
      error: null,
      data: payments,
      message: "Payments fetched successfully",
    });
  } catch (error) {
    console.error("Admin Payments Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch payments",
    });
  }
};

// Admin - Get Platform Analytics
const getAdminAnalytics = async (req, res) => {
  try {
    const period = req.query.period || "monthly";

    // Whitelisted SQL conditions
    let dateCondition;
    let labelExpression;
    let groupExpression;

    if (period === "daily") {
      dateCondition = `
        o.created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      `;
      labelExpression = `DATE_FORMAT(o.created_at, '%d %b')`;
      groupExpression = `DATE(o.created_at)`;
    } else if (period === "weekly") {
      dateCondition = `
        o.created_at >= DATE_SUB(CURDATE(), INTERVAL 7 WEEK)
      `;
      labelExpression = `
        DATE_FORMAT(
          DATE_SUB(DATE(o.created_at), INTERVAL WEEKDAY(o.created_at) DAY),
          '%d %b'
        )
      `;
      groupExpression = `
        YEARWEEK(o.created_at, 1)
      `;
    } else if (period === "monthly") {
      dateCondition = `
        o.created_at >= DATE_SUB(
          DATE_FORMAT(CURDATE(), '%Y-%m-01'),
          INTERVAL 11 MONTH
        )
      `;
      labelExpression = `DATE_FORMAT(o.created_at, '%b %Y')`;
      groupExpression = `DATE_FORMAT(o.created_at, '%Y-%m')`;
    } else {
      return res.status(400).json({
        success: false,
        error: "Invalid analytics period",
        data: null,
        message: "Period must be daily, weekly, or monthly",
      });
    }

    // Revenue includes only paid, non-cancelled orders
    const eligibleOrderCondition = `
      payment_status = 'PAID'
      AND status <> 'CANCELLED'
    `;

    // 1. Summary Statistics
    const [summaryRows] = await db.query(`
      SELECT
        COALESCE(SUM(
          CASE
            WHEN ${eligibleOrderCondition}
            THEN total_amount
            ELSE 0
          END
        ), 0) AS totalRevenue,

        COUNT(
          CASE
            WHEN status <> 'CANCELLED' THEN 1
          END
        ) AS totalOrders,

        COUNT(
          CASE
            WHEN ${eligibleOrderCondition} THEN 1
          END
        ) AS paidOrders

      FROM orders
    `);

    const [productSoldRows] = await db.query(`
      SELECT
        COALESCE(SUM(oi.quantity), 0) AS totalProductsSold
      FROM order_items oi
      INNER JOIN orders o ON oi.order_id = o.id
      WHERE o.payment_status = 'PAID'
        AND o.status <> 'CANCELLED'
    `);

    const totalRevenue = Number(summaryRows[0].totalRevenue);
    const totalOrders = Number(summaryRows[0].totalOrders);
    const paidOrders = Number(summaryRows[0].paidOrders);
    const totalProductsSold = Number(
      productSoldRows[0].totalProductsSold
    );

    const averageOrderValue =
      paidOrders > 0
        ? totalRevenue / paidOrders
        : 0;

    // 2. Sales Overview
   
    // 2. Sales Overview
    const [salesRows] = await db.query(`
      SELECT
        DATE_FORMAT(
          MIN(o.created_at),
          '%b %Y'
        ) AS label,
        COALESCE(SUM(o.total_amount), 0) AS revenue
      FROM orders o
      WHERE o.payment_status = 'PAID'
        AND o.status <> 'CANCELLED'
        AND ${dateCondition}
      GROUP BY ${groupExpression}
      ORDER BY ${groupExpression} ASC
    `);

    // 3. Top Selling Products
    const [topProducts] = await db.query(`
      SELECT
        p.id AS product_id,
        p.name AS product_name,
        c.name AS category_name,
        COALESCE(SUM(oi.quantity), 0) AS quantity_sold,
        COALESCE(
          SUM(oi.quantity * oi.price),
          0
        ) AS revenue
      FROM order_items oi
      INNER JOIN orders o ON oi.order_id = o.id
      INNER JOIN products p ON oi.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE o.payment_status = 'PAID'
        AND o.status <> 'CANCELLED'
      GROUP BY p.id, p.name, c.name
      ORDER BY quantity_sold DESC
      LIMIT 5
    `);

    // 4. Order Status Breakdown
    const [orderStatusRows] = await db.query(`
      SELECT
        status,
        COUNT(*) AS count
      FROM orders
      GROUP BY status
      ORDER BY count DESC
    `);

    const allOrdersCount = orderStatusRows.reduce(
      (total, item) => total + Number(item.count),
      0
    );

    const orderStatuses = orderStatusRows.map((item) => ({
      status: item.status,
      count: Number(item.count),
      percentage:
        allOrdersCount > 0
          ? Number(
              (Number(item.count) / allOrdersCount * 100).toFixed(1)
            )
          : 0,
    }));

    // 5. Payment Method Breakdown
    const [paymentMethodRows] = await db.query(`
      SELECT
        payment_method AS method,
        COUNT(*) AS count
      FROM orders
      GROUP BY payment_method
      ORDER BY count DESC
    `);

    const paymentMethods = paymentMethodRows.map((item) => ({
      method: item.method,
      count: Number(item.count),
      percentage:
        allOrdersCount > 0
          ? Number(
              (Number(item.count) / allOrdersCount * 100).toFixed(1)
            )
          : 0,
    }));

    return res.status(200).json({
      success: true,
      error: null,
      data: {
        summary: {
          totalRevenue,
          totalOrders,
          averageOrderValue,
          totalProductsSold,
        },
        sales: salesRows.map((item) => ({
          label: item.label,
          revenue: Number(item.revenue),
        })),
        topProducts: topProducts.map((item) => ({
          ...item,
          quantity_sold: Number(item.quantity_sold),
          revenue: Number(item.revenue),
        })),
        orderStatuses,
        paymentMethods,
      },
      message: "Admin analytics fetched successfully",
    });
  } catch (error) {
    console.error("Admin Analytics Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch admin analytics",
    });
  }
};


export default {
  getAdminStats,
  getAdminUsers,
  deleteAdminUser,
  getAdminSellers,
  updateSellerStatus,
  getAdminShops,
  getAdminProducts,
  getAdminOrders,
  getAdminOrderDetails,
  getAdminRiders,
  getAdminInventory,
  getAdminInventoryStats,
   updateAdminInventoryStock,
   getAdminPayments,
     getAdminAnalytics,
};
