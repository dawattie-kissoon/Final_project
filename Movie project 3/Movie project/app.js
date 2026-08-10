const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const path = require("path");

const app = express();


// Connect MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/movieproject")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));


// Pug setup
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));


// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));


// Session
app.use(session({
    secret: "movieprojectsecret",
    resave: false,
    saveUninitialized: false
}));


// Routes
const authRoutes = require("./routes/auth");
const movieRoutes = require("./routes/movies");


app.use("/auth", authRoutes);

app.use("/movies", movieRoutes);


// Home page
app.get("/", (req, res) => {
    res.redirect("/movies");
});


// Server
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});