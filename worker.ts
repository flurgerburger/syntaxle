import { handleGetDaily, handlePostGuess, type GuessRequestBody } from './server/handlers';

interface Env {
  DATABASE_URL?: string;
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/daily' && request.method === 'GET') {
      try {
        const result = await handleGetDaily(
          url.searchParams.get('lang'),
          new Date(),
          env.DATABASE_URL
        );
        return Response.json(result.body, { status: result.status });
      } catch (err) {
        console.error('GET /api/daily error:', err);
        return Response.json(
          { error: err instanceof Error ? err.message : 'Internal server error' },
          { status: 500 }
        );
      }
    }

    if (url.pathname === '/api/guess' && request.method === 'POST') {
      try {
        const body = (await request.json()) as GuessRequestBody;
        const clientIp =
          request.headers.get('cf-connecting-ip') ||
          request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
          'unknown';
        const result = await handlePostGuess(
          body,
          clientIp,
          new Date(),
          env.DATABASE_URL
        );
        return Response.json(result.body, { status: result.status });
      } catch (err) {
        console.error('POST /api/guess error:', err);
        return Response.json(
          { error: err instanceof Error ? err.message : 'Invalid request' },
          { status: 400 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
