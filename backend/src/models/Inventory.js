import db from "../config/db.js";

const createInventory = async (inventoryData) => {
  const {
    product_id,
    quantity,
    low_stock_limit
  } = inventoryData;

  const [result] = await db.query(
    `INSERT INTO inventory
    (product_id, quantity, low_stock_limit)
    VALUES (?, ?, ?)`,
    [
      product_id,
      quantity,
      low_stock_limit
    ]
  );

  return result;
};

const getAllInventory = async () => {
  const [inventory] = await db.query(
    "SELECT * FROM inventory"
  );

  return inventory;
};

const getInventoryById = async (id) => {
  const [inventory] = await db.query(
    "SELECT * FROM inventory WHERE id=?",
    [id]
  );

  return inventory[0];
};

const getInventoryByProduct = async (productId) => {
  const [inventory] = await db.query(
    "SELECT * FROM inventory WHERE product_id=?",
    [productId]
  );

  return inventory[0];
};

const updateInventory = async (id, inventoryData) => {
  const {
    quantity,
    low_stock_limit
  } = inventoryData;

  const [result] = await db.query(
    `UPDATE inventory
     SET quantity=?,
         low_stock_limit=?
     WHERE id=?`,
    [
      quantity,
      low_stock_limit,
      id
    ]
  );

  return result;
};

const deleteInventory = async (id) => {
  const [result] = await db.query(
    "DELETE FROM inventory WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createInventory,
  getAllInventory,
  getInventoryById,
  getInventoryByProduct,
  updateInventory,
  deleteInventory
};