/**
 * Wrapper pour les routes API qui ont besoin de la base de données
 * Détecte et gère correctement le build time vs runtime
 */

import { NextResponse } from 'next/server';

export type ApiHandler = (req: Request) => Promise<Response>;

export function withDb(handler: ApiHandler): ApiHandler {
  return async (req: Request) => {
    try {
      return await handler(req);
    } catch (error: any) {
      // If database connection fails during build, return a graceful error
      if (error?.code === 'PROTOCOL_CONNECTION_LOST' ||
          error?.code === 'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR' ||
          error?.message?.includes('getaddrinfo ENOTFOUND') ||
          error?.message?.includes('connect ECONNREFUSED')) {
        console.warn('Database unavailable:', error.message);
        return NextResponse.json(
          { error: 'Service temporarily unavailable' },
          { status: 503 }
        );
      }
      throw error;
    }
  };
}

