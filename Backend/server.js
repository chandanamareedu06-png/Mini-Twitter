require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const tweetRoutes = require("./routes/tweetRoutes");
const commentRoutes = require("./routes/commentRoutes");
const placementRoutes = require("./routes/placementRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/tweets", tweetRoutes);
app.use("/api/users", userRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/placements", placementRoutes);

// Serve the frontend from the same link
app.use(express.static(path.join(__dirname, "../Frontend")));

// Catch unhandled errors
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;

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
        process.exit(1);
    }
}

startServer();