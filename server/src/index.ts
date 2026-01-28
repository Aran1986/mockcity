import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

import { initDatabase } from './database/init';
import { MultiplayerService } from './services/MultiplayerService';
import { LandService } from './services/LandService';
import { EconomyService } from './services/EconomyService';
import { QuestService } from './services/QuestService';

// Routes
import authRoutes from './api/routes/auth';
import playerRoutes from './api/routes/player';
import landRoutes from './api/routes/land';
import economyRoutes from './api/routes/economy';
import questRoutes from './api/routes/quest';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/player', playerRoutes);
app.use('/api/land', landRoutes);
app.use('/api/economy', economyRoutes);
app.use('/api/quest', questRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Initialize services
const multiplayerService = new MultiplayerService(io);
const landService = new LandService();
const economyService = new EconomyService();
const questService = new QuestService();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  const { walletAddress, playerId, playerName } = socket.handshake.auth;

  // Join player to multiplayer
  multiplayerService.playerJoined(socket, {
    id: playerId || socket.id,
    name: playerName || 'Unknown',
    walletAddress,
    socketId: socket.id,
  });

  // Position updates
  socket.on('update-position', (position) => {
    multiplayerService.updatePlayerPosition(socket.id, position);
  });

  // Chat
  socket.on('chat-message', (data) => {
    multiplayerService.broadcastChatMessage(data);
  });

  // Emotes
  socket.on('player-emote', (data) => {
    multiplayerService.broadcastEmote(socket.id, data.emoteType);
  });

  // Trading
  socket.on('trade-request', (data) => {
    io.to(data.to).emit('trade-request-received', {
      from: data.from,
      fromSocketId: socket.id,
    });
  });

  socket.on('trade-accept', (data) => {
    multiplayerService.initiateTrade(socket.id, data.targetSocketId);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    multiplayerService.playerLeft(socket.id);
  });
});

// Initialize database
initDatabase()
  .then(() => {
    console.log('Database initialized');

    // Start server
    const PORT = process.env.PORT || 3001;
    httpServer.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════╗
║   Mock City Server Running        ║
║   Port: ${PORT}                     ║
║   Environment: ${process.env.NODE_ENV || 'development'}      ║
╚════════════════════════════════════╝
      `);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Location: server/src/index.ts
