const Listing = require("./models/listing");
const Review = require("./models/review");
const Booking = require("./models/booking.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "you must be logged in to create a listing!");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing.owner.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not the owner of this listing");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

module.exports.validateListing = (req, res, next) => {
  req.body = req.body || {};
  let { error, value } = listingSchema.validate(req.body, {
    allowUnknown: true,
    stripUnknown: false,
  });
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  }
  if (value && typeof value === "object") {
    Object.assign(req.body, value);
  }
  next();
};

module.exports.validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not the author of this review");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

module.exports.loadBooking = async (req, res, next) => {
  const { bookingId } = req.params;
  const booking = await Booking.findById(bookingId).populate("listing");
  if (!booking) {
    req.flash("error", "Booking not found.");
    return res.redirect("/listings");
  }
  res.locals.booking = booking;
  next();
};

module.exports.isBookingOwner = async (req, res, next) => {
  const booking = res.locals.booking;
  if (!booking) {
    req.flash("error", "Booking not found.");
    return res.redirect("/listings");
  }
  if (!res.locals.currUser || !booking.user.equals(res.locals.currUser._id)) {
    req.flash("error", "You cannot access this booking.");
    return res.redirect("/listings");
  }
  next();
};
