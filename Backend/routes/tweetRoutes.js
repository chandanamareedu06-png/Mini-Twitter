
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
    checkLikeStatus
} = require("../controllers/likeController");
router.post("/", createTweet);
router.get("/", getAllTweets);
router.get("/:id", getTweetById);
router.put("/:id", updateTweet);
router.delete("/:id", deleteTweet);
router.post("/:id/like", likeTweet);
router.delete("/:id/like", unlikeTweet);
router.get("/:id/likes", getLikesCount);
router.get("/:id/like-status", checkLikeStatus);
module.exports = router;
