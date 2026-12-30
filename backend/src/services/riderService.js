import db from "../config/db.js";

const createRider = async (riderData) => {
  const {
    user_id,
    vehicle_type,
    vehicle_number,
  } = riderData;

  const [result] = await db.query(
    `INSERT INTO riders
    (user_id, vehicle_type, vehicle_number)
    VALUES (?, ?, ?)`,
    [user_id, vehicle_type, vehicle_number]
  );

  return getRiderById(result.insertId);
};

const getAllRiders = async () => {
  const [rows] = await db.query(`
    SELECT
      r.*,
      u.name,
      u.email,
      u.phone
    FROM riders r
    JOIN users u ON r.user_id = u.id
    ORDER BY r.id DESC
  `);

  return rows;
};

const getRiderById = async (riderId) => {
  const [rows] = await db.query(
    `SELECT
       r.*,
       u.name,
       u.email,
       u.phone
     FROM riders r
     JOIN users u ON r.user_id = u.id
     WHERE r.id = ?`,
    [riderId]
  );

  return rows[0];
};

const updateRider = async (riderId, riderData) => {
  const {
    vehicle_type,
    vehicle_number,
    is_available,
  } = riderData;

  const [result] = await db.query(
    `UPDATE riders
     SET vehicle_type = ?,
         vehicle_number = ?,
         is_available = ?
     WHERE id = ?`,
    [
      vehicle_type,
      vehicle_number,
      is_available,
      riderId,
    ]
  );

  if (result.affectedRows === 0) {
    throw new Error("Rider not found");
  }

  return getRiderById(riderId);
};

const deleteRider = async (riderId) => {
  const [result] = await db.query(
    `DELETE FROM riders WHERE id = ?`,
    [riderId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Rider not found");
  }

  return true;
};

export default {
  createRider,
  getAllRiders,
  getRiderById,
  updateRider,
  deleteRider,
};