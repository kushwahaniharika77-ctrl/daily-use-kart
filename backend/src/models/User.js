import db from "../config/db.js";

const createUser = async (userData) => {
  const {
    name,
    email,
    password,
    phone,
    role
  } = userData;

  const [result] = await db.query(
    `INSERT INTO users
    (name, email, password, phone, role)
    VALUES (?, ?, ?, ?, ?)`,
    [name, email, password, phone, role]
  );

  return result;
};

const getAllUsers = async () => {
  const [users] = await db.query(
    "SELECT * FROM users"
  );

  return users;
};

const getUserById = async (id) => {
  const [user] = await db.query(
    "SELECT * FROM users WHERE id = ?",
    [id]
  );

  return user[0];
};

const getUserByEmail = async (email) => {
  const [user] = await db.query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  return user[0];
};

const updateUser = async (id, userData) => {
  const {
    name,
    email,
    phone,
    role
  } = userData;

  const [result] = await db.query(
    `UPDATE users
     SET name=?, email=?, phone=?, role=?
     WHERE id=?`,
    [name, email, phone, role, id]
  );

  return result;
};

const deleteUser = async (id) => {
  const [result] = await db.query(
    "DELETE FROM users WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createUser,
  getAllUsers,
  getUserById,
  getUserByEmail,
  updateUser,
  deleteUser
};