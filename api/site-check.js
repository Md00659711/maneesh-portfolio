// GET /api/site-check?url=example.com: the free "Is my WordPress site hacked?" checker.
// A Vercel serverless function (the rest of the site stays static). The checks live in lib/site-checks.mjs,
// shared with the outreach script. Set GOOGLE_API_KEY in Vercel to add the Google blacklist check.

import { analyse } from '../lib/site-checks.mjs';

export const config = { maxDuration: 45 };

// Best-effort limit per server instance: a few checks per visitor per minute is plenty for a real person.
const hits = new Map();
const LIMIT = 6;
const WINDOW = 60_000;
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });

  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'Too many checks in a minute. Please wait a moment and try again.' });

  const url = String(req.query.url ?? '').slice(0, 300);
  try {
    const r = await analyse(url, { googleKey: process.env.GOOGLE_API_KEY, speed: false, emails: false, cloaking: true });
    return res.status(200).json({
      url: r.url,
      reachable: r.reachable,
      status: r.status,
      title: r.title,
      wordpress: r.wordpress,
      ssl: r.ssl && { ok: r.ssl.ok, daysLeft: r.ssl.daysLeft },
      safeBrowsing: r.safeBrowsing === null ? 'skipped' : r.safeBrowsing.length ? r.safeBrowsing : 'clean',
      issues: r.issues,
      checks: r.checks,
    });
  } catch (e) {
    return res.status(400).json({ error: e.message || 'That address could not be checked.' });
  }
}
