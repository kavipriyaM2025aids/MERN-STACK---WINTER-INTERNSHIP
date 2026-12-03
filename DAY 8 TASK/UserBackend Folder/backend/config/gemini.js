import {GoogleGenAI} from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from backend/.env");
}

const ai = new GoogleGenAI({ apiKey });

export default ai;