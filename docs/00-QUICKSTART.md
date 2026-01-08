# 🚀 Quick Start - 5 Minutes

## Installation (1 min)

```bash
# Installer les dépendances (si ce n'est pas fait)
npm install
```

## Initialiser la BD (1 min)

```bash
# Créer les tables MySQL
npx ts-node scripts/init-db.ts
```

Variables `.env.local` requises:
```
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=puissance4
```

## Lancer l'App (1 min)

```bash
npm run dev
# http://localhost:3000/game
```

## Jouer (2 min)

### Avec 2 Joueurs

1. **Onglet 1**: Ouvrir http://localhost:3000/game
2. **Onglet 1**: Entrer votre nom → Créer une partie
3. **Copier** l'ID de la partie
4. **Onglet 2**: Ouvrir http://localhost:3000/game
5. **Onglet 2**: Entrer votre nom → Coller l'ID → Rejoindre
6. **Jouer** en cliquant sur les colonnes!

### Points Clés
- 🔴 = Joueur 1 (Rouge)
- 🟡 = Joueur 2 (Jaune)
- Faire 4 en ligne = Victoire
- **NOUVEAU**: Chat en temps réel! 💬
- **NOUVEAU**: Coups synchronisés instantanément! ⚡

## C'est Tout! 🎉

Vous jouez maintenant! 

### Prochaines lectures:
- Pour comprendre le code: [`01-GAME-LOGIC.md`](./01-GAME-LOGIC.md)
- Pour le WebSocket: [`03-WEBSOCKET-QUICKSTART.md`](./03-WEBSOCKET-QUICKSTART.md)
- Pour tout: [`INDEX.md`](./INDEX.md)

Enjoy! 🎮

