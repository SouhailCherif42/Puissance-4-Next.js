import { NextResponse } from 'next/server';
import { createGame } from '@/lib/game-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { playerId } = body;

    if (!playerId) {
      return NextResponse.json({ error: 'playerId is required' }, { status: 400 });
    }

    const game = await createGame(playerId);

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
    }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to create game' }, { status: 500 });
  }
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    return await POST(req, res);
  }
  res.status(405).send('Method Not Allowed');
}
