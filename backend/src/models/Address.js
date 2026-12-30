import db from "../config/db.js";

const createAddress = async (addressData) => {
  const {
    user_id,
    name,
    phone,
    address_line,
    city,
    state,
    pincode,
    landmark,
    is_default
  } = addressData;

  const [result] = await db.query(
    `INSERT INTO addresses
    (user_id, name, phone, address_line, city,
     state, pincode, landmark, is_default)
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
      is_default
    ]
  );

  return result;
};

const getAllAddresses = async () => {
  const [addresses] = await db.query(
    "SELECT * FROM addresses"
  );

  return addresses;
};

const getAddressById = async (id) => {
  const [address] = await db.query(
    "SELECT * FROM addresses WHERE id=?",
    [id]
  );

  return address[0];
};

const getAddressesByUser = async (userId) => {
  const [addresses] = await db.query(
    "SELECT * FROM addresses WHERE user_id=?",
    [userId]
  );

  return addresses;
};

const updateAddress = async (id, addressData) => {
  const {
    name,
    phone,
    address_line,
    city,
    state,
    pincode,
    landmark,
    is_default
  } = addressData;

  const [result] = await db.query(
    `UPDATE addresses
     SET name=?,
         phone=?,
         address_line=?,
         city=?,
         state=?,
         pincode=?,
         landmark=?,
         is_default=?
     WHERE id=?`,
    [
      name,
      phone,
      address_line,
      city,
      state,
      pincode,
      landmark,
      is_default,
      id
    ]
  );

  return result;
};

const deleteAddress = async (id) => {
  const [result] = await db.query(
    "DELETE FROM addresses WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createAddress,
  getAllAddresses,
  getAddressById,
  getAddressesByUser,
  updateAddress,
  deleteAddress
};