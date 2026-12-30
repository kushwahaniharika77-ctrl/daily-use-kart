
import productService from "../services/productService.js";
import shopService from "../services/shopService.js";

// Get logged-in seller's approved shop
const getSellerShop = async (req, res) => {
  if (!req.user || req.user.role !== "shop_owner") {
    res.status(403).json({
      success: false,
      error: "Access denied",
      data: null,
      message: "Only sellers can manage products",
    });

    return null;
  }

  const shop = await shopService.getShopByOwnerId(req.user.id);

  if (!shop) {
    res.status(404).json({
      success: false,
      error: "Shop not found",
      data: null,
      message: "Please create your shop first",
    });

    return null;
  }

  // Check shop approval status
  if (shop.approval_status !== "APPROVED") {
    res.status(403).json({
      success: false,
      error: "Seller not approved",
      data: null,
      message:
        shop.approval_status === "REJECTED"
          ? "Your shop has been rejected. Please contact admin."
          : "Your shop is awaiting admin approval.",
    });

    return null;
  }

  return shop;
};

// Add New Product
const addProduct = async (req, res) => {
  try {
    const shop = await getSellerShop(req, res);

    if (!shop) return;

    const data = await productService.createProduct(
      req.body,
      shop.id
    );

    return res.status(201).json({
      success: true,
      error: null,
      data,
      message: "Product added successfully",
    });
  } catch (err) {
    console.error("Add product error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to add product",
    });
  }
};

// Get All Products (Public)
const getAllProducts = async (req, res) => {
  try {
    const data = await productService.getAllProducts();

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Products fetched successfully",
    });
  } catch (err) {
    console.error("Get products error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch products",
    });
  }
};

// Get Logged-in Seller's Products
const getMyProducts = async (req, res) => {
  try {
    const shop = await getSellerShop(req, res);

console.log("SELLER SHOP:", shop);

if (!shop) return;

const data = await productService.getSellerProducts(shop.id);

console.log("SELLER PRODUCTS:", data);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Seller products fetched successfully",
    });
  } catch (err) {
    console.error("Get seller products error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch seller products",
    });
  }
};

// Search Existing Products Available for Sellers
const getAvailableProducts = async (req, res) => {
  try {
    const shop = await getSellerShop(req, res);

    if (!shop) return;

    const search = req.query.search || "";

    const data = await productService.getAvailableProducts(search);

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Available products fetched successfully",
    });
  } catch (err) {
    console.error("Get available products error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch available products",
    });
  }
};

// Assign Existing Product to Seller's Shop
const assignExistingProduct = async (req, res) => {
  try {
    const shop = await getSellerShop(req, res);

    if (!shop) return;

    const data = await productService.assignExistingProduct(
      req.params.id,
      shop.id
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Existing product added to your shop successfully",
    });
  } catch (err) {
    console.error("Assign existing product error:", err);

    const status =
      err.message === "Product not found"
        ? 404
        : err.message.includes("already assigned")
          ? 409
          : 500;

    return res.status(status).json({
      success: false,
      error: err.message,
      data: null,
      message: err.message,
    });
  }
};

// Get Product By ID (Public)
const getProductById = async (req, res) => {
  try {
    const data = await productService.getProductById(req.params.id);

    if (!data) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
        data: null,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Product fetched successfully",
    });
  } catch (err) {
    console.error("Get product error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to fetch product",
    });
  }
};

// Update Product
const updateProduct = async (req, res) => {
  try {
    const shop = await getSellerShop(req, res);

    if (!shop) return;

    const data = await productService.updateProduct(
      req.params.id,
      req.body,
      shop.id
    );

    return res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Product updated successfully",
    });
  } catch (err) {
    console.error("Update product error:", err);

    const status =
      err.message.includes("not found") ||
      err.message.includes("access denied")
        ? 404
        : 500;

    return res.status(status).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to update product",
    });
  }
};

// Delete Product
const deleteProduct = async (req, res) => {
  try {
    const shop = await getSellerShop(req, res);

    if (!shop) return;

    await productService.deleteProduct(req.params.id, shop.id);

    return res.status(200).json({
      success: true,
      error: null,
      data: null,
      message: "Product deleted successfully",
    });
  } catch (err) {
    console.error("Delete product error:", err);

    const status =
      err.message.includes("not found") ||
      err.message.includes("access denied")
        ? 404
        : 500;

    return res.status(status).json({
      success: false,
      error: err.message,
      data: null,
      message: "Unable to delete product",
    });
  }
};

// Export Controllers
export default {
  addProduct,
  getAllProducts,
  getMyProducts,
  getAvailableProducts,
  assignExistingProduct,
  getProductById,
  updateProduct,
  deleteProduct,
};
