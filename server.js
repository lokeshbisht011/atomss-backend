import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { TICK_RATE, BROADCAST_RATE, PORT } from "./game/config.js";
import { GameState } from "./game/GameState.js";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const gameState = new GameState();

let lastUpdateTime = Date.now();
let lastBroadcastTime = Date.now();

const gameLoop = () => {
  const now = Date.now();
  const deltaTime = (now - lastUpdateTime) / 1000;
  lastUpdateTime = now;

  gameState.update(deltaTime, io);

  if (now - lastBroadcastTime >= 1000 / BROADCAST_RATE) {
    for (const [id, socket] of io.sockets.sockets) {
      const state = gameState.getState(id);
      if (state) {
        socket.emit("gameState", state);
      }
    }
    lastBroadcastTime = now;
  }
};

setInterval(gameLoop, 1000 / TICK_RATE);

io.on("connection", (socket) => {
  console.log(`🟢 Player connected: ${socket.id}`);

  socket.on("joinGame", (playerName) => {
    const player = gameState.addPlayer(socket.id, playerName || "Anonymous");
    console.log(`👤 Player joined: ${playerName} (${socket.id})`);

    socket.emit("joined", { playerId: socket.id, playerX: player.x, playerY: player.y });
  });

  socket.on("restartGame", () => {
    const player = gameState.resetPlayer(socket.id);
    console.log(`🔄 Restarting player: ${socket.id}`);

    socket.emit("joined", { playerId: socket.id, playerX: player.x, playerY: player.y });
  });

  socket.on("playerMove", (data) => {
    gameState.updatePlayer(socket.id, data);
  });

  socket.on("shoot", (data) => {
    const bullet = gameState.shootBullet(socket.id, data.x, data.y);
    if (bullet) io.emit("bulletFired", bullet);
  });

  socket.on("disconnect", () => {
    console.log(`🔴 Player disconnected: ${socket.id}`);
    gameState.removePlayer(socket.id);
    io.emit("playerLeft", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Atom Arena server running on port ${PORT}`);
});
