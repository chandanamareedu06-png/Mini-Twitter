
const db = require("../config/db");

// Create a new tweet
const createTweet = async (req, res) => {
    try {
        // 1. Get data from request body
        const { content } = req.body;
        const user_id = req.user.id;

        // 2. Validate input
        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Content is required"
            });
        }

        if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const tweetContent = content.trim();

        if (tweetContent.length > 280) {
            return res.status(400).json({
                success: false,
                message: "Tweet cannot exceed 280 characters"
            });
        }

        // 3. Check whether user exists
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

        // 4. Insert tweet into database
        const [result] = await db.query(
            "INSERT INTO tweets (content, user_id) VALUES (?, ?)",
            [tweetContent, user_id]
        );

        // 5. Return success response
        return res.status(201).json({
            success: true,
            message: "Tweet created successfully",
            data: {
                id: result.insertId,
                content: tweetContent,
                user_id: Number(user_id)
            }
        });

    } catch (error) {
        console.error("Create tweet error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create tweet"
        });
    }
};


// Get all tweets
const getAllTweets = async (req, res) => {
    try {
        const [tweets] = await db.query(`
            SELECT
                t.id,
                t.content,
                t.user_id,
                u.username,
                t.created_at,
                t.updated_at,
                COUNT(l.id) AS likes_count
            FROM tweets t
            JOIN users u ON t.user_id = u.id
            LEFT JOIN likes l ON t.id = l.tweet_id
            GROUP BY
                t.id,
                t.content,
                t.user_id,
                u.username,
                t.created_at,
                t.updated_at
            ORDER BY likes_count DESC, t.created_at DESC
        `);

        return res.status(200).json({
            success: true,
            count: tweets.length,
            data: tweets
        });

    } catch (error) {
        console.error("Get all tweets error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve tweets"
        });
    }
};

// Get a single tweet by ID
const getTweetById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        const [tweets] = await db.query(`
            SELECT
                t.id,
                t.content,
                t.user_id,
                u.username,
                t.created_at,
                t.updated_at
            FROM tweets t
            JOIN users u ON t.user_id = u.id
            WHERE t.id = ?
        `, [id]);

        if (tweets.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tweet not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: tweets[0]
        });

    } catch (error) {
        console.error("Get tweet by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve tweet"
        });
    }
};


const updateTweet = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const user_id = req.user.id;

        // Validate tweet ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        // Validate content
        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Content is required"
            });
        }

        const tweetContent = content.trim();

        if (tweetContent.length > 280) {
            return res.status(400).json({
                success: false,
                message: "Tweet cannot exceed 280 characters"
            });
        }

        // Check whether tweet exists
        const [tweets] = await db.query(
            "SELECT id, user_id FROM tweets WHERE id = ?",
            [id]
        );

        if (tweets.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tweet not found"
            });
        }

        // Check ownership
        if (tweets[0].user_id !== Number(user_id)) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this tweet"
            });
        }

        // Update tweet
        await db.query(
            "UPDATE tweets SET content = ? WHERE id = ?",
            [tweetContent, id]
        );

        return res.status(200).json({
            success: true,
            message: "Tweet updated successfully",
            data: {
                id: Number(id),
                content: tweetContent,
                user_id: Number(user_id)
            }
        });

    } catch (error) {
        console.error("Update tweet error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update tweet"
        });
    }
};


const deleteTweet = async (req, res) => {
    try {
        const { id } = req.params;
        //const { user_id } = req.body;
        const user_id = req.user.id;
        // Validate tweet ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        // Validate user ID
        if (!user_id || !Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid user_id is required"
            });
        }

        // Check whether tweet exists
        const [tweets] = await db.query(
            "SELECT id, user_id FROM tweets WHERE id = ?",
            [id]
        );

        if (tweets.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tweet not found"
            });
        }

        // Check ownership
        if (tweets[0].user_id !== Number(user_id)) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this tweet"
            });
        }

        // Delete tweet
        await db.query(
            "DELETE FROM tweets WHERE id = ?",
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Tweet deleted successfully"
        });

    } catch (error) {
        console.error("Delete tweet error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete tweet"
        });
    }
};

const getTweetsByUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Check whether the user exists
        const [users] = await db.query(
            "SELECT id FROM users WHERE id = ?",
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Retrieve all tweets created by this user
        const [tweets] = await db.query(
            `SELECT t.id, t.content, t.user_id, t.created_at,
                    t.updated_at,
                    COUNT(l.id) AS likes_count
             FROM tweets t
             LEFT JOIN likes l ON t.id = l.tweet_id
             WHERE t.user_id = ?
             GROUP BY t.id, t.content, t.user_id,
                      t.created_at, t.updated_at
             ORDER BY t.created_at DESC`,
            [id]
        );

        return res.status(200).json({
            success: true,
            user_id: Number(id),
            total_tweets: tweets.length,
            tweets
        });

    } catch (error) {
        console.error("Get tweets by user error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve user tweets"
        });
    }
};

module.exports = {
    createTweet,
    getAllTweets,
    getTweetById,
    updateTweet,
    deleteTweet,
    getTweetsByUser
};
