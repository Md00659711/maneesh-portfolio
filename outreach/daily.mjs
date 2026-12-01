#!/usr/bin/env node
// Daily leads: finds new UK small businesses in one city (a different city each day), checks up to 40 sites
// that haven't been checked before, emails the safest leads automatically (see send.mjs for the rules), and
// emails you a report with the rest. Runs every morning on GitHub Actions (.github/workflows/daily-leads.yml),
// or by hand:
//
//   npm run daily                        # today's city; shows who WOULD be emailed, sends nothing to them
//   npm run daily -- --city "Leeds"      # a city of your choice
//   npm run daily -- --send              # really email the businesses (GitHub does this with AUTO_SEND)
//
// Email needs SMTP_USER (your Gmail address) and SMTP_PASS (a Gmail app password) in .env or GitHub secrets.
// MAIL_TO is optional (defaults to SMTP_USER). Without them the report is only saved in outreach/out/.
//
// On GitHub the repo is public, so this prints counts only, never business names or their problems.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseCsv, csvCell } from './env.mjs';
import { autoSend } from './send.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(dir, 'out');
fs.mkdirSync(outDir, { recursive: true });
const quiet = !!process.env.CI;
const MAX_CHECKS = 40; // about 6 minutes with PageSpeed

// Cities whose names match their OpenStreetMap council boundary (checked). One per day, then it starts again
// and only picks up businesses added since.
const CITIES = ['Manchester', 'Birmingham', 'Leeds', 'City of Bristol', 'Liverpool', 'Sheffield', 'Newcastle upon Tyne', 'Coventry',
  'Bradford', 'Wolverhampton', 'Brighton and Hove', 'Southampton', 'Portsmouth', 'Reading', 'Derby', 'Stoke-on-Trent', 'Plymouth',
  'Exeter', 'York', 'Cambridge', 'Oxford', 'Norwich', 'Bath and North East Somerset', 'Cheltenham', 'Gloucester', 'Swindon',
  'Ipswich', 'Luton', 'Kingston upon Hull', 'Sunderland', 'Middlesbrough', 'Warrington', 'Stockport', 'Salford', 'Wigan', 'Kirklees',
  'Wakefield', 'Doncaster', 'Colchester', 'Chelmsford', 'Canterbury', 'Maidstone', 'Guildford', 'Worcester', 'Lincoln', 'Cardiff',
  'Swansea', 'Blackpool'];

const args = process.argv.slice(2);
const cityArg = args.includes('--city') ? args[args.indexOf('--city') + 1] : process.env.CITY;
const day = Math.floor(Date.now() / 86400000);
const city = cityArg?.trim() || CITIES[day % CITIES.length];
const today = new Date().toISOString().slice(0, 10);
const reallySend = (args.includes('--send') || process.env.AUTO_SEND === '1') && !!process.env.SMTP_USER && !!process.env.SMTP_PASS;
const MAX_SEND = Number(process.env.MAX_SEND || 10);

const domainOf = (u) => {
  try {
    return new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};
const readCsv = (file) => (fs.existsSync(file) ? parseCsv(fs.readFileSync(file, 'utf8')) : []);
const sitesPath = path.join(dir, 'sites.csv');
const noSitePath = path.join(dir, 'no-website.csv');
const checkedPath = path.join(dir, 'checked.txt');

// ---------- 1. Find new businesses in today's city ----------
console.log(`📍 Today's city: ${city}\n`);
const noSiteKey = (r) => `${r.business}|${r.city}`.toLowerCase();
const noSiteBefore = new Set(readCsv(noSitePath).map(noSiteKey));
const find = spawnSync(process.execPath, [path.join(dir, 'find.mjs'), '--where', city], { stdio: 'inherit' });
if (find.status !== 0) console.error('⚠️  Finding businesses failed, checking the sites already in the list instead.');
const newNoSite = readCsv(noSitePath).filter((r) => !noSiteBefore.has(noSiteKey(r)));

// ---------- 2. Check sites not checked before (new ones first come from today's city) ----------
const checked = new Set(fs.existsSync(checkedPath) ? fs.readFileSync(checkedPath, 'utf8').split('\n').filter(Boolean) : []);
const pending = readCsv(sitesPath).filter((s) => !checked.has(domainOf(s.url)));
pending.sort((a, b) => Number(b.city === city) - Number(a.city === city));
const batch = pending.slice(0, MAX_CHECKS);

let leads = [];
let draftsPath, resultsPath, leadsJson = [];
if (batch.length) {
  const cols = Object.keys(batch[0]);
  const batchPath = path.join(outDir, `${today}-batch.csv`);
  fs.writeFileSync(batchPath, [cols.join(','), ...batch.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');
  console.log(`\n🔎 Checking ${batch.length} sites (${pending.length - batch.length} more waiting for the next days)…`);

  const started = Date.now();
  const run = spawnSync(process.execPath, [path.join(dir, 'run.mjs'), batchPath], { stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8' });
  fs.rmSync(batchPath, { force: true });
  if (run.status !== 0) {
    console.error('⚠️  The site check failed.', quiet ? '' : run.stderr ?? '');
    process.exit(1);
  }
  fs.appendFileSync(checkedPath, batch.map((s) => domainOf(s.url)).join('\n') + '\n');

  const fresh = fs.readdirSync(outDir).map((f) => path.join(outDir, f)).filter((f) => fs.statSync(f).mtimeMs >= started);
  draftsPath = fresh.find((f) => f.endsWith('-emails.md'));
  resultsPath = fresh.find((f) => f.endsWith('-results.csv'));
  leads = readCsv(resultsPath).filter((r) => r.worst).sort((a, b) => b.score - a.score);
  const jsonPath = fresh.find((f) => f.endsWith('-leads.json'));
  leadsJson = jsonPath ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')) : [];
} else {
  console.log('\nNo new sites to check today.');
}

// ---------- 3. Email the safest leads automatically ----------
console.log(`\n✉️  ${reallySend ? 'Sending' : 'Dry run (nothing sent to businesses):'} up to ${MAX_SEND} emails…`);
const { sent, skipped } = await autoSend(leadsJson, { dir, send: reallySend, max: MAX_SEND, quiet });
console.log(`   ${sent.length} ${reallySend ? 'sent' : 'would be sent'}, ${skipped.length} left for you to handle by hand.`);

// ---------- 4. The report ----------
const noSiteFile = path.join(outDir, `${today}-no-website.csv`);
const noSiteCols = ['business', 'category', 'city', 'phone', 'email', 'current_link', 'address', 'maps'];
fs.writeFileSync(noSiteFile, [noSiteCols.join(','), ...newNoSite.map((r) => noSiteCols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');

const contact = (r) => [r.email, r.phone].filter(Boolean).join(' · ') || 'contact form';
const firstIssue = (r) => (r.issues || '').split(' | ')[0];
const text = [
  `Daily leads for ${today}: ${city}`,
  '',
  `${leads.length} websites with a problem worth emailing about (of ${batch.length} checked).`,
  `${newNoSite.length} new businesses with no website of their own (website-design leads, call them).`,
  `${sent.length} ${reallySend ? 'emailed automatically' : 'would be emailed (dry run, nothing sent)'}.`,
  '',
  ...(sent.length
    ? [reallySend ? 'EMAILED TODAY (watch your inbox for replies)' : 'WOULD BE EMAILED', ...sent.map((l) => `- ${l.business || l.domain} <${l.email}>: ${l.subject}`), '']
    : []),
  ...(skipped.length
    ? ['NOT EMAILED AUTOMATICALLY (send these yourself if they look right)', ...skipped.slice(0, 15).map((l) => `- ${l.business || domainOf(l.url)}: ${l.why}`), '']
    : []),
  'Someone replied "no"? Add their address to the DO_NOT_CONTACT secret so they are never emailed.',
  '',
  ...(leads.length
    ? ['TOP WEBSITE LEADS', ...leads.slice(0, 15).map((r) => `${r.score}/100  ${r.business || domainOf(r.url)} (${r.category}, ${r.city})\n        ${firstIssue(r)}\n        ${r.url} · ${contact(r)}`), '']
    : []),
  ...(newNoSite.length
    ? ['NO WEBSITE (phone them)', ...newNoSite.slice(0, 20).map((r) => `- ${r.business} (${r.category}) ${r.phone || ''}${r.current_link ? ` · now uses ${r.current_link}` : ''}`), newNoSite.length > 20 ? `…and ${newNoSite.length - 20} more in the attached CSV.` : '', '']
    : []),
  'Attached: the ready email drafts (.md), every checked site (.csv) and the no-website list (.csv).',
  'Before sending: open the site and confirm the problem, send one at a time, honour every "no".',
].join('\n');

const reportPath = path.join(outDir, `${today}-report.txt`);
fs.writeFileSync(reportPath, text);
console.log(`\n📋 ${leads.length} website leads, ${newNoSite.length} without a website. Report: ${path.relative(process.cwd(), reportPath)}`);

// ---------- 5. Email the report to you ----------
const { SMTP_USER, SMTP_PASS } = process.env;
if (!SMTP_USER || !SMTP_PASS) {
  console.log('No SMTP_USER / SMTP_PASS set, so no email was sent. The report is saved above.');
  process.exit(0);
}
const nodemailer = (await import('nodemailer')).default;
const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: SMTP_USER, pass: SMTP_PASS.replace(/\s+/g, '') } });
await transport.sendMail({
  from: `Lead finder <${SMTP_USER}>`,
  to: process.env.MAIL_TO || SMTP_USER,
  subject: `${reallySend ? `${sent.length} emailed, ` : ""}${leads.length} website leads + ${newNoSite.length} without a website: ${city} (${today})`,
  text,
  attachments: [
    draftsPath && { filename: `${today}-email-drafts.md`, path: draftsPath },
    resultsPath && { filename: `${today}-all-sites.csv`, path: resultsPath },
    newNoSite.length && { filename: `${today}-no-website.csv`, path: noSiteFile },
  ].filter(Boolean),
});
console.log(`📧 Emailed to ${quiet ? 'you' : process.env.MAIL_TO || SMTP_USER}.`);
