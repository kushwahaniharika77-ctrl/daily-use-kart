import db from "../config/db.js";

const createBanner = async (bannerData) => {
  const {
    title,
    description,
    image,
    link,
    is_active
  } = bannerData;

  const [result] = await db.query(
    `INSERT INTO banners
    (title, description, image, link, is_active)
    VALUES (?, ?, ?, ?, ?)`,
    [
      title,
      description,
      image,
      link,
      is_active
    ]
  );

  return result;
};

const getAllBanners = async () => {
  const [banners] = await db.query(
    "SELECT * FROM banners"
  );

  return banners;
};

const getBannerById = async (id) => {
  const [banner] = await db.query(
    "SELECT * FROM banners WHERE id=?",
    [id]
  );

  return banner[0];
};

const updateBanner = async (id, bannerData) => {
  const {
    title,
    description,
    image,
    link,
    is_active
  } = bannerData;

  const [result] = await db.query(
    `UPDATE banners
     SET title=?,
         description=?,
         image=?,
         link=?,
         is_active=?
     WHERE id=?`,
    [
      title,
      description,
      image,
      link,
      is_active,
      id
    ]
  );

  return result;
};

const deleteBanner = async (id) => {
  const [result] = await db.query(
    "DELETE FROM banners WHERE id=?",
    [id]
  );

  return result;
};

export default {
  createBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
  deleteBanner
};