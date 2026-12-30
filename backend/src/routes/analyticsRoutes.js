import express from "express";

import analyticsController from "../controllers/analyticsController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";

const router = express.Router();

// ADMIN ANALYTICS

router.get(
  "/",
  authMiddleware,
  authorizeRole("admin"),
  analyticsController.getAnalytics
);

router.get(
  "/sales",
  authMiddleware,
  authorizeRole("admin"),
  analyticsController.getSalesAnalytics
);

router.get(
  "/top-products",
  authMiddleware,
  authorizeRole("admin"),
  analyticsController.getTopProducts
);

router.get(
  "/order-status",
  authMiddleware,
  authorizeRole("admin"),
  analyticsController.getOrderStatusAnalytics
);

// SELLER ANALYTICS

router.get(
  "/seller",
  authMiddleware,
  authorizeRole("shop_owner"),
  analyticsController.getSellerAnalytics
);

router.get(
  "/seller/sales",
  authMiddleware,
  authorizeRole("shop_owner"),
  analyticsController.getSellerSalesAnalytics
);

router.get(
  "/seller/top-products",
  authMiddleware,
  authorizeRole("shop_owner"),
  analyticsController.getSellerTopProducts
);

router.get(
  "/seller/order-status",
  authMiddleware,
  authorizeRole("shop_owner"),
  analyticsController.getSellerOrderStatusAnalytics
);

// MANAGER ANALYTICS

router.get(
  "/manager",
  authMiddleware,
  authorizeRole("manager"),
  analyticsController.getManagerAnalytics
);

router.get(
  "/manager/sales",
  authMiddleware,
  authorizeRole("manager"),
  analyticsController.getManagerSalesAnalytics
);

router.get(
  "/manager/top-products",
  authMiddleware,
  authorizeRole("manager"),
  analyticsController.getManagerTopProducts
);

router.get(
  "/manager/order-status",
  authMiddleware,
  authorizeRole("manager"),
  analyticsController.getManagerOrderStatusAnalytics
);

export default router;