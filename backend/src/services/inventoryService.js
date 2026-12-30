
import db from "../config/db.js";

// Get all inventory products for the logged-in seller
const getAllInventory = async (ownerId) => {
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
       COALESCE(i.id, NULL) AS inventory_id,
       COALESCE(i.low_stock_limit, 5) AS low_stock_limit,
       CASE
         WHEN p.stock = 0 THEN 'OUT_OF_STOCK'
         WHEN p.stock <= COALESCE(i.low_stock_limit, 5) THEN 'LOW_STOCK'
         ELSE 'IN_STOCK'
       END AS stock_status
     FROM products p
     INNER JOIN shops s ON p.shop_id = s.id
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE s.owner_id = ?
     ORDER BY p.id DESC`,
    [ownerId]
  );

  return rows;
};

// Get inventory for one product owned by this seller
const getInventoryByProductId = async (productId, ownerId) => {
  const [rows] = await db.query(
    `SELECT
       p.id AS product_id,
       p.name AS product_name,
       p.price,
       p.stock AS quantity,
       p.is_available,
       COALESCE(i.id, NULL) AS inventory_id,
       COALESCE(i.low_stock_limit, 5) AS low_stock_limit
     FROM products p
     INNER JOIN shops s ON p.shop_id = s.id
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE p.id = ? AND s.owner_id = ?`,
    [productId, ownerId]
  );

  return rows[0] || null;
};

// Create or initialize inventory for a seller's product
const createInventory = async (inventoryData, ownerId) => {
  const { product_id, quantity, low_stock_limit } = inventoryData;

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [products] = await connection.query(
      `SELECT p.id
       FROM products p
       INNER JOIN shops s ON p.shop_id = s.id
       WHERE p.id = ? AND s.owner_id = ?
       FOR UPDATE`,
      [product_id, ownerId]
    );

    if (products.length === 0) {
      throw new Error("Product not found or access denied");
    }

    await connection.query(
      `UPDATE products SET stock = ? WHERE id = ?`,
      [quantity, product_id]
    );

    await connection.query(
      `INSERT INTO inventory (product_id, quantity, low_stock_limit)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         quantity = ?,
         low_stock_limit = ?`,
      [
        product_id,
        quantity,
        low_stock_limit ?? 5,
        quantity,
        low_stock_limit ?? 5,
      ]
    );

    await connection.commit();

    return await getInventoryByProductId(product_id, ownerId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Update stock for a seller's product
const updateInventory = async (productId, inventoryData, ownerId) => {
  const { quantity, low_stock_limit } = inventoryData;

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [products] = await connection.query(
      `SELECT p.id
       FROM products p
       INNER JOIN shops s ON p.shop_id = s.id
       WHERE p.id = ? AND s.owner_id = ?
       FOR UPDATE`,
      [productId, ownerId]
    );

    if (products.length === 0) {
      throw new Error("Product not found or access denied");
    }

    const [existingInventory] = await connection.query(
      `SELECT low_stock_limit
       FROM inventory
       WHERE product_id = ?
       LIMIT 1`,
      [productId]
    );

    const stockLimit =
      low_stock_limit ??
      existingInventory[0]?.low_stock_limit ??
      5;

    await connection.query(
      `UPDATE products
       SET stock = ?
       WHERE id = ?`,
      [quantity, productId]
    );

    await connection.query(
      `INSERT INTO inventory (product_id, quantity, low_stock_limit)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         quantity = ?,
         low_stock_limit = ?`,
      [
        productId,
        quantity,
        stockLimit,
        quantity,
        stockLimit,
      ]
    );

    await connection.commit();

    return await getInventoryByProductId(productId, ownerId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Delete inventory record (does not delete the product)
const deleteInventory = async (inventoryId, ownerId) => {
  const [result] = await db.query(
    `DELETE i
     FROM inventory i
     INNER JOIN products p ON i.product_id = p.id
     INNER JOIN shops s ON p.shop_id = s.id
     WHERE i.id = ? AND s.owner_id = ?`,
    [inventoryId, ownerId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Inventory not found or access denied");
  }

  return true;
};

export default {
  createInventory,
  getAllInventory,
  getInventoryByProductId,
  updateInventory,
  deleteInventory,
};
