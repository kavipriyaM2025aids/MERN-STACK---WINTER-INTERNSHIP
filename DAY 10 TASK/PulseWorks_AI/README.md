# PulseWorks AI

A secure, full-stack MERN team collaboration and task management workspace featuring Role-Based Access Control (RBAC), real-time Socket.IO chat & notifications, file attachments (Cloudinary / local fallback), Winston activity logging, and Gemini AI task summarization & document Q&A.

## Project Folder Structure

```
PulseWorks_AI/
├── frontend/
│   └── src/
│       ├── components/   # Reusable UI components (Navbar, Sidebar, TaskModal, TaskCard, ActivityFeed, NotificationBell)
│       ├── pages/        # Route pages (Login, Dashboard, Task List, Task Details, Analytics, Chat, Admin, Profile, Settings)
│       ├── layouts/      # Shared AppLayout shell with SystemBanner
│       ├── context/      # AuthContext and SocketContext
│       ├── services/     # Axios API service modules
│       ├── hooks/        # useAuth, useSocket, useDebounce
│       └── utils/        # Date formatting and Zod schemas
└── backend/
    ├── server.js         # HTTP + Socket.IO server entry point
    └── src/
        ├── app.js        # Express app, Helmet, CORS, routes, centralized error handler
        ├── config/       # Environment, MongoDB connection, Cloudinary adapter
        ├── controllers/  # Auth, Users, Tasks, Uploads, AI, Notifications, Chat, Activity
        ├── models/       # Mongoose schemas (User, Task, Notification, Message, ActivityLog)
        ├── routes/       # Express REST API routers
        ├── middleware/   # JWT auth, RBAC, Zod validation, rate limiting, Multer upload, error handler
        ├── sockets/      # JWT-authenticated Socket.IO handler & presence tracking
        └── utils/        # Winston logger, Zod validators, activity tracker
```

## Technology Stack

- **Frontend:** React, React Router DOM, Axios, Tailwind CSS, React Hook Form, Zod, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** MongoDB, Mongoose
- **Auth & Security:** bcryptjs, JWT in HttpOnly cookies, RBAC middleware, Helmet, CORS, Express Rate Limit, Zod validation
- **File Storage:** Multer + Cloudinary (when configured) with local fallback in `backend/uploads/`
- **AI Integration:** Google Gemini API (`GEMINI_API_KEY` in backend `.env`)
- **Logging:** Winston file + console logging + MongoDB `ActivityLog`

## Setup Instructions

### 1. Prerequisites
- Node.js 20+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Configure `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/pulseworks_ai
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5174
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5174` in your browser.

### 4. Admin Role Promotion
All newly registered accounts default to `member` for security. To promote a user to `admin` for testing the Admin User Management page:
```bash
mongosh pulseworks_ai --eval 'db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })'
```

## Key API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`
- **Users:** `GET /api/users` (Admin), `GET /api/users/directory`, `GET /api/users/:id`, `PATCH /api/users/:id` (Admin)
- **Tasks:** `GET /api/tasks`, `GET /api/tasks/assigned`, `POST /api/tasks`, `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `PATCH /api/tasks/:id/assign` (Admin), `DELETE /api/tasks/:id` (Admin)
- **Uploads:** `POST /api/tasks/:id/attachment`, `GET /api/tasks/:id/attachments/:attachmentId/download`, `DELETE /api/tasks/:id/attachments/:attachmentId`
- **AI:** `POST /api/ai/summarize`, `POST /api/ai/ask`
- **Notifications & Chat:** `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`, `GET /api/chat/messages`, `POST /api/chat/messages`, `GET /api/activity`
