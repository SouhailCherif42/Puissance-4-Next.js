/**
 * Logique du jeu Puissance 4
 * Gère la grille, les coups, et la détection des victoires
 */

export type CellValue = 'empty' | 'player1' | 'player2';
export type GameStatus = 'waiting' | 'playing' | 'finished';
export type GameResult = 'player1_win' | 'player2_win' | 'draw' | null;

export interface GameBoard {
  grid: CellValue[][];
  lastMove?: { col: number; row: number };
}

export interface GameState {
  id: string;
  player1Id: string;
  player2Id: string | null;
  board: GameBoard;
  currentPlayer: 'player1' | 'player2';
  status: GameStatus;
  result: GameResult;
  createdAt: Date;
  updatedAt: Date;
}

export const BOARD_WIDTH = 7;
export const BOARD_HEIGHT = 6;
export const WIN_LENGTH = 4;

export class PuissanceGame {
  board: CellValue[][];
  currentPlayer: 'player1' | 'player2' = 'player1';
  lastMove?: { col: number; row: number };
  result: GameResult = null;
  status: GameStatus = 'playing';

  constructor() {
    // Initialiser une grille vide
    this.board = Array(BOARD_HEIGHT)
      .fill(null)
      .map(() => Array(BOARD_WIDTH).fill('empty'));
  }

  /**
   * Joue un coup à la colonne spécifiée
   * @returns true si le coup est valide et joué
   */
  playMove(col: number): boolean {
    if (col < 0 || col >= BOARD_WIDTH) {
      throw new Error(`Colonne invalide: ${col}`);
    }

    // Trouver la première ligne vide de bas en haut
    for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
      if (this.board[row][col] === 'empty') {
        // Placer le jeton
        const player = this.currentPlayer === 'player1' ? 'player1' : 'player2';
        this.board[row][col] = player;
        this.lastMove = { col, row };

        // Vérifier la victoire
        if (this.checkWin(row, col, player)) {
          this.result = player === 'player1' ? 'player1_win' : 'player2_win';
          this.status = 'finished';
        } else if (this.isBoardFull()) {
          this.result = 'draw';
          this.status = 'finished';
        }

        // Passer au joueur suivant
        this.currentPlayer = this.currentPlayer === 'player1' ? 'player2' : 'player1';
        return true;
      }
    }

    throw new Error(`Colonne pleine: ${col}`);
  }

  /**
   * Vérifie si le dernier coup a créé une victoire
   */
  private checkWin(row: number, col: number, player: CellValue): boolean {
    const directions = [
      { dr: 0, dc: 1 }, // Horizontal
      { dr: 1, dc: 0 }, // Vertical
      { dr: 1, dc: 1 }, // Diagonal ↘
      { dr: 1, dc: -1 }, // Diagonal ↙
    ];

    for (const { dr, dc } of directions) {
      let count = 1;

      // Compter dans une direction
      for (let i = 1; i < WIN_LENGTH; i++) {
        const newRow = row + dr * i;
        const newCol = col + dc * i;
        if (
          newRow >= 0 && newRow < BOARD_HEIGHT &&
          newCol >= 0 && newCol < BOARD_WIDTH &&
          this.board[newRow][newCol] === player
        ) {
          count++;
        } else {
          break;
        }
      }

      // Compter dans la direction opposée
      for (let i = 1; i < WIN_LENGTH; i++) {
        const newRow = row - dr * i;
        const newCol = col - dc * i;
        if (
          newRow >= 0 && newRow < BOARD_HEIGHT &&
          newCol >= 0 && newCol < BOARD_WIDTH &&
          this.board[newRow][newCol] === player
        ) {
          count++;
        } else {
          break;
        }
      }

      if (count >= WIN_LENGTH) {
        return true;
      }
    }

    return false;
  }

  /**
   * Vérifie si la grille est pleine (égalité)
   */
  private isBoardFull(): boolean {
    return this.board[0].every(cell => cell !== 'empty');
  }

  /**
   * Obtient l'état du jeu
   */
  getState(): GameBoard {
    return {
      grid: this.board,
      lastMove: this.lastMove,
    };
  }

  /**
   * Obtient les colonnes disponibles
   */
  getAvailableMoves(): number[] {
    const available: number[] = [];
    for (let col = 0; col < BOARD_WIDTH; col++) {
      if (this.board[0][col] === 'empty') {
        available.push(col);
      }
    }
    return available;
  }

  /**
   * Vérifie si la partie est terminée
   */
  isGameOver(): boolean {
    return this.status === 'finished';
  }
}

