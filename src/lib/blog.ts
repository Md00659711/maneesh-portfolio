// Shared helpers for the blog: the post list, reading time and the colour of each category.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

// A post is live once its `date` has arrived (UTC). Give a post a future date and it is left out of
// every page, the RSS feed, the sitemap and search until then; the daily rebuild in
// .github/workflows/daily-publish.yml publishes it on the morning of that date.
export const isPublished = (p: Post, now = new Date()) => !p.data.draft && p.data.date.valueOf() <= now.valueOf();

// Newest first. Drafts and scheduled posts are hidden from the live site but still show in `npm run dev`.
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', (p) => import.meta.env.DEV || isPublished(p));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

// About 225 words a minute, counted from the raw Markdown.
export const readingTime = (post: Post) => Math.max(1, Math.round((post.body ?? '').split(/\s+/).length / 225));

export const CATEGORY_ACCENT: Record<Post['data']['category'], string> = {
  Performance: '#ffb547',
  Troubleshooting: '#ff7aa8',
  Security: '#3ddc97',
  WooCommerce: '#b583ff',
  Hiring: '#7b8cff',
  Development: '#4fc3f7',
  AI: '#2dd4bf',
};

export const formatDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Posts that share the category or a tag, best matches first.
export function relatedPosts(post: Post, all: Post[], limit = 3): Post[] {
  const score = (p: Post) =>
    (p.data.category === post.data.category ? 2 : 0) + p.data.tags.filter((t) => post.data.tags.includes(t)).length;
  return all
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || b.p.data.date.valueOf() - a.p.data.date.valueOf())
    .slice(0, limit)
    .map(({ p }) => p);
}
