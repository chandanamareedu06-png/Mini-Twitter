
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

router.post("/", createTweet);
router.get("/", getAllTweets);
router.get("/:id", getTweetById);
router.put("/:id", updateTweet);
router.delete("/:id", deleteTweet);

module.exports = router;
