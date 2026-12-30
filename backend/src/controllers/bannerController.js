import bannerService from "../services/bannerService.js";

const addBanner = async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const bannerData = req.body;

    const data = await bannerService.createBanner(bannerData);

    res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Banner created successfully",
    });
  } catch (err) {
    console.error("Error creating banner", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

// Get Active Banners
const getActiveBanners = async (req, res) => {
  try {
    const data = await bannerService.getActiveBanners();

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Active banners fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching active banners:", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getAllBanners = async (req, res) => {
  try {
    const data = await bannerService.getAllBanners();

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Banners fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching banners", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getBannerById = async (req, res) => {
  try {
    const bannerId = req.params.id;

    const data = await bannerService.getBannerById(bannerId);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Banner not found",
      });
    }

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Banner fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching banner", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};


const updateBanner = async (req, res) => {
  try {
    const bannerId = req.params.id;
    const bannerData = req.body;

    console.log("Update Banner ID:", bannerId);
    console.log("Update Banner Body:", bannerData);

    const data = await bannerService.updateBanner(
      bannerId,
      bannerData
    );

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Banner updated successfully",
    });
  } catch (err) {
    console.error("Error updating banner:", err);

    const notFound = err.message === "Banner not found";

    res.status(notFound ? 404 : 500).json({
      success: false,
      error: err.message,
      data: null,
      message: notFound
        ? "Banner not found"
        : "Failed to update banner",
    });
  }
};


const deleteBanner = async (req, res) => {
  try {
    const bannerId = req.params.id;

    await bannerService.deleteBanner(bannerId);

    res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Banner deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting banner", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Banner not found",
    });
  }
};

export default {
  addBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
  deleteBanner,
    getActiveBanners,
};