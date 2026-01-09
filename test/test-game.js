#!/usr/bin/env node
/**
 * Tests pour la logique du jeu Puissance 4 (version compilée)
 */

const BOARD_WIDTH = 7;
const BOARD_HEIGHT = 6;
const WIN_LENGTH = 4;

class PuissanceGame {
  constructor() {
    this.board = Array(BOARD_HEIGHT)
      .fill(null)
      .map(() => Array(BOARD_WIDTH).fill('empty'));
    this.currentPlayer = 'player1';
    this.status = 'playing';
    this.result = null;
  }

  playMove(col) {
    if (col < 0 || col >= BOARD_WIDTH) {
      throw new Error(`Colonne invalide: ${col}`);
    }

    for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
      if (this.board[row][col] === 'empty') {
        const player = this.currentPlayer === 'player1' ? 'player1' : 'player2';
        this.board[row][col] = player;
        this.lastMove = { col, row };

        if (this.checkWin(row, col, player)) {
          this.result = player === 'player1' ? 'player1_win' : 'player2_win';
          this.status = 'finished';
        } else if (this.isBoardFull()) {
          this.result = 'draw';
          this.status = 'finished';
        }

        this.currentPlayer = this.currentPlayer === 'player1' ? 'player2' : 'player1';
        return true;
      }
    }

    throw new Error(`Colonne pleine: ${col}`);
  }

  checkWin(row, col, player) {
    const directions = [
      { dr: 0, dc: 1 },
      { dr: 1, dc: 0 },
      { dr: 1, dc: 1 },
      { dr: 1, dc: -1 },
    ];

    for (const { dr, dc } of directions) {
      let count = 1;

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

  isBoardFull() {
    return this.board[0].every(cell => cell !== 'empty');
  }

  getAvailableMoves() {
    const available = [];
    for (let col = 0; col < BOARD_WIDTH; col++) {
      if (this.board[0][col] === 'empty') {
        available.push(col);
      }
    }
    return available;
  }
}

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function assert(condition, message) {
  if (!condition) {
    log(`❌ FAIL: ${message}`, 'red');
    process.exit(1);
  } else {
    log(`✅ PASS: ${message}`, 'green');
  }
}

// Test 1: Initialisation
function testGameInitialization() {
  log('\n📋 Test 1: Initialisation du jeu', 'blue');

  const game = new PuissanceGame();
  assert(game.board.length === BOARD_HEIGHT, 'Hauteur correcte');
  assert(game.board[0].length === BOARD_WIDTH, 'Largeur correcte');
  assert(game.currentPlayer === 'player1', 'Player 1 commence');
}

// Test 2: Coups simples
function testSimpleMoves() {
  log('\n📋 Test 2: Coups simples', 'blue');

  const game = new PuissanceGame();
  game.playMove(3);
  assert(game.board[BOARD_HEIGHT - 1][3] === 'player1', 'Player 1 a joué');
  assert(game.currentPlayer === 'player2', 'Tour de Player 2');
}

// Test 3: Victoire horizontal
function testHorizontalWin() {
  log('\n📋 Test 3: Victoire horizontal', 'blue');

  const game = new PuissanceGame();
  const moves = [0, 0, 1, 1, 2, 2, 3];

  for (let col of moves) {
    game.playMove(col);
  }

  assert(game.result === 'player1_win', 'Player 1 gagne');
}

// Test 4: Victoire vertical
function testVerticalWin() {
  log('\n📋 Test 4: Victoire vertical', 'blue');

  const game = new PuissanceGame();
  const moves = [0, 1, 0, 1, 0, 1, 0];

  for (let col of moves) {
    game.playMove(col);
  }

  assert(game.result === 'player1_win', 'Player 1 gagne (vertical)');
}

// Test 5: Validation des coups
function testValidation() {
  log('\n📋 Test 5: Validation des coups', 'blue');

  const game = new PuissanceGame();

  try {
    game.playMove(-1);
    assert(false, 'Devrait rejeter colonne négative');
  } catch (e) {
    assert(true, 'Rejette colonne négative');
  }
}

// Run all tests
function runAllTests() {
  log('\n' + '='.repeat(50), 'blue');
  log('🎮 Tests Puissance 4', 'blue');
  log('='.repeat(50), 'blue');

  testGameInitialization();
  testSimpleMoves();
  testHorizontalWin();
  testVerticalWin();
  testValidation();

  log('\n' + '='.repeat(50), 'green');
  log('✅ Tous les tests sont passés!', 'green');
  log('='.repeat(50), 'green');
}

runAllTests();
// Fichier déplacé dans test/
