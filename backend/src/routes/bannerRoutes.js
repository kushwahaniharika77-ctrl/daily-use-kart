
import express from "express";

import bannerController from "../controllers/bannerController.js";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";

import {
  bannerSchema,
  updateBannerSchema,
} from "../validations/bannerValidation.js";

const router = express.Router();

// Public - Get Active Banners
router.get(
  "/active",
  bannerController.getActiveBanners
);

// Admin - All Banner Routes
router.use(
  authMiddleware,
  authorizeRole("admin")
);

// Add Banner
router.post(
  "/",
  validate(bannerSchema),
  bannerController.addBanner
);

// Get All Banners
router.get(
  "/",
  bannerController.getAllBanners
);

// Get Banner By ID
router.get(
  "/:id",
  bannerController.getBannerById
);

// Update Banner
router.patch(
  "/:id",
  validate(updateBannerSchema),
  bannerController.updateBanner
);

// Delete Banner
router.delete(
  "/:id",
  bannerController.deleteBanner
);

export default router;
