import { NextResponse } from 'next/server';
import { getWaitingGames } from '@/lib/game-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function GET(req: Request) {
  try {
    const games = await getWaitingGames();

    return NextResponse.json({
      ok: true,
      games: games.map(game => ({
        id: game.id,
        player1Id: game.player1Id,
        createdAt: game.createdAt,
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch games' }, { status: 500 });
  }
}

