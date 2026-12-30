import db from "../config/db.js";

const createCategory = async (categoryData) => {
  const { name, image } = categoryData;

  const [result] = await db.query(
    `INSERT INTO categories (name, image)
     VALUES (?, ?)`,
    [name, image]
  );

  return {
    id: result.insertId,
    name,
    image,
  };
};

const getAllCategories = async () => {
  const [rows] = await db.query(
    `SELECT * FROM categories ORDER BY id DESC`
  );

  return rows;
};

const getCategoryById = async (categoryId) => {
  const [rows] = await db.query(
    `SELECT * FROM categories WHERE id = ?`,
    [categoryId]
  );

  return rows[0];
};
const updateCategory = async (categoryId, categoryData) => {
  console.log("🔥 SERVICE UPDATE HIT");
  console.log("Category ID:", categoryId);
  console.log("Category Data:", categoryData);

  const { name, image } = categoryData;

  const [result] = await db.query(
    `UPDATE categories
     SET name = ?, image = ?
     WHERE id = ?`,
    [name, image, categoryId]
  );

  console.log(" UPDATE RESULT:", result);

  if (result.affectedRows === 0) {
    throw new Error("Category not found");
  }

  return getCategoryById(categoryId);
};
  
const deleteCategory = async (categoryId) => {
  const [result] = await db.query(
    `DELETE FROM categories WHERE id = ?`,
    [categoryId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Category not found");
  }

  return true;
};

export default {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};