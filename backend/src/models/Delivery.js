import db from "../config/db.js";

const createDelivery = async (deliveryData) => {
  const {
    order_id,
    rider_id,
    pickup_time,
    picked_up_time,
    delivered_time,
    estimated_time,
    status
  } = deliveryData;

  const [result] = await db.query(
    `INSERT INTO deliveries
    (
      order_id,
      rider_id,
      pickup_time,
      picked_up_time,
      delivered_time,
      estimated_time,
      status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      order_id,
      rider_id,
      pickup_time,
      picked_up_time,
      delivered_time,
      estimated_time,
      status || "ASSIGNED"
    ]
  );

  return result;
};


const getAllDeliveries = async () => {
  const [deliveries] = await db.query(
    "SELECT * FROM deliveries"
  );

  return deliveries;
};


const getDeliveryById = async (id) => {
  const [delivery] = await db.query(
    "SELECT * FROM deliveries WHERE id=?",
    [id]
  );

  return delivery[0];
};


const getDeliveriesByRider = async (riderId) => {
  const [deliveries] = await db.query(
    "SELECT * FROM deliveries WHERE rider_id=?",
    [riderId]
  );

  return deliveries;
};


const updateDelivery = async (id, deliveryData) => {
  const {
    rider_id,
    pickup_time,
    picked_up_time,
    delivered_time,
    estimated_time,
    status
  } = deliveryData;

  const [result] = await db.query(
    `UPDATE deliveries
     SET rider_id=?,
         pickup_time=?,
         picked_up_time=?,
         delivered_time=?,
         estimated_time=?,
         status=?
     WHERE id=?`,
    [
      rider_id,
      pickup_time,
      picked_up_time,
      delivered_time,
      estimated_time,
      status,
      id
    ]
  );

  return result;
};


const deleteDelivery = async (id) => {
  const [result] = await db.query(
    "DELETE FROM deliveries WHERE id=?",
    [id]
  );

  return result;
};


export default {
  createDelivery,
  getAllDeliveries,
  getDeliveryById,
  getDeliveriesByRider,
  updateDelivery,
  deleteDelivery
};