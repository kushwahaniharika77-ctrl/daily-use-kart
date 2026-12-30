import Joi from "joi";

export const earningSchema = Joi.object({
  rider_id: Joi.number().integer().positive().required(),

  order_id: Joi.number().integer().positive().allow(null),

  amount: Joi.number().positive().required(),

  earning_date: Joi.date().required(),
});