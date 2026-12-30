import Joi from "joi";

export const productSchema = Joi.object({
  shop_id: Joi.number().integer().positive().allow(null),

  category_id: Joi.number().integer().positive().required(),

  name: Joi.string().min(2).max(150).required(),

  description: Joi.string().allow(""),

  price: Joi.number().positive().required(),

  image: Joi.string().allow(""),

  badge: Joi.string().max(50).allow(""),

  rating: Joi.number().min(0).max(5).default(0),

  reviews: Joi.number().integer().min(0).default(0),

  stock: Joi.number().integer().min(0).required(),

  is_available: Joi.boolean().default(true),
});