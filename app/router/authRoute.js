const express = require("express");
const authController = require("../controller/authController");
const upload = require("../helper/imageUpload");
const authCheck = require("../middleware/authentication");
const isAdmin = require("../middleware/authorization");
const router = express.Router();

router.get("/register", authController.registerPage);
router.post("/register", upload.single("profilePic"), authController.register);
router.get("/login", authController.loginPage);
router.post("/login", authController.login);
router.get("/profile", authCheck, authController.getProfile);
router.put("/profile", authCheck, upload.single("profilePic"), authController.updateProfile);
router.get("/users", authCheck, isAdmin, authController.getUsers);
router.delete("/users/:id", authCheck, isAdmin, authController.deleteUser);
router.get("/logout", authCheck, authController.logout);

module.exports = router;