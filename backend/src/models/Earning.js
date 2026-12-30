import db from "../config/db.js";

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

  return result;
};

const getAllEarnings = async () => {
  const [earnings] = await db.query(
    "SELECT * FROM earnings"
  );

  return earnings;
};

const getEarningById = async (id) => {
  const [earning] = await db.query(
    "SELECT * FROM earnings WHERE id=?",
    [id]
  );

  return earning[0];
};

const getEarningsByRider = async (riderId) => {
  const [earnings] = await db.query(
    "SELECT * FROM earnings WHERE rider_id=?",
    [riderId]
  );

  return earnings;
};

const updateEarning = async (id, earningData) => {
  const {
    rider_id,
    order_id,
    amount,
    earning_date
  } = earningData;

  const [result] = await db.query(
    `UPDATE earnings
     SET rider_id=?,
         order_id=?,
         amount=?,
         earning_date=?
     WHERE id=?`,
    [
      rider_id,
      order_id,
      amount,
      earning_date,
      id
    ]
  );

  return result;
};

const deleteEarning = async (id) => {
  const [result] = await db.query(
    "DELETE FROM earnings WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createEarning,
  getAllEarnings,
  getEarningById,
  getEarningsByRider,
  updateEarning,
  deleteEarning
};