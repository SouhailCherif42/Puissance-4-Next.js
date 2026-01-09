'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LobbyPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [waitingGames, setWaitingGames] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Vérification auth et récupération parties
        fetch('/api/auth/me').then(res => res.json()).then(data => {
            if (!data.user) router.push('/');
            setUser(data.user);
        });

        fetch('/api/game/waiting').then(res => res.json()).then(data => {
            setWaitingGames(data.games || []);
            setLoading(false);
        });
    }, [router]);

    const handleCreateGame = async () => {
        const res = await fetch('/api/game/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerId: user.id }),
        });
        const data = await res.json();
        if (res.ok) router.push(`/game/${data.game.id}`);
    };

    const handleJoinGame = async (gameId: string) => {
        const res = await fetch('/api/game/join', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gameId, playerId: user.id }),
        });
        if (res.ok) router.push(`/game/${gameId}`);
    };



    return (
        <div className="min-h-screen bg-slate-900 p-8">
            <div className="max-w-4xl mx-auto bg-white rounded-xl p-8">
                <h1 className="text-3xl text-black font-bold mb-6">Lobby Puissance 4</h1>
                <button
                    onClick={handleCreateGame}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg font-bold mb-8 hover:bg-green-700"
                >
                    ➕ Créer une nouvelle partie
                </button>

                <div className="border-t pt-6">
                    <h2 className="text-xl text-black font-semibold mb-4">Parties disponibles</h2>
                    <div className="grid gap-4">
                        {waitingGames.map(g => (
                            <div key={g.id} className="flex justify-between items-center p-4 bg-gray-100 rounded">
                                <span>Partie de {g.player1Name || 'Anonyme'}</span>
                                <button
                                    onClick={() => handleJoinGame(g.id)}
                                    className="bg-blue-600 text-white px-4 py-2 rounded"
                                >
                                    Rejoindre
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}