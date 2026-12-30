
import Joi from "joi";

export const updateSettingSchema = Joi.object({
  setting_value: Joi.string()
    .allow("")
    .required()
    .messages({
      "string.base": "Setting value must be a string",
      "any.required": "Setting value is required",
    }),
});
