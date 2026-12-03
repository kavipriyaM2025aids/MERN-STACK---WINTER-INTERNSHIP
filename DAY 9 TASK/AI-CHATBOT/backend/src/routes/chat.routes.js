import { Router } from "express";
import { gemini, GEMINI_MODEL } from "../config/gemini.js";
import { chatLimiter } from "../middleware/chatLimiter.js";

export const chatRouter = Router();

chatRouter.post("/chat", chatLimiter, async (req, res) => {
  try {
    const { message, history = [] } = req.body ?? {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message."
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        message: "Message must be 4000 characters or fewer."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured on the backend."
      });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-10).filter(
          (item) =>
            item &&
            ["user", "model"].includes(item.role) &&
            typeof item.text === "string" &&
            item.text.trim()
        )
      : [];

    const contents = [
      ...safeHistory.map((item) => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, 4000) }]
      })),
      {
        role: "user",
        parts: [{ text: message.trim() }]
      }
    ];

    const result = await gemini.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction:
          "You are a helpful, friendly AI assistant. Give clear, accurate answers. Use simple language when appropriate."
      }
    });

    const reply = result.text?.trim();

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "The AI returned an empty response. Please try again."
      });
    }

    return res.status(200).json({ success: true, reply });
  } catch (error) {
    console.error("Gemini API error:", error.message);

    if (error.status === 429) {
      return res.status(429).json({
        success: false,
        message: "Gemini is receiving too many requests. Please try again shortly."
      });
    }

    return res.status(502).json({
      success: false,
      message: "Unable to get an AI response right now. Check your API key and try again."
    });
  }
});
