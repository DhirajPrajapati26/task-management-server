import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import conn from "./config/db.js";
import cookieParser from "cookie-parser";
import { initSocket } from "./config/socket.js";
import taskRoutes from "./routes/taskRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();
dotenv.config();
const PORT = process.env.PORT || 3000;
conn();

app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5174", "http://localhost:5173"],
    credentials: true,
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

const server = http.createServer(app);
initSocket(server);

server.listen(PORT, () => {
  console.log(`app is listening at ${PORT}`);
});
