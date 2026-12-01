#!/usr/bin/env node
// Business finder: lists UK small businesses and adds the ones with their own website to outreach/sites.csv,
// ready for `npm run outreach`. Businesses with no website of their own (none, or only Facebook / a directory
// listing) go to outreach/no-website.csv: those are website-design leads.
//
//   npm run find                                         # default trades × cities, from OpenStreetMap (free)
//   npm run find -- --what "plumber,dentist" --where "Leeds,Bristol"
//   npm run find -- --source google --max-reviews 80     # Google Maps instead (needs a billed GOOGLE_API_KEY)
//
// Sources:
//   osm (default)  OpenStreetMap through the public Overpass API. Free, no key, no card. Fewer businesses than
//                  Google, but often includes an email address. Chains are skipped by their "brand" tag.
//   google         Google Places API (New). More businesses and review counts ("small" = fewer than
//                  --max-reviews reviews), but needs GOOGLE_API_KEY with billing on (1,000 free searches/month).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCsv, csvCell } from './env.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));

// ---------- Options ----------
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const list = (s) => s.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);

// Business types and their OpenStreetMap tags. Trades and local services that usually run a small,
// owner-managed website and need customers from Google.
const TYPES = {
  plumber: ['craft', 'plumber'],
  electrician: ['craft', 'electrician'],
  roofer: ['craft', 'roofer'],
  builder: ['craft', 'builder'],
  carpenter: ['craft', 'carpenter'],
  painter: ['craft', 'painter'],
  landscaper: ['craft', 'gardener'],
  photographer: ['craft', 'photographer'],
  dentist: ['amenity', 'dentist'],
  vet: ['amenity', 'veterinary'],
  'driving school': ['amenity', 'driving_school'],
  physiotherapist: ['healthcare', 'physiotherapist'],
  'beauty salon': ['shop', 'beauty'],
  'hair salon': ['shop', 'hairdresser'],
  'dog groomer': ['shop', 'pet_grooming'],
  florist: ['shop', 'florist'],
  optician: ['shop', 'optician'],
  'car repair': ['shop', 'car_repair'],
  tattoo: ['shop', 'tattoo'],
  accountant: ['office', 'accountant'],
  solicitor: ['office', 'lawyer'],
  'estate agent': ['office', 'estate_agent'],
  gym: ['leisure', 'fitness_centre'],
  cafe: ['amenity', 'cafe'],
  restaurant: ['amenity', 'restaurant'],
};
const DEFAULT_WHAT = 'plumber,electrician,roofer,builder,dentist,physiotherapist,beauty salon,hair salon,accountant,solicitor,estate agent,landscaper,dog groomer,driving school,photographer,car repair';

const SOURCE = opt('source', 'osm');
const WHAT = list(opt('what', DEFAULT_WHAT));
const WHERE = opt('where', 'Manchester,Birmingham,Leeds,City of Bristol,Liverpool,Sheffield,Newcastle upon Tyne,Coventry').split(',').map((x) => x.trim()).filter(Boolean);
const MAX_REVIEWS = Number(opt('max-reviews', 150));
const PAGES = Math.min(3, Number(opt('pages', 1)));

const unknown = WHAT.filter((w) => SOURCE === 'osm' && !TYPES[w]);
if (unknown.length) {
  console.error(`Unknown business type for OpenStreetMap: ${unknown.join(', ')}\nKnown types: ${Object.keys(TYPES).join(', ')}`);
  process.exit(1);
}

// Websites that are not the business's own site.
const NOT_OWN = ['facebook.com', 'instagram.com', 'linkedin.com', 'twitter.com', 'x.com', 'tiktok.com', 'youtube.com', 'linktr.ee', 'wa.me',
  'yell.com', 'checkatrade.com', 'mybuilder.com', 'ratedpeople.com', 'trustatrader.com', 'bark.com', 'thomsonlocal.com', 'freeindex.co.uk',
  'treatwell.co.uk', 'fresha.com', 'booksy.com', 'setmore.com', 'square.site', 'google.com', 'business.site', 'nhs.uk', 'gov.uk'];
const isNotOwnSite = (domain) => NOT_OWN.some((d) => domain === d || domain.endsWith(`.${d}`));
// Big chains that slip through (OpenStreetMap usually marks them with a brand tag, Google doesn't).
const CHAINS = /(^|\.)(mydentist|bupa|specsavers|boots|halfords|kwik-fit|foxtons|purplebricks|countrywide|connells|rightmove|toniandguy|regis|taylorwimpey|persimmon|barratt|britishgas|dynorod|pimlicoplumbers)\./i;

const domainOf = (u) => {
  try {
    return new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Source: OpenStreetMap (Overpass API) ----------
// One query per city returns every requested business type in it. The UK area filter stops "Birmingham"
// from also matching Birmingham, Alabama.
async function fromOsm(city) {
  const esc = (s) => s.replace(/["\\]/g, '\\$&');
  const filters = WHAT.map((w) => `nwr(area.city)["${TYPES[w][0]}"="${TYPES[w][1]}"]["name"];`).join('\n  ');
  const query = `[out:json][timeout:180];
area["ISO3166-1"="GB"][admin_level=2]->.uk;
rel(area.uk)["boundary"="administrative"]["name"="${esc(city)}"];
map_to_area->.city;
(
  ${filters}
);
out tags;`;

  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'small-business-website-checker/1.0' },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(200000),
    });
    if ([429, 502, 503, 504].includes(res.status)) {
      await sleep(20000 * (attempt + 1)); // the free server is busy: wait and retry
      continue;
    }
    if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
    const json = await res.json();
    return (json.elements ?? [])
      .filter((e) => !e.tags.brand && !e.tags['brand:wikidata'] && !e.tags.disused && !e.tags['disused:shop'])
      .map((e) => {
        const t = e.tags;
        const type = WHAT.find((w) => t[TYPES[w][0]] === TYPES[w][1]) ?? '';
        const address = [t['addr:housenumber'], t['addr:street'], t['addr:city'] ?? city, t['addr:postcode']].filter(Boolean).join(', ');
        return {
          business: t.name,
          category: type,
          city,
          phone: t.phone ?? t['contact:phone'] ?? '',
          email: (t.email ?? t['contact:email'] ?? '').split(';')[0].trim(),
          website: t.website ?? t['contact:website'] ?? t.url ?? '',
          social: t['contact:facebook'] ?? t['contact:instagram'] ?? '',
          reviews: '',
          rating: '',
          address,
          maps: `https://www.openstreetmap.org/${e.type}/${e.id}`,
        };
      });
  }
  throw new Error('Overpass server busy, try again in a few minutes');
}

// ---------- Source: Google Places (New) text search ----------
const FIELDS = ['displayName', 'websiteUri', 'userRatingCount', 'rating', 'formattedAddress', 'nationalPhoneNumber', 'businessStatus', 'primaryTypeDisplayName', 'googleMapsUri']
  .map((f) => `places.${f}`)
  .concat('nextPageToken')
  .join(',');

async function fromGoogle(city) {
  const key = process.env.GOOGLE_API_KEY;
  const rows = [];
  for (const what of WHAT) {
    let token;
    for (let page = 0; page < PAGES; page++) {
      const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
        body: JSON.stringify({ textQuery: `${what} in ${city}`, regionCode: 'GB', languageCode: 'en-GB', pageSize: 20, ...(token && { pageToken: token }) }),
        signal: AbortSignal.timeout(30000),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message ?? `HTTP ${res.status}`);
      for (const p of json.places ?? []) {
        if (p.businessStatus && p.businessStatus !== 'OPERATIONAL') continue;
        if ((p.userRatingCount ?? 0) > MAX_REVIEWS) continue;
        rows.push({
          business: p.displayName?.text ?? '',
          category: p.primaryTypeDisplayName?.text ?? what,
          city,
          phone: p.nationalPhoneNumber ?? '',
          email: '',
          website: p.websiteUri ?? '',
          social: '',
          reviews: p.userRatingCount ?? 0,
          rating: p.rating ?? '',
          address: p.formattedAddress ?? '',
          maps: p.googleMapsUri ?? '',
        });
      }
      token = json.nextPageToken;
      if (!token) break;
    }
  }
  return rows;
}

if (SOURCE === 'google' && !process.env.GOOGLE_API_KEY) {
  console.error('--source google needs GOOGLE_API_KEY in .env with "Places API (New)" enabled (billing required). Leave out --source to use free OpenStreetMap.');
  process.exit(1);
}
if (!['osm', 'google'].includes(SOURCE)) {
  console.error('--source must be osm or google');
  process.exit(1);
}

// ---------- Already known (so repeated runs only add new businesses) ----------
const sitesPath = path.join(dir, 'sites.csv');
const noSitePath = path.join(dir, 'no-website.csv');
const existing = fs.existsSync(sitesPath) ? parseCsv(fs.readFileSync(sitesPath, 'utf8')) : [];
const known = new Set(existing.map((s) => domainOf(s.url)));
const existingNoSite = fs.existsSync(noSitePath) ? parseCsv(fs.readFileSync(noSitePath, 'utf8')) : [];
const knownNoSite = new Set(existingNoSite.map((s) => `${s.business}|${s.city}`.toLowerCase()));

// ---------- Run ----------
console.log(`Finding ${WHAT.length} business types in ${WHERE.length} cities from ${SOURCE === 'osm' ? 'OpenStreetMap (free)' : 'Google Maps'}…\n`);
const found = [];
const noSite = [];
for (const city of WHERE) {
  let rows;
  try {
    rows = SOURCE === 'osm' ? await fromOsm(city) : await fromGoogle(city);
  } catch (e) {
    console.error(`⚠️  ${city}: ${e.message}`);
    if (/API key|PERMISSION_DENIED|not been used|disabled|billing/i.test(e.message)) process.exit(1);
    continue;
  }
  let withSite = 0;
  for (const row of rows) {
    const domain = domainOf(row.website);
    if (!domain || isNotOwnSite(domain)) noSite.push({ ...row, current_link: row.website || row.social });
    else if (!CHAINS.test(domain)) found.push({ ...row, domain, url: `https://${domain}` }), withSite++;
  }
  console.log(`${city}: ${rows.length} businesses, ${withSite} with their own website`);
  if (SOURCE === 'osm') await sleep(5000); // be polite to the free server
}
if (!found.length && !noSite.length) console.log('\nNothing found. Check the city spelling (e.g. "Leeds", not "leeds city").');

// A domain used by several listings is a chain or franchise, not a small business.
const count = {};
for (const f of found) count[f.domain] = (count[f.domain] ?? 0) + 1;
const seen = new Set();
const fresh = found.filter((f) => count[f.domain] < 3 && !known.has(f.domain) && !seen.has(f.domain) && seen.add(f.domain));
const freshNoSite = noSite.filter((n) => {
  const k = `${n.business}|${n.city}`.toLowerCase();
  return !knownNoSite.has(k) && knownNoSite.add(k);
});

// ---------- Save (appends, keeps what you already had) ----------
const COLS = ['url', 'business', 'email', 'category', 'city', 'phone', 'reviews', 'rating', 'address', 'maps'];
const NO_SITE_COLS = ['business', 'category', 'city', 'phone', 'email', 'current_link', 'reviews', 'rating', 'address', 'maps'];
const write = (file, cols, oldRows, newRows) =>
  fs.writeFileSync(file, [cols.join(','), ...[...oldRows, ...newRows].map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');

write(sitesPath, COLS, existing, fresh);
write(noSitePath, NO_SITE_COLS, existingNoSite, freshNoSite);

console.log(`\n✅ ${fresh.length} new sites → ${path.relative(process.cwd(), sitesPath)} (${existing.length + fresh.length} in total)`);
console.log(`🧱 ${freshNoSite.length} businesses with no website of their own → ${path.relative(process.cwd(), noSitePath)}`);
console.log('\nNext: npm run outreach   (checks every site in sites.csv and drafts the emails)');
