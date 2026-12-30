import express from "express";

import riderController from "../controllers/riderController.js";
import validate from "../middleware/validate.js";

import { riderSchema } from "../validations/riderValidation.js";

const router = express.Router();

router.post(
  "/",
  validate(riderSchema),
  riderController.addRider
);

router.get(
  "/",
  riderController.getAllRiders
);

router.get(
  "/:id",
  riderController.getRiderById
);

router.put(
  "/:id",
  validate(riderSchema),
  riderController.updateRider
);

router.delete(
  "/:id",
  riderController.deleteRider
);

export default router;