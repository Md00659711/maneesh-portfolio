// Runs for every page while the site is built. Posts with a future `date` are not built yet (see
// isPublished in src/lib/blog.ts), so a link to one would 404. This turns such links into plain text.
// The daily rebuild restores each link on the day its post goes live.
import { defineMiddleware } from 'astro:middleware';
import { getCollection } from 'astro:content';
import { isPublished } from '@/lib/blog';

let scheduled: Set<string> | undefined;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (import.meta.env.DEV || !response.headers.get('content-type')?.includes('text/html')) return response;

  scheduled ??= new Set((await getCollection('blog', (p) => !isPublished(p))).map((p) => p.id));
  if (scheduled.size === 0) return response;

  const slugs = [...scheduled].map(escape).join('|');
  // <a ... href="/blog/<scheduled-slug>/..." ...>text</a>  ->  text  (absolute URLs to this site too)
  const link = new RegExp(`<a\\b[^>]*href="(?:https?://[^"/]+)?/blog/(?:${slugs})/[^"]*"[^>]*>([\\s\\S]*?)</a>`, 'g');

  const html = await response.text();
  return new Response(html.replace(link, '$1'), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});
