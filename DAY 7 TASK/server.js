
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

// Import routes and middleware
import userRoutes from "./routes/userRoutes.js";
import logger from "./middleware/logger.js";


// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Port
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
            callback(null, true);
            return;
        }

        callback(new Error("Not allowed by CORS"));
    }
}));

app.use(express.json());

// Custom middleware
const middleware = (req, res, next) => {
    console.log("Method:", req.method);
    console.log("URL:", req.originalUrl);
    next();
};

app.use(middleware);
app.use(logger);

// Home route
app.get("/", (req, res) => {
    res.send("PulseWorks API is running");
});

// User routes
app.use("/api/users", userRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error("Error:", err);

    res.status(400).json({
        message: err.message || "Something went wrong"
    });
});

// Start server and connect MongoDB
const startServer = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from .env");
        }

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected Successfully!");
        console.log("Database Name:", mongoose.connection.name);

        // Start Express server
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB Connection Failed:");
        console.error(error.message);
        process.exit(1);
    }
};

// Run application
startServer();