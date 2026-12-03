# AI-CHATBOT

A ChatGPT-like chatbot built with React, Tailwind CSS, shadcn/ui-style components, Node.js, Express, and Google Gemini.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- A Gemini API key from Google AI Studio

## 1. Backend setup

Open a terminal:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and add your Gemini key:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Never put the Gemini key in the frontend or commit `.env` to GitHub.

Start the backend:

```bash
npm run dev
```

Backend health check: http://localhost:5000/api/health

## 2. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
```

Start React:

```bash
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## 3. How it works

1. React collects the user's message.
2. React sends a POST request to `http://localhost:5000/api/ai/chat`.
3. Express validates the message and applies rate limiting.
4. The backend sends the conversation to Gemini.
5. Express returns the AI response.
6. React displays the response.

## 4. API

### `POST /api/ai/chat`

Request:

```json
{
  "message": "Explain React in simple words",
  "history": [
    { "role": "user", "text": "Hello" },
    { "role": "model", "text": "Hi! How can I help?" }
  ]
}
```

Success:

```json
{
  "success": true,
  "reply": "React is a JavaScript library..."
}
```

The `history` field is optional. Only recent messages are sent to Gemini.

## 5. GitHub

Create an empty GitHub repository named `AI-CHATBOT`, then from this project root:

```bash
git init
git add .
git commit -m "Build Gemini AI chatbot"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/AI-CHATBOT.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

Before pushing, check that `.env` is not listed by:

```bash
git status
```

## Troubleshooting

- **Missing API key:** Check that `backend/.env` exists and contains `GEMINI_API_KEY=...`.
- **Failed to fetch:** Make sure the backend is running on port 5000.
- **429 Too many requests:** Wait for the rate-limit window to reset.
- **Gemini model error:** Check the model name and API access in Google AI Studio.
