import { NextResponse } from 'next/server';
import { listGames } from '@/lib/game-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function GET() {
  try {
    const games = await listGames();

    return NextResponse.json({
      ok: true,
      games: games.map(game => ({
        id: game.id,
        player1Id: game.player1Id,
        player2Id: game.player2Id,
        status: game.status,
        boardState: JSON.parse(game.boardState),
        currentPlayer: game.currentPlayer,
        createdAt: game.createdAt,
        updatedAt: game.updatedAt,
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to list games' }, { status: 500 });
  }
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return await GET(req, res);
  }
  res.status(405).send('Method Not Allowed');
}
