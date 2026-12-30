import userService from "../services/userService.js";

const addUser = async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const userData = req.body;

    const data = await userService.createUser(userData);

    res.status(201).json({
      success: true,
      error: null,
      data,
      message: "User created successfully",
    });
  } catch (err) {
    console.error("Error creating user", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const data = await userService.getAllUsers();

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Users fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching users", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    const data = await userService.getUserById(userId);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "User fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching user", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const userData = req.body;

    const data = await userService.updateUser(userId, userData);

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "User updated successfully",
    });
  } catch (err) {
    console.error("Error updating user", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "User not found",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    await userService.deleteUser(userId);

    res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "User deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting user", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "User not found",
    });
  }
};

export default {
  addUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};