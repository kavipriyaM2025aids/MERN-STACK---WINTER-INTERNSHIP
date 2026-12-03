import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  console.warn("Warning: GEMINI_API_KEY is missing. Add it to backend/.env");
}

export const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || ""
});

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
