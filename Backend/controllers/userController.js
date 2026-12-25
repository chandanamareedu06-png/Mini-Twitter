
const db = require("../config/db");
const bcrypt = require("bcryptjs");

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

        return res.status(200).json({
            success: true,
            data: users[0]
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve user"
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

module.exports = {
    registerUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};