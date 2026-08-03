const User = require("../models/User")
const pvtMessage=require("../models/pvtMessage");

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


    
