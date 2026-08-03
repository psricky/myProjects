const User = require("../models/User");
const { Op } = require("sequelize");
const PrivateMessage = require("../models/pvtMessage");

const getUsers = async (req, res) => {

    try {

        const users = await User.findAll({

            where: {

                id: {

                    [Op.ne]: req.user.id

                }

            },

            attributes: ["id", "name"]

        });

        res.status(200).json({

            success: true,

            users

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

};

const getPrivateMessages = async (req, res) => {

    try {

        const senderId = req.user.id;

        const receiverId = Number(req.params.receiverId);

        // Validate receiverId
        if (isNaN(receiverId)) {

            return res.status(400).json({

                success: false,
                message: "Invalid receiver ID"

            });

        }

        const messages = await PrivateMessage.findAll({

            where: {

                [Op.or]: [

                    {

                        senderId,

                        receiverId

                    },

                    {

                        senderId: receiverId,

                        receiverId: senderId

                    }

                ]

            },

            include: [

                {

                    model: User,

                    as: "sender",

                    attributes: [

                        "id",

                        "name"

                    ]

                }

            ],

            order: [

                ["createdAt", "ASC"]

            ]

        });

        return res.status(200).json({

            success: true,

            messages

        });

    }

    catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

function getPrivateRoomId(user1, user2) {

    return `private-${Math.min(user1, user2)}-${Math.max(user1, user2)}`;

}

const sendPrivateMessage = async (req, res) => {

    try {

        const io = req.app.get("io");

        const {

            receiverId,

            message

        } = req.body;

        const senderId = req.user.id;

        // Validate

        if (!message || !message.trim()) {

            return res.status(400).json({

                success: false,

                message: "Message is required"

            });

        }

        if (senderId === Number(receiverId)) {

            return res.status(400).json({

                success: false,

                message: "Cannot send message to yourself"

            });

        }

        // Find Receiver

        const receiver = await User.findByPk(receiverId);

        if (!receiver) {

            return res.status(404).json({

                success: false,

                message: "Receiver not found"

            });

        }

        // Save Database

        const newMessage = await PrivateMessage.create({

            senderId,

            receiverId,

            message

        });

        // Load Sender

        const savedMessage = await PrivateMessage.findByPk(

            newMessage.id,

            {

                include: [

                    {

                        model: User,

                        as: "sender",

                        attributes: [

                            "id",

                            "name"

                        ]

                    }

                ]

            }

        );

        // Create Room

        const roomId = getPrivateRoomId(

            senderId,

            Number(receiverId)

        );

        // Emit

        io.to(roomId).emit(

            "private-message",

            savedMessage

        );

        return res.status(201).json({

            success: true,

            message: "Message sent successfully",

            data: savedMessage

        });

    }

    catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};



module.exports = {

    getUsers,
    getPrivateMessages,
    sendPrivateMessage

};
