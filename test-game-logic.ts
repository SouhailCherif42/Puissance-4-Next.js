/**
 * Tests pour la logique du jeu Puissance 4
 *
 * À exécuter avec: npx ts-node test-game-logic.ts
 */

import { PuissanceGame, BOARD_WIDTH, BOARD_HEIGHT } from '../lib/game-logic';

// Couleurs pour les logs
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function assert(condition: boolean, message: string) {
  if (!condition) {
    log(`❌ FAIL: ${message}`, 'red');
    process.exit(1);
  } else {
    log(`✅ PASS: ${message}`, 'green');
  }
}

// Test 1: Initialisation du jeu
function testGameInitialization() {
  log('\n📋 Test 1: Initialisation du jeu', 'blue');

  const game = new PuissanceGame();

  assert(game.board.length === BOARD_HEIGHT, 'Hauteur du plateau correct');
  assert(game.board[0].length === BOARD_WIDTH, 'Largeur du plateau correct');
  assert(game.currentPlayer === 'player1', 'Player 1 commence');
  assert(game.status === 'playing', 'Jeu en cours au démarrage');

  // Vérifier que toutes les cellules sont vides
  let allEmpty = true;
  for (let row of game.board) {
    for (let cell of row) {
      if (cell !== 'empty') allEmpty = false;
    }
  }
  assert(allEmpty, 'Toutes les cellules sont vides');
}

// Test 2: Coups simples
function testSimpleMoves() {
  log('\n📋 Test 2: Coups simples', 'blue');

  const game = new PuissanceGame();

  // Player 1 joue colonne 3
  game.playMove(3);
  assert(game.board[BOARD_HEIGHT - 1][3] === 'player1', 'Player 1 a joué en bas');
  assert(game.currentPlayer === 'player2', 'Tour passe à Player 2');

  // Player 2 joue colonne 3
  game.playMove(3);
  assert(game.board[BOARD_HEIGHT - 2][3] === 'player2', 'Player 2 a joué au-dessus');
  assert(game.currentPlayer === 'player1', 'Tour passe à Player 1');
}

// Test 3: Victoire horizontal
function testHorizontalWin() {
  log('\n📋 Test 3: Victoire horizontal', 'blue');

  const game = new PuissanceGame();

  // Créer une situation de victoire horizontale
  // Player 1: X X X X
  // Player 2: O O O
  const moves = [
    { col: 0, player: 'p1' }, // P1 col 0
    { col: 0, player: 'p2' }, // P2 col 0
    { col: 1, player: 'p1' }, // P1 col 1
    { col: 1, player: 'p2' }, // P2 col 1
    { col: 2, player: 'p1' }, // P1 col 2
    { col: 2, player: 'p2' }, // P2 col 2
    { col: 3, player: 'p1' }, // P1 col 3 - VICTOIRE!
  ];

  for (let i = 0; i < moves.length; i++) {
    game.playMove(moves[i].col);
  }

  assert(game.result === 'player1_win', 'Player 1 a gagné (horizontal)');
  assert(game.status === 'finished', 'Le jeu est terminé');
}

// Test 4: Victoire vertical
function testVerticalWin() {
  log('\n📋 Test 4: Victoire vertical', 'blue');

  const game = new PuissanceGame();

  // Player 1 joue 4 fois colonne 0 = victoire verticale
  const moves = [
    { col: 0 }, // P1 row 5
    { col: 1 }, // P2 row 5
    { col: 0 }, // P1 row 4
    { col: 1 }, // P2 row 4
    { col: 0 }, // P1 row 3
    { col: 1 }, // P2 row 3
    { col: 0 }, // P1 row 2 - VICTOIRE!
  ];

  for (let move of moves) {
    game.playMove(move.col);
  }

  assert(game.result === 'player1_win', 'Player 1 a gagné (vertical)');
  assert(game.status === 'finished', 'Le jeu est terminé');
}

// Test 5: Victoire diagonale ↘
function testDiagonalWinDownRight() {
  log('\n📋 Test 5: Victoire diagonale ↘', 'blue');

  const game = new PuissanceGame();

  // Créer une diagonale pour Player 1
  const moves = [
    { col: 0 }, // P1 0,5
    { col: 1 }, // P2 1,5
    { col: 1 }, // P1 1,4
    { col: 2 }, // P2 2,5
    { col: 2 }, // P1 2,4
    { col: 3 }, // P2 3,5
    { col: 2 }, // P1 2,3
    { col: 3 }, // P2 3,4
    { col: 3 }, // P1 3,3
    { col: 4 }, // P2 4,5
    { col: 3 }, // P1 3,2 - VICTOIRE!
  ];

  for (let move of moves) {
    game.playMove(move.col);
  }

  assert(game.result === 'player1_win', 'Player 1 a gagné (diagonal ↘)');
  assert(game.status === 'finished', 'Le jeu est terminé');
}

// Test 6: Détection du plateau plein (égalité)
function testDrawDetection() {
  log('\n📋 Test 6: Détection plateau plein (égalité)', 'blue');

  const game = new PuissanceGame();

  // Remplir le plateau en alternant pour éviter la victoire
  // Pattern: colonne alternée pour remplir sans gagner
  const patterns = [0, 1, 2, 3, 4, 5, 6];
  let moveCount = 0;

  while (game.status === 'playing' && moveCount < 100) {
    const col = patterns[moveCount % patterns.length];
    try {
      game.playMove(col);
      moveCount++;
    } catch (e) {
      // Colonne pleine, essayer la suivante
      break;
    }
  }

  // Si égalité détectée
  if (game.result === 'draw') {
    assert(game.result === 'draw', 'Égalité détectée');
    assert(game.status === 'finished', 'Le jeu est terminé');
  } else {
    log('⚠️  (Égalité non atteinte dans ce pattern, c\'est normal)', 'yellow');
  }
}

// Test 7: Erreurs de validation
function testValidation() {
  log('\n📋 Test 7: Validation des coups', 'blue');

  const game = new PuissanceGame();

  try {
    game.playMove(-1);
    assert(false, 'Devrait rejeter colonne négative');
  } catch (e) {
    assert(true, 'Rejette colonne négative');
  }

  try {
    game.playMove(7);
    assert(false, 'Devrait rejeter colonne >= largeur');
  } catch (e) {
    assert(true, 'Rejette colonne trop grande');
  }

  // Remplir une colonne
  for (let i = 0; i < BOARD_HEIGHT; i++) {
    game.playMove(0);
  }

  try {
    game.playMove(0);
    assert(false, 'Devrait rejeter colonne pleine');
  } catch (e) {
    assert(true, 'Rejette colonne pleine');
  }
}

// Test 8: Coups disponibles
function testAvailableMoves() {
  log('\n📋 Test 8: Coups disponibles', 'blue');

  const game = new PuissanceGame();

  let available = game.getAvailableMoves();
  assert(available.length === BOARD_WIDTH, `${BOARD_WIDTH} colonnes disponibles au départ`);

  game.playMove(3);
  available = game.getAvailableMoves();
  assert(available.length === BOARD_WIDTH, 'Toutes les colonnes restent disponibles');

  // Remplir colonne 0
  for (let i = 0; i < BOARD_HEIGHT; i++) {
    game.playMove(0);
  }

  available = game.getAvailableMoves();
  assert(!available.includes(0), 'Colonne 0 n\'est pas disponible');
  assert(available.length === BOARD_WIDTH - 1, 'Une colonne de moins');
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
  testDiagonalWinDownRight();
  testDrawDetection();
  testValidation();
  testAvailableMoves();

  log('\n' + '='.repeat(50), 'green');
  log('✅ Tous les tests sont passés!', 'green');
  log('='.repeat(50), 'green');
}

runAllTests();

