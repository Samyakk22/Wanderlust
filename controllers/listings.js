const  Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
console.log("MAP TOKEN:", process.env.MAP_TOKEN);
const mapToken = process.env.MAP_TOKEN;
// const geocodingClient = mbxGeocoding({ accessToken: mapToken });
// const geocodingClient = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });
const geocodingClient = mbxGeocoding({
  accessToken: process.env.MAP_TOKEN,
  apiKey: process.env.MAP_TOKEN   // 👈 ADD THIS
});

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.rendernewForm = (req, res) => {
    
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
        .populate({ 
            path: "reviews" ,
            populate: {
                path: "author",
            },
        })
        .populate("owner");
    if(!listing){
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    if (!listing.geometry || listing.geometry.coordinates.length === 0) {
    const geoData = await geocodingClient.forwardGeocode({
        query: `${listing.location}, ${listing.country}`,
        limit: 1
    }).send();

    if (geoData.body.features.length > 0) {
        listing.geometry = geoData.body.features[0].geometry;
        await listing.save();
    }
}

    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async(req, res, next) => {

//     if (!req.user) {
//     req.flash("error", "You must be logged in!");
//     return res.redirect("/login");
// }

if (!req.isAuthenticated()) {
    req.flash("error", "You must be logged in!");
    return res.redirect("/login");
}

//     let response = await geocodingClient
//     .forwardGeocode({
//     query: req.body.listing.location,
//     limit: 1,
//     })
//   .send()
const newListing = new Listing(req.body.listing);
newListing.geometry = {
    type: "Point",
    coordinates: [0, 0],   // dummy
};

//   if (!response.body.features.length) {
//     req.flash("error", "Invalid location entered!");
//     return res.redirect("/listings/new");
// }

    let url = req.file.path;
    let filename = req.file.filename;

    
    newListing.owner = req.user._id;
    newListing.image = { url, filename };

    // newListing.geometry = response.body.features[0].geometry;
    newListing.geometry = {
    type: "Point",
    coordinates: [0, 0],
};

    await newListing.save();
    req.flash("success", "New Listings Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "New Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted!");
    res.redirect("/listings");
};