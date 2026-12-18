const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    genre: {
        type: String,
        required: true
    },
    language: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Now Showing', 'Upcoming'],
        default: 'Upcoming'
    }
});

module.exports = mongoose.model('Movie', movieSchema);