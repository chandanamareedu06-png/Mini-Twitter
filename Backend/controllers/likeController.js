
const db = require("../config/db");

// Like a tweet
const likeTweet = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id } = req.body;

        // Validate tweet ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        // Validate user ID
        if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid user_id is required"
            });
        }

        // Check whether tweet exists
        const [tweets] = await db.query(
            "SELECT id FROM tweets WHERE id = ?",
            [id]
        );

        if (tweets.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tweet not found"
            });
        }

        // Check whether user exists
        const [users] = await db.query(
            "SELECT id FROM users WHERE id = ?",
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check whether user already liked this tweet
        const [existingLike] = await db.query(
            "SELECT id FROM likes WHERE user_id = ? AND tweet_id = ?",
            [user_id, id]
        );

        if (existingLike.length > 0) {
            return res.status(409).json({
                success: false,
                message: "You have already liked this tweet"
            });
        }

        // Insert like into database
        const [result] = await db.query(
            "INSERT INTO likes (user_id, tweet_id) VALUES (?, ?)",
            [user_id, id]
        );

        return res.status(201).json({
            success: true,
            message: "Tweet liked successfully",
            data: {
                id: result.insertId,
                user_id: Number(user_id),
                tweet_id: Number(id)
            }
        });

    } catch (error) {
        console.error("Like tweet error:", error);

        // Handle duplicate likes (including concurrent requests)
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "You have already liked this tweet"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to like tweet"
        });
    }
};

const unlikeTweet = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id } = req.body;

        // Validate tweet ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        // Validate user ID
        if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid user_id is required"
            });
        }

        // Check whether the tweet exists
        const [tweets] = await db.query(
            "SELECT id FROM tweets WHERE id = ?",
            [id]
        );

        if (tweets.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tweet not found"
            });
        }

        // Check whether the user exists
        const [users] = await db.query(
            "SELECT id FROM users WHERE id = ?",
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check whether the like exists
        const [existingLike] = await db.query(
            "SELECT id FROM likes WHERE user_id = ? AND tweet_id = ?",
            [user_id, id]
        );

        if (existingLike.length === 0) {
            return res.status(404).json({
                success: false,
                message: "You have not liked this tweet"
            });
        }

        // Delete the like
        await db.query(
            "DELETE FROM likes WHERE user_id = ? AND tweet_id = ?",
            [user_id, id]
        );

        return res.status(200).json({
            success: true,
            message: "Tweet unliked successfully"
        });

    } catch (error) {
        console.error("Unlike tweet error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to unlike tweet"
        });
    }
};

const getLikesCount = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate tweet ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        // Check whether tweet exists
        const [tweets] = await db.query(
            "SELECT id FROM tweets WHERE id = ?",
            [id]
        );

        if (tweets.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tweet not found"
            });
        }

        // Get likes count
        const [result] = await db.query(
            "SELECT COUNT(*) AS likes_count FROM likes WHERE tweet_id = ?",
            [id]
        );

        return res.status(200).json({
            success: true,
            tweet_id: Number(id),
            likes_count: result[0].likes_count
        });

    } catch (error) {
        console.error("Get likes count error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve likes count"
        });
    }
};

const checkLikeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id } = req.query;

        // Validate tweet ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        // Validate user ID
        if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid user_id is required"
            });
        }

        // Check whether tweet exists
        const [tweets] = await db.query(
            "SELECT id FROM tweets WHERE id = ?",
            [id]
        );

        if (tweets.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tweet not found"
            });
        }

        // Check whether user exists
        const [users] = await db.query(
            "SELECT id FROM users WHERE id = ?",
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check whether like exists
        const [likes] = await db.query(
            "SELECT id FROM likes WHERE user_id = ? AND tweet_id = ?",
            [user_id, id]
        );

        return res.status(200).json({
            success: true,
            tweet_id: Number(id),
            user_id: Number(user_id),
            is_liked: likes.length > 0
        });

    } catch (error) {
        console.error("Check like status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to check like status"
        });
    }
};

module.exports = { likeTweet,unlikeTweet, getLikesCount,checkLikeStatus};
