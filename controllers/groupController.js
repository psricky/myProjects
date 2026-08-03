const Group = require("../models/group");
const GroupMember = require("../models/groupMember");
const sequelize = require("../config/db");
const User = require("../models/User");

exports.createGroup = async (req, res) => {

    const transaction = await sequelize.transaction();

    try {

        const { name, members } = req.body;

        if (!name || name.trim() === "") {

            await transaction.rollback();

            return res.status(400).json({
                success: false,
                message: "Group name is required"
            });

        }

        const group = await Group.create({

            name,

            createdBy: req.user.id

        }, { transaction });

        // Creator automatically becomes a member
        const groupMembers = [];

        // Add creator
        groupMembers.push({

            UserId: req.user.id,

            GroupId: group.id

        });

        // Add selected members
        if (members && members.length > 0) {

            members.forEach((memberId) => {

                if (memberId != req.user.id) {

                    groupMembers.push({

                        UserId: memberId,

                        GroupId: group.id

                    });

                }

            });

        }

        await GroupMember.bulkCreate(groupMembers, { transaction });

        await transaction.commit();

        res.status(201).json({

            success: true,

            message: "Group created successfully",

            group

        });

    }

    catch (err) {

        await transaction.rollback();

        console.log(err);

        res.status(500).json({

            success: false,

            message: "Something went wrong"

        });

    }

};

exports.getGroups = async (req, res) => {

    try {

        const groups = await req.user.getGroups({

            attributes: ["id", "name"],

            order: [["createdAt", "DESC"]]

        });

        res.status(200).json({

            success: true,

            groups

        });

    }

    catch (err) {

        console.log(err);

        res.status(500).json({

            success: false,

            message: "Something went wrong"

        });

    }

};

exports.getGroup = async (req, res) => {

    try {

        const group = await Group.findByPk(

            req.params.groupId,

            {

                attributes: ["id", "name"],

                include: [

                    {

                        model: User,

                        attributes: ["id", "name"],

                        through: {

                            attributes: []

                        }

                    }

                ]

            }

        );

        if (!group) {

            return res.status(404).json({

                success: false,

                message: "Group not found"

            });

        }

        res.status(200).json({

            success: true,

            group

        });

    }

    catch (err) {

        console.log(err);

        res.status(500).json({

            success: false,

            message: "Something went wrong"

        });

    }

};

