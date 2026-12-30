import earningsService from "../services/earningsService.js";

const addEarning = async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const earningData = req.body;
    const data = await earningsService.createEarning(earningData);

    return res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Earning created successfully",
    });
  } catch (err) {
    console.error("Error creating earning:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getAllEarnings = async (req, res) => {
  try {
    const data = await earningsService.getAllEarnings();

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Earnings fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching earnings", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getEarningsByRiderId = async (req, res) => {
  try {
    const riderId = req.params.riderId;

    const earnings = await earningsService.getEarningsByRider(riderId);

    console.log("RIDER EARNINGS DATA:", earnings);

    return res.status(200).json({
      success: true,
      error: null,
      data: earnings,
      message: "Rider earnings fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching rider earnings", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};
// Update Earning
const updateEarning = async (req, res) => {
  try {
    const earningId = req.params.id;
    const earningData = req.body;

    const data = await earningsService.updateEarning(
      earningId,
      earningData
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Earning updated successfully",
    });
  } catch (err) {
    console.error("Error updating earning:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to update earning",
    });
  }
};

const getEarningById = async (req, res) => {
  try {
    const earningId = req.params.id;

    const data = await earningsService.getEarningById(earningId);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: "Earning not found",
        data: null,
        message: "Earning not found",
      });
    }

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Earning fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching earning", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};


const deleteEarning = async (req, res) => {
  try {
    const earningId = req.params.id;

    await earningsService.deleteEarning(earningId);

    res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Earning deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting earning", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Earning not found",
    });
  }
};

export default {
  addEarning,
  getAllEarnings,
   getEarningById,
  getEarningsByRiderId,
    updateEarning,
  deleteEarning,
};