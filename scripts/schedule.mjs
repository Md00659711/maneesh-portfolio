// Lists scheduled blog posts and the next free publish date.
// Usage: node scripts/schedule.mjs
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/content/blog/', import.meta.url);
const today = new Date().toISOString().slice(0, 10);

const posts = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const front = readFileSync(new URL(f, dir), 'utf8').split('---')[1] ?? '';
    const date = front.match(/^date:\s*['"]?(\d{4}-\d{2}-\d{2})/m)?.[1] ?? '????-??-??';
    const draft = /^draft:\s*true/m.test(front);
    return { slug: f.replace(/\.md$/, ''), date, draft };
  })
  .sort((a, b) => a.date.localeCompare(b.date));

const queued = posts.filter((p) => p.date > today && !p.draft);
const live = posts.filter((p) => p.date <= today && !p.draft);

console.log(`Live: ${live.length}   Scheduled: ${queued.length}   Drafts: ${posts.filter((p) => p.draft).length}\n`);
for (const p of queued) console.log(`  ${p.date}  ${p.slug}`);

const last = queued.at(-1)?.date ?? today;
const next = new Date(`${last}T00:00:00Z`);
next.setUTCDate(next.getUTCDate() + 1);
console.log(`\nNext free date: ${next.toISOString().slice(0, 10)}`);
