import express from "express";

import settingController from "../controllers/settingController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRole from "../middleware/authorizeRole.js";
import validate from "../middleware/validate.js";

import { updateSettingSchema } from "../validations/settingValidation.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  authorizeRole("admin"),
  settingController.getAllSettings
);

router.patch(
  "/:key",
  authMiddleware,
  authorizeRole("admin"),
  validate(updateSettingSchema),
  settingController.updateSetting
);

router.post(
  "/",
  authMiddleware,
  authorizeRole("admin"),
  settingController.addSetting
);

export default router;