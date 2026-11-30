// POST /api/receptionist/ (trailing slash: the site uses trailingSlash "always"): the only server-rendered route on the site (everything else is static HTML).
// Needs ANTHROPIC_API_KEY in Vercel → Settings → Environment Variables. Without it the demo says it is offline.
import type { APIRoute } from 'astro';
import Anthropic from '@anthropic-ai/sdk';
import { LIMITS, runReceptionist, type DemoTurn } from '@/lib/receptionist';

export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

// Best-effort per-IP limit. Serverless instances do not share memory, so also set a monthly spend limit in the
// Anthropic Console: that is the real cost cap.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMITS.perIpPerHour;
}

function parseHistory(body: unknown): DemoTurn[] | null {
  const messages = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > LIMITS.maxTurns) return null;
  const turns: DemoTurn[] = [];
  for (const [i, m] of messages.entries()) {
    const role = (m as DemoTurn)?.role;
    const content = (m as DemoTurn)?.content;
    if (role !== (i % 2 === 0 ? 'user' : 'assistant')) return null; // must alternate, starting with the visitor
    if (typeof content !== 'string' || !content.trim()) return null;
    if (role === 'user' && content.length > LIMITS.maxChars) return null;
    turns.push({ role, content: content.slice(0, 2000) });
  }
  return turns.at(-1)?.role === 'user' ? turns : null;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // Only this site's pages may call the endpoint. Compare with the Host the browser used: on Vercel the
  // function's own URL is an internal deployment host, not the public domain.
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return json({ error: 'forbidden' }, 403);

  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'offline' }, 503);

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'unknown';
  if (rateLimited(ip)) return json({ error: 'rate_limited' }, 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const history = parseHistory(body);
  if (!history) return json({ error: 'bad_request' }, 400);

  try {
    return json(await runReceptionist(history));
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 429);
    if (error instanceof Anthropic.AuthenticationError) {
      console.error('receptionist: invalid ANTHROPIC_API_KEY');
      // Distinct from 'offline' (no key at all) so a rejected key is easy to diagnose; the UI shows the same message.
      return json({ error: 'key_rejected' }, 503);
    }
    if (error instanceof Anthropic.APIError) console.error(`receptionist: API error ${error.status}`, error.message);
    else console.error('receptionist: unexpected error', error);
    return json({ error: 'failed' }, 502);
  }
};
