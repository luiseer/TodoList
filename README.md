# Uptask — Project & Task Manager API

Backend REST API for a project and task management application with real-time updates via Socket.io. Built with the MERN stack (MongoDB, Express, Node.js).

## Features

- **User authentication** — Register, email confirmation, login, JWT-based sessions, password recovery
- **Project management** — CRUD operations, creator-only editing/deletion
- **Task management** — CRUD operations with priority levels and completion state
- **Collaborators** — Invite users to projects via email, collaborative task access
- **Real-time updates** — Socket.io events for task creation, updates, deletion, and state changes
- **Security** — Bcrypt password hashing, JWT authentication middleware, Helmet security headers, CORS configuration

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 22 (ES Modules) |
| Framework | Express 4.x |
| Database | MongoDB (Mongoose 8.x ODM) |
| Authentication | JWT + bcrypt |
| Real-time | Socket.io 4.x |
| Email | Nodemailer |
| Security | Helmet, CORS |

## Directory Structure

```
├── index.js                    # Entry point: Express app, Socket.io, CORS, routes
├── config/
│   └── db.js                   # MongoDB connection
├── models/
│   ├── usermodel.js            # User schema (name, email, password, token, confirm)
│   ├── Project.js              # Project schema (name, description, deliveryDate, client, creator, todos, collaborators)
│   └── ToDo.js                 # Task schema (name, description, state, priority, project, complete)
├── controllers/
│   ├── userController.js       # Auth & user logic (register, login, confirm, forgot password, profile)
│   ├── projectController.js    # Project CRUD + collaborator management
│   └── toDoController.js       # Task CRUD + state toggling
├── routes/
│   ├── userRoutes.js           # Auth routes
│   ├── projectRoutes.js        # Project routes
│   └── toDoRoutes.js           # Task routes
├── middleware/
│   └── checkAuth.js            # JWT authentication middleware
├── helpers/
│   ├── genJwt.js               # JWT token and random ID generation
│   └── email.js                # Nodemailer email templates
└── railway.json                # Railway deployment configuration
```

## API Reference

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/user` | No | Register a new user |
| POST | `/api/user/login` | No | Login, returns JWT |
| GET | `/api/user/confirm/:token` | No | Confirm email address |
| POST | `/api/user/forgot-password` | No | Send password reset email |
| GET | `/api/user/forgot-password/:token` | No | Validate reset token |
| POST | `/api/user/forgot-password/:token` | No | Set a new password |
| GET | `/api/user/profile` | Yes | Get authenticated user's profile |

### Projects

All endpoints require authentication (`Authorization: Bearer <token>`).

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects` | List user's projects (as creator or collaborator) |
| POST | `/api/projects` | Create a new project |
| GET | `/api/projects/:id` | Get project details with tasks and collaborators |
| PUT | `/api/projects/:id` | Update project (creator only) |
| DELETE | `/api/projects/:id` | Delete project (creator only) |
| POST | `/api/projects/collaborators` | Find a user by email |
| POST | `/api/projects/collaborators/:id` | Add collaborator to project |
| POST | `/api/projects/delete-collaborator/:id` | Remove collaborator from project |

### Tasks

All endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/todos` | Create a task in a project |
| GET | `/api/todos/:id` | Get a single task |
| PUT | `/api/todos/:id` | Update task (name, description, priority, deliveryDate) |
| DELETE | `/api/todos/:id` | Delete task (creator only) |
| POST | `/api/todos/state/:id` | Toggle task completion state |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check for deployment monitoring |

## WebSocket Events (Socket.io)

| Event | Direction | Description |
|---|---|---|
| `open-project` | Client → Server | Join a project room |
| `new-todo` | Client → Server | Notify new task → broadcasts `agree-todo` |
| `delete-todo` | Client → Server | Notify task deletion → broadcasts `deleted-todo` |
| `edit-todo` | Client → Server | Notify task update → broadcasts `edited-todo` |
| `complete-todo` | Client → Server | Notify state change → broadcasts `completed-todo` |

## Database Schema

### User
```
name:       String (required)
email:      String (required, unique)
password:   String (required, bcrypt hashed)
token:      String (for email confirmation & password reset)
confirm:    Boolean (default: false)
```

### Project
```
name:           String (required)
description:    String (required)
deliveryDate:   Date
client:         String (required)
creator:        ObjectId (ref: User)
todos:          [ObjectId] (ref: ToDo)
collaborators:  [ObjectId] (ref: User)
```

### Task
```
name:          String (required)
description:   String (required)
state:         Boolean (default: false)
deliveryDate:  Date (required)
priority:      Enum ['low', 'medium', 'high'] (required)
project:       ObjectId (ref: Project)
complete:      ObjectId (ref: User)
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB instance)

### Installation

```bash
# Clone the repository
git clone https://github.com/luiseer/TodoList.git
cd TodoList

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and other settings

# Start development server
npm run dev
```

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret key for JWT signing |
| `FRONTEND_URL` | Yes | Frontend URL (for CORS and email links) |
| `PORT` | No | Server port (default: 4000) |
| `EMAIL_HOST` | No | SMTP host for email sending |
| `EMAIL_PORT` | No | SMTP port |
| `EMAIL_USER` | No | SMTP username |
| `EMAIL_PASS` | No | SMTP password |

## Deployment

### Railway (recommended)

1. Push the `deploy` branch to GitHub
2. Create a new project in [Railway](https://railway.app) from your repository
3. Set the required environment variables in Railway dashboard
4. Railway auto-detects Node.js and starts the server

The included `railway.json` configures health checks, restart policy, and build commands automatically.

### API Response Format

Successful responses return JSON with the requested data. Errors follow this structure:

```json
{
  "msg": "Error description"
}
```

HTTP status codes: `200` (success), `400` (bad request), `401` (unauthorized), `403` (forbidden), `404` (not found), `500` (server error).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm start` | Start for production |

## Author

**Luis Estrada**
