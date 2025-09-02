const Blog = require("../model/blogModel");
const fs = require("fs");
const path = require("path");

class BlogController {
    async getDashboard(req, res) {
        try {
            const blogs = await Blog.find({ isDeleted: false }).populate("author", "name").sort({ createdAt: -1 });
            return res.render("blog", { blogs, user: req.user });
        } catch (error) {
            console.log(error);
        }
    }

    async createBlogPage(req, res) {
        try {
            return res.render("blog/create");
        } catch (error) {
            console.log(error);
        }
    }

    async create(req, res) {
        try {
            const { title, content } = req.body;
            if (!title || !content) {
                req.flash("error", "All fields are required");
                res.redirect("/blog/create");
            }
            const image = req.file ? `/uploads/${req.file.filename}` : null;
            await new Blog({
                title,
                content,
                image,
                author: req.user.id
            }).save();
            req.flash("success", "Blog created successfully");
            res.redirect("/blog");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

    async getBlog(req, res) {
        try {
            const blog = await Blog.findById(req.params.id).populate("author");
            if (!blog || blog.isDeleted) {
                req.flash("error", "Blog not found");
                res.redirect("/blog");
            }
            return res.render("blog/view", { blog });
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

    async editBlogPage(req, res) {
        try {
            const blog = await Blog.findById(req.params.id).populate("author");
            if (!blog || blog.isDeleted) {
                req.flash("error", "Blog not found");
                res.redirect("/");
            }
            return res.render("blog/edit", { blog });
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

    async update(req, res) {
        try {
            const blog = await Blog.findById(req.params.id);
            if (!blog || blog.isDeleted) {
                req.flash("error", "Blog not found");
                res.redirect("/blog");
            }

            if (blog.author.toString() !== req.user.id && req.user.role !== "admin") {
                req.flash("error", "Unauthorized");
                res.redirect("/blog");
            }
            blog.title = req.body.title;
            blog.content = req.body.content;
            if (req.file) {
                if (blog.image) {
                    const oldImgPath = path.join(__dirname, "../../uploads/", path.basename(blog.image));
                    if (fs.existsSync(oldImgPath)) fs.unlinkSync(oldImgPath);
                }
                blog.image = `/uploads/${req.file.filename}`;
            }
            await blog.save();
            req.flash("success", "Blog updated successfully");
            res.redirect("/blog");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }

    async deleteBlog(req, res) {
        try {
            const blog = await Blog.findById(req.params.id);
            if (!blog) {
                req.flash("error", "Blog not found");
                res.redirect("/blog");
            }

            if (req.user.role === "admin") {
                if (blog.image) {
                    const oldImgPath = path.join(__dirname, "../../uploads/", path.basename(blog.image));
                    if (fs.existsSync(oldImgPath)) { fs.unlinkSync(oldImgPath); }
                }
                await Blog.findByIdAndDelete(req.params.id);
            } else if (blog.author.toString() === req.user.id) {
                blog.isDeleted = true;
                await blog.save();
            } else {
                req.flash("error", "Unauthorized");
                res.redirect("/blog");
            }
            req.flash("success", "Blog deleted successfully");
            res.redirect("/blog");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong");
            res.redirect("/blog");
        }
    }
}

module.exports = new BlogController();