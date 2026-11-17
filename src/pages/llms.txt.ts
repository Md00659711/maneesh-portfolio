import type { APIRoute } from 'astro';
import { siteSummary } from '@/lib/summary';

// /llms.txt: a plain-text summary of the site for AI assistants and answer engines (GEO/AEO).
export const GET: APIRoute = async ({ site }) =>
  new Response(await siteSummary(site), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
