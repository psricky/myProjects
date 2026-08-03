const {Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const pvtMessage = sequelize.define("pvtMessage", {

    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    message: {
        type: DataTypes.TEXT,
        allowNull: false
    },

});

module.exports = pvtMessage;