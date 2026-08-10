const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Movie name is required'],
    trim: true
  },

  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },

  year: {
    type: Number,
    required: [true, 'Release year is required'],
    min: [1888, 'Year must be valid']
  },

  genres: {
    type: [String],
    required: [true, 'At least one genre is required']
  },

  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [0, 'Rating cannot be less than 0'],
    max: [10, 'Rating cannot be more than 10']
  },

  poster: {
    type: String,
    required: false
  },

  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Movie', movieSchema);