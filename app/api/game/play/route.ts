import { NextResponse } from 'next/server';
import { playMove } from '@/lib/game-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { gameId, playerId, col } = body;

    if (!gameId || !playerId || col === undefined) {
      return NextResponse.json(
        { error: 'gameId, playerId, and col are required' },
        { status: 400 }
      );
    }

    if (typeof col !== 'number' || col < 0 || col >= 7) {
      return NextResponse.json(
        { error: 'col must be a number between 0 and 6' },
        { status: 400 }
      );
    }

    const game = await playMove(gameId, playerId, col);

    return NextResponse.json({
      ok: true,
      game: {
        id: game.id,
        player1Id: game.player1Id,
        player2Id: game.player2Id,
        status: game.status,
        result: game.result,
        boardState: JSON.parse(game.boardState),
        currentPlayer: game.currentPlayer,
      },
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err?.message || 'Failed to play move' },
      { status: 400 }
    );
  }
}

