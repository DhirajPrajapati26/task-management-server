import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;

const parseCookies = (cookieHeader = "") => {
  return Object.fromEntries(
    cookieHeader
      .split(";")
      .map((pair) => pair.trim().split("="))
      .filter(([key]) => key)
      .map(([key, ...val]) => [key, decodeURIComponent(val.join("="))]),
  );
};

export const initSocket = (server) => {
  const allowedOrigins = [
    process.env.CLIENT_URL,
    process.env.ADMIN_URL,
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:5173", "http://localhost:5174"]
      : []),
  ].filter(Boolean);

  io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authenticate socket connection using the JWT cookie
  io.use((socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie;
      if (!rawCookie) {
        return next(new Error("Authentication error: No cookies found"));
      }

      const parsedCookies = parseCookies(rawCookie);
      const token = parsedCookies.token; // Change if your cookie has a different name

      if (!token) {
        return next(new Error("Authentication error: Token missing"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = {
        id: decoded.id,
        role: decoded.role,
        email: decoded.email,
      };

      next();
    } catch (err) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.user;
    console.log(`Socket connected: ${socket.id} | User: ${id} (${role})`);

    // Every user joins a personal room named after their user ID
    socket.join(id);

    // Admins also join a shared "admins" room
    if (role === "admin") {
      socket.join("admins");
    }

    socket.on("disconnect", (reason) => {
      console.log(
        `Socket disconnected: ${socket.id} | User: ${id} | Reason: ${reason}`,
      );
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};
