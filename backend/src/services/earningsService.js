import db from "../config/db.js";


// Create Earning
const createEarning = async (earningData) => {
  const {
    rider_id,
    order_id,
    amount,
    earning_date
  } = earningData;

  const [result] = await db.query(
    `INSERT INTO earnings
    (rider_id, order_id, amount, earning_date)
    VALUES (?, ?, ?, ?)`,
    [
      rider_id,
      order_id,
      amount,
      earning_date
    ]
  );

  const [data] = await db.query(
    `SELECT * FROM earnings
     WHERE id = ?`,
    [result.insertId]
  );

  return data[0];
};


// Get All Earnings
const getAllEarnings = async () => {

  const [data] = await db.query(`
    SELECT
      e.*,
      u.name AS rider_name,
      o.total_amount AS order_amount
    FROM earnings e
    JOIN riders r
      ON e.rider_id = r.id
    JOIN users u
      ON r.user_id = u.id
    LEFT JOIN orders o
      ON e.order_id = o.id
    ORDER BY e.id DESC
  `);

  return data;
};


// Get Earning By ID
const getEarningById = async (earningId) => {

  const [data] = await db.query(
    `SELECT
       e.*,
       u.name AS rider_name,
       o.total_amount AS order_amount
     FROM earnings e
     JOIN riders r
       ON e.rider_id = r.id
     JOIN users u
       ON r.user_id = u.id
     LEFT JOIN orders o
       ON e.order_id = o.id
     WHERE e.id = ?`,
    [earningId]
  );

  return data[0];
};


// Get Earnings By Rider
const getEarningsByRider = async (riderId) => {

  const [data] = await db.query(
    `SELECT
       e.*,
       o.total_amount AS order_amount
     FROM earnings e
     LEFT JOIN orders o
       ON e.order_id = o.id
     WHERE e.rider_id = ?
     ORDER BY e.id DESC`,
    [riderId]
  );

  return data;
};


// Get Total Earnings Of Rider
const getTotalEarningsByRider = async (riderId) => {

  const [data] = await db.query(
    `SELECT
       COALESCE(SUM(amount), 0) AS totalEarnings
     FROM earnings
     WHERE rider_id = ?`,
    [riderId]
  );

  return data[0];
};


// Update Earning
const updateEarning = async (earningId, earningData) => {

  const {
    rider_id,
    order_id,
    amount,
    earning_date
  } = earningData;

  const [result] = await db.query(
    `UPDATE earnings
     SET
       rider_id = ?,
       order_id = ?,
       amount = ?,
       earning_date = ?
     WHERE id = ?`,
    [
      rider_id,
      order_id,
      amount,
      earning_date,
      earningId
    ]
  );

  if (result.affectedRows === 0) {
    throw new Error("Earning not found");
  }

  const [data] = await db.query(
    `SELECT * FROM earnings
     WHERE id = ?`,
    [earningId]
  );

  return data[0];
};


// Delete Earning
const deleteEarning = async (earningId) => {

  const [result] = await db.query(
    `DELETE FROM earnings
     WHERE id = ?`,
    [earningId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Earning not found");
  }

  return true;
};


export default {
  createEarning,
  getAllEarnings,
  getEarningById,
  getEarningsByRider,
  getTotalEarningsByRider,
  updateEarning,
  deleteEarning
};