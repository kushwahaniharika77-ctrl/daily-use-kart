import riderService from "../services/riderService.js";

const addRider = async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const riderData = req.body;

    const data = await riderService.createRider(riderData);

    res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Rider created successfully",
    });
  } catch (err) {
    console.error("Error creating rider", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getAllRiders = async (req, res) => {
  try {
    const data = await riderService.getAllRiders();

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Riders fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching riders", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getRiderById = async (req, res) => {
  try {
    const riderId = req.params.id;

    const data = await riderService.getRiderById(riderId);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Rider not found",
      });
    }

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Rider fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching rider", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const updateRider = async (req, res) => {
  try {
    const riderId = req.params.id;
    const riderData = req.body;

    const data = await riderService.updateRider(
      riderId,
      riderData
    );

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Rider updated successfully",
    });
  } catch (err) {
    console.error("Error updating rider", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Rider not found",
    });
  }
};

const deleteRider = async (req, res) => {
  try {
    const riderId = req.params.id;

    await riderService.deleteRider(riderId);

    res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Rider deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting rider", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Rider not found",
    });
  }
};

export default {
  addRider,
  getAllRiders,
  getRiderById,
  updateRider,
  deleteRider,
};