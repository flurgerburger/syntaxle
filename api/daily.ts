import { handleGetDaily } from '../server/handlers';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const lang = url.searchParams.get('lang');
    const result = await handleGetDaily(lang);
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('GET /api/daily error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
