import orderService from "../services/orderService.js";

const addOrder = async (req, res) => {
  try {
    const data = await orderService.createOrder(req.body);

    return res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Order created successfully",
    });
  } catch (err) {
    console.error("Error creating order:", err);

    const clientErrors = [
      "Invalid user ID",
      "Invalid address ID",
      "Order must contain at least one product",
      "Invalid payment method",
      "Invalid product ID",
      "Product quantity must be a positive integer",
      "Delivery address not found for this user",
    ];

    const isClientError =
      clientErrors.includes(err.message) ||
      /not found|not available|insufficient stock|invalid price|unable to update stock/i.test(
        err.message
      );

    return res.status(isClientError ? 400 : 500).json({
      success: false,
      error: err.message || "Internal server error",
      data: null,
      message: "Unable to create order",
    });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const data = await orderService.getAllOrders();

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Orders fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching orders:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch orders",
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const data = await orderService.getOrderById(req.params.id);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      error: null,
      data: data,
      message: "Order fetched successfully",
    });
  } catch (err) {
    console.error("Order details error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch order",
    });
  }
};

const getOrdersByUserId = async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid user ID",
        data: null,
        message: "Invalid user ID",
      });
    }

    const data = await orderService.getOrdersByUser(userId);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "User orders fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching user orders:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch user orders",
    });
  }
};

const updateOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid order ID",
        data: null,
        message: "Invalid order ID",
      });
    }

    if (typeof status !== "string" || !status.trim()) {
      return res.status(400).json({
        success: false,
        error: "Valid order status is required",
        data: null,
        message: "Valid order status is required",
      });
    }

    const data = await orderService.updateOrderStatus(
      orderId,
      status.trim()
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Order status updated successfully",
    });
  } catch (err) {
    console.error("Error updating order:", err);

    const notFound = err.message === "Order not found";

    return res.status(notFound ? 404 : 400).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to update order",
    });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid order ID",
        data: null,
        message: "Invalid order ID",
      });
    }

    const data = await orderService.deleteOrder(orderId);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Order deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting order:", err);

    const notFound = err.message === "Order not found";

    return res.status(notFound ? 404 : 500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to delete order",
    });
  }
};
const getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.user.id;

    const data = await orderService.getOrdersBySeller(sellerId);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Seller orders fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching seller orders:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch seller orders",
    });
  }
};
export default {
  addOrder,
  getAllOrders,
  getOrderById,
  getOrdersByUserId,
  getSellerOrders, 
  updateOrder,
  deleteOrder,
};