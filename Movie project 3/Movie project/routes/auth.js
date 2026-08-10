const express = require('express');
const router = express.Router();
const User = require('../models/User');


// 1. GET: Render Registration Form
router.get('/register', (req, res) => {
    res.render('auth/register', { 
        errors: null, 
        user: {} 
    });
});


// 2. POST: Process User Registration
router.post('/register', async (req, res) => {

    const { username, email, password } = req.body;
    let errors = [];


    if (!username) {
        errors.push('Username is required.');
    }

    if (!email) {
        errors.push('Email is required.');
    }

    if (!password || password.length < 6) {
        errors.push('Password must be at least 6 characters.');
    }


    if (errors.length > 0) {
        return res.render('auth/register', {
            errors,
            user: req.body
        });
    }


    try {

        // Check if user already exists
        const existingUser = await User.findOne({
            email
        });


        if (existingUser) {
            return res.render('auth/register', {
                errors: ['Email is already registered.'],
                user: req.body
            });
        }


        // Create new user
        // Password will be hashed by User.js pre-save middleware
        const newUser = new User({
            username,
            email,
            password
        });


        await newUser.save();


        res.redirect('/auth/login');


    } catch (err) {

        res.render('auth/register', {
            errors: [err.message],
            user: req.body
        });

    }

});



// 3. GET: Render Login Form
router.get('/login', (req, res) => {

    res.render('auth/login', {
        errors: null
    });

});



// 4. POST: Process Login
router.post('/login', async (req, res) => {

    const { email, password } = req.body;


    try {

        const user = await User.findOne({
            email
        });


        if (!user) {

            return res.render('auth/login', {
                errors: ['Invalid email or password.']
            });

        }



        // Compare password using User.js method
        const isMatch = await user.comparePassword(password);



        if (!isMatch) {

            return res.render('auth/login', {
                errors: ['Invalid email or password.']
            });

        }



        // Save session data
        req.session.userId = user._id;
        req.session.username = user.username;



        res.redirect('/movies/add');


    } catch (err) {

        res.render('auth/login', {
            errors: ['An error occurred. Please try again.']
        });

    }

});



// 5. Logout
router.get('/logout', (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            console.log(err);
        }

        res.clearCookie('connect.sid');
        res.redirect('/auth/login');

    });

});


module.exports = router;