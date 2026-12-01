// Content Collections: each Markdown file in src/content/projects/ becomes a project.
// The schema validates the frontmatter at build time, so a typo fails loudly instead of silently.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    url: z.string().url().optional(),
    role: z.string(),
    year: z.string(),
    stack: z.array(z.string()),
    highlights: z.array(z.string()).default([]),
    order: z.number().default(99),
    featured: z.boolean().default(true),
    accent: z.string().default('var(--accent)'),
  }),
});

// Blog posts: each Markdown file in src/content/blog/ becomes a post at /blog/<file-name>/.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    // Optional shorter title for the browser tab and Google (keep it under 60 characters). The H1 still uses `title`.
    seoTitle: z.string().max(60).optional(),
    // Shown in search results and on cards. Keep it under ~160 characters.
    description: z.string().max(170),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    // The first category is the main one: it sets the card colour and the related posts.
    category: z.enum(['Performance', 'Troubleshooting', 'Security', 'WooCommerce', 'Hiring', 'Development', 'AI']),
    tags: z.array(z.string()).default([]),
    // Questions shown at the end of the post and sent to Google as FAQ structured data.
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, blog };
