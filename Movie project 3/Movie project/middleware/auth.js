const Movie = require('../models/movies');


// Check if user is logged in
function ensureAuthenticated(req, res, next) {

    if (req.session && req.session.userId) {
        return next();
    }

    res.redirect('/auth/login');
}


// Check if user owns the movie
async function ensureMovieOwner(req, res, next) {

    try {

        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).send("Movie not found");
        }


        if (movie.postedBy.toString() === req.session.userId.toString()) {
            return next();
        }


        res.status(403).send("You are not allowed to edit/delete this movie");


    } catch(error) {

        console.log(error);
        res.status(500).send("Server Error");

    }

}


module.exports = {
    ensureAuthenticated,
    ensureMovieOwner
};