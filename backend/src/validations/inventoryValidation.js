import Joi from "joi";

export const inventorySchema = Joi.object({
  product_id: Joi.number().integer().positive().required(),

  quantity: Joi.number().integer().min(0).required(),

  low_stock_limit: Joi.number().integer().min(0).default(5),
});