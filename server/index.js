import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const players = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  players[socket.id] = {
    id: socket.id,
    position: [0, 5, 0],
    rotation: [0, 0, 0],
    health: 100,
    team: Math.random() > 0.5 ? 'CT' : 'T'
  };

  // Send current state to new player
  socket.emit('init', { id: socket.id, players });

  // Broadcast new player to others
  socket.broadcast.emit('playerJoin', players[socket.id]);

  socket.on('move', (data) => {
    if (players[socket.id]) {
      players[socket.id].position = data.position;
      players[socket.id].rotation = data.rotation;
      socket.broadcast.emit('playerMove', { 
        id: socket.id, 
        position: data.position, 
        rotation: data.rotation 
      });
    }
  });

  socket.on('shoot', (data) => {
    // Basic server-side hit detection would happen here
    socket.broadcast.emit('playerShoot', { 
      id: socket.id, 
      origin: data.origin, 
      direction: data.direction 
    });
  });

  socket.on('hit', (data) => {
    const targetId = data.targetId;
    if (players[targetId]) {
      players[targetId].health -= 25;
      if (players[targetId].health <= 0) {
        players[targetId].health = 100;
        players[targetId].position = [0, 5, 0]; // Respawn
        io.emit('playerDeath', { victimId: targetId, killerId: socket.id });
      } else {
        io.emit('playerUpdate', players[targetId]);
      }
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    delete players[socket.id];
    io.emit('playerLeave', socket.id);
  });
});

httpServer.listen(3001, () => {
  console.log('Socket.io server running on port 3001');
});
