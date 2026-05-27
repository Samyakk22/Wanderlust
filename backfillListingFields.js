/**
 * One-time: add category & capacity defaults for listings created before the redesign.
 * Assigns categories from listing text so homepage filters return results.
 * Run: node backfillListingFields.js
 */
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const { LISTING_CATEGORIES } = require("./utils/listingConstants.js");

const MONGO_URL =
  process.env.DB_URL || "mongodb://127.0.0.1:27017/wanderlust1";

const CATEGORY_RULES = [
  { category: "Mountains", pattern: /mountain|aspen|alps|himalaya|ski|cabin|retreat/i },
  { category: "Beach", pattern: /beach|ocean|coastal|seaside|malibu|shore/i },
  { category: "Iconic Cities", pattern: /downtown|city|urban|loft|manhattan|paris|tokyo|london/i },
  { category: "Castles", pattern: /castle|palace|fort|villa|historic/i },
  { category: "Amazing Pools", pattern: /pool|swim|resort/i },
  { category: "Camping", pattern: /camp|tent|glamping|wilderness/i },
  { category: "Farms", pattern: /farm|ranch|barn|countryside|vineyard/i },
  { category: "Arctic", pattern: /arctic|snow|igloo|northern|aurora/i },
  { category: "Boats", pattern: /boat|yacht|sail|houseboat|marina/i },
  { category: "Rooms", pattern: /room|suite|apartment|studio|bed/i },
];

function inferCategory(listing) {
  const text = [
    listing.title,
    listing.description,
    listing.location,
    listing.country,
  ]
    .filter(Boolean)
    .join(" ");

  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(text)) return rule.category;
  }
  return "Trending";
}

async function main() {
  await mongoose.connect(MONGO_URL);
  const listings = await Listing.find({});

  let updated = 0;
  for (const listing of listings) {
    const current = listing.category && String(listing.category).trim();
    const inferred = inferCategory(listing);
    const needsCategory =
      !current ||
      current.toLowerCase() === "trending" ||
      !LISTING_CATEGORIES.some(
        (c) => c.toLowerCase() === current.toLowerCase()
      );

    const patch = {};
    if (needsCategory && inferred !== current) {
      patch.category = inferred;
      updated += 1;
    }
    if (listing.guests == null) patch.guests = 4;
    if (listing.bedrooms == null) patch.bedrooms = 2;
    if (listing.bathrooms == null) patch.bathrooms = 1;

    if (Object.keys(patch).length) {
      await Listing.findByIdAndUpdate(listing._id, { $set: patch });
    }
  }

  console.log(`Backfill complete. Categories assigned/updated: ${updated}`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
