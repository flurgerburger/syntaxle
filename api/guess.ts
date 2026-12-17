import { handlePostGuess, type GuessRequestBody } from '../server/handlers';

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as GuessRequestBody;
    const forwarded = request.headers.get('x-forwarded-for') ?? '';
    const clientIp = forwarded.split(',')[0]?.trim() || 'unknown';
    const result = await handlePostGuess(body, clientIp);
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('POST /api/guess error:', err);
    return Response.json({ error: 'Invalid request or server error' }, { status: 400 });
  }
}
