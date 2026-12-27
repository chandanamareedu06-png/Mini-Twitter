
const db = require("../config/db");

// Add a comment to a tweet
const addComment = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;
        const { content } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required"
            });
        }

        const commentContent = content.trim();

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
            "INSERT INTO comments (content, user_id, tweet_id) VALUES (?, ?, ?)",
            [commentContent, user_id, id]
        );

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            data: {
                id: result.insertId,
                content: commentContent,
                user_id: Number(user_id),
                tweet_id: Number(id)
            }
        });

    } catch (error) {
        console.error("Add comment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add comment"
        });
    }
};


// Get all comments of a tweet (Public API)
const getComments = async (req, res) => {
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

        const [comments] = await db.query(`
            SELECT
                c.id,
                c.content,
                c.user_id,
                u.username,
                c.tweet_id,
                c.created_at
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.tweet_id = ?
            ORDER BY c.created_at ASC
        `, [id]);

        return res.status(200).json({
            success: true,
            tweet_id: Number(id),
            count: comments.length,
            data: comments
        });

    } catch (error) {
        console.error("Get comments error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve comments"
        });
    }
};


// Delete a comment (JWT protected)
const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        const [comments] = await db.query(
            "SELECT id, user_id FROM comments WHERE id = ?",
            [id]
        );

        if (comments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (comments[0].user_id !== Number(user_id)) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this comment"
            });
        }

        await db.query(
            "DELETE FROM comments WHERE id = ?",
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });

    } catch (error) {
        console.error("Delete comment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete comment"
        });
    }
};

module.exports = { addComment, getComments, deleteComment };
