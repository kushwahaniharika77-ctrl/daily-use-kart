
import Joi from "joi";

export const cartSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),
  product_id: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().min(1).required(),
});
