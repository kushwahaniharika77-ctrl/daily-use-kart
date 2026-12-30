import categoryService from "../services/categoryService.js";

const addCategory = async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const categoryData = req.body;

    const data = await categoryService.createCategory(categoryData);

    res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Category created successfully",
    });
  } catch (err) {
    console.error("Error creating category", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getAllCategories = async (req, res) => {
  try {
    console.log("🔥 GET ALL CATEGORIES HIT");

    const data = await categoryService.getAllCategories();

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Categories fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching categories", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const categoryId = req.params.id;

    const data = await categoryService.getCategoryById(categoryId);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: null,
        data: null,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Category fetched successfully",
    });
  } catch (err) {
    console.error("Error fetching category", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    console.log("🔥🔥 PUT UPDATE CATEGORY HIT 🔥🔥");
    console.log("Category ID:", req.params.id);
    console.log("Request Body:", req.body);

    const categoryId = req.params.id;
    const categoryData = req.body;

    const data = await categoryService.updateCategory(
      categoryId,
      categoryData
    );

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Category updated successfully",
    });
  } catch (err) {
    console.error("Error updating category", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Category not found",
    });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;

    await categoryService.deleteCategory(categoryId);

    res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Category deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting category", err);

    res.status(404).json({
      success: false,
      error: err.message,
      data: null,
      message: "Category not found",
    });
  }
};

export default {
  addCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};