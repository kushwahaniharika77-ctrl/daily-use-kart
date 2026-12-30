
import db from "../config/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const register = async (userData) => {
  const { name, email, password, phone } = userData;

  const [existingUser] = await db.query(
    "SELECT id FROM users WHERE email = ?",
    [email]
  );

  if (existingUser.length > 0) {
    throw new Error("Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [result] = await db.query(
    `INSERT INTO users
    (name, email, password, phone, role)
    VALUES (?, ?, ?, ?, 'customer')`,
    [name, email, hashedPassword, phone]
  );

  return {
    id: result.insertId,
    name,
    email,
    phone,
    role: "customer",
  };
};

const login = async (userData) => {
  const { email, password } = userData;

  const [rows] = await db.query(
    `SELECT id, name, email, password, phone, role
     FROM users WHERE email = ?`,
    [email]
  );

  if (!rows || rows.length === 0) {
    throw new Error("Invalid email or password");
  }

  const user = rows[0];

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  console.log("LOGIN EMAIL:", email);
  console.log("USER ID:", user.id);
  console.log("USER ROLE:", user.role);
  console.log("PASSWORD MATCH:", isPasswordValid);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in backend .env file");
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );

  const { password: _, ...userWithoutPassword } = user;

  return {
    ...userWithoutPassword,
    token,
  };
};

export default {
  register,
  login,
};
