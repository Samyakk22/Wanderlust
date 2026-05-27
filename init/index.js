const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust1";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main(){
    await mongoose.connect(MONGO_URL);
} 

const initDB = async () => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({
        ...obj,
        owner: "69b2b82d8c2565ad08ffcbd6",
        category: obj.category || "Trending",
        guests: obj.guests != null ? obj.guests : 4,
        bedrooms: obj.bedrooms != null ? obj.bedrooms : 2,
        bathrooms: obj.bathrooms != null ? obj.bathrooms : 1,
    }));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
};

initDB();