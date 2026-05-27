const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1 },
  nights: { type: Number, required: true },
  baseAmount: Number,
  cleaningFee: Number,
  serviceFee: Number,
  taxes: Number,
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending_payment", "confirmed", "cancelled"],
    default: "pending_payment",
  },
  paymentMethod: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Booking", bookingSchema);
