import db from "../config/db.js";

const createProduct = async (productData) => {
  const {
    shop_id,
    category_id,
    name,
    description,
    price,
    image,
    badge,
    rating,
    reviews,
    stock
  } = productData;

  const [result] = await db.query(
    `INSERT INTO products
    (shop_id, category_id, name, description, price,
     image, badge, rating, reviews, stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      shop_id,
      category_id,
      name,
      description,
      price,
      image,
      badge,
      rating,
      reviews,
      stock
    ]
  );

  return result;
};

const getAllProducts = async () => {
  const [products] = await db.query(
    "SELECT * FROM products"
  );

  return products;
};

const getProductById = async (id) => {
  const [product] = await db.query(
    "SELECT * FROM products WHERE id=?",
    [id]
  );

  return product[0];
};

const getProductsByCategory = async (categoryId) => {
  const [products] = await db.query(
    "SELECT * FROM products WHERE category_id=?",
    [categoryId]
  );

  return products;
};

const updateProduct = async (id, productData) => {
  const {
    category_id,
    name,
    description,
    price,
    image,
    badge,
    stock,
    is_available
  } = productData;

  const [result] = await db.query(
    `UPDATE products
     SET category_id=?,
         name=?,
         description=?,
         price=?,
         image=?,
         badge=?,
         stock=?,
         is_available=?
     WHERE id=?`,
    [
      category_id,
      name,
      description,
      price,
      image,
      badge,
      stock,
      is_available,
      id
    ]
  );

  return result;
};

const deleteProduct = async (id) => {
  const [result] = await db.query(
    "DELETE FROM products WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createProduct,
  getAllProducts,
  getProductById,
  getProductsByCategory,
  updateProduct,
  deleteProduct
};