#!/usr/bin/env node
// Outreach finder: checks a list of business websites for real problems and drafts a short, personal email
// for each site that has one. It never sends anything. Read each draft, check the site yourself, then send it.
//
//   npm run outreach                      # reads outreach/sites.csv
//   npm run outreach -- my-list.csv       # another list
//   npm run outreach -- --no-speed        # skip PageSpeed (much faster, but no traffic signal)
//   npm run outreach -- --no-ai           # template emails even when ANTHROPIC_API_KEY is set
//
// Input CSV columns: url, business, email (business and email are optional; emails are found on the site).
// Output: outreach/out/<date>-results.csv (every site) and outreach/out/<date>-emails.md (the drafts).
// Optional: GOOGLE_API_KEY in .env enables the Google blacklist check and a higher PageSpeed quota.
// Optional: ANTHROPIC_API_KEY in .env makes Claude write each email from the findings (about 2p per email).
// Use `npm run find` first to fill sites.csv with UK small businesses from Google Maps.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyse } from '../lib/site-checks.mjs';
import { parseCsv, csvCell } from './env.mjs';
import { aiDraft } from './ai.mjs';
import { draft } from './draft.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const speed = !args.includes('--no-speed');
const input = args.find((a) => !a.startsWith('--')) ?? path.join(dir, 'sites.csv');
const CONCURRENCY = 3;

const googleKey = process.env.GOOGLE_API_KEY;
const useAi = !args.includes('--no-ai') && !!process.env.ANTHROPIC_API_KEY;

// ---------- Run ----------
if (!fs.existsSync(input)) {
  console.error(`No list found at ${input}.\nCopy outreach/sites.example.csv to outreach/sites.csv and add the websites to check.`);
  process.exit(1);
}
const sites = parseCsv(fs.readFileSync(input, 'utf8')).filter((s) => s.url);
console.log(`Checking ${sites.length} sites${speed ? ' (with PageSpeed, about 30 s each)' : ''}${googleKey ? '' : '. No GOOGLE_API_KEY, so the Google blacklist check is skipped'}…\n`);

const results = new Array(sites.length);
let next = 0;
async function worker() {
  while (next < sites.length) {
    const i = next++;
    const site = sites[i];
    try {
      results[i] = await analyse(site.url, { googleKey, speed, emails: !site.email, cloaking: true });
    } catch (e) {
      results[i] = { url: site.url, error: e.message, issues: [], emails: [] };
    }
    const r = results[i];
    const mark = r.error ? '⚠️ ' : r.issues.length ? (r.issues[0].severity === 'critical' ? '🔴' : '🟠') : '🟢';
    console.log(`${mark} ${site.url}  ${r.error ?? (r.issues.map((x) => x.id).join(', ') || 'no problems')}`);
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, sites.length) }, worker));

const outDir = path.join(dir, 'out');
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

// Lead score (0-100): how bad the worst problem is, plus signs the owner needs help and is reachable.
const SEVERITY_POINTS = { critical: 50, high: 35, medium: 20, low: 10 };
function score(site, r, traffic, email) {
  let s = SEVERITY_POINTS[r.issues[0]?.severity] ?? 0;
  if (traffic === 'low') s += 20; // few visitors: most to gain from a better site
  if (r.wordpress?.isWp) s += 10; // your speciality
  if (email) s += 10; // can be contacted directly
  if (site.reviews !== undefined && site.reviews !== '' && Number(site.reviews) < 30) s += 10; // genuinely small
  return Math.min(100, s);
}

const csv = [['score', 'url', 'business', 'category', 'city', 'phone', 'email', 'traffic', 'worst', 'issues', 'wordpress', 'speed_score', 'error'].join(',')];
const leads = [];
sites.forEach((site, i) => {
  const r = results[i];
  const email = site.email || r.emails?.[0] || '';
  const traffic = r.speed?.traffic ?? 'unknown';
  if (traffic === 'low' && r.reachable && !r.error) {
    r.issues.push({ severity: 'low', id: 'low-traffic', title: 'Google has too few visits to the site to measure it', detail: 'Google only publishes real-visitor data for sites with enough visitors from Chrome, and it has none for this domain, so the site likely gets very little traffic.' });
  }
  const lead = { site, r, email, traffic, score: score(site, r, traffic, email) };
  csv.push([lead.score, site.url, site.business, site.category, site.city, site.phone, email, traffic, r.issues[0]?.severity ?? '', r.issues.map((x) => x.title).join(' | '), r.wordpress?.isWp ? r.wordpress.version || 'yes' : '', r.speed?.score ?? '', r.error ?? ''].map(csvCell).join(','));
  if (r.issues.length) leads.push({ ...lead, ...draft(site, r) });
});
leads.sort((a, b) => b.score - a.score);

// Claude rewrites each template draft into a personal email, using only the findings above.
if (useAi && leads.length) {
  console.log(`\nWriting ${leads.length} emails with Claude…`);
  let n = 0, failed = 0;
  const queue = [...leads];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let lead; (lead = queue.shift()); ) {
      try {
        const ai = await aiDraft(lead.site, lead.r, lead.traffic);
        if (ai) Object.assign(lead, ai, { byAi: true });
        else failed++;
      } catch (e) {
        failed++;
        if (failed === 1) console.error(`⚠️  Claude: ${e.message} (keeping the template email)`);
      }
      process.stdout.write(`\r${++n}/${leads.length}`);
    }
  }));
  console.log(failed ? `\n${failed} kept the template email.` : '');
} else if (!useAi) {
  console.log('\nNo ANTHROPIC_API_KEY (or --no-ai), so emails use the built-in templates.');
}

const md = [
  `# Outreach drafts (${new Date().toLocaleString('en-GB')})`,
  '',
  `${leads.length} of ${sites.length} sites have a problem worth emailing about. Best leads (highest score) first.`,
  '',
  'Before sending each one: open the site yourself and confirm the problem, send from your own email, one at a time.',
  'Business addresses only, and honour every "no".',
  '',
  ...leads.flatMap(({ site, r, email, subject, body, score, traffic, ai_idea, byAi }) => [
    '---',
    '',
    `## ${score}/100 · ${new URL(r.url).hostname} (${r.issues[0].severity})`,
    '',
    [site.business, site.category, site.city, site.phone && `☎ ${site.phone}`, site.reviews !== undefined && site.reviews !== '' && `${site.reviews} Google reviews`, `traffic: ${traffic}`, byAi ? '✍️ written by Claude' : 'template']
      .filter(Boolean)
      .join(' · ') + '  ',
    ...(ai_idea ? [`**AI idea pitched:** ${ai_idea}  `] : []),
    `**To:** ${email || '_no email found: use the contact form or phone_'}${r.emails?.length > 1 ? `  (also: ${r.emails.slice(1, 3).join(', ')})` : ''}  `,
    `**Subject:** ${subject}`,
    '',
    '```text',
    body,
    '```',
    '',
    '<details><summary>All findings</summary>',
    '',
    ...r.issues.map((x) => `- **${x.severity}**: ${x.title}. ${x.detail}`),
    '',
    '</details>',
    '',
  ]),
];

const csvPath = path.join(outDir, `${stamp}-results.csv`);
const mdPath = path.join(outDir, `${stamp}-emails.md`);
fs.writeFileSync(csvPath, csv.join('\n') + '\n');
fs.writeFileSync(mdPath, md.join('\n'));
// The same drafts as data, for daily.mjs (the automatic sender). Kept out of git with the rest of out/.
fs.writeFileSync(
  path.join(outDir, `${stamp}-leads.json`),
  JSON.stringify(leads.map(({ site, r, email, score, subject, body }) => ({ url: r.url, business: site.business ?? '', city: site.city ?? '', email, emailsFound: r.emails ?? [], score, worst: r.issues[0], issues: r.issues.map((i) => i.id), subject, body })), null, 2),
);
if (speed && results.every((r) => !r.speed)) {
  console.log('\n⚠️  Google PageSpeed returned no results (its shared free quota is used up). Add GOOGLE_API_KEY to .env to get speed scores.');
}
console.log(`\n${leads.length} drafts → ${path.relative(process.cwd(), mdPath)}\nAll results → ${path.relative(process.cwd(), csvPath)}`);
