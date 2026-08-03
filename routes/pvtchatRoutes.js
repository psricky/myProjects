const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const privateChatController = require("../controllers/privatechatController");


router.get("/users", authMiddleware.authenticate, privateChatController.getUsers);

router.get("/messages/:receiverId", authMiddleware.authenticate, 
privateChatController.getPrivateMessages);

router.post("/message", authMiddleware.authenticate, privateChatController.sendPrivateMessage);


module.exports=router;