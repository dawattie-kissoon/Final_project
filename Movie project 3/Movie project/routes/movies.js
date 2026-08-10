const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');


// Middleware to check if user is logged in
function ensureAuthenticated(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }

    res.redirect('/auth/login');
}


// Middleware to check movie owner
async function ensureMovieOwner(req, res, next) {
    try {
        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).send('Movie not found');
        }

        if (movie.postedBy && movie.postedBy.toString() === req.session.userId.toString()) {
            return next();
        }

        res.status(403).send('Unauthorized');

    } catch (err) {
        res.status(500).send('Server Error');
    }
}


// GET: Display all movies
router.get('/', async (req, res) => {

    try {
        const movies = await Movie.find();

        res.render('movies/index', { movies });

    } catch (err) {
        res.status(500).send('Server Error');
    }

});



// GET: Add Movie Page
router.get('/add', ensureAuthenticated, (req, res) => {

    res.render('movies/add', {
        errors: null,
        movie: {}
    });

});



// POST: Add Movie
router.post('/add', ensureAuthenticated, async (req, res) => {

    const { name, description, year, genres, rating, poster } = req.body;

    let errors = [];


    if (!name) {
        errors.push('Movie name is required.');
    }

    if (!year || isNaN(year)) {
        errors.push('A valid year is required.');
    }


    if (errors.length > 0) {

        return res.render('movies/add', {
            errors,
            movie: req.body
        });

    }


    try {

        const newMovie = new Movie({

            name,
            description,
            year,
            genres: genres ? genres.split(',').map(g => g.trim()) : [],
            rating,
            poster,
            postedBy: req.session.userId

        });


        await newMovie.save();


        res.redirect('/movies/' + newMovie._id);


    } catch (err) {

        res.render('movies/add', {
            errors: [err.message],
            movie: req.body
        });

    }

});



// GET: Movie Details
router.get('/:id', async (req, res) => {

    try {

        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).send('Movie not found');
        }


        res.render('movies/details', {
            movie
        });


    } catch (err) {

        res.status(500).send('Server Error');

    }

});



// GET: Edit Movie Page
router.get('/:id/edit', ensureAuthenticated, ensureMovieOwner, async (req, res) => {

    try {

        const movie = await Movie.findById(req.params.id);

        res.render('movies/edit', {
            movie,
            errors: null
        });


    } catch (err) {

        res.status(500).send('Server Error');

    }

});



// POST: Update Movie
router.post('/:id/edit', ensureAuthenticated, ensureMovieOwner, async (req, res) => {

    const { name, description, year, genres, rating, poster } = req.body;


    try {

        await Movie.findByIdAndUpdate(req.params.id, {

            name,
            description,
            year,
            genres: genres ? genres.split(',').map(g => g.trim()) : [],
            rating

        });


        res.redirect('/movies/' + req.params.id);


    } catch (err) {

        res.render('movies/edit', {
            movie: req.body,
            errors: [err.message]
        });

    }

});



// DELETE Movie
router.post('/:id/delete', ensureAuthenticated, ensureMovieOwner, async (req, res) => {

    try {

        await Movie.findByIdAndDelete(req.params.id);

        res.redirect('/movies');


    } catch (err) {

        res.status(500).send('Could not delete movie');

    }

});


module.exports = router;
