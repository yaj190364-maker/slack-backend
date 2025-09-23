const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            required: true,
        },
        avatar: {
            type:String
        },
        state: {
            type:String,
            default: "offline"
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("users", userSchema);
