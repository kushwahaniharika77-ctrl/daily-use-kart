import db from "../config/db.js";

const createShop = async (shopData) => {
  const {
    owner_id,
    name,
    description,
    address,
    phone,
    image
  } = shopData;

  const [result] = await db.query(
    `INSERT INTO shops
    (owner_id, name, description, address, phone, image)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [
      owner_id,
      name,
      description,
      address,
      phone,
      image
    ]
  );

  return result;
};

const getAllShops = async () => {
  const [shops] = await db.query(
    "SELECT * FROM shops"
  );

  return shops;
};

const getShopById = async (id) => {
  const [shop] = await db.query(
    "SELECT * FROM shops WHERE id=?",
    [id]
  );

  return shop[0];
};

const updateShop = async (id, shopData) => {
  const {
    name,
    description,
    address,
    phone,
    image,
    is_open
  } = shopData;

  const [result] = await db.query(
    `UPDATE shops
     SET name=?,
         description=?,
         address=?,
         phone=?,
         image=?,
         is_open=?
     WHERE id=?`,
    [
      name,
      description,
      address,
      phone,
      image,
      is_open,
      id
    ]
  );

  return result;
};

const deleteShop = async (id) => {
  const [result] = await db.query(
    "DELETE FROM shops WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createShop,
  getAllShops,
  getShopById,
  updateShop,
  deleteShop
};