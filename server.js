require("dotenv").config();
const { migrateAll } = require("./server/config/migrateSchema");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await migrateAll();
  } catch (err) {
    console.warn("Database migration warning:", err.message);
  }

  const app = require("./server/app");
  const http = require("http");
  const { Server } = require("socket.io");

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: ["http://localhost:3000", "http://127.0.0.1:3000", process.env.FRONTEND_URL].filter(Boolean),
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
    
    socket.on("join_room", (room) => {
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on("chat_message", (data) => {
      // data: { room, user, message, time }
      io.to(data.room).emit("receive_message", data);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `\nPort ${PORT} is already in use. Stop the other backend first:\n` +
          `  netstat -ano | findstr :${PORT}\n` +
          `  taskkill /PID <PID> /F\n` +
          `Or use only: npm run dev   (do NOT also run npm start in another terminal)\n`
      );
      process.exit(1);
    }
    throw err;
  });

  server.listen(PORT, () => {
    console.log(`SkillPath API & WebSockets running on http://127.0.0.1:${PORT}`);
    console.log(`Open app: http://localhost:3000  (run frontend in a 2nd terminal)`);
  });
}

start();
