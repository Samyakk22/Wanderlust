const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, loadBooking, isBookingOwner } = require("../middleware.js");
const bookingController = require("../controllers/bookings.js");

router.get(
  "/:bookingId/payment",
  isLoggedIn,
  loadBooking,
  isBookingOwner,
  wrapAsync(bookingController.renderPayment)
);

router.post(
  "/:bookingId/payment",
  isLoggedIn,
  loadBooking,
  isBookingOwner,
  wrapAsync(bookingController.processPayment)
);

router.get(
  "/:bookingId/success",
  isLoggedIn,
  loadBooking,
  isBookingOwner,
  wrapAsync(bookingController.renderSuccess)
);

module.exports = router;
