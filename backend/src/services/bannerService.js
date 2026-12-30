
import db from "../config/db.js";

// Create Banner
const createBanner = async (bannerData) => {
  const {
    title = "",
    description = "",
    image,
    link = "",
    is_active = true,
  } = bannerData;

  const [result] = await db.query(
    `INSERT INTO banners
    (title, description, image, link, is_active)
    VALUES (?, ?, ?, ?, ?)`,
    [title, description, image, link, is_active]
  );

  const [data] = await db.query(
    `SELECT * FROM banners WHERE id = ?`,
    [result.insertId]
  );

  return data[0];
};

// Get All Banners
const getAllBanners = async () => {
  const [data] = await db.query(
    `SELECT * FROM banners ORDER BY id DESC`
  );

  return data;
};

// Get Active Banners
const getActiveBanners = async () => {
  const [data] = await db.query(
    `SELECT * FROM banners
     WHERE is_active = TRUE
     ORDER BY id DESC`
  );

  return data;
};

// Get Banner By ID
const getBannerById = async (bannerId) => {
  const [data] = await db.query(
    `SELECT * FROM banners WHERE id = ?`,
    [bannerId]
  );

  return data[0];
};

// Update Banner
const updateBanner = async (bannerId, bannerData) => {
  const allowedFields = [
    "title",
    "description",
    "image",
    "link",
    "is_active",
  ];

  const fields = [];
  const values = [];

  for (const key of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(bannerData, key)) {
      fields.push(`${key} = ?`);
      values.push(bannerData[key]);
    }
  }

  if (fields.length === 0) {
    throw new Error("No fields provided for update");
  }

  values.push(bannerId);

  const [result] = await db.query(
    `UPDATE banners SET ${fields.join(", ")} WHERE id = ?`,
    values
  );

  if (result.affectedRows === 0) {
    const existingBanner = await getBannerById(bannerId);

    if (!existingBanner) {
      throw new Error("Banner not found");
    }
  }

  return await getBannerById(bannerId);
};

// Delete Banner
const deleteBanner = async (bannerId) => {
  const [result] = await db.query(
    `DELETE FROM banners WHERE id = ?`,
    [bannerId]
  );

  if (result.affectedRows === 0) {
    throw new Error("Banner not found");
  }

  return true;
};

export default {
  createBanner,
  getAllBanners,
  getActiveBanners,
  getBannerById,
  updateBanner,
  deleteBanner,
};
