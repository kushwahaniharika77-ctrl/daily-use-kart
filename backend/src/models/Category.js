import db from "../config/db.js";

const createCategory = async (categoryData) => {
  const { name, image } = categoryData;

  const [result] = await db.query(
    `INSERT INTO categories
    (name, image)
    VALUES (?, ?)`,
    [name, image]
  );

  return result;
};

const getAllCategories = async () => {
  const [categories] = await db.query(
    "SELECT * FROM categories"
  );

  return categories;
};

const getCategoryById = async (id) => {
  const [category] = await db.query(
    "SELECT * FROM categories WHERE id=?",
    [id]
  );

  return category[0];
};

const updateCategory = async (id, categoryData) => {
  const { name, image } = categoryData;

  const [result] = await db.query(
    `UPDATE categories
     SET name=?, image=?
     WHERE id=?`,
    [name, image, id]
  );

  return result;
};

const deleteCategory = async (id) => {
  const [result] = await db.query(
    "DELETE FROM categories WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
};