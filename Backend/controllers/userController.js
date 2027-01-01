const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const fail = (res, status, message) =>
    res.status(status).json({ success: false, message });

const isValidId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;

const isText = (value) => typeof value === "string" && value.trim() !== "";

const isEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isCollegeEmail = (email) => {
    const domain = String(process.env.ALLOWED_EMAIL_DOMAIN || "").trim().toLowerCase();
    return domain !== "" && email.endsWith("@" + domain);
};

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!isText(username) || !isText(email) || !isText(password)) {
            return fail(res, 400, "All fields are required");
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanUsername.length > 50) return fail(res, 400, "Username cannot exceed 50 characters");
        if (!isEmail(cleanEmail)) return fail(res, 400, "Please enter a valid email");
        if (!isCollegeEmail(cleanEmail)) return fail(res, 403, "Use your college email");
        if (password.length < 6) return fail(res, 400, "Password must contain at least 6 characters");

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            [cleanUsername, cleanEmail, hashedPassword]
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: { id: result.insertId, username: cleanUsername, email: cleanEmail }
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") return fail(res, 409, "Email already registered");
        console.error("Registration error:", error);
        return fail(res, 500, "Internal server error");
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!isText(email) || !isText(password)) {
            return fail(res, 400, "Email and password are required");
        }

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email.trim().toLowerCase()]
        );

        const user = users[0];
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return fail(res, 401, "Invalid email or password");
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            data: { id: user.id, username: user.username, email: user.email }
        });
    } catch (error) {
        console.error("Login error:", error);
        return fail(res, 500, "Internal server error");
    }
};

const getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query("SELECT id, username, created_at FROM users");
        return res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        console.error(error);
        return fail(res, 500, "Failed to retrieve users");
    }
};

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) return fail(res, 400, "Invalid user ID");

        const [users] = await db.query(
            "SELECT id, username, created_at FROM users WHERE id = ?",
            [id]
        );
        if (users.length === 0) return fail(res, 404, "User not found");

        const [tweets] = await db.query(
            `SELECT t.id, t.content, t.created_at, COUNT(l.id) AS likes_count
             FROM tweets t
             LEFT JOIN likes l ON t.id = l.tweet_id
             WHERE t.user_id = ?
             GROUP BY t.id, t.content, t.created_at
             ORDER BY t.created_at DESC`,
            [id]
        );

        const totalLikes = tweets.reduce((sum, t) => sum + Number(t.likes_count), 0);

        return res.status(200).json({
            success: true,
            data: { ...users[0], total_tweets: tweets.length, total_likes: totalLikes, tweets }
        });
    } catch (error) {
        console.error("Get user profile error:", error);
        return fail(res, 500, "Failed to retrieve user profile");
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, email } = req.body;

        if (!isValidId(id)) return fail(res, 400, "Invalid user ID");
        if (Number(id) !== Number(req.user.id)) {
            return fail(res, 403, "You can only change your own account");
        }
        if (!isText(username) || !isText(email)) {
            return fail(res, 400, "Username and email are required");
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanUsername.length > 50) return fail(res, 400, "Username cannot exceed 50 characters");
        if (!isEmail(cleanEmail)) return fail(res, 400, "Please enter a valid email");
        if (!isCollegeEmail(cleanEmail)) return fail(res, 403, "Use your college email");

        const [result] = await db.query(
            "UPDATE users SET username = ?, email = ? WHERE id = ?",
            [cleanUsername, cleanEmail, id]
        );
        if (result.affectedRows === 0) return fail(res, 404, "User not found");

        return res.status(200).json({ success: true, message: "User updated successfully" });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") return fail(res, 409, "Email already registered");
        console.error(error);
        return fail(res, 500, "Failed to update user");
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) return fail(res, 400, "Invalid user ID");
        if (Number(id) !== Number(req.user.id)) {
            return fail(res, 403, "You can only change your own account");
        }

        const [result] = await db.query("DELETE FROM users WHERE id = ?", [id]);
        if (result.affectedRows === 0) return fail(res, 404, "User not found");

        return res.status(200).json({ success: true, message: "User deleted successfully" });
    } catch (error) {
        console.error(error);
        return fail(res, 500, "Failed to delete user");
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