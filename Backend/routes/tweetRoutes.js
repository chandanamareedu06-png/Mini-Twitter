
// const express = require("express");
// const router = express.Router();

// const {
//     createTweet,
//     getAllTweets,
//     getTweetById
// } = require("../controllers/tweetController");

// // Create tweet
// router.post("/", createTweet);

// // Get all tweets
// router.get("/", getAllTweets);

// // Get tweet by ID
// router.get("/:id", getTweetById);
//router.put("/:id", updateTweet);
// module.exports = router;

const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");

const {
    createTweet,
    getAllTweets,
    getTweetById,
    updateTweet,
    deleteTweet
} = require("../controllers/tweetController");

const {
    likeTweet,
    unlikeTweet,
    getLikesCount,
    checkLikeStatus,
    getUsersWhoLiked
} = require("../controllers/likeController");
const {
    addComment,
    getComments
} = require("../controllers/commentController");
router.post("/", authenticateToken, createTweet);

router.put("/:id", authenticateToken, updateTweet);

router.delete("/:id", authenticateToken, deleteTweet);
//router.post("/", createTweet);
router.get("/", getAllTweets);
router.get("/:id", getTweetById);
//router.put("/:id", updateTweet);
//router.delete("/:id", deleteTweet);
router.post("/:id/like", authenticateToken, likeTweet);

router.delete("/:id/like", authenticateToken, unlikeTweet);

router.get("/:id/likes", getLikesCount);

router.get("/:id/like-status", authenticateToken, checkLikeStatus);
// Add comment (JWT protected)
router.post("/:id/comments", authenticateToken, addComment);

// Get comments (Public)
router.get("/:id/comments", getComments);
router.get("/:id/likes/users", getUsersWhoLiked);
module.exports = router;
