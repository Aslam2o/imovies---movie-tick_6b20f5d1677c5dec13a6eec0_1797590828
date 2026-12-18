const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const movieRoutes = require('./routes/movieRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.send('IMOVIES NEW SERVER');
});

// Test POST route
app.post('/test', (req, res) => {
    res.send('POST ROUTE WORKING');
});

// Movie API
app.use('/api/movies', movieRoutes);

// Start server
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connected successfully!');

        app.listen(5000, () => {
            console.log('IMovies server running on port 5000');
        });

    } catch (error) {
        console.log('MongoDB connection error:', error.message);
    }
}
const bookingRoutes = require("./routes/bookingRoutes")

app.use("/api/bookings", bookingRoutes)

startServer();