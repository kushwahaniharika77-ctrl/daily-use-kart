import analyticsService from "../services/analyticsService.js";

const sendResponse = (res, data, message) => {
  return res.status(200).json({
    success: true,
    error: null,
    data,
    message,
  });
};

const sendError = (res, error, message) => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    error: error.message,
    data: null,
    message: "Internal Server Error",
  });
};

// ADMIN

const getAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getDashboardAnalytics();
    return sendResponse(res, data, "Analytics fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching admin analytics:");
  }
};

const getSalesAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getSalesAnalytics();
    return sendResponse(res, data, "Sales analytics fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching sales analytics:");
  }
};

const getTopProducts = async (req, res) => {
  try {
    const data = await analyticsService.getTopProducts();
    return sendResponse(res, data, "Top products fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching top products:");
  }
};

const getOrderStatusAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getOrderStatusAnalytics();
    return sendResponse(res, data, "Order status fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching order status:");
  }
};

// SELLER

const getSellerAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getSellerAnalytics(req.user.id);
    return sendResponse(res, data, "Seller analytics fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching seller analytics:");
  }
};

const getSellerSalesAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getSellerSalesAnalytics(req.user.id);
    return sendResponse(res, data, "Seller sales fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching seller sales:");
  }
};

const getSellerTopProducts = async (req, res) => {
  try {
    const data = await analyticsService.getSellerTopProducts(req.user.id);
    return sendResponse(res, data, "Seller top products fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching seller products:");
  }
};

const getSellerOrderStatusAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getSellerOrderStatusAnalytics(
      req.user.id
    );
    return sendResponse(res, data, "Seller order status fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching seller order status:");
  }
};

// MANAGER

const getManagerAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getManagerAnalytics();
    return sendResponse(res, data, "Manager analytics fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching manager analytics:");
  }
};

const getManagerSalesAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getManagerSalesAnalytics();
    return sendResponse(res, data, "Manager sales fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching manager sales:");
  }
};

const getManagerTopProducts = async (req, res) => {
  try {
    const data = await analyticsService.getManagerTopProducts();
    return sendResponse(res, data, "Manager top products fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching manager products:");
  }
};

const getManagerOrderStatusAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getManagerOrderStatusAnalytics();
    return sendResponse(res, data, "Manager order status fetched successfully");
  } catch (error) {
    return sendError(res, error, "Error fetching manager order status:");
  }
};

export default {
  getAnalytics,
  getSalesAnalytics,
  getTopProducts,
  getOrderStatusAnalytics,

  getSellerAnalytics,
  getSellerSalesAnalytics,
  getSellerTopProducts,
  getSellerOrderStatusAnalytics,

  getManagerAnalytics,
  getManagerSalesAnalytics,
  getManagerTopProducts,
  getManagerOrderStatusAnalytics,
};