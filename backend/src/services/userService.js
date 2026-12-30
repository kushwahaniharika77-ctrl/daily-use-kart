
import db from "../config/db.js";

const createUser = async (userData) => {
  const { name, email, password, phone, role } = userData;

  const [result] = await db.query(
    `INSERT INTO users
    (name, email, password, phone, role)
    VALUES (?, ?, ?, ?, ?)`,
    [name, email, password, phone, role || "customer"]
  );

  return getUserById(result.insertId);
};

const getAllUsers = async () => {
  const [rows] = await db.query(
    `SELECT id, name, email, phone, role, created_at, updated_at
     FROM users
     ORDER BY id DESC`
  );

  return rows;
};

const getUserById = async (userId) => {
  const [rows] = await db.query(
    `SELECT id, name, email, phone, role, created_at, updated_at
     FROM users
     WHERE id = ?`,
    [userId]
  );

  return rows[0];
};

const updateUser = async (userId, userData) => {
  const { name, email, phone, role } = userData;

  const [result] = await db.query(
    `UPDATE users
     SET name = ?,
         email = ?,
         phone = ?,
         role = ?
     WHERE id = ?`,
    [name, email, phone, role, userId]
  );

  if (result.affectedRows === 0) {
    throw new Error("User not found");
  }

  return getUserById(userId);
};

const deleteUser = async (userId) => {
  const [result] = await db.query(
    `DELETE FROM users WHERE id = ?`,
    [userId]
  );

  if (result.affectedRows === 0) {
    throw new Error("User not found");
  }

  return true;
};

const findUserByEmail = async (email) => {
  const [rows] = await db.query(
    `SELECT * FROM users WHERE email = ?`,
    [email]
  );

  return rows[0];
};

export default {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  findUserByEmail,
};
