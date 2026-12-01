#!/usr/bin/env node
// Business finder: searches Google Maps (Places API) for UK small businesses and adds the ones with a website
// to outreach/sites.csv, ready for `npm run outreach`. Businesses with no website of their own (only Facebook,
// a directory listing, or nothing) go to outreach/no-website.csv: those are website-design leads.
//
//   npm run find                                         # default UK trades × cities
//   npm run find -- --what "plumber,dentist" --where "Leeds,Bristol"
//   npm run find -- --max-reviews 80 --pages 1
//
// "Small" means fewer Google reviews than --max-reviews (default 150) and a domain not shared by several
// branches (chains). Needs GOOGLE_API_KEY in .env with "Places API (New)" enabled in Google Cloud.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCsv, csvCell } from './env.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const key = process.env.GOOGLE_API_KEY;

// ---------- Options ----------
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

// Trades and local services that usually run a small, owner-managed website and need customers from Google.
const WHAT = list(opt('what', 'plumber,electrician,roofer,builder,dentist,physiotherapist,beauty salon,hair salon,accountant,solicitor,estate agent,cleaning company,landscaper,dog groomer,driving school,wedding photographer'));
const WHERE = list(opt('where', 'Manchester,Birmingham,Leeds,Bristol,Liverpool,Sheffield,Nottingham,Leicester'));
const MAX_REVIEWS = Number(opt('max-reviews', 150));
const PAGES = Math.min(3, Number(opt('pages', 1))); // 20 businesses per page, Google stops at 3 pages

// Websites that are not the business's own site.
const NOT_OWN = ['facebook.com', 'instagram.com', 'linkedin.com', 'twitter.com', 'x.com', 'tiktok.com', 'youtube.com', 'linktr.ee', 'wa.me',
  'yell.com', 'checkatrade.com', 'mybuilder.com', 'ratedpeople.com', 'trustatrader.com', 'bark.com', 'thomsonlocal.com', 'freeindex.co.uk',
  'treatwell.co.uk', 'fresha.com', 'booksy.com', 'setmore.com', 'square.site', 'google.com', 'business.site', 'nhs.uk', 'gov.uk'];
const isNotOwnSite = (domain) => NOT_OWN.some((d) => domain === d || domain.endsWith(`.${d}`));
// Big chains that slip under the review limit at a single branch.
const CHAINS = /(^|\.)(mydentist|bupa|specsavers|boots|halfords|kwik-fit|foxtons|purplebricks|countrywide|connells|rightmove|toniandguy|regis|taylorwimpey|persimmon|barratt|britishgas|dynorod|pimlicoplumbers)\./i;

if (!key) {
  console.error('GOOGLE_API_KEY is missing. Add it to .env (Google Cloud → APIs → enable "Places API (New)" → Credentials → API key).');
  process.exit(1);
}

// ---------- Google Places (New) text search ----------
const FIELDS = ['displayName', 'websiteUri', 'userRatingCount', 'rating', 'formattedAddress', 'nationalPhoneNumber', 'businessStatus', 'primaryTypeDisplayName', 'googleMapsUri']
  .map((f) => `places.${f}`)
  .concat('nextPageToken')
  .join(',');

async function search(textQuery, pageToken) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
    body: JSON.stringify({ textQuery, regionCode: 'GB', languageCode: 'en-GB', pageSize: 20, ...(pageToken && { pageToken }) }),
    signal: AbortSignal.timeout(30000),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message ?? `HTTP ${res.status}`);
  return json;
}

const domainOf = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};

// ---------- Already known (so repeated runs only add new businesses) ----------
const sitesPath = path.join(dir, 'sites.csv');
const noSitePath = path.join(dir, 'no-website.csv');
const existing = fs.existsSync(sitesPath) ? parseCsv(fs.readFileSync(sitesPath, 'utf8')) : [];
const known = new Set(existing.map((s) => domainOf(s.url.startsWith('http') ? s.url : `https://${s.url}`)));
const existingNoSite = fs.existsSync(noSitePath) ? parseCsv(fs.readFileSync(noSitePath, 'utf8')) : [];
const knownNoSite = new Set(existingNoSite.map((s) => `${s.business}|${s.phone}`.toLowerCase()));

// ---------- Run ----------
console.log(`Searching ${WHAT.length} business types × ${WHERE.length} cities (${WHAT.length * WHERE.length * PAGES} searches, up to 20 businesses each)…\n`);
const found = [];
const noSite = [];
let searches = 0;
for (const where of WHERE) {
  for (const what of WHAT) {
    let token;
    for (let page = 0; page < PAGES; page++) {
      let json;
      try {
        json = await search(`${what} in ${where}`, token);
        searches++;
      } catch (e) {
        console.error(`⚠️  ${what} in ${where}: ${e.message}`);
        if (/API key|PERMISSION_DENIED|not been used|disabled/i.test(e.message)) process.exit(1);
        break;
      }
      for (const p of json.places ?? []) {
        if (p.businessStatus && p.businessStatus !== 'OPERATIONAL') continue;
        const reviews = p.userRatingCount ?? 0;
        if (reviews > MAX_REVIEWS) continue;
        const row = {
          business: p.displayName?.text ?? '',
          category: p.primaryTypeDisplayName?.text ?? what,
          city: where,
          phone: p.nationalPhoneNumber ?? '',
          reviews,
          rating: p.rating ?? '',
          address: p.formattedAddress ?? '',
          maps: p.googleMapsUri ?? '',
        };
        const domain = domainOf(p.websiteUri ?? '');
        if (!domain || isNotOwnSite(domain)) noSite.push({ ...row, current_link: p.websiteUri ?? '' });
        else if (!CHAINS.test(domain)) found.push({ ...row, domain, url: `https://${domain}` });
      }
      token = json.nextPageToken;
      if (!token) break;
    }
    process.stdout.write(`\r${searches} searches, ${found.length} small businesses with a website, ${noSite.length} without`);
  }
}
console.log('\n');

// A domain used by several listings is a chain or franchise, not a small business.
const count = {};
for (const f of found) count[f.domain] = (count[f.domain] ?? 0) + 1;
const seen = new Set();
const fresh = found.filter((f) => count[f.domain] < 3 && !known.has(f.domain) && !seen.has(f.domain) && seen.add(f.domain));
const freshNoSite = noSite.filter((n) => {
  const k = `${n.business}|${n.phone}`.toLowerCase();
  return !knownNoSite.has(k) && knownNoSite.add(k);
});

// ---------- Save (appends, keeps what you already had) ----------
const COLS = ['url', 'business', 'email', 'category', 'city', 'phone', 'reviews', 'rating', 'address', 'maps'];
const write = (file, cols, oldRows, newRows) =>
  fs.writeFileSync(file, [cols.join(','), ...[...oldRows, ...newRows].map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');

write(sitesPath, COLS, existing, fresh);
write(noSitePath, ['business', 'category', 'city', 'phone', 'reviews', 'rating', 'current_link', 'address', 'maps'], existingNoSite, freshNoSite);

console.log(`✅ ${fresh.length} new sites → ${path.relative(process.cwd(), sitesPath)} (${existing.length + fresh.length} in total)`);
console.log(`🧱 ${freshNoSite.length} businesses with no website of their own → ${path.relative(process.cwd(), noSitePath)}`);
console.log(`\nNext: npm run outreach   (checks every site in sites.csv and drafts the emails)`);
