import express from 'express';
import http from 'http';
import { initializeSocketServer } from './lib/socket-server';
import path from 'path';
import { readdirSync, statSync } from 'fs';

const app = express();
const PORT = process.env.SOCKET_PORT || 3001;
const server = http.createServer(app);

// Middleware et routes
app.use(express.json());

// Exemple de route
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Fonction récursive pour charger les routes dans les sous-dossiers
function loadRoutes(basePath, baseRoute = '') {
  readdirSync(basePath).forEach((item) => {
    const itemPath = path.join(basePath, item);
    if (statSync(itemPath).isDirectory()) {
      loadRoutes(itemPath, `${baseRoute}/${item}`);
    } else if (item === 'route.ts') {
      try {
        const route = require(itemPath);
        if (route && route.default) {
          app.use(`${baseRoute}`, route.default);
        }
      } catch (err) {
        console.warn(`Impossible de charger la route ${baseRoute}:`, err);
      }
    }
  });
}

// Charger dynamiquement les routes API
const apiPath = path.join(__dirname, 'app', 'api');
loadRoutes(apiPath);

// Initialiser le serveur Socket.io (toute la logique socket est centralisée dans lib/socket-server.ts)
initializeSocketServer(server);

// Démarrer le serveur
server.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════╗`);
  console.log(`║  🎮 Serveur WebSocket Puissance 4    ║`);
  console.log(`║  Écoute sur le port ${PORT}            ║`);
  console.log(`╚══════════════════════════════════════╝\n  `);
  console.log(`📡 WebSocket actif sur ws://localhost:${PORT}`);
});

// Gestion des erreurs
server.on('error', (error) => {
  console.error('❌ Erreur serveur:', error);
});

process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt du serveur...');
  server.close(() => {
    console.log('✅ Serveur fermé');
    process.exit(0);
  });
});

// Exporter l'application pour les tests
export { app, server };
