const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const Booking = require("../models/booking.js");
const { computeBookingTotals } = require("../utils/bookingPricing.js");

function parseDate(d) {
  if (!d) return null;
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

module.exports.renderCheckout = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    req.flash("error", "Invalid listing.");
    return res.redirect("/listings");
  }
  const listing = await Listing.findById(id).populate("owner");
  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  const checkIn = parseDate(req.query.checkIn);
  const checkOut = parseDate(req.query.checkOut);
  let guests = parseInt(req.query.guests, 10);
  if (Number.isNaN(guests) || guests < 1) guests = 1;

  let pricing = null;
  let dateError = null;
  const hasDates = Boolean(checkIn && checkOut);

  if (hasDates) {
    if (checkOut <= checkIn) {
      dateError = "Check-out must be after check-in.";
    } else {
      pricing = computeBookingTotals(listing.price, checkIn, checkOut);
    }
  }

  if (guests > listing.guests) {
    dateError = `This place hosts up to ${listing.guests} guests.`;
  }

  res.render("bookings/checkout.ejs", {
    listing,
    checkIn: req.query.checkIn || "",
    checkOut: req.query.checkOut || "",
    guests,
    pricing,
    dateError,
    needsDates: !hasDates,
  });
};

module.exports.createBooking = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    req.flash("error", "Invalid listing.");
    return res.redirect("/listings");
  }
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  const checkIn = parseDate(req.body.checkIn);
  const checkOut = parseDate(req.body.checkOut);
  let guests = parseInt(req.body.guests, 10);
  if (Number.isNaN(guests) || guests < 1) guests = 1;

  if (!checkIn || !checkOut || checkOut <= checkIn) {
    req.flash("error", "Invalid dates.");
    return res.redirect(`/listings/${id}/confirm-booking`);
  }
  if (guests > listing.guests) {
    req.flash("error", `Maximum ${listing.guests} guests allowed.`);
    return res.redirect(`/listings/${id}/confirm-booking`);
  }

  const totals = computeBookingTotals(listing.price, checkIn, checkOut);
  if (totals.nights < 1) {
    req.flash("error", "Invalid stay length.");
    return res.redirect(`/listings/${id}/confirm-booking`);
  }

  const booking = new Booking({
    user: req.user._id,
    listing: listing._id,
    checkIn,
    checkOut,
    guests,
    nights: totals.nights,
    baseAmount: totals.baseAmount,
    cleaningFee: totals.cleaningFee,
    serviceFee: totals.serviceFee,
    taxes: totals.taxes,
    totalAmount: totals.totalAmount,
    status: "pending_payment",
  });
  await booking.save();

  res.redirect(`/bookings/${booking._id}/payment`);
};

module.exports.renderPayment = async (req, res) => {
  const booking = res.locals.booking;
  if (booking.status !== "pending_payment") {
    if (booking.status === "confirmed") {
      return res.redirect(`/bookings/${booking._id}/success`);
    }
    req.flash("error", "This booking cannot be paid.");
    return res.redirect("/listings");
  }

  const listing = booking.listing;
  const totals = computeBookingTotals(
    listing.price,
    booking.checkIn,
    booking.checkOut
  );

  if (Math.abs(totals.totalAmount - booking.totalAmount) > 2) {
    req.flash("error", "Price mismatch. Please start again.");
    return res.redirect(`/listings/${listing._id}`);
  }

  res.render("bookings/payment.ejs", { booking, listing, totals });
};

module.exports.processPayment = async (req, res) => {
  const booking = res.locals.booking;
  if (booking.status !== "pending_payment") {
    req.flash("error", "Invalid booking state.");
    return res.redirect("/listings");
  }

  const listing = await Listing.findById(booking.listing._id || booking.listing);
  if (!listing) {
    req.flash("error", "Listing missing.");
    return res.redirect("/listings");
  }

  const totals = computeBookingTotals(
    listing.price,
    booking.checkIn,
    booking.checkOut
  );

  if (
    totals.nights !== booking.nights ||
    Math.abs(totals.totalAmount - booking.totalAmount) > 2
  ) {
    req.flash("error", "Payment could not be verified.");
    return res.redirect(`/bookings/${booking._id}/payment`);
  }

  const method = ["card", "upi", "netbanking"].includes(req.body.paymentMethod)
    ? req.body.paymentMethod
    : "card";

  booking.status = "confirmed";
  booking.paymentMethod = method;
  await booking.save();

  req.flash("success", "Payment successful!");
  res.redirect(`/bookings/${booking._id}/success`);
};

module.exports.renderSuccess = async (req, res) => {
  const booking = res.locals.booking;
  if (booking.status !== "confirmed") {
    req.flash("error", "Booking is not confirmed.");
    return res.redirect("/listings");
  }
  await booking.populate("listing");
  res.render("bookings/success.ejs", { booking });
};
