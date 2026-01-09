import { getPool } from './database';
import type { RowDataPacket } from 'mysql2/promise';
import { PuissanceGame, GameBoard } from './game-logic';
import { emitGameUpdate } from '@/lib/socket-server'; // Importer la fonction pour émettre des événements WebSocket

export interface Game extends RowDataPacket {
  id: string;
  player1Id: string;
  player2Id: string | null;
  boardState: string; // JSON stringified
  currentPlayer: 'player1' | 'player2';
  status: 'waiting' | 'playing' | 'finished';
  result: 'player1_win' | 'player2_win' | 'draw' | null;
  createdAt: Date;
  updatedAt: Date;
}

async function getSafePool() {
  try {
    return await getPool();
  } catch (error) {
    return null;
  }
}

export async function createGame(player1Id: string): Promise<Game> {
  const pool = await getSafePool();
  if (!pool) throw new Error('Database not available');

  const gameId = require('crypto').randomUUID();
  const game = new PuissanceGame();
  const boardState = JSON.stringify(game.getState());

  await (pool as any).query(
      `INSERT INTO games (id, player1Id, player2Id, boardState, status, result, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [gameId, player1Id, null, boardState, 'waiting', null]
  );


  const [rows] = await (pool as any).query(
    'SELECT * FROM games WHERE id = ? LIMIT 1',
    [gameId]
  );

  if (rows.length === 0) throw new Error('Failed to create game');
  return (rows[0] as Game);
}

export async function getGame(gameId: string): Promise<Game | null> {
  const pool = await getSafePool();
  if (!pool) return null;

  console.log(`Fetching game with ID: ${gameId}`); // Ajout d'un log pour déboguer

  const [rows] = await (pool as any).query(
    'SELECT * FROM games WHERE id = ? LIMIT 1',
    [gameId]
  );

  console.log(`Game fetch result:`, rows); // Log des résultats de la requête

  return rows.length > 0 ? (rows[0] as Game) : null;
}

export async function joinGame(gameId: string, player2Id: string): Promise<Game> {
  const pool = await getSafePool();
  if (!pool) throw new Error('Database not available');

  // Vérifier si player2Id existe dans la table users
  const [userRows] = await (pool as any).query(
    'SELECT id FROM users WHERE id = ? LIMIT 1',
    [player2Id]
  );

  if (userRows.length === 0) {
    throw new Error('Player2 does not exist');
  }

  const game = await getGame(gameId);
  if (!game) throw new Error('Game not found');
  if (game.player2Id) throw new Error('Game is full');
  if (game.status !== 'waiting') throw new Error('Game has already started');

  await (pool as any).query(
    `UPDATE games SET player2Id = ?, status = ?, updatedAt = NOW()
     WHERE id = ?`,
    [player2Id, 'playing', gameId]
  );

  const updated = await getGame(gameId);
  if (!updated) throw new Error('Failed to join game');

  // Émettre un événement WebSocket pour informer les autres clients
  emitGameUpdate(updated);

  return updated;
}

export async function playMove(gameId: string, playerId: string, col: number): Promise<Game> {
  const pool = await getSafePool();
  if (!pool) throw new Error('Database not available');

  const game = await getGame(gameId);
  if (!game) throw new Error('Game not found');
  if (game.status !== 'playing') throw new Error('Game is not active');

  // Vérifier que c'est le tour du joueur
  const expectedPlayer = game.currentPlayer === 'player1' ? game.player1Id : game.player2Id;
  if (playerId !== expectedPlayer) {
    throw new Error('Not your turn');
  }

  // Reconstruire le jeu et jouer le coup
  const boardData = JSON.parse(game.boardState);
  const gameInstance = new PuissanceGame();
  gameInstance.board = boardData.grid;
  gameInstance.currentPlayer = game.currentPlayer;

  // Rejouer tous les coups précédents pour reconstruire l'état
  // TODO: Optimiser en sauvegardant les coups directement

  gameInstance.playMove(col);

  // Sauvegarder le nouvel état
  const newBoardState = JSON.stringify(gameInstance.getState());
  const newStatus = gameInstance.status;
  const newResult = gameInstance.result;
  const nextPlayer = gameInstance.currentPlayer;

  await (pool as any).query(
    `UPDATE games SET boardState = ?, currentPlayer = ?, status = ?, result = ?, updatedAt = NOW()
     WHERE id = ?`,
    [newBoardState, nextPlayer, newStatus, newResult, gameId]
  );

  const updated = await getGame(gameId);
  if (!updated) throw new Error('Failed to update game');
  return updated;
}

export async function getPlayerGames(playerId: string): Promise<Game[]> {
  const pool = await getSafePool();
  if (!pool) return [];

  const [rows] = await (pool as any).query(
    `SELECT * FROM games WHERE player1Id = ? OR player2Id = ?
     ORDER BY createdAt DESC`,
    [playerId, playerId]
  );

  return rows as Game[];
}

export async function getWaitingGames(): Promise<Game[]> {
  const pool = await getSafePool();
  if (!pool) return [];

  const [rows] = await (pool as any).query(
    `SELECT * FROM games WHERE status = 'waiting'
     ORDER BY createdAt DESC LIMIT 20`,
    []
  );

  return rows as Game[];
}

export async function listGames() {
  const pool = await getSafePool();
  if (!pool) return [];

  const [rows] = await (pool as any).query(
    `SELECT id, player1Id, player2Id, boardState, currentPlayer, status, createdAt, updatedAt FROM games`
  );
  return rows;
}
