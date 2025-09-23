const messageService = require('../services/messageService');
const channelService = require('../services/channelService');
const { sendToUsers } = require('../utils/chat');
const { STATUS, REQUEST, METHOD } = require('../constants/chat');

exports.updateState = async(socket, data) => {
    try {
        // console.log(data, "data------------------")
        const user =await messageService.updateState(data._id, data.state);
        // console.log('111111111111111111111111', socket.id);
        // console.log('111111', data);
        // console.log(user);
        socket.emit(`${REQUEST.AUTH}_${METHOD.UPDATE}`, STATUS.SUCCESS, user);
        sendToUsers(socket.socketList, channel.members, `${REQUEST.AUTH}_${METHOD.UPDATE}`, STATUS.ON, user);
        
    } catch (err) {
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, STATUS.FAILED, { ...data, message: err.message });
    }
}

exports.updatePinned = async(socket, data) => {
    try {
        // console.log(data);
        const message = await messageService.updatepinned(socket.user.id, data._id, data.isPined);
        const channel = await channelService.readOne(message.channel);

        console.log(message);

        // sendToUsers(socket.socketList, channel.members, `${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`, STATUS.ON, message);
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`, STATUS.SUCCESS, message);
    } catch (error) {
        
    }
}



exports.create = async (socket, data) => {
    try {
        let message = {};
        if (data.files) message = await messageService.create({ sender: socket.user.id, ...data, uploadfiles: { file: data.files, user: socket.user.id } });
        else {
            message = await messageService.create({ sender: socket.user.id, ...data });
        }
        
        const channel = await channelService.readOne(message.channel);
        // console.log(message, '2222222222222222222222222');
        sendToUsers(socket.socketList, channel.members, `${REQUEST.MESSAGE}_${METHOD.CREATE}`, STATUS.ON, message);
        if (data.parent) {
            sendToUsers(socket.socketList, channel.members, `${REQUEST.MESSAGE}_${METHOD.UPDATE}`, STATUS.ON, await messageService.readOne(data.parent));
        }
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.CREATE}`, STATUS.SUCCESS, data);
    } catch (err) {
        console.error(err);
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.CREATE}`, STATUS.FAILED, { ...data, message: err.message });
    }
}

exports.read = async (socket, data) => {
    try {
        const messages = await messageService.read(data);
        // console.log(messages, '11111111111111111');
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.READ}`, STATUS.ON, { ...data, messages });
    } catch (err) {
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.READ}`, STATUS.FAILED, { ...data, message: err.message });
    }
}

exports.update = async (socket, data) => {
    try {
        // console.log(data);
        const message = await messageService.update(socket.user.id, data.id, data.message);
        const channel = await channelService.readOne(message.channel);
        sendToUsers(socket.socketList, channel.members, `${REQUEST.MESSAGE}_${METHOD.UPDATE}`, STATUS.ON, message);
        // console.log(data);
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, STATUS.SUCCESS, data);
    } catch (err) {
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, STATUS.FAILED, { ...data, message: err.message });
    }
}


exports.delete = async (socket, data) => {
    try {
        const message = await messageService.delete(socket.user.id, data.id);
        const channel = await channelService.readOne(message.channel);
        sendToUsers(socket.socketList, channel.members, `${REQUEST.MESSAGE}_${METHOD.DELETE}`, STATUS.ON, data);
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.DELETE}`, STATUS.SUCCESS, data);
    } catch (err) {
        socket.emit(`${REQUEST.MESSAGE}_${METHOD.DELETE}`, STATUS.FAILED, { ...data, message: err.message });
    }
}

exports.emoticon = async (socket, data) => {
    try {
        const message = await messageService.emoticon(data.messageId, { creator: socket.user.id, code: data.emoticonId });
        const channel = await channelService.readOne(message.channel);
        sendToUsers(socket.socketList, channel.members, `${REQUEST.MESSAGE}_${METHOD.UPDATE}`, STATUS.ON, message);
        socket.emit(REQUEST.EMOTICON, STATUS.SUCCESS, data);
    } catch (err) {
        socket.emit(REQUEST.EMOTICON, STATUS.FAILED, { ...data, message: err.message });
    }
}

exports.typing = async (socket, data) => {
    try {
        const channel = await channelService.readOne(data.channelId);
        sendToUsers(socket.socketList, channel.members, REQUEST.TYPING, STATUS.ON, { ...data, user: socket.user.id });
        socket.emit(REQUEST.TYPING, STATUS.SUCCESS, data);
    } catch (err) {
        socket.emit(REQUEST.TYPING, STATUS.FAILED, { ...data, message: err.message });
    }
}