const { model } = require('mongoose');

const Message = model('messages');
const User = model('users');

exports.create = async (createMessageDto) => {
    const message = new Message(createMessageDto);
    await message.save();
    return message.populate(['mention', 'uploadfiles']);
}

exports.read = async (data) => {
    const messages = await Message.find(data).populate(['mention',  'uploadfiles']);
    if (data.parent == null) {
        const children = await Message.find().in('parent', messages.map(message => message.id)).populate(['mention']);
        return messages.map((message) => {
            const childCount = children.filter(child => child.parent == message.id).length;
            message.childCount = childCount;
            return message;
        });
    }
    return messages;
}

exports.readOne = async (id) => {
    const message = await Message.findById(id).populate(['mention',  'uploadfiles']);
    if (!message)
        throw new Error('Not found message');
    const childCount = await Message.countDocuments({ parent: id });
    message.childCount = childCount;
    return message;
}

exports.update = async (userId, id, updateMessageDto) => {
    const message = await Message.findById(id);
    if (!message)
        throw new Error('Not found message');
    if (message.sender != userId)
        throw new Error('User has no permission to update this message');
    // console.log(id, updateMessageDto);
    await Message.findByIdAndUpdate(id, updateMessageDto)
    return this.readOne(id);
}
exports.updatepinned = async (userId, id, updatePined) => {
    const message = await Message.findById(id);

    if (!message)
        throw new Error('Not found message');
    // console.log(userId, message.sender);
    // if (message.sender !== userId)
    //     throw new Error('User has no permission to update this message');
    await Message.updateOne({_id:id}, {isPined:updatePined})
    return this.readOne(id);
}
exports.updateState = async(id, updateStateDto) => {
    const user = await User.find({_id:id});
    
    if(!user) {
        throw new Error('Not Found User');
    }
    await User.updateOne({_id:id}, {state:updateStateDto});
    const user1 = await User.findOne({_id:id});
    return user1;
}

exports.delete = async (userId, id) => {
    const message = await Message.findById(id);
    if (!message)
        throw new Error('Not found message');
    if (message.sender != userId)
        throw new Error('User has no permission to update this message');
    return Message.findByIdAndDelete(id);
}

exports.emoticon = async (id, createEmoticonDto) => {
    const message = await Message.findById(id);
    const emoticons = message.emoticons;
    let updatedEmoticons;
    if (emoticons.some(emoticon => emoticon.creator == createEmoticonDto.creator && emoticon.code == createEmoticonDto.code)) {
        updatedEmoticons = emoticons.filter((emoticon) => !(emoticon.creator == createEmoticonDto.creator && emoticon.code == createEmoticonDto.code));
    } else {
        updatedEmoticons = [...emoticons, createEmoticonDto];
    }
    await Message.findByIdAndUpdate(id, {
        emoticons: updatedEmoticons,
    });
    return this.readOne(id);
}