import Joi from "joi";

export const riderSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),

  vehicle_type: Joi.string().max(50).required(),

  vehicle_number: Joi.string().max(30).required(),

  is_available: Joi.boolean().default(true),
});