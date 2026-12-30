import Joi from "joi";

export const deliverySchema = Joi.object({
  order_id: Joi.number().integer().positive().required(),

  rider_id: Joi.number().integer().positive().allow(null),

  pickup_time: Joi.date().allow(null),

  picked_up_time: Joi.date().allow(null),

  delivered_time: Joi.date().allow(null),

  estimated_time: Joi.number().integer().min(0).allow(null),

  status: Joi.string()
    .valid(
      "ASSIGNED",
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED"
    )
    .default("ASSIGNED"),
});
export const assignRiderSchema = Joi.object({
  rider_id: Joi.number()
    .integer()
    .positive()
    .allow(null)
    .required(),
});