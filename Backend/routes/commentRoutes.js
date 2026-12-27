
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
    deleteComment
} = require("../controllers/commentController");

// Delete a comment (JWT protected)
router.delete("/:id", authenticateToken, deleteComment);

module.exports = router;
