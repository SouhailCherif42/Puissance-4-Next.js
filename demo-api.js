#!/usr/bin/env node
/**
 * Script de démonstration de l'API Puissance 4
 *
 * Simule une partie complète entre deux joueurs
 */

const http = require('http');

const API_BASE = 'http://localhost:3000';

// Couleurs pour les logs
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Utilitaire pour faire des requêtes HTTP
function makeRequest(method, endpoint, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, API_BASE);

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          resolve(JSON.parse(responseData));
        } catch (e) {
          reject(new Error(`Invalid JSON response: ${responseData}`));
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function demonstrateGame() {
  log('\n' + '='.repeat(60), 'blue');
  log('🎮 DÉMONSTRATION API PUISSANCE 4', 'blue');
  log('='.repeat(60), 'blue');

  try {
    // IDs des joueurs
    const player1Id = 'player-001';
    const player2Id = 'player-002';

    log('\n📋 Étape 1: Joueur 1 crée une partie', 'yellow');
    const createRes = await makeRequest('POST', '/api/game/create', {
      playerId: player1Id,
    });

    if (!createRes.ok) {
      throw new Error(`Failed to create game: ${createRes.error}`);
    }

    const gameId = createRes.game.id;
    log(`✅ Partie créée: ${gameId}`, 'green');
    log(`   Status: ${createRes.game.status}`);
    log(`   Joueur 1: ${createRes.game.player1Id}`);

    // Lister les parties en attente
    log('\n📋 Étape 2: Lister les parties en attente', 'yellow');
    const listRes = await makeRequest('GET', '/api/game/list');
    log(`✅ ${listRes.games.length} partie(s) en attente`, 'green');

    // Joueur 2 rejoint
    log('\n📋 Étape 3: Joueur 2 rejoint la partie', 'yellow');
    const joinRes = await makeRequest('POST', '/api/game/join', {
      gameId: gameId,
      playerId: player2Id,
    });

    if (!joinRes.ok) {
      throw new Error(`Failed to join game: ${joinRes.error}`);
    }

    log(`✅ Joueur 2 a rejoint`, 'green');
    log(`   Joueur 2: ${joinRes.game.player2Id}`);
    log(`   Status: ${joinRes.game.status}`);

    // Jouer 7 coups pour obtenir une victoire
    log('\n📋 Étape 4: Jouer les coups', 'yellow');

    const moves = [
      { col: 0, player: 'Player 1' },
      { col: 0, player: 'Player 2' },
      { col: 1, player: 'Player 1' },
      { col: 1, player: 'Player 2' },
      { col: 2, player: 'Player 1' },
      { col: 2, player: 'Player 2' },
      { col: 3, player: 'Player 1' }, // Victoire!
    ];

    let currentGame = joinRes.game;

    for (let i = 0; i < moves.length; i++) {
      const move = moves[i];
      const playerId = i % 2 === 0 ? player1Id : player2Id;

      log(`\nCoup ${i + 1}: ${move.player} joue colonne ${move.col}`, 'blue');

      const playRes = await makeRequest('POST', '/api/game/play', {
        gameId: gameId,
        playerId: playerId,
        col: move.col,
      });

      if (!playRes.ok) {
        throw new Error(`Failed to play move: ${playRes.error}`);
      }

      currentGame = playRes.game;

      // Afficher le plateau
      log(`   Status: ${playRes.game.status}`, 'blue');
      if (playRes.game.status === 'playing') {
        log(`   Prochain joueur: ${playRes.game.currentPlayer}`, 'blue');
      }

      // Afficher une représentation ASCII du plateau
      const grid = playRes.game.boardState.grid;
      log('\n   Plateau:', 'blue');
      for (let row of grid) {
        const line = row
          .map((cell) => {
            if (cell === 'empty') return '⚪';
            if (cell === 'player1') return '🔴';
            return '🟡';
          })
          .join(' ');
        log(`   ${line}`, 'blue');
      }
    }

    // Afficher le résultat final
    log('\n📋 Étape 5: Résultat final', 'yellow');
    log(`✅ Partie terminée`, 'green');
    log(`   Status: ${currentGame.status}`, 'green');
    log(`   Résultat: ${currentGame.result}`, 'green');

    if (currentGame.result === 'player1_win') {
      log('   🏆 Joueur 1 gagne!', 'green');
    } else if (currentGame.result === 'player2_win') {
      log('   🏆 Joueur 2 gagne!', 'green');
    } else if (currentGame.result === 'draw') {
      log('   🤝 Égalité!', 'green');
    }

    log('\n' + '='.repeat(60), 'green');
    log('✅ Démonstration terminée avec succès!', 'green');
    log('='.repeat(60), 'green');

  } catch (error) {
    log('\n❌ Erreur:', 'red');
    log(error.message, 'red');
    log('\nAssurez-vous que:', 'yellow');
    log('1. L\'application Next.js est en cours d\'exécution (npm run dev)', 'yellow');
    log('2. La base de données est accessible', 'yellow');
    log('3. Les tables sont créées (npx ts-node scripts/init-db.ts)', 'yellow');
    process.exit(1);
  }
}

// Attendre un peu avant de démarrer pour que le serveur soit prêt
setTimeout(() => {
  demonstrateGame();
}, 2000);

