const User = require("../models/User")
const Message = require("../models/Message");
const pvtMessage=require("../models/pvtMessage")

User.hasMany(Message);
Message.belongsTo(User); 

User.hasMany(pvtMessage, {
    foreignKey: "senderId",
    as: "sentMessages"
});

pvtMessage.belongsTo(User, {
    foreignKey: "senderId",
    as: "sender"
});

User.hasMany(pvtMessage, {
    foreignKey: "receiverId",
    as: "receivedMessages"
});

pvtMessage.belongsTo(User, {
    foreignKey: "receiverId",
    as: "receiver"
});

module.exports= {
    User,
    Message,
    pvtMessage
}
    

    
