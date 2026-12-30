import db from "../config/db.js";

const createRider = async (riderData) => {
  const {
    user_id,
    vehicle_type,
    vehicle_number,
    is_available
  } = riderData;

  const [result] = await db.query(
    `INSERT INTO riders
    (user_id, vehicle_type, vehicle_number, is_available)
    VALUES (?, ?, ?, ?)`,
    [
      user_id,
      vehicle_type,
      vehicle_number,
      is_available
    ]
  );

  return result;
};

const getAllRiders = async () => {
  const [riders] = await db.query(
    "SELECT * FROM riders"
  );

  return riders;
};

const getRiderById = async (id) => {
  const [rider] = await db.query(
    "SELECT * FROM riders WHERE id=?",
    [id]
  );

  return rider[0];
};

const updateRider = async (id, riderData) => {
  const {
    vehicle_type,
    vehicle_number,
    is_available
  } = riderData;

  const [result] = await db.query(
    `UPDATE riders
     SET vehicle_type=?,
         vehicle_number=?,
         is_available=?
     WHERE id=?`,
    [
      vehicle_type,
      vehicle_number,
      is_available,
      id
    ]
  );

  return result;
};

const deleteRider = async (id) => {
  const [result] = await db.query(
    "DELETE FROM riders WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createRider,
  getAllRiders,
  getRiderById,
  updateRider,
  deleteRider
};