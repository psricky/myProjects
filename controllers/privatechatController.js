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

const getConversation = async (req, res) => {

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

        // Check whether receiver exists
        const receiver = await User.findByPk(receiverId);

        if (!receiver) {

            return res.status(404).json({

                success: false,
                message: "User not found"

            });

        }

        if (receiverId === senderId) {

            return res.status(400).json({

                success: false,
                message: "You cannot start a private conversation with yourself."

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
                    attributes: ["id", "name"]

                }

            ],

            order: [["createdAt", "ASC"]]

        });

        res.status(200).json({

            success: true,
            messages

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,
            message: err.message

        });

    }

};

module.exports = {

    getUsers,
    getConversation

};
