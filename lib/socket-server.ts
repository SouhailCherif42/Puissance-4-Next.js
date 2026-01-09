import { Server } from 'socket.io';
import { Game } from './game-db';

let io: Server | null = null;

export function initializeSocketServer(server: any) {
  io = new Server(server, {
    cors: {
      origin: '*', // Remplacez par l'origine de votre application si nécessaire
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    const playerId = socket.handshake.query.playerId;

    if (!playerId) {
      console.log('❌ Connection refused: Missing playerId');
      socket.disconnect(true);
      return;
    }

    console.log(`🔌 A user connected: ${socket.id}, playerId: ${playerId}`);

    socket.on('disconnect', () => {
      console.log(`❌ A user disconnected: ${socket.id}, playerId: ${playerId}`);
    });

    socket.on('error', (err) => {
      console.error(`⚠️ Socket error for ${socket.id}:`, err);
    });
  });
}

export function emitGameUpdate(game: Game) {
  if (!io) {
    console.error('Socket.io server is not initialized');
    return;
  }

  io.to(game.id).emit('gameUpdate', game);
}

export function joinGameRoom(socketId: string, gameId: string) {
  if (!io) {
    console.error('Socket.io server is not initialized');
    return;
  }

  const socket = io.sockets.sockets.get(socketId);
  if (socket) {
    socket.join(gameId);
    console.log(`Socket ${socketId} joined room ${gameId}`);
  } else {
    console.error(`Socket ${socketId} not found`);
  }
}
