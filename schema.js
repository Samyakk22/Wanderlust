const Joi = require("joi");
const { LISTING_CATEGORIES } = require("./utils/listingConstants.js");

const priceField = Joi.alternatives()
  .try(Joi.number(), Joi.string())
  .required()
  .custom((v, helpers) => {
    const n = Number(v);
    if (Number.isNaN(n) || n < 0) {
      return helpers.error("any.invalid");
    }
    return n;
  }, "non-negative number");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    price: priceField,
    originalPrice: Joi.alternatives()
      .try(Joi.number(), Joi.string(), Joi.allow("", null))
      .optional()
      .custom((v, helpers) => {
        if (v === "" || v === null || v === undefined) return null;
        const n = Number(v);
        if (Number.isNaN(n) || n < 0) return helpers.error("any.invalid");
        return n;
      }, "optional non-negative number"),
    category: Joi.string()
      .valid(...LISTING_CATEGORIES)
      .default("Trending"),
    guests: Joi.alternatives()
      .try(Joi.number(), Joi.string())
      .allow("", null)
      .custom((v) => {
        if (v === "" || v === null || v === undefined) return 2;
        const n = parseInt(v, 10);
        return Number.isNaN(n) ? 2 : Math.max(1, n);
      }),
    bedrooms: Joi.alternatives()
      .try(Joi.number(), Joi.string())
      .allow("", null)
      .custom((v) => {
        if (v === "" || v === null || v === undefined) return 1;
        const n = parseInt(v, 10);
        return Number.isNaN(n) ? 1 : Math.max(1, n);
      }),
    bathrooms: Joi.alternatives()
      .try(Joi.number(), Joi.string())
      .allow("", null)
      .custom((v) => {
        if (v === "" || v === null || v === undefined) return 1;
        const n = parseInt(v, 10);
        return Number.isNaN(n) ? 1 : Math.max(1, n);
      }),
  }).required(),
}).unknown(true);

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required(),
  }).required(),
});
