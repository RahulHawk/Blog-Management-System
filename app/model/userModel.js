const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const UserSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    profilePic: {
        type: String,
        default: null
    },
    role: {
        type: String,
        enum: ["admin","user"],
        default: "user"
    }
},{timestamps: true});

const User = mongoose.model("User", UserSchema);
module.exports = User;