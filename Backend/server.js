
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
const userRoutes = require("./routes/userRoutes");
const tweetRoutes = require("./routes/tweetRoutes");
const commentRoutes = require("./routes/commentRoutes");

app.use("/api/tweets", tweetRoutes);
app.use("/api/users", userRoutes);
app.use("/api/comments", commentRoutes);
// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Mini Twitter API"
    });
});

// Test database connection
app.get("/api/db-test", async (req, res) => {
    try {
        const [result] = await db.query(
            "SELECT DATABASE() AS databaseName"
        );

        res.status(200).json({
            success: true,
            message: "Database connected successfully",
            database: result[0].databaseName
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

const PORT = process.env.PORT || 5000;

// Start server after checking database connection
async function startServer() {
    try {
        const connection = await db.getConnection();

        console.log("MySQL connected successfully!");

        connection.release();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MySQL connection failed:", error.message);
    }
}

startServer();
