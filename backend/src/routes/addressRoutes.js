
import express from "express";

import addressController from "../controllers/addressController.js";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";

import { addressSchema } from "../validations/addressValidation.js";

const router = express.Router();

// Require login for all address routes
router.use(authMiddleware);

router.post(
  "/",
  validate(addressSchema),
  addressController.addAddress
);

router.get(
  "/",
  addressController.getAllAddresses
);

router.get(
  "/:id",
  addressController.getAddressById
);

router.put(
  "/:id",
  validate(addressSchema),
  addressController.updateAddress
);

router.delete(
  "/:id",
  addressController.deleteAddress
);

export default router;
