
const mongoose = require("mongoose")

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },

  movieId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },

  movie: String,
  city: String,
  theatre: String,
  date: String,
  showtime: String,

  seats: [String],

  foodItems: [{
    id: Number,
    name: String,
    price: Number,
    quantity: Number,
    emoji: String
  }],

  foodTotal: Number,
  ticketTotal: Number,
  total: Number,
  paymentMethod: String,

  status: {
    type: String,
    enum: ["confirmed", "cancelled"],
    default: "confirmed"
  },

  bookingTime: {
    type: Date,
    default: Date.now
  }

}, { timestamps: true })

module.exports = mongoose.model("Booking", bookingSchema)
