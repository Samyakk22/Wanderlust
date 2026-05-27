const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const bookingController = require("../controllers/bookings.js");
const multer  = require('multer');
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });


//Index Route
//Create Route
router
   .route("/")       
   .get(wrapAsync(listingController.index))
   .post(isLoggedIn, upload.single("image"), validateListing, wrapAsync(listingController.createListing)
    );


//New Route
router.get("/new", isLoggedIn, listingController.rendernewForm);

router.get(
  "/:id/confirm-booking",
  isLoggedIn,
  wrapAsync(bookingController.renderCheckout)
);
router.post(
  "/:id/bookings",
  isLoggedIn,
  wrapAsync(bookingController.createBooking)
);

//Show Route
//Update Route
//Delete Route
router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, isOwner, upload.single("image"), validateListing, wrapAsync(listingController.updateListing))
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing)
);


//Edit Route
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));


module.exports = router;


