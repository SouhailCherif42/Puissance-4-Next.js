import http from 'http';
import { initializeSocketServer } from './lib/socket-server';

const PORT = process.env.SOCKET_PORT || 3001;

// Créer un serveur HTTP simple
const server = http.createServer((req, res) => {
  // Répondre avec un message simple
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'WebSocket server is running', port: PORT }));
});

// Initialiser le serveur Socket.io
initializeSocketServer(server);

// Démarrer le serveur
server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════╗
║  🎮 Serveur WebSocket Puissance 4    ║
║  Écoute sur le port ${PORT}            ║
╚══════════════════════════════════════╝
  `);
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

