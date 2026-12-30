
import Joi from "joi";

export const addressSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),

  name: Joi.string().min(2).max(100).required(),

  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required(),

  address_line: Joi.string().max(255).required(),

  city: Joi.string().max(100).required(),

  state: Joi.string().max(100).required(),

  pincode: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .required(),

  landmark: Joi.string().max(150).allow("").default(""),

  is_default: Joi.boolean().default(false),
});

