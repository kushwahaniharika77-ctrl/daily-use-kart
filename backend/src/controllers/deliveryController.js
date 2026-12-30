
import deliveryService from "../services/deliveryService.js";

// Create Delivery
const createDelivery = async (req, res) => {
  try {
    const data = await deliveryService.createDelivery(req.body);

    return res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Delivery created successfully",
    });
  } catch (err) {
    console.error("Error creating delivery:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to create delivery",
    });
  }
};

// Get All Deliveries
const getAllDeliveries = async (req, res) => {
  try {
    const data = await deliveryService.getAllDeliveries();

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Deliveries fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching deliveries:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch deliveries",
    });
  }
};

// Get Deliveries Assigned to Logged-in Rider
const getMyDeliveries = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
        data: null,
        message: "Authentication required",
      });
    }

    const data = await deliveryService.getMyDeliveries(userId);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Rider deliveries fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching rider deliveries:", err);

    if (err.message === "Rider not found") {
      return res.status(404).json({
        success: false,
        error: err.message,
        data: null,
        message: err.message,
      });
    }

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch deliveries",
    });
  }
};

// Update Delivery Status by Assigned Rider
const updateMyDeliveryStatus = async (req, res) => {
  try {
    const userId = req.user?.id;
    const deliveryId = Number(req.params.id);
    const { status } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
        data: null,
        message: "Authentication required",
      });
    }

    if (!Number.isInteger(deliveryId) || deliveryId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid delivery ID",
        data: null,
        message: "Invalid delivery ID",
      });
    }

    const allowedStatuses = [
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
    ];

    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status.trim().toUpperCase())
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid delivery status",
        data: null,
        message: "Invalid delivery status",
      });
    }

    const normalizedStatus = status.trim().toUpperCase();

    const data = await deliveryService.updateMyDeliveryStatus(
      deliveryId,
      userId,
      normalizedStatus
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Delivery status updated successfully",
    });
  } catch (err) {
    console.error("Error updating rider delivery status:", err);

    if (
      err.message === "Delivery not found" ||
      err.message === "Rider not found" ||
      err.message === "You are not assigned to this delivery"
    ) {
      return res.status(404).json({
        success: false,
        error: err.message,
        data: null,
        message: err.message,
      });
    }

    if (
      err.message.startsWith("Invalid delivery status transition") ||
      err.message.startsWith("Cannot update delivery from current status") ||
      err.message === "This delivery has already been delivered"
    ) {
      return res.status(400).json({
        success: false,
        error: err.message,
        data: null,
        message: err.message,
      });
    }

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to update delivery status",
    });
  }
};

// Get Delivery By ID
const getDeliveryById = async (req, res) => {
  try {
    const data = await deliveryService.getDeliveryById(req.params.id);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: "Delivery not found",
        data: null,
        message: "Delivery not found",
      });
    }

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Delivery fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching delivery:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch delivery",
    });
  }
};

// Update Delivery
const updateDelivery = async (req, res) => {
  try {
    const data = await deliveryService.updateDelivery(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Delivery updated successfully",
    });
  } catch (err) {
    console.error("Error updating delivery:", err);

    const statusCode =
      err.message === "Delivery not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to update delivery",
    });
  }
};

// Delete Delivery
const deleteDelivery = async (req, res) => {
  try {
    await deliveryService.deleteDelivery(req.params.id);

    return res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Delivery deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting delivery:", err);

    const statusCode =
      err.message === "Delivery not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to delete delivery",
    });
  }
};

const assignRider = async (req, res) => {
  try {
    const deliveryId = Number(req.params.id);
    const { rider_id } = req.body;

    if (!Number.isInteger(deliveryId) || deliveryId <= 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid delivery ID",
        data: null,
        message: "Invalid delivery ID",
      });
    }

    const data = await deliveryService.assignRider(
      deliveryId,
      rider_id
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: rider_id
        ? "Rider assigned successfully"
        : "Rider unassigned successfully",
    });
  } catch (err) {
    console.error("Error assigning rider:", err);

    const notFoundErrors = [
      "Delivery not found",
      "Rider not found",
    ];

    const statusCode = notFoundErrors.includes(err.message)
      ? 404
      : err.message.startsWith("Cannot assign")
        ? 400
        : 500;

    return res.status(statusCode).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to assign rider",
    });
  }
};

export default {
  createDelivery,
  getAllDeliveries,
  getMyDeliveries,
  updateMyDeliveryStatus,
  getDeliveryById,
  updateDelivery,
   assignRider,
  deleteDelivery,
};
