
import shopService from "../services/shopService.js";

const addShop = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const existingShop = await shopService.getShopByOwnerId(ownerId);

    if (existingShop) {
      return res.status(409).json({
        success: false,
        error: null,
        data: existingShop,
        message: "Shop already exists",
      });
    }

    const data = await shopService.createShop(
      ownerId,
      req.body
    );

    return res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Shop created successfully",
    });
  } catch (err) {
    console.error("Error creating shop:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getAllShops = async (req, res) => {
  try {
    const data = await shopService.getAllShops();

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Shops fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getMyShop = async (req, res) => {
  try {
    const data = await shopService.getShopByOwnerId(req.user.id);

    return res.status(200).json({
      success: true,
      error: null,
      data: data || null,
      message: data ? "Shop fetched successfully" : "Shop not found",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getShopById = async (req, res) => {
  try {
    const data = await shopService.getShopById(req.params.id);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Shop not found",
      });
    }

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Shop fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const updateShop = async (req, res) => {
  try {
    const data = await shopService.updateShop(
      req.params.id,
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Shop updated successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Shop not found or access denied",
    });
  }
};

const deleteShop = async (req, res) => {
  try {
    await shopService.deleteShop(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Shop deleted successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Shop not found or access denied",
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const data = await shopService.getDashboardStats(
      req.user.id
    );

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Shop not found",
      });
    }

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Dashboard statistics fetched successfully",
    });
  } catch (err) {
    console.error("Dashboard statistics error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch dashboard statistics",
    });
  }
};

export default {
  addShop,
  getAllShops,
  getMyShop,
  getShopById,
  updateShop,
  deleteShop,
  getDashboardStats,
};
