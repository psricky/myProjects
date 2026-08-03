const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const privateChatController = require("../controllers/privateChatController");

router.get("/users", authMiddleware.authenticate, privateChatController.getUsers);

router.get("/messages/:receiverId", authMiddleware.authenticate, 
privateChatController.getConversation);

module.exports = router;