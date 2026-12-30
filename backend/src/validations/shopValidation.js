
import Joi from "joi";

export const shopSchema = Joi.object({
  name: Joi.string().min(2).max(150).required(),

  description: Joi.string().allow(""),

  address: Joi.string().max(255).allow(""),

  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .allow(""),

  image: Joi.string().allow(""),

  is_open: Joi.boolean(),
});
