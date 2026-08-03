const express = require("express");

const router = express.Router();

const middleware = require("../middlewares/authMiddleware");

const groupController = require("../controllers/groupController");

router.post("/", middleware.authenticate, groupController.createGroup);

router.get("/", middleware.authenticate, groupController.getGroups);

router.get("/:groupId", middleware.authenticate, groupController.getGroup);

module.exports = router;