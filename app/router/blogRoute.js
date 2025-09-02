const express = require("express");
const blogController = require("../controller/blogController");
const authCheck = require("../middleware/authentication");
const upload = require("../helper/imageUpload");
const router = express.Router();

router.use(authCheck);
router.get("/", blogController.getDashboard);
router.get("/create", blogController.createBlogPage);
router.post("/create",upload.single("image"), blogController.create);
router.get("/view/:id", blogController.getBlog);
router.get("/edit/:id", blogController.editBlogPage);
router.put("/edit/:id",upload.single("image"), blogController.update);
router.delete("/delete/:id", blogController.deleteBlog);

module.exports = router;