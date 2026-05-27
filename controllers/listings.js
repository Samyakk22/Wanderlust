const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const escapeRegex = require("../utils/escapeRegex.js");
const { CATEGORY_FILTERS } = require("../utils/listingConstants.js");

let geocodingClient = null;
function getGeocodingClient() {
  const token = process.env.MAP_TOKEN;
  if (!token) return null;
  if (!geocodingClient) {
    geocodingClient = mbxGeocoding({
      accessToken: token,
      apiKey: token,
    });
  }
  return geocodingClient;
}

function buildCategoryHref(q, categoryKey) {
  const params = new URLSearchParams();
  if (q && String(q).trim()) params.set("q", String(q).trim());
  if (categoryKey && String(categoryKey).trim()) {
    params.set("category", String(categoryKey).trim());
  }
  const query = params.toString();
  return query ? `/listings?${query}` : "/listings";
}

function buildListingsMatch(q, category) {
  const ands = [];
  if (q && String(q).trim()) {
    const rx = new RegExp(escapeRegex(String(q).trim()), "i");
    ands.push({
      $or: [
        { title: rx },
        { location: rx },
        { country: rx },
        { description: rx },
      ],
    });
  }
  if (category && String(category).trim()) {
    const c = String(category).trim();
    const rx = new RegExp(`^${escapeRegex(c)}$`, "i");
    const or = [{ category: rx }];
    // Legacy listings without category are treated as Trending only.
    if (c === "Trending") {
      or.push(
        { category: { $exists: false } },
        { category: null },
        { category: "" },
        { category: { $regex: /^trending$/i } }
      );
    }
    ands.push({ $or: or });
  }
  return ands.length ? { $and: ands } : {};
}

function normalizeListingForView(doc) {
  const imageUrl =
    doc.image && doc.image.url
      ? doc.image.url
      : "https://images.unsplash.com/photo-1503803548695-c2a7b4a5b875?q=80&w=1200&auto=format&fit=crop";
  const price = Number(doc.price);
  return {
    ...doc,
    image: { url: imageUrl },
    price: Number.isFinite(price) ? price : 0,
    category: doc.category || "Trending",
  };
}

module.exports.index = async (req, res) => {
  const q = req.query.q || "";
  const category = req.query.category || "";
  const match = buildListingsMatch(q, category);

  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: "reviews",
        localField: "reviews",
        foreignField: "_id",
        as: "_reviewDocs",
      },
    },
    {
      $addFields: {
        avgRating: {
          $cond: [
            { $gt: [{ $size: "$_reviewDocs" }, 0] },
            { $avg: "$_reviewDocs.rating" },
            null,
          ],
        },
        reviewCount: { $size: "$_reviewDocs" },
      },
    },
    { $project: { _reviewDocs: 0 } },
  ];

  const rawListings = await Listing.aggregate(pipeline);
  const allListings = rawListings.map(normalizeListingForView);

  const categoryFiltersWithHref = CATEGORY_FILTERS.map((f) => ({
    ...f,
    href: buildCategoryHref(q, f.key),
  }));

  res.render("listings/index.ejs", {
    allListings,
    q,
    category,
    categoryFilters: categoryFiltersWithHref,
    totalCount: allListings.length,
    isFiltered: Boolean(q || category),
  });
};

module.exports.rendernewForm = (req, res) => {
  res.render("listings/new.ejs", { categoryFilters: CATEGORY_FILTERS });
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  const geoClient = getGeocodingClient();
  if (
    geoClient &&
    (!listing.geometry || listing.geometry.coordinates.length === 0)
  ) {
    const geoData = await geoClient
      .forwardGeocode({
        query: `${listing.location}, ${listing.country}`,
        limit: 1,
      })
      .send();

    if (geoData.body.features.length > 0) {
      listing.geometry = geoData.body.features[0].geometry;
      await listing.save();
    }
  }

  let avgRating = 0;
  const reviewCount = listing.reviews.length;
  if (reviewCount) {
    avgRating =
      listing.reviews.reduce((s, r) => s + r.rating, 0) / reviewCount;
  }

  const mapListing = {
    title: listing.title,
    geometry:
      listing.geometry && listing.geometry.coordinates
        ? listing.geometry
        : { type: "Point", coordinates: [0, 0] },
  };

  // Determine if current user has saved this listing
  let isSaved = false;
  if (req.user && req.user.savedListings) {
    isSaved = req.user.savedListings.some(
      (id) => id.toString() === listing._id.toString()
    );
  }

  res.render("listings/show.ejs", {
    listing,
    mapListing,
    avgRating,
    reviewCount,
    isSaved,
  });
};

module.exports.createListing = async (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.flash("error", "You must be logged in!");
    return res.redirect("/login");
  }

  const newListing = new Listing(req.body.listing);
  if (
    req.body.listing.originalPrice === null ||
    req.body.listing.originalPrice === undefined ||
    req.body.listing.originalPrice === ""
  ) {
    newListing.originalPrice = null;
  }
  newListing.geometry = {
    type: "Point",
    coordinates: [0, 0],
  };
  // Geocode location at creation so new listings render proper map tiles/center.
  const geoClient = getGeocodingClient();
  if (geoClient && newListing.location && newListing.country) {
    const geoData = await geoClient
      .forwardGeocode({
        query: `${newListing.location}, ${newListing.country}`,
        limit: 1,
      })
      .send();
    if (geoData.body.features.length > 0) {
      newListing.geometry = geoData.body.features[0].geometry;
    }
  }

  newListing.owner = req.user._id;
  if (req.file) {
    let url = req.file.path;
    let filename = req.file.filename;
    newListing.image = { url, filename };
  }

  await newListing.save();
  req.flash("success", "New Listings Created!");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

  res.render("listings/edit.ejs", {
    listing,
    originalImageUrl,
    categoryFilters: CATEGORY_FILTERS,
  });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  const updates = { ...req.body.listing };
  if (
    updates.originalPrice === null ||
    updates.originalPrice === undefined ||
    updates.originalPrice === ""
  ) {
    updates.originalPrice = null;
  }

  let listing = await Listing.findByIdAndUpdate(id, updates, { new: true });

  // Keep geometry in sync when location/country changes.
  const geoClient = getGeocodingClient();
  if (geoClient && updates.location && updates.country) {
    const geoData = await geoClient
      .forwardGeocode({
        query: `${updates.location}, ${updates.country}`,
        limit: 1,
      })
      .send();
    if (geoData.body.features.length > 0) {
      listing.geometry = geoData.body.features[0].geometry;
      await listing.save();
    }
  }

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "New Listing Updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing deleted!");
  res.redirect("/listings");
};
