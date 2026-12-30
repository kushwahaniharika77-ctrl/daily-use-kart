
import inventoryService from "../services/inventoryService.js";

const addInventory = async (req, res) => {
  try {
    const data = await inventoryService.createInventory(
      req.body,
      req.user.id
    );

    res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Inventory created successfully",
    });
  } catch (err) {
    console.error("Error creating inventory:", err);

    res.status(400).json({
      success: false,
      error: err.message,
      data: null,
      message: err.message,
    });
  }
};

const getAllInventory = async (req, res) => {
  try {
    const data = await inventoryService.getAllInventory(req.user.id);

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Inventory fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching inventory:", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getInventoryByProductId = async (req, res) => {
  try {
    const data = await inventoryService.getInventoryByProductId(
      req.params.productId,
      req.user.id
    );

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Inventory fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching inventory:", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const updateInventory = async (req, res) => {
  try {
    const data = await inventoryService.updateInventory(
      req.params.productId,
      req.body,
      req.user.id
    );

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Stock updated successfully",
    });
  } catch (err) {
    console.error("Error updating inventory:", err);

    const statusCode = err.message.includes("not found") ||
      err.message.includes("access denied")
      ? 404
      : 400;

    res.status(statusCode).json({
      success: false,
      error: err.message,
      data: null,
      message: err.message,
    });
  }
};

const deleteInventory = async (req, res) => {
  try {
    await inventoryService.deleteInventory(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Inventory deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting inventory:", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: err.message,
    });
  }
};

// Get Global Inventory (All Shops)
const getAdminInventory = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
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

       ORDER BY p.id DESC`
    );

    res.status(200).json({
      success: true,
      error: null,
      data: rows,
      message: "Global inventory fetched successfully",
    });
  } catch (err) {
    console.error("Admin inventory error:", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

// Get Global Inventory Statistics
const getAdminInventoryStats = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
         COUNT(*) AS total_products,

         SUM(CASE
           WHEN p.stock = 0 THEN 1
           ELSE 0
         END) AS out_of_stock,

         SUM(CASE
           WHEN p.stock > 0
            AND p.stock <= COALESCE(i.low_stock_limit, 5)
           THEN 1
           ELSE 0
         END) AS low_stock,

         SUM(CASE
           WHEN p.stock > COALESCE(i.low_stock_limit, 5)
           THEN 1
           ELSE 0
         END) AS in_stock

       FROM products p
       LEFT JOIN inventory i ON i.product_id = p.id`
    );

    res.status(200).json({
      success: true,
      error: null,
      data: rows[0],
      message: "Inventory statistics fetched successfully",
    });
  } catch (err) {
    console.error("Inventory stats error:", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

export default {
  addInventory,
  getAllInventory,
  getInventoryByProductId,
  updateInventory,
  deleteInventory,
   getAdminInventory,
  getAdminInventoryStats,
};
