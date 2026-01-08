import { Server as HTTPServer } from 'http';
import { Socket as ServerSocket, Server } from 'socket.io';

interface GameRoom {
  gameId: string;
  player1Id: string;
  player2Id?: string;
  connectedPlayers: Set<string>;
}

const gameRooms: Map<string, GameRoom> = new Map();

export function initializeSocketServer(httpServer: HTTPServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Middleware d'authentification simple
  io.use((socket, next) => {
    const playerId = socket.handshake.query.playerId as string;
    if (!playerId) {
      return next(new Error('Missing playerId'));
    }
    socket.data.playerId = playerId;
    next();
  });

  io.on('connection', (socket: ServerSocket) => {
    console.log(`✅ Joueur ${socket.data.playerId} connecté: ${socket.id}`);

    // ============ REJOINDRE UNE PARTIE ============
    socket.on('game:join', (data: { gameId: string }) => {
      const { gameId } = data;
      const playerId = socket.data.playerId;

      // Rejoindre la room Socket.io
      socket.join(gameId);

      // Mettre à jour ou créer la room
      let room = gameRooms.get(gameId);
      if (!room) {
        room = {
          gameId,
          player1Id: playerId,
          connectedPlayers: new Set(),
        };
        gameRooms.set(gameId, room);
      }

      room.connectedPlayers.add(playerId);

      // Notifier les autres joueurs
      socket.to(gameId).emit('game:playerJoined', {
        playerId,
        message: `${playerId} a rejoint la partie`,
      });

      console.log(`📍 ${playerId} a rejoint la partie ${gameId}`);
    });

    // ============ JOUER UN COUP ============
    socket.on('game:move', (data: { gameId: string; col: number; gameState: any }) => {
      const { gameId, col, gameState } = data;
      const playerId = socket.data.playerId;

      console.log(`🎮 ${playerId} joue colonne ${col} dans ${gameId}`);

      // Envoyer le coup à TOUS dans cette room (y compris l'émetteur)
      io.to(gameId).emit('game:updateState', {
        playerId,
        col,
        gameState,
        message: `${playerId} a joué en colonne ${col}`,
      });
    });

    // ============ MISE À JOUR D'ÉTAT ============
    socket.on('game:stateUpdate', (data: { gameId: string; gameState: any }) => {
      const { gameId, gameState } = data;
      const playerId = socket.data.playerId;

      // Envoyer l'état actuel à tout le monde
      io.to(gameId).emit('game:stateUpdated', {
        playerId,
        gameState,
        timestamp: new Date().toISOString(),
      });
    });

    // ============ CHAT EN TEMPS RÉEL ============
    socket.on('game:chat', (data: { gameId: string; message: string }) => {
      const { gameId, message } = data;
      const playerId = socket.data.playerId;

      if (message.trim().length === 0) return;

      io.to(gameId).emit('game:chatMessage', {
        playerId,
        message,
        timestamp: new Date().toISOString(),
      });

      console.log(`💬 ${playerId}: ${message}`);
    });

    // ============ PING (KEEP-ALIVE) ============
    socket.on('game:ping', (data: { gameId: string }) => {
      const { gameId } = data;
      const playerId = socket.data.playerId;

      socket.emit('game:pong', {
        playerId,
        timestamp: new Date().getTime(),
      });
    });

    // ============ OBTENIR LA LISTE DES JOUEURS ============
    socket.on('game:getPlayers', (data: { gameId: string }) => {
      const { gameId } = data;
      const room = gameRooms.get(gameId);

      socket.emit('game:playersList', {
        players: Array.from(room?.connectedPlayers || []),
        count: room?.connectedPlayers.size || 0,
      });
    });

    // ============ QUITTER UNE PARTIE ============
    socket.on('game:leave', (data: { gameId: string }) => {
      const { gameId } = data;
      const playerId = socket.data.playerId;

      socket.leave(gameId);

      const room = gameRooms.get(gameId);
      if (room) {
        room.connectedPlayers.delete(playerId);

        // Si la room est vide, la supprimer
        if (room.connectedPlayers.size === 0) {
          gameRooms.delete(gameId);
        }
      }

      // Notifier les autres
      io.to(gameId).emit('game:playerLeft', {
        playerId,
        message: `${playerId} a quitté la partie`,
      });

      console.log(`👋 ${playerId} a quitté ${gameId}`);
    });

    // ============ DÉCONNEXION ============
    socket.on('disconnect', () => {
      const playerId = socket.data.playerId;
      console.log(`❌ ${playerId} déconnecté: ${socket.id}`);

      // Nettoyer les rooms
      gameRooms.forEach((room, gameId) => {
        if (room.connectedPlayers.has(playerId)) {
          room.connectedPlayers.delete(playerId);

          io.to(gameId).emit('game:playerLeft', {
            playerId,
            message: `${playerId} s'est déconnecté`,
          });

          if (room.connectedPlayers.size === 0) {
            gameRooms.delete(gameId);
          }
        }
      });
    });

    // ============ GESTION D'ERREURS ============
    socket.on('error', (error) => {
      console.error(`❌ Socket error pour ${socket.data.playerId}:`, error);
    });
  });

  return io;
}

export function getConnectedPlayers(gameId: string): string[] {
  const room = gameRooms.get(gameId);
  return room ? Array.from(room.connectedPlayers) : [];
}

export function getRoomInfo(gameId: string) {
  return gameRooms.get(gameId);
}

