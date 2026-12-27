
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
// Register a new user
const registerUser = async (req, res) => {
    try {
        // 1. Get data from request body
        const { username, email, password } = req.body;

        // 2. Validate input
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanUsername || !cleanEmail || !password.trim()) {
            return res.status(400).json({
                success: false,
                message: "Fields cannot be empty"
            });
        }

        if (cleanUsername.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Username cannot exceed 50 characters"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        // 3. Check whether email already exists
        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // 4. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Insert user into database
        const [result] = await db.query(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            [cleanUsername, cleanEmail, hashedPassword]
        );

        // 6. Send success response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                id: result.insertId,
                username: cleanUsername,
                email: cleanEmail
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        // Handle duplicate email even if simultaneous requests occur
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

//module.exports = { registerUser };

const getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query(
            "SELECT id, username, email, created_at FROM users"
        );

        return res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve users"
        });
    }
};



const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate user ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Get user details
        const [users] = await db.query(
            "SELECT id, username, email, created_at FROM users WHERE id = ?",
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Get user's tweets and their individual like counts
        const [tweets] = await db.query(`
            SELECT
                t.id,
                t.content,
                t.created_at,
                COUNT(l.id) AS likes_count
            FROM tweets t
            LEFT JOIN likes l ON t.id = l.tweet_id
            WHERE t.user_id = ?
            GROUP BY t.id, t.content, t.created_at
            ORDER BY t.created_at DESC
        `, [id]);

        // Calculate total likes received across all tweets
        const totalLikes = tweets.reduce(
            (sum, tweet) => sum + Number(tweet.likes_count),
            0
        );

        return res.status(200).json({
            success: true,
            data: {
                ...users[0],
                total_tweets: tweets.length,
                total_likes: totalLikes,
                tweets: tweets
            }
        });

    } catch (error) {
        console.error("Get user profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve user profile"
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, email } = req.body;

        // Validate ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Validate input
        if (!username || !email || !username.trim() || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Username and email are required"
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Check whether user exists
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

        // Check whether email is used by another user
        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE email = ? AND id != ?",
            [cleanEmail, id]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered by another user"
            });
        }

        // Update user
        await db.query(
            "UPDATE users SET username = ?, email = ? WHERE id = ?",
            [cleanUsername, cleanEmail, id]
        );

        return res.status(200).json({
            success: true,
            message: "User updated successfully"
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update user"
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Delete user
        const [result] = await db.query(
            "DELETE FROM users WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete user"
        });
    }
};
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Find user by email
        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        // Compare entered password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token: token,
            data: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
module.exports = {
    registerUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    loginUser
};