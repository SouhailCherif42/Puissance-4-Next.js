'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function GamePage() {
  const [gameId, setGameId] = useState<string>('');
  const [game, setGame] = useState<any>(null);
  const [playerId, setPlayerId] = useState<string>('');
  const [playerName, setPlayerName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [waitingGames, setWaitingGames] = useState<any[]>([]);
  const [showGames, setShowGames] = useState(false);

  // Charger les parties en attente
  const loadWaitingGames = async () => {
    try {
      const res = await fetch('/api/game/list');
      if (res.ok) {
        const data = await res.json();
        setWaitingGames(data.games);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des parties');
    }
  };

  useEffect(() => {
    if (showGames) {
      loadWaitingGames();
      const interval = setInterval(loadWaitingGames, 3000);
      return () => clearInterval(interval);
    }
  }, [showGames]);

  // Créer une nouvelle partie
  const handleCreateGame = async () => {
    if (!playerId) {
      setError('Player ID is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/game/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId }),
      });

      if (!res.ok) {
        throw new Error('Failed to create game');
      }

      const data = await res.json();
      setGameId(data.game.id);
      setGame(data.game);
      setShowGames(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Rejoindre une partie
  const handleJoinGame = async (selectedGameId?: string) => {
    const targetGameId = selectedGameId || gameId;

    if (!targetGameId || !playerId) {
      setError('Game ID and Player ID are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/game/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: targetGameId, playerId }),
      });

      if (!res.ok) {
        throw new Error('Failed to join game');
      }

      const data = await res.json();
      setGameId(targetGameId);
      setGame(data.game);
      setShowGames(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Jouer un coup
  const handlePlayMove = async (col: number) => {
    if (!gameId || !playerId) {
      setError('Game ID and Player ID are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/game/play', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, playerId, col }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to play move');
      }

      const data = await res.json();
      setGame(data.game);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const displayName = playerName || playerId?.slice(0, 8) || 'Player';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-white mb-2 drop-shadow-lg">🔴 Puissance 4</h1>
          <p className="text-blue-100 text-lg">Jeu en ligne multiplayer</p>
          <Link href="/dashboard" className="text-white hover:text-blue-200 mt-4 inline-block text-sm">
            ← Retour au tableau de bord
          </Link>
        </div>

        {/* Setup Section */}
        {!game && (
          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8 mb-6 max-w-2xl mx-auto">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Votre ID (ou nom d'utilisateur)
                </label>
                <input
                  type="text"
                  value={playerId}
                  onChange={(e) => setPlayerId(e.target.value)}
                  placeholder="Entrez votre ID utilisateur"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nom d'affichage (optionnel)
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Votre surnom"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <button
                  onClick={handleCreateGame}
                  disabled={loading}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-4 rounded-lg transition transform hover:scale-105 active:scale-95"
                >
                  {loading ? '⏳ Création...' : '➕ Créer une partie'}
                </button>

                <button
                  onClick={() => setShowGames(!showGames)}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition transform hover:scale-105 active:scale-95"
                >
                  {showGames ? '❌ Fermer' : '👥 Voir les parties'}
                </button>
              </div>

              {showGames && (
                <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200">
                  <h3 className="font-bold text-gray-800 mb-3">Parties en attente:</h3>
                  {waitingGames.length > 0 ? (
                    <div className="space-y-2">
                      {waitingGames.map((g) => (
                        <div key={g.id} className="flex items-center justify-between bg-white p-3 rounded border border-gray-200">
                          <div className="text-sm">
                            <p className="font-semibold text-gray-800">Créée par {g.player1Id?.slice(0, 8)}</p>
                            <p className="text-xs text-gray-500">{new Date(g.createdAt).toLocaleTimeString()}</p>
                          </div>
                          <button
                            onClick={() => {
                              setGameId(g.id);
                              handleJoinGame(g.id);
                            }}
                            disabled={loading}
                            className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-bold py-1 px-3 rounded text-sm transition"
                          >
                            Rejoindre
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600 text-center py-4">Aucune partie en attente...</p>
                  )}
                </div>
              )}

              <div className="border-t-2 border-gray-200 pt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ou rejoindre une partie existante
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={gameId}
                    onChange={(e) => setGameId(e.target.value)}
                    placeholder="Coller l'ID de la partie"
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                  <button
                    onClick={() => handleJoinGame()}
                    disabled={loading}
                    className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition"
                  >
                    {loading ? '⏳' : '✓'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded">
                  <p className="font-semibold">❌ Erreur</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Game Board */}
        {game && (
          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8 max-w-2xl mx-auto">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Partie {game.id.slice(0, 8)}</h2>
              <div className="flex flex-wrap gap-4 text-sm">
                <p className="text-gray-600">
                  Statut: <span className="font-bold text-blue-600">{game.status}</span>
                </p>
                {game.status === 'finished' && game.result && (
                  <p className="text-gray-600">
                    Résultat: <span className="font-bold text-green-600">{game.result === 'draw' ? '🤝 Égalité' : game.result === 'player1_win' ? '🏆 Joueur 1 gagne!' : '🏆 Joueur 2 gagne!'}</span>
                  </p>
                )}
                {game.status === 'playing' && (
                  <p className="text-gray-600">
                    Au tour de: <span className="font-bold text-purple-600">{game.currentPlayer === 'player1' ? 'Joueur 1' : 'Joueur 2'}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Board */}
            <div className="flex justify-center mb-6">
              <div className="bg-blue-600 p-4 rounded-lg inline-block">
                <div className="grid grid-cols-7 gap-1">
                  {game.boardState?.grid?.map((row: any[], rowIndex: number) =>
                    row.map((cell: any, colIndex: number) => (
                      <button
                        key={`${rowIndex}-${colIndex}`}
                        onClick={() => {
                          if (game.status === 'playing' && !loading) {
                            handlePlayMove(colIndex);
                          }
                        }}
                        disabled={game.status !== 'playing' || loading}
                        title={`Colonne ${colIndex}`}
                        className={`w-14 h-14 rounded-full font-bold text-2xl transition transform hover:scale-110 active:scale-95 shadow-lg ${
                          cell === 'empty'
                            ? 'bg-white hover:bg-gray-200 disabled:bg-white cursor-pointer'
                            : cell === 'player1'
                            ? 'bg-red-500 cursor-not-allowed'
                            : 'bg-yellow-400 cursor-not-allowed'
                        }`}
                      >
                        {cell === 'player1' ? '🔴' : cell === 'player2' ? '🟡' : ''}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded mb-4">
                <p className="font-semibold">❌ {error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setGame(null);
                  setGameId('');
                  setError('');
                }}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                ← Retour au menu
              </button>
              {game.status === 'finished' && (
                <button
                  onClick={() => {
                    setGame(null);
                    setGameId('');
                    handleCreateGame();
                  }}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  ➕ Nouvelle partie
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

