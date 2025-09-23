const mongoose = require("mongoose");

const messageSchema = mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            required: true,
        },
        channel: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "channels",
            required: true,
        },
        receivers: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: "users",
        },
        message: {
            type: String,
        },

        emoticons: [
            {
                creator: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "users",
                },
                code: {
                    type: String
                }
            }
        ],
        isPined: {
            type: Boolean,
            default: false
        },
        isdraft: {
            type: Boolean,
            default: false
        },
        uploadfiles: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: 'files',
            default: []
        },
        mention: {
            type:[mongoose.Schema.Types.ObjectId],
            ref:"users"
        },
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "messages",
            default: null
        },
        childCount: {type:Number, default:false}
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("messages", messageSchema);
