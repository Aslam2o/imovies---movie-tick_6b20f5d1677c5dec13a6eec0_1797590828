import React, { useState, useEffect } from 'react'
import './App.css'

const foodItems = [
  { id: 1, name: "Classic Popcorn", price: 120, emoji: "🍿" },
  { id: 2, name: "Cheese Popcorn", price: 180, emoji: "🍿" },
  { id: 3, name: "Coke", price: 80, emoji: "🥤" },
  { id: 4, name: "Mineral Water", price: 40, emoji: "💧" },
  { id: 5, name: "Burger", price: 160, emoji: "🍔" },
  { id: 6, name: "Sandwich", price: 130, emoji: "🥪" },
  { id: 7, name: "French Fries", price: 100, emoji: "🍟" },
  { id: 8, name: "Popcorn + Coke Combo", price: 180, emoji: "🍿" },
  { id: 9, name: "Burger + Fries + Coke Combo", price: 300, emoji: "🍔" }
]

const theatres = {
  Rajampet: ["PY Cinemas", "SAI Cinemas", "NSR Theatre"],
  Kadapa: ["Mukta Cinemas", "BHAI Cinemas", "B0B Cinemas"],
  Tirupati: ["PJR Cinemas", "MEENAKSHI Cinemas", "Pratap Theatre"]
}
const categories = [
  { name: "Silver", price: 150, rows: ["H", "I", "J", "K"] },
  { name: "Gold", price: 220, rows: ["D", "E", "F", "G"] },
  { name: "Platinum", price: 300, rows: ["A", "B", "C"] },
]
    function getTrailerUrl(url) {
  if (!url) return ""

  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?]+)/
  )

  return match
    ? `https://www.youtube.com/embed/${match[1]}`
    : url
}

function App() {
  const [movies, setMovies] = useState([])
  const [activeMovie, setActiveMovie] = useState(0)
const [playingTrailer, setPlayingTrailer] = useState(null)
  const [intro, setIntro] = useState(true)

  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [user, setUser] = useState(null)

  const [search, setSearch] = useState("")
  const [selectedMovie, setSelectedMovie] = useState(null)

  const [city, setCity] = useState("Rajampet")
  const [theatre, setTheatre] = useState(theatres.Rajampet[0])
  const [date, setDate] = useState("")
  const [showtime, setShowtime] = useState("10:00 AM")

  const [selectedSeats, setSelectedSeats] = useState([])
  const [foodCart, setFoodCart] = useState([])

  const [paymentMethod, setPaymentMethod] = useState("PhonePe")
  const [ticket, setTicket] = useState(null)
  const [bookings, setBookings] = useState([])

  const today = new Date().toLocaleDateString("en-CA")

  // Load movies from backend
  useEffect(() => {
    fetch('http://localhost:5000/api/movies')
      .then(response => {
        if (!response.ok) {
          throw new Error("Failed to fetch movies")
        }
        return response.json()
      })
      .then(data => setMovies(data))
      .catch(error => console.log("Error fetching movies:", error))
  }, [])

  // Opening animation
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), 2500)
    return () => clearTimeout(timer)
  }, [])

  // Search movies
  const filteredMovies = movies.filter(movie =>
    movie.name.toLowerCase().includes(search.toLowerCase())
  )

  // Send demo OTP
  function sendOTP() {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert("Enter a valid 10-digit mobile number!")
      return
    }

    setOtpSent(true)
    alert("Demo OTP: 123456")
  }

  // Verify demo OTP
  function verifyOTP() {
    if (otp === "123456") {
      setUser({ phone })
      setOtp("")
      setOtpSent(false)
      alert("Login successful!")
    } else {
      alert("Invalid OTP! Use demo OTP 123456.")
    }
  }

  // Logout
  function logout() {
    setUser(null)
    setPhone("")
    setOtp("")
    setOtpSent(false)
    setSelectedMovie(null)
    setTicket(null)
    setSelectedSeats([])
    setFoodCart([])
  }

  // Open movie booking
  function openBooking(movie) {
    setSelectedMovie(movie)
    setSelectedSeats([])
    setFoodCart([])
    setDate("")
    setCity("Rajampet")
    setTheatre(theatres.Rajampet[0])
    setShowtime("10:00 AM")
    setTicket(null)

    setTimeout(() => {
      document.getElementById("booking")?.scrollIntoView({
        behavior: "smooth"
      })
    }, 100)
  }

  // Change city
  function changeCity(newCity) {
    setCity(newCity)
    setTheatre(theatres[newCity][0])
  }

  // Find seat category
  function getCategory(seat) {
  const row = seat.charAt(0)

  return categories.find(category =>
    category.rows.includes(row)
  )
}

  // Select or deselect seats
  function toggleSeat(seat) {
    setSelectedSeats(previous =>
      previous.includes(seat)
        ? previous.filter(item => item !== seat)
        : [...previous, seat]
    )
  }

  // Add or remove food quantities
  function changeFoodQuantity(item, change) {
    setFoodCart(previous => {
      const existing = previous.find(food => food.id === item.id)

      if (!existing && change > 0) {
        return [...previous, { ...item, quantity: 1 }]
      }

      return previous
        .map(food =>
          food.id === item.id
            ? { ...food, quantity: food.quantity + change }
            : food
        )
        .filter(food => food.quantity > 0)
    })
  }

  // Calculate ticket price
  const ticketTotal = selectedSeats.reduce((total, seat) => {
    return total + getCategory(seat).price
  }, 0)

  // Calculate food price
  const foodTotal = foodCart.reduce((total, item) => {
    return total + item.price * item.quantity
  }, 0)

  // Calculate combined price
  const grandTotal = ticketTotal + foodTotal

  // Confirm booking
  function confirmPayment() {
    if (!selectedMovie) {
      alert("Please select a movie!")
      return
    }

    if (!selectedSeats.length) {
      alert("Please select your seats!")
      return
    }

    if (!date || date < today) {
      alert("Please select a valid date!")
      return
    }

    const newTicket = {
      id: "IM" + Date.now(),
      phone: user.phone,
      movie: selectedMovie.name,
      city,
      theatre,
      date,
      showtime,
      seats: [...selectedSeats].sort((a, b) => a - b),
      foodItems: [...foodCart],
      foodTotal,
      paymentMethod,
      ticketTotal,
      total: grandTotal,
      bookingTime: new Date().toLocaleString()
    }

    setTicket(newTicket)
    setBookings(previous => [...previous, newTicket])

    alert("Demo payment successful! Your ticket is ready.")
  }

  // Cancel booking
  function cancelBooking(id) {
    if (window.confirm("Cancel this booking?")) {
      setBookings(previous =>
        previous.filter(item => item.id !== id)
      )

      if (ticket?.id === id) {
        setTicket(null)
      }
    }
  }

  // Opening animation screen
  if (intro) {
    return (
    <div className="intro-screen">

  <div className="anime-energy"></div>

  <div className="intro-logo">🎬</div>

  <h1>IMOVIES</h1>

  <p>YOUR MOVIE. YOUR MOMENT.</p>

  <div className="intro-loader"></div>

  <span className="intro-caption">
    THE CINEMA EXPERIENCE BEGINS
  </span>

</div>
    )
  }

  // Login screen
  if (!user) {
    return (
      <div className="login-page">
        <div className="login-brand">
          <h1>🎬 IMovies</h1>
          <p>Book your favourite movies with ease.</p>
        </div>

        <div className="login-card">
          <h2>Welcome!</h2>
          <p>Login to continue to IMovies</p>

          <label>Mobile Number</label>

          <div className="phone-input">
            <span>+91</span>
            <input
              type="tel"
              maxLength="10"
              placeholder="Enter mobile number"
              value={phone}
              onChange={e =>
                setPhone(e.target.value.replace(/\D/g, ""))
              }
            />
          </div>

          {!otpSent ? (
            <button className="primary-btn" onClick={sendOTP}>
              Send OTP
            </button>
          ) : (
            <>
              <label>Enter OTP</label>

              <input
                type="text"
                maxLength="6"
                placeholder="Enter 123456"
                value={otp}
                onChange={e =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
              />

              <button className="primary-btn" onClick={verifyOTP}>
                Verify OTP
              </button>

              <button className="secondary-btn" onClick={sendOTP}>
                Resend OTP
              </button>
            </>
          )}

          <p className="demo-note">Demo OTP: 123456</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <h1>🎬 IMovies</h1>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#movies">Movies</a>
          <a href="#my-bookings">My Bookings</a>
        </div>

        <div className="user-info">
          <span>👤 {user.phone}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      {/* Home */}
      <section className="hero" id="home">
        <h2>Book Your Favourite Movies</h2>
        <p>Discover movies, select your seats and enjoy the show.</p>

        <div className="search-box">
          <input
            placeholder="Search movies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <button onClick={() =>
            document.getElementById("movies")?.scrollIntoView({
              behavior: "smooth"
            })
          }>
            Search
          </button>
        </div>
      </section>

      {/* Movies */}
      {/* SWIPEABLE MOVIE COLLECTION */}

<section className="movies" id="movies">

  <h2>Now Showing & Upcoming Movies</h2>

  <p className="movie-subtitle">
    Swipe to explore your next cinematic experience.
  </p>

  <div
    className="movie-slider"
    onTouchStart={e => {
      e.currentTarget.dataset.startX = e.touches[0].clientX
    }}
    onTouchEnd={e => {
      const start = Number(e.currentTarget.dataset.startX)
      const end = e.changedTouches[0].clientX

      if (start - end > 50) {
        setActiveMovie(previous =>
          Math.min(previous + 1, filteredMovies.length - 1)
        )
      }

      if (end - start > 50) {
        setActiveMovie(previous =>
          Math.max(previous - 1, 0)
        )
      }
    }}
  >

    {filteredMovies.length === 0 ? (
      <p>No movies found.</p>
    ) : (
      filteredMovies.map((movie, index) => (

        <div
          className={`movie-slide ${
            activeMovie === index ? "active-slide" : ""
          }`}
          key={movie._id || movie.name}
          style={{
            display: activeMovie === index ? "flex" : "none"
          }}
        >

          <div className="movie-poster-wrapper">

            <img
              className="animated-poster"
              src={movie.image}
              alt={movie.name}
              onError={e => {
                e.target.onerror = null
                e.target.src =
                  "https://placehold.co/500x650/171717/ffffff?text=IMovies"
              }}
            />

            <div className="poster-shine"></div>

            <span className="poster-number">
              {String(index + 1).padStart(2, "0")}
            </span>

          </div>

          <div className="movie-slide-info">

            <span className={
              movie.status === "Now Showing"
                ? "now-showing"
                : "upcoming premium-badge"
            }>
              {movie.status === "Now Showing"
                ? "NOW SHOWING"
                : "✨ ADVANCE BOOKING"}
            </span>

            <h2>{movie.name}</h2>

            <p>{movie.genre}</p>
            <p>{movie.language}</p>
<div className="movie-actions">

  <button
    className="book-movie-btn"
    onClick={() => openBooking(movie)}
  >
    🎟️ Book Tickets
  </button>

  <button
    className="trailer-btn"
    onClick={() => setPlayingTrailer(movie)}
  >
    ▶️ Watch Trailer
  </button>

</div>
          </div>

        </div>

      ))
    )}

  </div>

  {/* SLIDER CONTROLS */}

  <div className="movie-slider-controls">

    <button
      onClick={() =>
        setActiveMovie(previous =>
          Math.max(previous - 1, 0)
        )
      }
      disabled={activeMovie === 0}
    >
      ❮
    </button>

    <span>
      {filteredMovies.length
        ? `${activeMovie + 1} / ${filteredMovies.length}`
        : "0 / 0"}
    </span>

    <button
      onClick={() =>
        setActiveMovie(previous =>
          Math.min(previous + 1, filteredMovies.length - 1)
        )
      }
      disabled={activeMovie >= filteredMovies.length - 1}
    >
      ❯
    </button>

  </div>

  {/* TRAILER POPUP */}

  {/* TRAILER POPUP */}

{playingTrailer && (
  <div className="trailer-modal">

    <div className="trailer-container">

      <button
        className="trailer-close"
        onClick={() => setPlayingTrailer(null)}
      >
        ✕
      </button>

      <h2>{playingTrailer.name} - Official Trailer</h2>

      {playingTrailer.trailer ? (
        <iframe
          src={getTrailerUrl(playingTrailer.trailer)}
          title={`${playingTrailer.name} Trailer`}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <p>Trailer is not available for this movie yet.</p>
      )}

    </div>

  </div>
)}

</section>

      {/* Booking */}
      {selectedMovie && !ticket && (
        <section className="booking" id="booking">

          <h2>Book Your Tickets 🎟️</h2>
          <h3>{selectedMovie.name}</h3>

          {/* Booking options */}
          <div className="booking-options">

            <div>
              <label>City</label>
              <select
                value={city}
                onChange={e => changeCity(e.target.value)}
              >
                {Object.keys(theatres).map(name => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>

            <div>
              <label>Theatre</label>
              <select
                value={theatre}
                onChange={e => setTheatre(e.target.value)}
              >
                {theatres[city].map(name => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>

            <div>
              <label>Date</label>
              <input
                type="date"
                min={today}
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>

            <div>
              <label>Showtime</label>
              <select
                value={showtime}
                onChange={e => setShowtime(e.target.value)}
              >
                <option>10:00 AM</option>
                <option>2:00 PM</option>
                <option>6:00 PM</option>
                <option>9:00 PM</option>
              </select>
            </div>

          </div>

          {/* Seat selection */}
       {/* CINEMA STYLE SEAT SELECTION */}

<div className="cinema-seating">

  <h2>Select Your Seats</h2>
  <p className="seat-subtitle">
    Choose your favourite seats for the best movie experience.
  </p>

  {/* SCREEN */}
  <div className="cinema-screen">
    <div className="screen-glow"></div>
    <span>🎬 SCREEN THIS WAY</span>
  </div>

  {/* SEAT LEGEND */}
  <div className="seat-legend">

    <div>
      <span className="legend-seat available"></span>
      <small>Available</small>
    </div>

    <div>
      <span className="legend-seat selected"></span>
      <small>Selected</small>
    </div>

    <div>
      <span className="legend-seat occupied"></span>
      <small>Occupied</small>
    </div>

  </div>

  {/* SEAT CATEGORIES */}

  {categories.map(category => (

    <div className="cinema-category" key={category.name}>

      <div className="cinema-category-heading">
        <h3>{category.name}</h3>
        <span>₹{category.price} per seat</span>
      </div>

      <div className="cinema-rows">

  {category.rows.map((row, rowIndex) => (

    <React.Fragment key={row}>

      <div className="cinema-row">

        <span className="row-label">{row}</span>

        <div className="seat-group">

          {Array.from({ length: 5 }, (_, index) => {

            const seat = `${row}${index + 1}`

            const occupiedSeats = [
              "A2", "A5", "B3", "C1",
              "D4", "E2", "F5", "G3",
              "H1", "I4", "J2", "K5"
            ]

            const occupied = occupiedSeats.includes(seat)
            const selected = selectedSeats.includes(seat)

            return (
              <button
                key={seat}
                disabled={occupied}
                className={`cinema-seat ${
                  occupied ? "occupied" :
                  selected ? "selected" : "available"
                }`}
                onClick={() => toggleSeat(seat)}
              >
                {index + 1}
              </button>
            )
          })}

        </div>

        <div className="seat-group">

          {Array.from({ length: 5 }, (_, index) => {

            const seat = `${row}${index + 6}`

            const occupiedSeats = [
              "A7", "A10", "B8", "C9",
              "D6", "E10", "F7", "G9",
              "H8", "I6", "J10", "K7"
            ]

            const occupied = occupiedSeats.includes(seat)
            const selected = selectedSeats.includes(seat)

            return (
              <button
                key={seat}
                disabled={occupied}
                className={`cinema-seat ${
                  occupied ? "occupied" :
                  selected ? "selected" : "available"
                }`}
                onClick={() => toggleSeat(seat)}
              >
                {index + 6}
              </button>
            )
          })}

        </div>

        <span className="row-label">{row}</span>

      </div>

      {/* WALKING AISLE BETWEEN ROWS */}

     

    </React.Fragment>

  ))}

</div>

    </div>

  ))}

  {/* SELECTED SEAT DETAILS */}

  <div className="selected-seat-details">

    <h3>Your Selected Seats</h3>

    {selectedSeats.length === 0 ? (
      <p>No seats selected yet.</p>
    ) : (
      <>
        <div className="selected-seat-tags">
          {selectedSeats.map(seat => (
            <span key={seat}>{seat}</span>
          ))}
        </div>

        <p>
          Total Seats: {selectedSeats.length}
        </p>

        <p>
          Ticket Amount: ₹{ticketTotal}
        </p>
      </>
    )}

  </div>

</div>

          <div className="screen">
          
          </div>

          {/* Food ordering */}
          <section className="food-section">
            <h2>🍿 Food & Beverages</h2>
            <p>Add your favourite snacks to your booking.</p>

            <div className="food-list">
              {foodItems.map(item => {
                const cartItem = foodCart.find(
                  food => food.id === item.id
                )

                return (
                  <div className="food-card" key={item.id}>
                    <span className="food-emoji">{item.emoji}</span>

                    <h3>{item.name}</h3>
                    <p>₹{item.price}</p>

                    <div className="food-quantity">
                      <button
                        onClick={() => changeFoodQuantity(item, -1)}
                        disabled={!cartItem}
                      >
                        −
                      </button>

                      <span>{cartItem?.quantity || 0}</span>

                      <button
                        onClick={() => changeFoodQuantity(item, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Booking summary */}
          <div className="price-details">
            <h2>Booking Summary</h2>

            <p>Movie: {selectedMovie.name}</p>
            <p>City: {city}</p>
            <p>Theatre: {theatre}</p>
            <p>Date: {date || "Not selected"}</p>
            <p>Showtime: {showtime}</p>

            <p>
              Selected seats: {selectedSeats.join(", ") || "None"}
            </p>

            {categories.map(category => {
              const count = selectedSeats.filter(
                seat =>
                  seat >= category.start &&
                  seat <= category.end
              ).length

              return count > 0 ? (
                <p key={category.name}>
                  {category.name}: {count} × ₹{category.price}
                  {" = ₹"}{count * category.price}
                </p>
              ) : null
            })}

            <h3>Food Orders</h3>

            {foodCart.length === 0 ? (
              <p>No food selected.</p>
            ) : (
              foodCart.map(item => (
                <p key={item.id}>
                  {item.emoji} {item.name} × {item.quantity}
                  {" = ₹"}{item.price * item.quantity}
                </p>
              ))
            )}

            <p>Ticket Total: ₹{ticketTotal}</p>
            <p>Food Total: ₹{foodTotal}</p>

            <h2 className="grand-total">
              Grand Total: ₹{grandTotal}
            </h2>
          </div>

          {/* Payment */}
          <div className="payment-section">
            <h2>Choose Payment Method</h2>

            <div className="payment-options">
              {["PhonePe", "Paytm", "Net Banking", "Debit Card"].map(
                method => (
                  <button
                    key={method}
                    className={
                      paymentMethod === method
                        ? "payment-option active"
                        : "payment-option"
                    }
                    onClick={() => setPaymentMethod(method)}
                  >
                    {method}
                  </button>
                )
              )}
            </div>

            <p>Selected method: {paymentMethod}</p>

            <p className="demo-note">
              Demo only: no real payment will be collected.
            </p>

            <button
              className="confirm-btn"
              onClick={confirmPayment}
            >
              Pay ₹{grandTotal} & Confirm Booking
            </button>

            <button
              className="close-btn"
              onClick={() => {
                setSelectedMovie(null)
                setSelectedSeats([])
                setFoodCart([])
              }}
            >
              Close Booking
            </button>
          </div>

        </section>
      )}

      {/* Digital ticket */}
      {ticket && (
        <section className="ticket-section">
          <div className="ticket">

            <div className="ticket-header">
              <h1>🎬 IMovies</h1>
              <span>BOOKING CONFIRMED</span>
            </div>

            <h2>{ticket.movie}</h2>
            {/* Movie Poster in Ticket */}
<div className="ticket-poster">
  <img
    src={selectedMovie?.image || ticket.image}
    alt={ticket.movie}
    onError={e => {
      e.target.onerror = null
      e.target.style.display = "none"
    }}
  />
</div>
            <p className="ticket-id">Ticket ID: {ticket.id}</p>

            <div className="ticket-details">
              <p><strong>City:</strong> {ticket.city}</p>
              <p><strong>Theatre:</strong> {ticket.theatre}</p>
              <p><strong>Date:</strong> {ticket.date}</p>
              <p><strong>Showtime:</strong> {ticket.showtime}</p>
              <p><strong>Seats:</strong> {ticket.seats.join(", ")}</p>
              <p><strong>Payment:</strong> {ticket.paymentMethod}</p>
              <p>
  <strong>Mobile:</strong> +91 {"*".repeat(6)}{ticket.phone.slice(-4)}
</p>

            </div>

            <div className="ticket-food">
              <h3>🍿 Food Orders</h3>

              {ticket.foodItems.length === 0 ? (
                <p>No food ordered.</p>
              ) : (
                ticket.foodItems.map(item => (
                  <p key={item.id}>
                    {item.emoji} {item.name} × {item.quantity}
                    {" = ₹"}{item.price * item.quantity}
                  </p>
                ))
              )}

              <p><strong>Food Total: ₹{ticket.foodTotal}</strong></p>
            </div>

            <div className="ticket-total">
              <span>Ticket Total</span>
              <h3>₹{ticket.ticketTotal}</h3>

              <span>Total Paid</span>
              <h2>₹{ticket.total}</h2>
            </div>

            <p className="ticket-thanks">
              Thank you for booking with IMovies!
            </p>

          </div>

          <button
            className="primary-btn"
            onClick={() => {
              setTicket(null)
              setSelectedMovie(null)
              setSelectedSeats([])
              setFoodCart([])
            }}
          >
            Back to Movies
          </button>

          <button
            className="secondary-btn"
            onClick={() => window.print()}
          >
            Print Ticket
          </button>
        </section>
      )}

      {/* My Bookings */}
      <section className="my-bookings" id="my-bookings">
        <h2>My Bookings</h2>

        {bookings.length === 0 ? (
          <p>No bookings yet.</p>
        ) : (
          <div className="booking-list">
            {bookings.map(item => (
              <div className="booking-card" key={item.id}>

                <h3>{item.movie}</h3>

                <p>Ticket ID: {item.id}</p>
                <p>Date: {item.date}</p>
                <p>Showtime: {item.showtime}</p>
                <p>City: {item.city}</p>
                <p>Theatre: {item.theatre}</p>
                <p>Seats: {item.seats.join(", ")}</p>

                <h4>Food Orders</h4>

                {item.foodItems.length === 0 ? (
                  <p>No food ordered.</p>
                ) : (
                  item.foodItems.map(food => (
                    <p key={food.id}>
                      {food.emoji} {food.name} × {food.quantity}
                      {" = ₹"}{food.price * food.quantity}
                    </p>
                  ))
                )}

                <p>Ticket Total: ₹{item.ticketTotal}</p>
                <p>Food Total: ₹{item.foodTotal}</p>

                <p>
                  <strong>Grand Total: ₹{item.total}</strong>
                </p>

                <button
                  className="cancel-btn"
                  onClick={() => cancelBooking(item.id)}
                >
                  Cancel Booking
                </button>

              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <h2>🎬 IMovies</h2>
        <p>Enjoy Movies. Enjoy Moments.</p>
        <p>©️ 2026 IMovies. All Rights Reserved.</p>
      </footer>

    </div>
  )
}

export default App   