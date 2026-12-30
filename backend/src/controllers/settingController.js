
import db from "../config/db.js";

// Get All Settings
const getAllSettings = async (req, res) => {
  try {
    const [settings] = await db.query(
      "SELECT * FROM settings ORDER BY id ASC"
    );

    return res.status(200).json({
      success: true,
      error: null,
      data: settings,
      message: "Settings fetched successfully",
    });
  } catch (error) {
    console.error("Get Settings Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch settings",
    });
  }
};

// Update Setting
const updateSetting = async (req, res) => {
  try {
    const { key } = req.params;
    const { setting_value } = req.body;

    const [result] = await db.query(
      `UPDATE settings
       SET setting_value = ?
       WHERE setting_key = ?`,
      [setting_value, key]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: "Setting not found",
        data: null,
        message: "Setting not found",
      });
    }

    return res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Setting updated successfully",
    });
  } catch (error) {
    console.error("Update Setting Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to update setting",
    });
  }
};

// Add New Setting
const addSetting = async (req, res) => {
  try {
    const { setting_key, setting_value, description } = req.body;

    const [result] = await db.query(
      `INSERT INTO settings
       (setting_key, setting_value, description)
       VALUES (?, ?, ?)`,
      [setting_key, setting_value, description || null]
    );

    return res.status(201).json({
      success: true,
      error: null,
      data: { id: result.insertId },
      message: "Setting added successfully",
    });
  } catch (error) {
    console.error("Add Setting Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to add setting",
    });
  }
};

export default {
  getAllSettings,
  updateSetting,
  addSetting,
};
