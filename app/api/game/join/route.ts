import { NextResponse } from 'next/server';
import { joinGame } from '@/lib/game-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { gameId, playerId } = body;

    if (!gameId || !playerId) {
      return NextResponse.json({ error: 'gameId and playerId are required' }, { status: 400 });
    }

    const game = await joinGame(gameId, playerId);

    return NextResponse.json({
      ok: true,
      game: {
        id: game.id,
        player1Id: game.player1Id,
        player2Id: game.player2Id,
        status: game.status,
        boardState: JSON.parse(game.boardState),
        currentPlayer: game.currentPlayer,
      },
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err?.message || 'Failed to join game' },
      { status: 400 }
    );
  }
}

