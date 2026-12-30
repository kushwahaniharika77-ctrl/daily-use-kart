
import express from "express";

import adminController from "../controllers/adminController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";

const router = express.Router();

// Admin Dashboard Statistics
router.get(
  "/stats",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminStats
);

// Admin Users
router.get(
  "/users",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminUsers
);

router.delete(
  "/users/:id",
  authMiddleware,
  authorizeRole("admin"),
  adminController.deleteAdminUser
);

// Admin Sellers
router.get(
  "/sellers",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminSellers
);

router.patch(
  "/sellers/:id/status",
  authMiddleware,
  authorizeRole("admin"),
  adminController.updateSellerStatus
);

// Admin Shops
router.get(
  "/shops",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminShops
);

// Admin Products
router.get(
  "/products",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminProducts
);

// Admin Orders
router.get(
  "/orders",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminOrders
);

router.get(
  "/orders/:id",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminOrderDetails
);

// Admin Riders
router.get(
  "/riders",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminRiders
);

// Admin Inventory
router.get(
  "/inventory",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminInventory
);

router.get(
  "/inventory/stats",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminInventoryStats
);

router.patch(
  "/inventory/:productId/stock",
  authMiddleware,
  authorizeRole("admin"),
  adminController.updateAdminInventoryStock
);

// Admin Payments
router.get(
  "/payments",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminPayments
);

// Admin Analytics
router.get(
  "/analytics",
  authMiddleware,
  authorizeRole("admin"),
  adminController.getAdminAnalytics
);

export default router;
