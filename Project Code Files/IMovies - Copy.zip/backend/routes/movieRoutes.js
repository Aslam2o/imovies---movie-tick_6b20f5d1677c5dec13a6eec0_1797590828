const express = require('express');
const router = express.Router();
console.log("movie routes loaded successfully !");

const Movie = require('../models/Movie');
// Add or update multiple movies at once
router.post('/bulk', async (req, res) => {
    try {
        const movies = req.body;

        if (!Array.isArray(movies)) {
            return res.status(400).json({
                message: 'Please send an array of movies'
            });
        }

        const operations = movies.map(movie => ({
            updateOne: {
                filter: { name: movie.name },
                update: { $set: movie },
                upsert: true
            }
        }));

        const result = await Movie.bulkWrite(operations);

        res.json({
            message: 'Movies added or updated successfully!',
            result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
// GET all movies
router.get('/', async (req, res) => {
    try {
        const movies = await Movie.find();
        res.json(movies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST a new movie
router.post('/', async (req, res) => {
    console.log("post movie route reached!");
    try {
        const movie = new Movie(req.body);
        const savedMovie = await movie.save();

        res.status(201).json({
            message: 'Movie added successfully!',
            movie: savedMovie
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;