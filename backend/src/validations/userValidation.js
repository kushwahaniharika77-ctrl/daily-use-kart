import Joi from "joi";

export const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),

  email: Joi.string().email().required(),

  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .allow(""),

  role: Joi.string()
    .valid("customer", "shop_owner", "manager", "rider", "admin")
    .required(),
});