require("dotenv").config();

const mongoose = require("mongoose");
const Listing = require("./models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const geocodingClient = mbxGeocoding({
  accessToken: process.env.MAP_TOKEN,
});

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust1";

async function updateListings() {
  try {
    await mongoose.connect(MONGO_URL);

    const listings = await Listing.find({});

    for (let listing of listings) {
      try {
        let res = await geocodingClient
          .forwardGeocode({
            query: `${listing.location}, ${listing.country}`,
            limit: 1,
          })
          .send();

        if (res.body.features.length) {
          let coords = res.body.features[0].geometry.coordinates;

          if (coords.length === 2) {
            listing.geometry = {
              type: "Point",
              coordinates: coords,
            };
            await listing.save();
            console.log("Updated:", listing.title);
          } else {
            console.log("Invalid coords:", listing.title);
          }
        } else {
          console.log("Failed:", listing.location, listing.country);
        }
      } catch (err) {
        console.log("Error:", listing.title);
      }
    }

    console.log("All listings processed");
    mongoose.connection.close();
  } catch (err) {
    console.log(err);
  }
}

updateListings();