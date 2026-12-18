const mongoose = require("mongoose")

const seatReservationSchema = new mongoose.Schema({
  movieId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },

  city: String,
  theatre: String,
  date: String,
  showtime: String,
  seat: String,

  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking",
    required: true
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }

}, { timestamps: true })

// A seat can only be reserved once for a particular show.
seatReservationSchema.index(
  {
    movieId: 1,
    city: 1,
    theatre: 1,
    date: 1,
    showtime: 1,
    seat: 1
  },
  {
    unique: true
  }
)

module.exports = mongoose.model(
  "SeatReservation",
  seatReservationSchema
)