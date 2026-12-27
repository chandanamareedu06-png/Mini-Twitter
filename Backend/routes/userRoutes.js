
const express = require("express");
const router = express.Router();

const {
    registerUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    loginUser
} = require("../controllers/userController");
const { getTweetsByUser } = require("../controllers/tweetController");
router.post("/register", registerUser);

router.get("/", getAllUsers);

router.get("/:id/tweets", getTweetsByUser);

router.get("/:id", getUserById);

router.put("/:id", updateUser);

router.delete("/:id", deleteUser);
router.post("/login", loginUser);

module.exports = router;
