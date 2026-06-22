import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import { Server } from "socket.io";
import connectionDb from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import toDoRoutes from "./routes/toDoRoutes.js";

dotenv.config();

const app = express();

app.use(helmet());
app.use(express.json());

connectionDb();

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:3000"
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("CORS bloqueado:", origin);
      callback(new Error("Error de CORS"));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

app.use("/api/user", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/todos", toDoRoutes);

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => {
  console.log(`API run on port: ${PORT}`);
});

const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});

io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);

  socket.on("open-project", (project) => {
    socket.join(project);
  });

  socket.on("new-todo", (todo) => {
    const project = todo.project;
    socket.to(project).emit("agree-todo", todo);
  });

  socket.on("delete-todo", (todo) => {
    const project = todo.project;
    socket.to(project).emit("deleted-todo", todo);
  });

  socket.on("edit-todo", (todo) => {
    const project = todo.project._id;
    socket.to(project).emit("edited-todo", todo);
  });

  socket.on("complete-todo", (todo) => {
    const project = todo.project._id;
    socket.to(project).emit("completed-todo", todo);
  });
});
