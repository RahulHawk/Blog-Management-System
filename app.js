const express = require("express");
const dbCon = require("./app/config/dbCon");
require("dotenv").config();
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const methodOverRide = require("method-override");
const path = require("path");

const app = express();
dbCon();

app.use(session({
    cookie: { maxAge: 60000 },
    secret: "secret",
    resave: true,
    saveUninitialized: true
}));
app.use(cookieParser());
app.use(flash());
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/", express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(methodOverRide("_method"));
app.use((req, res, next) => {
    res.locals.user = req.user || null;
    next();
});

app.use("/", require("./app/router/authRoute"));
app.use("/blog", require("./app/router/blogRoute"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});