const express = require("express")
const mongoose = require("mongoose")

const router = express.Router()

const Booking = require("../models/Booking")
const SeatReservation = require("../models/SeatReservation")

const authMiddleware = require("../middleware/authMiddleware")

const categories = [
  { price: 150, rows: ["H", "I", "J", "K"] },
  { price: 220, rows: ["D", "E", "F", "G"] },
  { price: 300, rows: ["A", "B", "C"] }
]

const foodPrices = {
  1: 120,
  2: 180,
  3: 80,
  4: 40,
  5: 160,
  6: 130,
  7: 100,
  8: 180,
  9: 300
}

function getSeatPrice(seat) {
  const row = seat.charAt(0)

  const category = categories.find(item =>
    item.rows.includes(row)
  )

  if (!category || !/^[A-K](10|[1-9])$/.test(seat)) {
    throw new Error("Invalid seat: " + seat)
  }

  return category.price
}

// GET: Current user's bookings
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.userId
    }).sort({ bookingTime: -1 })

    res.json(bookings)

  } catch (error) {
    res.status(500).json({
      message: "Could not load bookings"
    })
  }
})

// GET: Seats occupied for a particular show
router.get("/occupied", authMiddleware, async (req, res) => {
  try {
    const {
      movieId,
      city,
      theatre,
      date,
      showtime
    } = req.query

    if (
      !mongoose.isValidObjectId(movieId) ||
      !city || !theatre || !date || !showtime
    ) {
      return res.status(400).json({
        message: "Invalid show details"
      })
    }

    const reservations = await SeatReservation.find({
      movieId,
      city,
      theatre,
      date,
      showtime
    }).select("seat -_id")

    res.json({
      occupiedSeats: reservations.map(item => item.seat)
    })

  } catch (error) {
    res.status(500).json({
      message: "Could not load occupied seats"
    })
  }
})

// POST: Create booking with atomic seat reservation
router.post("/", authMiddleware, async (req, res) => {
  const session = await mongoose.startSession()

  try {
    const {
      movieId,
      city,
      theatre,
      date,
      showtime,
      seats,
      foodItems,
      paymentMethod
    } = req.body

    if (
      !mongoose.isValidObjectId(movieId) ||
      !city || !theatre || !date || !showtime ||
      !Array.isArray(seats) ||
      seats.length === 0 ||
      !Array.isArray(foodItems)
    ) {
      return res.status(400).json({
        message: "Invalid booking details"
      })
    }

    if (
      seats.some(seat =>
        typeof seat !== "string" ||
        !/^[A-K](10|[1-9])$/.test(seat)
      ) ||
      new Set(seats).size !== seats.length
    ) {
      return res.status(400).json({
        message: "Invalid or duplicate seats"
      })
    }

    if (
      foodItems.some(item =>
        !foodPrices[item.id] ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20 ||
        item.price !== foodPrices[item.id]
      )
    ) {
      return res.status(400).json({
        message: "Invalid food order"
      })
    }

    const ticketTotal = seats.reduce(
      (sum, seat) => sum + getSeatPrice(seat),
      0
    )

    const foodTotal = foodItems.reduce(
      (sum, item) =>
        sum + foodPrices[item.id] * item.quantity,
      0
    )

    const cleanFood = foodItems.map(item => ({
      ...item,
      price: foodPrices[item.id]
    }))

    const bookingId = new mongoose.Types.ObjectId()

    await session.withTransaction(async () => {
      const [booking] = await Booking.create([{
        _id: bookingId,
        userId: req.userId,
        movieId,
        city,
        theatre,
        date,
        showtime,
       seats: [...seats].sort((a, b) => {
  const rowA = a.charAt(0)
  const rowB = b.charAt(0)

  return rowA.localeCompare(rowB) ||
    Number(a.slice(1)) - Number(b.slice(1))
}),
        foodItems: cleanFood,
        ticketTotal,
        foodTotal,
        total: ticketTotal + foodTotal,
        paymentMethod,
        status: "confirmed"
      }], { session })

      await SeatReservation.insertMany(
        seats.map(seat => ({
          movieId,
          city,
          theatre,
          date,
          showtime,
          seat,
          bookingId: booking._id,
          userId: req.userId
        })),
        { session }
      )
    })

    const booking = await Booking.findById(bookingId)

    res.status(201).json({
      message: "Booking successful",
      booking
    })

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "One or more seats are already booked."
      })
    }

    console.error(error)

    res.status(500).json({
      message: "Booking failed"
    })

  } finally {
    await session.endSession()
  }
})

// DELETE: Cancel only the logged-in user's booking
router.delete("/:id", authMiddleware, async (req, res) => {
  const session = await mongoose.startSession()

  try {
    let cancelled = false

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: req.params.id,
        userId: req.userId,
        status: "confirmed"
      }).session(session)

      if (!booking) return

      booking.status = "cancelled"
      await booking.save({ session })

      await SeatReservation.deleteMany({
        bookingId: booking._id,
        userId: req.userId
      }).session(session)

      cancelled = true
    })

    if (!cancelled) {
      return res.status(404).json({
        message: "Booking not found or already cancelled"
      })
    }

    res.json({
      message: "Booking cancelled successfully"
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: "Cancellation failed"
    })

  } finally {
    await session.endSession()
  }
})

module.exports = router