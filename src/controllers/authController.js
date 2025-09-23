const User = require("../models/user");
require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const generateTokens = require('../utils/generateTokens');
const { sendToUsers, sendToUsers1 } = require('../utils/chat');
const { STATUS, REQUEST, METHOD } = require('../constants/chat');
const messageService = require('../services/messageService');


//signUp
exports.signUp = (req, res) => {
    const { email, password, username} = req.body;
    const avatar = req.file.filename;
    if (!email || !password || !username) {
        return res.status(400).json({ mes: "Please fill all the fields", status: "warning" });
    }
    User.findOne({ email: email }).then((user) => {
        if (user) {
            return res.status(401).json({ mes: "Email already exists", status: "info" });
        }
        bcrypt.hash(password, 10, (err, hash) => {
            
            const user = new User({
                email,
                username,
                password: hash,
                avatar:avatar
            });
            // console.log(user);
            user
                .save()
                .then(() =>
                    res.status(200).json({
                        mes: "Registered", status: "success"
                    })
                )
                .catch((err) => res.status(500).json({ mes: err.message, status: "error" }));
        });
    });
};

//signIn
exports.signIn = (req, res) => {
    const { email, password } = req.body;
    User.findOne({ email: email }).then((user) => {

        if (!user) {
            return res.status(400).json({ error: "user is not found", status: "error" });
        }
        
        bcrypt.compare(password, user.password, (err, result) => {
            if (!result) {
                return res.status(401).json({ error: "password incorrect", status: "warning" });

            }
            const Token = "Bearer " + generateTokens(user);
            const {_id, email, username,avatar,state} = user;

            return res.status(200).json({
                payload: {_id, email, username, avatar, state, Token},
                message: "Signed",
                status: "success"
            });
        });
    });
};


exports.ckeckAuth = async(req,res) => {
    try {
        // console.log(req.body);
        const {token} = req.body;
        const changeToken = token.replace("Bearer ","");
        const decoded = await jwt.decode(changeToken, {secret:process.env.SECRET});
        // console.log(decoded);
        if(!decoded) {
            return res.json("UnAuthorization");
        }
        const user = await User.findOne({_id: decoded.id});
        if(user.length === 0) {
            return res.json("UnAuthorization")
        }
        // const result = await updateOne({_id:user._id});
        // console.log(user);
        res.json({
            status:'success',
            data:{
                _id:String(user._id),
                username:user.username,
                email:user.email,
                avatar:user.avatar,
                state:user.state,
            }
        })
    } catch (error) {
        
    }
}
exports.updateState = async(socket, data) => {
    try {
        const user =await messageService.updateState(socket.user.id, data.state);
        const users =await User.find();
        socket.emit(`${REQUEST.AUTH}_${METHOD.UPDATE}`, STATUS.SUCCESS, user);
        // console.log(socket.socketList);
        sendToUsers1(socket.socketList, `${REQUEST.AUTH}_${METHOD.UPDATE}`, STATUS.ON, users);
    } catch (err) {
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, STATUS.FAILED, { ...data, message: err.message });
    }
}

exports.onRead = async(socket, data) => {
    try {
        const users =await User.find();
        socket.emit(`${REQUEST.AUTH}_${METHOD.READ}`, STATUS.SUCCESS, users);
        // console.log("2222", socket.user.id);
        // console.log("11111", socket.socketList);
        sendToUsers1(socket.socketList, users, `${REQUEST.AUTH}_${METHOD.READ}`, STATUS.ON, users);
    }
    catch(err) {
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.READ}`, STATUS.FAILED, { ...data, message: err.message });
    }
}