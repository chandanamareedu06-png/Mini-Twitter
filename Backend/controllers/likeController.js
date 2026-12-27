
const db = require("../config/db");

// Like a tweet
const likeTweet = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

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


// Unlike a tweet
const unlikeTweet = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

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


// Get likes count (Public API)
const getLikesCount = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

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


const getUsersWhoLiked = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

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

        const [users] = await db.query(
            `SELECT u.id AS user_id, u.username
             FROM likes l
             JOIN users u ON l.user_id = u.id
             WHERE l.tweet_id = ?
             ORDER BY l.created_at DESC`,
            [id]
        );

        return res.status(200).json({
            success: true,
            tweet_id: Number(id),
            total_likes: users.length,
            users
        });

    } catch (error) {
        console.error("Get users who liked tweet error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve users who liked the tweet"
        });
    }
};

// Check like status
const checkLikeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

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

module.exports = {
    likeTweet,
    unlikeTweet,
    getLikesCount,
    checkLikeStatus,
    getUsersWhoLiked
};
