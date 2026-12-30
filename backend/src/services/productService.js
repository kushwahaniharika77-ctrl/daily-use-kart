
import db from "../config/db.js";

// Create New Product
const createProduct = async (productData, shopId) => {
  const {
    category_id,
    name,
    description = "",
    price,
    image = "",
    badge = "",
    rating = 0,
    reviews = 0,
    stock = 0,
    is_available = true,
  } = productData;

  const [result] = await db.query(
    `INSERT INTO products
    (
      shop_id,
      category_id,
      name,
      description,
      price,
      image,
      badge,
      rating,
      reviews,
      stock,
      is_available
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      shopId,
      category_id,
      name,
      description,
      price,
      image,
      badge,
      rating,
      reviews,
      stock,
      is_available,
    ]
  );

  return await getProductById(result.insertId);
};

// Get All Products (Public)
const getAllProducts = async () => {
  const [rows] = await db.query(`
    SELECT
      p.*,
      c.name AS category_name,
      s.name AS shop_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN shops s ON p.shop_id = s.id
    ORDER BY p.id DESC
  `);

  return rows;
};

// Get Logged-in Seller's Products
const getSellerProducts = async (shopId) => {
  const [rows] = await db.query(
    `SELECT
      p.*,
      c.name AS category_name,
      s.name AS shop_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN shops s ON p.shop_id = s.id
    WHERE p.shop_id = ?
    ORDER BY p.id DESC`,
    [shopId]
  );

  return rows;
};

// Search Existing Products Not Assigned to Any Shop
const getAvailableProducts = async (search = "") => {
  const searchValue = `%${search.trim()}%`;

  const [rows] = await db.query(
    `SELECT
      p.*,
      c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.shop_id IS NULL
    AND (
      p.name LIKE ?
      OR c.name LIKE ?
      OR p.description LIKE ?
    )
    ORDER BY p.id DESC`,
    [searchValue, searchValue, searchValue]
  );

  return rows;
};

// Assign Existing Product to Seller's Shop
const assignExistingProduct = async (productId, shopId) => {
  const [result] = await db.query(
    `UPDATE products
     SET shop_id = ?
     WHERE id = ?
     AND shop_id IS NULL`,
    [shopId, productId]
  );

  if (result.affectedRows === 0) {
    const product = await getProductById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    throw new Error("Product is already assigned to a shop");
  }

  return await getProductById(productId);
};

// Get Product By ID
const getProductById = async (productId) => {
  const [rows] = await db.query(
    `SELECT
      p.*,
      c.name AS category_name,
      s.name AS shop_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN shops s ON p.shop_id = s.id
    WHERE p.id = ?`,
    [productId]
  );

  return rows[0] || null;
};

// Update Product
const updateProduct = async (productId, productData, shopId) => {
  const {
    category_id,
    name,
    description = "",
    price,
    image = "",
    badge = "",
    rating = 0,
    reviews = 0,
    stock = 0,
    is_available = true,
  } = productData;

  const [rows] = await db.query(
    `SELECT id FROM products
     WHERE id = ? AND shop_id = ?`,
    [productId, shopId]
  );

  if (rows.length === 0) {
    throw new Error("Product not found or access denied");
  }

  await db.query(
    `UPDATE products
     SET
       category_id = ?,
       name = ?,
       description = ?,
       price = ?,
       image = ?,
       badge = ?,
       rating = ?,
       reviews = ?,
       stock = ?,
       is_available = ?
     WHERE id = ? AND shop_id = ?`,
    [
      category_id,
      name,
      description,
      price,
      image,
      badge,
      rating,
      reviews,
      stock,
      is_available,
      productId,
      shopId,
    ]
  );

  return await getProductById(productId);
};

// Delete Product
const deleteProduct = async (productId, shopId) => {
  const [result] = await db.query(
    `DELETE FROM products
     WHERE id = ? AND shop_id = ?`,
    [productId, shopId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Product not found or access denied");
  }

  return true;
};

export default {
  createProduct,
  getAllProducts,
  getSellerProducts,
  getAvailableProducts,
  assignExistingProduct,
  getProductById,
  updateProduct,
  deleteProduct,
};
