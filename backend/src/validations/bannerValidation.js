import Joi from "joi";

export const bannerSchema = Joi.object({
  title: Joi.string().max(150).allow(""),

  description: Joi.string().allow(""),

  image: Joi.string().required(),

  link: Joi.string().allow(""),

  is_active: Joi.boolean().default(true),
});
export const updateBannerSchema = bannerSchema
  .fork(
    ["image"],
    (schema) => schema.optional()
  )
  .min(1);