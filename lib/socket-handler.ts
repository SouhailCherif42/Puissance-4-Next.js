// lib/socket-handler.ts
// Service pour gérer les événements Socket.io côté serveur
// Compatible avec les API routes de Next.js

import { Socket } from 'socket.io';

interface GameSession {
  gameId: string;
  players: Map<string, Socket>;
  messages: any[];
  lastUpdate: Date;
}

const gameSessions = new Map<string, GameSession>();

export function createGameSession(gameId: string): GameSession {
  if (!gameSessions.has(gameId)) {
    gameSessions.set(gameId, {
      gameId,
      players: new Map(),
      messages: [],
      lastUpdate: new Date(),
    });
  }
  return gameSessions.get(gameId)!;
}

export function addPlayerToSession(
  gameId: string,
  playerId: string,
  socket: Socket
): GameSession {
  const session = createGameSession(gameId);
  session.players.set(playerId, socket);
  session.lastUpdate = new Date();
  return session;
}

export function removePlayerFromSession(gameId: string, playerId: string) {
  const session = gameSessions.get(gameId);
  if (session) {
    session.players.delete(playerId);
    if (session.players.size === 0) {
      gameSessions.delete(gameId);
    }
  }
}

export function broadcastToGame(
  gameId: string,
  event: string,
  data: any
) {
  const session = gameSessions.get(gameId);
  if (!session) return;

  session.players.forEach((socket) => {
    socket.emit(event, data);
  });
}

export function addMessageToSession(gameId: string, message: any) {
  const session = gameSessions.get(gameId);
  if (session) {
    session.messages.push(message);
    // Garder seulement les 100 derniers messages
    if (session.messages.length > 100) {
      session.messages.shift();
    }
  }
}

export function getSessionMessages(gameId: string): any[] {
  const session = gameSessions.get(gameId);
  return session ? session.messages : [];
}

export function getGameSessions() {
  return {
    total: gameSessions.size,
    games: Array.from(gameSessions.entries()).map(([id, session]) => ({
      gameId: id,
      players: session.players.size,
      messages: session.messages.length,
      lastUpdate: session.lastUpdate,
    })),
  };
}

