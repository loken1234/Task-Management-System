# 🚀 TaskFlow — MERN Project Management Tool

A full-stack collaborative project management tool built with the MERN stack.

## 🛠 Tech Stack
- **Frontend**: React + Vite, Zustand, Socket.IO Client, React Router, Axios
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT Auth
- **Storage**: Cloudinary (avatar uploads)

## 📁 Project Structure
```
whiteboard/
├── server/    ← Express API (port 8000)
└── client/    ← React Vite App (port 5173)
```

## 🚀 Quick Start

### 1. Install Server Dependencies
```bash
cd server
npm install
npm run dev
```

### 2. Install Client Dependencies
```bash
cd client
npm install
npm run dev
```

### 3. Open App
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000

## 📡 API Endpoints
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `GET  /api/projects` — Get all projects
- `POST /api/projects` — Create project
- `POST /api/projects/:id/invite` — Invite member
- `GET  /api/projects/:id/tasks` — Get project tasks
- `POST /api/tasks` — Create task
- `GET  /api/tasks/:id/comments` — Get task comments
- `POST /api/tasks/:id/comments` — Add comment
- `GET  /api/notifications` — Get notifications

## ✨ Features
- 🔐 JWT Authentication (register/login/logout)
- 📁 Create & manage projects with members
- 🗂 Kanban board with drag-and-drop
- ✅ Task management (status, priority, assignees, due date)
- 💬 Real-time comments on tasks
- 🔔 Live notifications via Socket.IO
- 🖼 Avatar upload via Cloudinary
- 📱 Fully responsive design
