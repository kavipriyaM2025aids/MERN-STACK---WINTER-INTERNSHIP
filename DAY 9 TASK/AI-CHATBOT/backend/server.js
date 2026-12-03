import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { GoogleGenAI } from "@google/genai";
import { chatRouter } from "./src/routes/chat.routes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "AI Chatbot backend is running" });
});

app.use("/api/ai", chatRouter);

app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);
  res.status(500).json({
    success: false,
    message: "Something went wrong on the server. Please try again."
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
