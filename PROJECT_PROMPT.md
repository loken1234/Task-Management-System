# 🚀 MERN Stack Project Management Tool — Complete Build Prompt

## 📌 Project Overview

Build a **full-stack collaborative project management tool** (like Trello / Asana) using the **MERN stack** (MongoDB, Express.js, React.js, Node.js).

Users can create group projects, assign tasks, communicate through comments, and receive real-time notifications via WebSockets.

---

## 🛠️ Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | React.js + Vite                     |
| Styling      | Tailwind CSS or Vanilla CSS         |
| Backend      | Node.js + Express.js                |
| Database     | MongoDB + Mongoose                  |
| Auth         | JWT (JSON Web Tokens) + bcrypt      |
| Real-time    | Socket.IO (WebSockets)              |
| State Mgmt   | Redux Toolkit or Zustand            |
| HTTP Client  | Axios                               |

---

## 🗂️ Folder Structure

```
project-management-tool/
├── client/                    # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── api/               # Axios API calls
│   │   ├── assets/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskModal.jsx
│   │   │   ├── CommentBox.jsx
│   │   │   ├── NotificationPanel.jsx
│   │   │   └── MemberChip.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ProjectBoard.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── store/             # Redux/Zustand store
│   │   ├── socket.js          # Socket.IO client setup
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/                    # Express Backend
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── commentController.js
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT verification
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   ├── Comment.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   └── commentRoutes.js
│   ├── socket/
│   │   └── socketHandler.js   # Socket.IO server events
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## 🗄️ MongoDB Data Models

### User
```js
{
  name: String,
  email: { type: String, unique: true },
  password: String (hashed),
  avatar: String (URL or initials),
  createdAt: Date
}
```

### Project
```js
{
  name: String,
  description: String,
  owner: ObjectId (ref: User),
  members: [ObjectId] (ref: User),
  createdAt: Date
}
```

### Task
```js
{
  projectId: ObjectId (ref: Project),
  title: String,
  description: String,
  assignees: [ObjectId] (ref: User),
  status: Enum ['todo', 'in-progress', 'done'],
  priority: Enum ['low', 'medium', 'high'],
  dueDate: Date,
  createdBy: ObjectId (ref: User),
  createdAt: Date
}
```

### Comment
```js
{
  taskId: ObjectId (ref: Task),
  userId: ObjectId (ref: User),
  content: String,
  createdAt: Date
}
```

### Notification
```js
{
  userId: ObjectId (ref: User),
  message: String,
  isRead: Boolean (default: false),
  createdAt: Date
}
```

---

## 📡 REST API Endpoints

### Auth
```
POST   /api/auth/register       → Register new user
POST   /api/auth/login          → Login + return JWT
GET    /api/auth/me             → Get current user (protected)
```

### Projects
```
GET    /api/projects            → Get all projects of logged-in user
POST   /api/projects            → Create new project
GET    /api/projects/:id        → Get single project + members
PATCH  /api/projects/:id        → Update project details
DELETE /api/projects/:id        → Delete project (owner only)
POST   /api/projects/:id/invite → Invite member by email
DELETE /api/projects/:id/member/:userId → Remove member
```

### Tasks
```
GET    /api/projects/:id/tasks  → Get all tasks of a project
POST   /api/tasks               → Create new task
GET    /api/tasks/:id           → Get single task details
PATCH  /api/tasks/:id           → Update task (status, assignees, etc.)
DELETE /api/tasks/:id           → Delete task
```

### Comments
```
GET    /api/tasks/:id/comments  → Get comments for a task
POST   /api/tasks/:id/comments  → Add comment
PATCH  /api/comments/:id        → Edit comment
DELETE /api/comments/:id        → Delete comment
```

### Notifications
```
GET    /api/notifications       → Get notifications for logged-in user
PATCH  /api/notifications/:id/read  → Mark as read
DELETE /api/notifications/clear → Clear all notifications
```

---

## 🔌 Socket.IO Events

### Client → Server (emit)
```
join_project     → { projectId }
leave_project    → { projectId }
task_updated     → { taskId, changes }
new_comment      → { taskId, comment }
```

### Server → Client (on)
```
task_update     → Broadcast updated task to all project members
new_comment     → Broadcast new comment to project members
notification    → Send targeted notification to a specific user
```

---

## 🎨 UI Pages & Components

### Pages
1. **Landing Page** — Login / Register tabs with clean form UI
2. **Dashboard** — Cards for all your projects + "Create Project" button
3. **Project Board** — Kanban board with 3 columns: To Do | In Progress | Done
4. **Task Detail Modal** — Full task info, assign members, comments section
5. **Profile Page** — Update name, avatar, password

### Key Components
- `Navbar` — Logo, notifications bell, user avatar dropdown
- `TaskCard` — Compact card with title, priority badge, assignee avatars, due date
- `TaskModal` — Full-screen modal for task details + comments
- `CommentBox` — Input + list of all comments with timestamps
- `NotificationPanel` — Sliding panel with unread/read notifications
- `KanbanColumn` — Droppable column (optional: react-beautiful-dnd)
- `MemberChip` — Avatar chip for project members

---

## ✅ Features Checklist

### Core (Required)
- [ ] User registration & login with JWT auth
- [ ] Create / edit / delete projects
- [ ] Invite members to a project by email
- [ ] Kanban board with task cards
- [ ] Create / edit / delete tasks
- [ ] Assign tasks to members
- [ ] Set task status, priority, due date
- [ ] Comment on tasks
- [ ] Responsive UI (mobile + desktop)

### Bonus
- [ ] Real-time task updates via Socket.IO
- [ ] Real-time notifications for assignments & comments
- [ ] Drag-and-drop tasks between columns (react-beautiful-dnd)
- [ ] Avatar upload (Cloudinary or local)
- [ ] Search/filter tasks by status or priority

---

## ⚙️ Environment Variables (.env — server)

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key
CLIENT_URL=http://localhost:5173
```

---

## 🚀 How to Run

```bash
# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install

# Run both (use concurrently or two terminals)
# Terminal 1:
cd server && npm run dev

# Terminal 2:
cd client && npm run dev
```

---

## 📦 Key NPM Packages

### Backend
```
express, mongoose, dotenv, cors, bcryptjs,
jsonwebtoken, socket.io, express-validator, nodemon
```

### Frontend
```
react, react-router-dom, axios, socket.io-client,
redux-toolkit (or zustand), react-beautiful-dnd,
react-hot-toast, date-fns
```

---

*This prompt was generated for TASK 3: Project Management Tool assignment.*
