'use client';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useRouter } from 'next/navigation';

export default function GameInstancePage({ params }: { params: { id: string } }) {
  const [game, setGame] = useState<any>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [playerId, setPlayerId] = useState<string>('');
  const router = useRouter();

  // 1. Initialisation Auth
  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (!data.user) router.push('/');
      setPlayerId(data.user.id);
    });

    // Charger l'état initial
    fetch(`/api/game/get?gameId=${params.id}`)
        .then(res => res.json())
        .then(data => setGame(data.game));
  }, [params.id, router]);

  // 2. Gestion Socket (Une seule fois quand playerId est prêt)
  useEffect(() => {
    if (!playerId) return;

    const newSocket = io('http://localhost:3001', {
      query: { playerId }
    });

    newSocket.on('connect', () => {
      newSocket.emit('game:join', { gameId: params.id });
    });

    newSocket.on('game:updateState', (data) => {
      setGame(data.gameState);
    });

    setSocket(newSocket);

    return () => {
      newSocket.emit('game:leave', { gameId: params.id });
      newSocket.disconnect();
    };
  }, [playerId, params.id]);

  const handlePlayMove = async (col: number) => {
    const res = await fetch('/api/game/play', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: params.id, playerId, col }),
    });

    const data = await res.json();
    if (res.ok) {
      setGame(data.game);
      // On informe les autres via socket
      socket?.emit('game:move', {
        gameId: params.id,
        col,
        gameState: data.game
      });
    }
  };

  if (!game) return <div className="text-white">Connexion à la partie...</div>;

  return (
      <div className="min-h-screen bg-blue-900 flex flex-col items-center justify-center p-4">
        <h2 className="text-white text-2xl mb-4">Partie : {params.id}</h2>

        {/* Grille de jeu (ton composant actuel) */}
        <div className="bg-blue-600 p-4 rounded-xl shadow-2xl">
          <div className="grid grid-cols-7 gap-2">
            {game.boardState?.grid?.map((row: any[], rIdx: number) => (
                row.map((cell: any, cIdx: number) => (
                    <button
                        key={`${rIdx}-${cIdx}`}
                        onClick={() => handlePlayMove(cIdx)}
                        disabled={game.currentPlayer !== (game.player1Id === playerId ? 'player1' : 'player2')}
                        className={`w-12 h-12 rounded-full ${
                            cell === 'empty' ? 'bg-white' : cell === 'player1' ? 'bg-red-500' : 'bg-yellow-400'
                        }`}
                    />
                ))
            ))}
          </div>
        </div>

        <button
            onClick={() => router.push('/dashboard')}
            className="mt-8 text-white underline"
        >
          Quitter et revenir au lobby
        </button>
      </div>
  );
}