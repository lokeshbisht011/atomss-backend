const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { GameState } = require('./gameState');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const gameState = new GameState();
const TICK_RATE = 60;
const BROADCAST_RATE = 20;

let lastUpdateTime = Date.now();
let lastBroadcastTime = Date.now();

setInterval(() => {
  const now = Date.now();
  const deltaTime = (now - lastUpdateTime) / 1000;
  lastUpdateTime = now;

  gameState.update(deltaTime, io);

  if (now - lastBroadcastTime >= 1000 / BROADCAST_RATE) {
    io.emit('gameState', gameState.getState());
    lastBroadcastTime = now;
  }
}, 1000 / TICK_RATE);

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('joinGame', (playerName) => {
    const player = gameState.addPlayer(socket.id, playerName || 'Anonymous');
    console.log(`Player ${playerName} joined as ${socket.id}`);

    socket.emit('joined', {
      playerId: socket.id,
      player: {
        id: player.id,
        name: player.name,
        x: player.x,
        y: player.y,
        protons: player.protons,
        neutrons: player.neutrons,
        electrons: player.electrons
      }
    });

    io.emit('gameState', gameState.getState());
  });

  socket.on('restartGame', () => {
    const player = gameState.resetPlayer(socket.id);
    console.log(`Restarting game for ${socket.id}`);

    socket.emit('joined', {
      playerId: socket.id,
      player: {
        id: player.id,
        name: player.name,
        x: player.x,
        y: player.y,
        protons: player.protons,
        neutrons: player.neutrons,
        electrons: player.electrons
      }
    });

    io.emit('gameState', gameState.getState());
  });

  socket.on('playerMove', (data) => {
    gameState.updatePlayer(socket.id, data);
  });

  socket.on('shoot', (data) => {
    const bullet = gameState.shootBullet(socket.id, data.x, data.y);
    if (bullet) {
      io.emit('bulletFired', bullet);
    }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    gameState.removePlayer(socket.id);
    io.emit('playerLeft', socket.id);
    io.emit('gameState', gameState.getState());
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Atom Arena server running on port ${PORT}`);
});
