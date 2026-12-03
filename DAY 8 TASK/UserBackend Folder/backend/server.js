import express from "express";

import dotenv from "dotenv";

import cors from "cors";

import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";

import userRoutes from "./routes/userRoutes.js";

import logger from "./middleware/logger.js";

import geminiRoutes from "./routes/temp.js";

import aiLimiter from "./middleware/aiLimiter.js";

dotenv.config({ path: new URL("./.env", import.meta.url) });



const app = express();


// CORS
app.use(cors({

    origin: "http://localhost:5173",

    credentials: true

}));


// BODY PARSER
app.use(express.json());


// COOKIE PARSER
app.use(cookieParser());


// LOGGER
app.use(logger);


// HOME ROUTE
app.get("/", (req, res) => {

    res.send("User Backend API is Running");

});


// AUTH ROUTES
app.use("/api/auth", authRoutes);


// USER ROUTES
app.use("/api/users", userRoutes);

app.use("/api/ai", aiLimiter, geminiRoutes);


// ERROR HANDLER
app.use((err, req, res, next) => {

    console.log(err);

    res.status(500).json({

        message: err.message || "Internal Server Error"

    });

});


// START SERVER
const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {

        await connectDB();

        app.listen(PORT, () => {

            console.log(`Server running on port ${PORT}`);

        });

    } catch (error) {

        console.log("Server startup failed:", error.message);

        process.exit(1);

    }

};

startServer();