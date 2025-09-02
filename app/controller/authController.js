const User = require("../model/userModel");
const jwt = require("jsonwebtoken");
const { comparePassword, HashedPassword } = require("../middleware/password");
const fs = require("fs");
const path = require("path");

class AuthController {
    async registerPage(req, res) {
        try {
            return res.render("register");
        } catch (error) {
            console.log(error);
        }
    }

    async register(req, res) {
        try {
            const { name, email, password } = req.body;
            if (!name || !email || !password) {
                req.flash("error", "All fields are required");
                res.redirect("/register");
            }
            const profilePic = req.file ? `/uploads/${req.file.filename}` : null;
            const hashedPassword = await HashedPassword(password);
            const user = new User({
                name,
                email,
                password: hashedPassword,
                profilePic
            });
            await user.save();
            req.flash("success", "User registered successfully");
            res.redirect("/login");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/register");
        }
    }

    async loginPage(req, res) {
        try {
            return res.render("login");
        } catch (error) {
            console.log(error);
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                req.flash("error", "All fields are required");
                res.redirect("/login");
            }
            const exisingUser = await User.findOne({ email });
            if (!exisingUser) {
                req.flash("error", "User not found");
                res.redirect("/login");
            }
            const isPasswordMatch = await comparePassword(password, exisingUser.password);
            if (!isPasswordMatch) {
                req.flash("error", "Incorrect password");
                res.redirect("/login");
            }
            const token = jwt.sign({
                id: exisingUser._id,
                role: exisingUser.role,
                name: exisingUser.name
            }, process.env.JWT_SECRET, { expiresIn: "1h" });

            res.cookie("token", token, {
                httpOnly: true,
                secure: true,
                sameSite: "strict",
                maxAge: 3600000
            });

            req.flash("success", "User logged in successfully");
            res.redirect("/blog");

        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/login");
        }
    }

    async getProfile(req, res) {
        try {
            const user = await User.findById(req.user.id).select("-password");
            return res.render("profile", { user });
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/login");
        }
    }

    async updateProfile(req, res) {
        try {
            const user = await User.findById(req.user.id);
            user.name = req.body.name;
            user.email = req.body.email;
            if (req.file) {
                if (user.profilePic) {
                    const oldImgPath = path.join(__dirname, "../../uploads/", path.basename(user.profilePic));
                    if (fs.existsSync(oldImgPath)) fs.unlinkSync(oldImgPath);
                }
                user.profilePic = `/uploads/${req.file.filename}`;
            }
            await user.save();
            req.flash("success", "User profile updated successfully");
            res.redirect("/profile");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

    async getUsers(req, res) {
        try {
            const users = await User.find().select("-password");
            return res.render("users", { users });
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

    async deleteUser(req, res) {
        try {
            const { id } = req.params;

            const user = await User.findById(id);
            if (!user) {
                req.flash("error", "User not found");
                res.redirect("/users");
            }
            if (user.profilePic) {
                const oldImgPath = path.join(__dirname, "../../uploads/", path.basename(user.profilePic));
                if (fs.existsSync(oldImgPath)) fs.unlinkSync(oldImgPath);
            }
            await User.findByIdAndDelete(id);
            req.flash("success", "User deleted successfully");
            res.redirect("/users");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

    async logout(req, res) {
        try {
            res.clearCookie("token");
            req.flash("success", "Logged out successfully");
            res.redirect("/login");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

}

module.exports = new AuthController();