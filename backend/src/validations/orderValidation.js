import Joi from "joi";

export const orderSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),
  address_id: Joi.number().integer().positive().required(),
  payment_method: Joi.string().valid("COD", "ONLINE").required(),
  items: Joi.array()
    .items(
      Joi.object({
        product_id: Joi.number().integer().positive().required(),
        quantity: Joi.number().integer().min(1).required(),
      })
    )
    .min(1)
    .required(),
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid(
      "PLACED",
      "CONFIRMED",
      "PREPARING",
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED"
    )
    .required(),
});