
import db from "../config/db.js";

// Add Address
const createAddress = async (addressData) => {
  const {
    user_id,
    name,
    phone,
    address_line,
    city,
    state,
    pincode,
    landmark = "",
    is_default = false,
  } = addressData;

  // If this is the default address, clear the previous default
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    if (is_default) {
      await connection.query(
        "UPDATE addresses SET is_default = 0 WHERE user_id = ?",
        [user_id]
      );
    }

    const [result] = await connection.query(
      `INSERT INTO addresses
      (
        user_id, name, phone, address_line,
        city, state, pincode, landmark, is_default
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        name,
        phone,
        address_line,
        city,
        state,
        pincode,
        landmark,
        is_default ? 1 : 0,
      ]
    );

    await connection.commit();

    return await getAddressById(result.insertId, user_id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Get addresses for the logged-in user only
const getAllAddresses = async (userId) => {
  const [rows] = await db.query(
    `SELECT * FROM addresses
     WHERE user_id = ?
     ORDER BY is_default DESC, id DESC`,
    [userId]
  );

  return rows;
};

// Get a specific address belonging to the user
const getAddressById = async (addressId, userId) => {
  const [rows] = await db.query(
    `SELECT * FROM addresses
     WHERE id = ? AND user_id = ?`,
    [addressId, userId]
  );

  return rows[0] || null;
};

// Update an address belonging to the user
const updateAddress = async (addressId, userId, addressData) => {
  const {
    name,
    phone,
    address_line,
    city,
    state,
    pincode,
    landmark = "",
    is_default = false,
  } = addressData;

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      "SELECT id FROM addresses WHERE id = ? AND user_id = ?",
      [addressId, userId]
    );

    if (existing.length === 0) {
      throw new Error("Address not found");
    }

    if (is_default) {
      await connection.query(
        "UPDATE addresses SET is_default = 0 WHERE user_id = ?",
        [userId]
      );
    }

    await connection.query(
      `UPDATE addresses
       SET name = ?,
           phone = ?,
           address_line = ?,
           city = ?,
           state = ?,
           pincode = ?,
           landmark = ?,
           is_default = ?
       WHERE id = ? AND user_id = ?`,
      [
        name,
        phone,
        address_line,
        city,
        state,
        pincode,
        landmark,
        is_default ? 1 : 0,
        addressId,
        userId,
      ]
    );

    await connection.commit();

    return await getAddressById(addressId, userId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Delete an address belonging to the user
const deleteAddress = async (addressId, userId) => {
  const [result] = await db.query(
    "DELETE FROM addresses WHERE id = ? AND user_id = ?",
    [addressId, userId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Address not found");
  }

  return true;
};

export default {
  createAddress,
  getAllAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
};
