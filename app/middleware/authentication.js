const jwt = require("jsonwebtoken");

const authCheck = (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token && req.headers.authorization) {
            token = req.headers.authorization.split(" ")[1];
        }
        if (!token && req.headers["x-access-token"]) {
            token = req.headers["x-access-token"];
        }
        if (!token) {
            throw new Error("Authentication failed: No token provided")
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.log(error);
        req.flash("error", "Authentication failed");
        res.redirect("/login");
    }
};

module.exports = authCheck;