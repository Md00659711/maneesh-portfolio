// Website health checks, shared by the outreach script (outreach/run.mjs) and the free hacked-site checker
// (api/site-check.js). Plain Node 18+ (fetch, dns, tls), no dependencies.
//
// analyse(url) loads a site the way a visitor, Googlebot and a phone arriving from Google would, then returns
// a list of issues, worst first. Every check reads only public pages, the same as a browser would.

import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';

// Node gives each address only 250 ms before trying the next (IPv6 then IPv4). Far-away servers or networks
// without IPv6 need longer, or every site looks "down".
net.setDefaultAutoSelectFamilyAttemptTimeout?.(3000);

const UA = {
  browser: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  phone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
};
const SEVERITY = { critical: 0, high: 1, medium: 2, low: 3 };
const CERT_ERRORS = {
  CERT_HAS_EXPIRED: 'the certificate has expired',
  ERR_TLS_CERT_ALTNAME_INVALID: 'the certificate is for a different domain',
  DEPTH_ZERO_SELF_SIGNED_CERT: 'the certificate is self-signed',
  SELF_SIGNED_CERT_IN_CHAIN: 'the certificate is self-signed',
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: 'the certificate chain is incomplete',
  UNABLE_TO_GET_ISSUER_CERT_LOCALLY: 'the certificate chain is incomplete',
  CERT_NOT_YET_VALID: 'the certificate is not valid yet',
};

// ---------- Safe fetching ----------

// Refuse anything that is not a public internet address, so the checker can't be pointed at private networks.
function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith('::ffff:')) return isPrivateIp(v.slice(7));
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80');
}

async function assertPublic(url) {
  if (!/^https?:$/.test(url.protocol)) throw new Error('Only http and https addresses can be checked.');
  if (url.port && !['80', '443'].includes(url.port)) throw new Error('Only standard web ports can be checked.');
  if (url.username || url.password) throw new Error('Addresses with a login in them cannot be checked.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) throw new Error('Please enter a domain name, not an IP address.');
  if (!host.includes('.') || /\.(local|internal|localhost)$/i.test(host)) throw new Error('That is not a public website address.');
  const addrs = await dns.lookup(host, { all: true }).catch(() => []);
  if (!addrs.length) throw new Error(`The domain ${host} does not exist or has no DNS record.`);
  if (addrs.some((a) => isPrivateIp(a.address))) throw new Error('That address points to a private network.');
}

export function normaliseUrl(raw) {
  const value = String(raw ?? '').trim();
  if (!value) throw new Error('Please enter a website address.');
  return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
}

// GET a page, following up to 6 redirects by hand (each hop is checked), reading at most maxBytes of HTML.
export async function fetchPage(input, { ua = UA.browser, referer, timeout = 15000, maxBytes = 1_500_000 } = {}) {
  let url = typeof input === 'string' ? normaliseUrl(input) : input;
  const redirects = [];
  for (let hop = 0; hop <= 6; hop++) {
    await assertPublic(url);
    const res = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeout),
      headers: { 'User-Agent': ua, Accept: 'text/html,*/*;q=0.8', 'Accept-Language': 'en-GB,en;q=0.9', ...(referer ? { Referer: referer } : {}) },
    });
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) {
      redirects.push({ status: res.status, to: new URL(location, url).href });
      url = new URL(location, url);
      await res.body?.cancel();
      continue;
    }
    let html = '';
    if (res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        html += decoder.decode(value, { stream: true });
        if (size >= maxBytes) {
          await reader.cancel();
          break;
        }
      }
    }
    return { status: res.status, url: url.href, headers: res.headers, html, redirects };
  }
  throw new Error('Too many redirects.');
}

// ---------- Individual checks ----------

export function checkCertificate(hostname, timeout = 10000) {
  return new Promise((resolve) => {
    const socket = tls.connect({ host: hostname, port: 443, servername: hostname, rejectUnauthorized: false, timeout });
    const done = (r) => {
      socket.destroy();
      resolve(r);
    };
    socket.once('secureConnect', () => {
      const cert = socket.getPeerCertificate();
      const daysLeft = cert?.valid_to ? Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / 86_400_000) : null;
      const err = socket.authorized ? null : String(socket.authorizationError);
      done({ ok: socket.authorized, error: err && (CERT_ERRORS[err] ?? err), daysLeft });
    });
    socket.once('timeout', () => done({ ok: false, error: 'timeout', daysLeft: null, noHttps: true }));
    socket.once('error', (e) => done({ ok: false, error: e.code || e.message, daysLeft: null, noHttps: true }));
  });
}

let latestWp;
export async function latestWordPress() {
  latestWp ??= fetch('https://api.wordpress.org/core/version-check/1.7/', { signal: AbortSignal.timeout(8000) })
    .then((r) => r.json())
    .then((j) => j.offers?.[0]?.current ?? null)
    .catch(() => null);
  return latestWp;
}

const ver = (v) => String(v).split('.').map(Number);
const minorsBehind = (current, latest) => {
  const [a1, b1 = 0] = ver(current);
  const [a2, b2 = 0] = ver(latest);
  return (a2 - a1) * 10 + (b2 - b1); // WordPress releases x.0 to x.9, then (x+1).0
};

export function detectWordPress(html) {
  const isWp = /\/wp-(content|includes)\//i.test(html) || /<meta[^>]+generator[^>]+WordPress/i.test(html);
  const gen = html.match(/<meta[^>]+content=["']WordPress\s+([\d.]+)/i)?.[1];
  const fromAssets = html.match(/wp-includes\/[^"']+\?ver=(\d+\.\d+(?:\.\d+)?)/i)?.[1];
  return { isWp, version: gen || fromAssets || null };
}

const titleOf = (html) => html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/\s+/g, ' ').trim().slice(0, 140) ?? '';
const textOf = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
const SPAM_RE = /\b(viagra|cialis|levitra|kamagra|casino|slot gacor|judi|togel|payday loans?|replica (?:watches|handbags)|cheap (?:nfl )?jerseys|porn|xxx (?:videos?|movies?|sex|porn)|essay writing service)\b/gi; // a bare "xxx" is usually kisses in a review
const japaneseChars = (s) => (s.match(/[぀-ヿ]/g) || []).length;

// Signs of the common WordPress hacks: spam words, Japanese keyword spam, obfuscated script injections,
// hidden link blocks.
export function scanHtml(html) {
  const text = textOf(html);
  const lang = html.match(/<html[^>]+lang=["']?([a-z-]+)/i)?.[1] ?? '';
  const spam = [...new Set((text.match(SPAM_RE) || []).map((w) => w.toLowerCase()))];
  const jp = !/^ja/i.test(lang) && japaneseChars(text) > 20;
  const obfuscated =
    /eval\s*\(\s*(?:atob|unescape|String\.fromCharCode|function\s*\(p,\s*a,\s*c,\s*k,\s*e)/i.test(html) ||
    /document\.write\s*\(\s*unescape\s*\(/i.test(html) ||
    /String\.fromCharCode\((?:\s*\d+\s*,){40,}/.test(html);
  const hiddenLinks = /<div[^>]+style=["'][^"']*(?:left\s*:\s*-\d{3,}px|display\s*:\s*none)[^"']*["'][^>]*>(?:\s*<a\s[^>]+>[^<]+<\/a>\s*){3,}/i.test(html);
  return { spam, jp, obfuscated, hiddenLinks, title: titleOf(html) };
}

export const ERROR_PAGES = [
  { re: /There has been a critical error on (?:this|your) website/i, title: 'The site shows "There has been a critical error"' },
  { re: /Error establishing a database connection/i, title: 'The site shows "Error establishing a database connection"' },
  { re: /Briefly unavailable for scheduled maintenance/i, title: 'The site is stuck in maintenance mode' },
  { re: /(?:Fatal|Parse) error:\s*<\/b>|<b>(?:Fatal|Parse) error<\/b>:/i, title: 'The site shows a PHP fatal error' },
  { re: /<b>(?:Warning|Deprecated|Notice)<\/b>:\s/i, title: 'PHP warnings are printed on the page', severity: 'medium' },
];

export async function checkSafeBrowsing(url, key) {
  if (!key) return null;
  try {
    const res = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${key}`, {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client: { clientId: 'site-health-check', clientVersion: '1.0' },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url }, { url: new URL(url).origin + '/' }],
        },
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return [...new Set((json.matches ?? []).map((m) => m.threatType))];
  } catch {
    return null;
  }
}

export async function checkSpeed(url, key) {
  const params = new URLSearchParams({ url, strategy: 'mobile', category: 'performance' });
  if (key) params.set('key', key);
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, { signal: AbortSignal.timeout(90000) });
    if (!res.ok) return null;
    const json = await res.json();
    const lh = json.lighthouseResult;
    return {
      // Google only publishes real-visitor (CrUX) data for sites with enough Chrome visitors.
      // No data for the whole domain is a strong, free sign of low traffic.
      traffic: json.originLoadingExperience?.metrics ? 'some' : 'low',
      score: Math.round((lh?.categories?.performance?.score ?? 0) * 100),
      lcp: lh?.audits?.['largest-contentful-paint']?.numericValue ? +(lh.audits['largest-contentful-paint'].numericValue / 1000).toFixed(1) : null,
    };
  } catch {
    return null;
  }
}

// Contact emails published on the page (mailto links and plain text).
export function findEmails(html, host) {
  // Many sites hide addresses from spam bots as HTML character codes (&#98;&#64;...). Decode them first.
  html = html
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
  const found = new Set();
  for (const m of html.matchAll(/mailto:([^"'?\s>]+)/gi)) found.add(decodeURIComponent(m[1]).toLowerCase());
  for (const m of textOf(html).matchAll(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi)) found.add(m[0].toLowerCase());
  const bare = host.replace(/^www\./, '');
  return [...found]
    .filter((e) => !/\.(png|jpe?g|gif|webp|svg)$/.test(e) && !/(sentry|wixpress|example\.|domain\.com|email\.com|yourname)/.test(e))
    .sort((a, b) => Number(b.endsWith(bare)) - Number(a.endsWith(bare)));
}

// Same business: example.com → www.example.co.uk is a normal move, not a hack, so the ending is ignored.
const sameSite = (a, b) => {
  const strip = (h) => h.replace(/^(www|m)\./, '').replace(/\.(?:co|org|me|ltd|plc)\.uk$|\.[a-z]+$/, '');
  return strip(new URL(a).hostname) === strip(new URL(b).hostname);
};

// ---------- Everything together ----------

/**
 * @param {string} input   website address
 * @param {{ googleKey?: string, speed?: boolean, emails?: boolean, cloaking?: boolean }} opts
 *   googleKey: Google API key with Safe Browsing (and PageSpeed) enabled. Optional.
 */
export async function analyse(input, { googleKey, speed = false, emails = false, cloaking = true } = {}) {
  const start = normaliseUrl(input);
  const issues = [];
  const add = (severity, id, title, detail) => issues.push({ severity, id, title, detail });
  const result = { input: start.href, url: start.href, reachable: false, status: null, title: '', wordpress: null, ssl: null, safeBrowsing: null, speed: null, emails: [], checks: [], issues };

  // 1. The page a normal visitor gets.
  let page;
  let certFailed = false;
  try {
    page = await fetchPage(start);
  } catch (e) {
    // A broken certificate: the site is there, but browsers block it with a full-page warning.
    const code = e.cause?.code ?? '';
    if (CERT_ERRORS[code]) {
      certFailed = true;
      add('critical', 'ssl-invalid', 'The security certificate is invalid', `Browsers block the site with a full-page warning: ${CERT_ERRORS[code]}.`);
    }
    // https failed: try plain http before calling the site down.
    if (start.protocol === 'https:') {
      try {
        page = await fetchPage(new URL(start.href.replace(/^https:/, 'http:')));
      } catch {}
    }
    if (!page) {
      if (/does not exist|private|not a public|IP address|ports|login|Only http/.test(e.message)) throw e;
      if (certFailed) return result;
      add('critical', 'down', 'The website does not load', `It did not respond (${e.name === 'TimeoutError' ? 'timed out' : e.cause?.code || e.message}). Visitors and Google see nothing.`);
      return result;
    }
  }
  result.reachable = true;
  result.url = page.url;
  result.status = page.status;
  const scan = scanHtml(page.html);
  result.title = scan.title;
  const host = new URL(page.url).hostname;

  if (page.status >= 500) add('critical', 'http5xx', `The site returns a server error (HTTP ${page.status})`, 'Visitors see an error page instead of the site.');
  else if (page.status === 403 || page.status === 401) result.checks.push('The site blocked the automated check (HTTP ' + page.status + '), so some checks were skipped.');
  else if (page.status >= 400) add('high', 'http4xx', `The home page returns HTTP ${page.status}`, 'The address does not load a normal page.');

  for (const e of ERROR_PAGES) if (e.re.test(page.html)) add(e.severity ?? 'critical', 'error-page', e.title, 'Every visitor sees this instead of the site.');

  if (!sameSite(start.href, page.url)) add('high', 'redirect-away', `The site redirects to another domain (${host})`, 'If you did not set this up, it is a common sign of a hack.');

  // 2. Hack signs in the page.
  if (scan.spam.length) add('critical', 'spam', 'Spam words were found on the page', `Found: ${scan.spam.slice(0, 5).join(', ')}. Usually injected by malware.`);
  if (scan.jp) add('critical', 'japanese-spam', 'Japanese spam text was found on the page', 'This is the "Japanese keyword hack", which fills Google with spam pages.');
  if (scan.obfuscated) add('high', 'obfuscated-js', 'Hidden (obfuscated) JavaScript was found', 'Scrambled code like this is often a malware injection. Worth a manual look.');
  if (scan.hiddenLinks) add('high', 'hidden-links', 'A block of hidden links was found', 'Hidden link blocks are a classic SEO spam hack.');

  // 3. Same page as Googlebot, and as a phone arriving from Google: some hacks only show to them.
  if (cloaking && page.status < 400) {
    const [bot, phone] = await Promise.all([
      fetchPage(page.url, { ua: UA.googlebot }).catch(() => null),
      fetchPage(page.url, { ua: UA.phone, referer: 'https://www.google.com/' }).catch(() => null),
    ]);
    if (bot && bot.status < 400) {
      const b = scanHtml(bot.html);
      if ((b.spam.length && !scan.spam.length) || (b.jp && !scan.jp)) {
        add('critical', 'cloaking', 'Google is shown spam that visitors do not see', `Googlebot gets a different page${b.spam.length ? ` with: ${b.spam.slice(0, 4).join(', ')}` : ' full of Japanese spam'}. This is a cloaking hack, and it ruins search rankings.`);
      }
      if (!sameSite(page.url, bot.url)) add('critical', 'cloaking-redirect', 'Googlebot is redirected to another site', `Google is sent to ${new URL(bot.url).hostname}.`);
    }
    if (phone && phone.url && !sameSite(page.url, phone.url)) {
      add('critical', 'mobile-redirect', 'Phone visitors from Google are redirected to another site', `They end up on ${new URL(phone.url).hostname}. This is a common mobile redirect hack.`);
    }
    result.checks.push('Checked the page as a visitor, as Googlebot and as a phone coming from Google search.');
  }

  // 4. Google Safe Browsing (the red "Deceptive site ahead" warning).
  const threats = await checkSafeBrowsing(page.url, googleKey);
  result.safeBrowsing = threats;
  if (threats?.length) add('critical', 'blacklisted', 'Google has blacklisted the site', `Google Safe Browsing lists it for: ${threats.join(', ').toLowerCase().replace(/_/g, ' ')}. Chrome shows visitors a red warning.`);
  else if (threats) result.checks.push('Not on the Google Safe Browsing blacklist.');

  // 5. Certificate.
  result.ssl = await checkCertificate(host);
  if (result.ssl.noHttps) add('high', 'no-https', 'The site has no working HTTPS', 'Browsers mark it "Not secure", and Google ranks it lower.');
  else if (!result.ssl.ok && !certFailed) add('critical', 'ssl-invalid', 'The security certificate is invalid', `Browsers block the site with a full-page warning: ${result.ssl.error}.`);
  else if (result.ssl.daysLeft != null && result.ssl.daysLeft <= 14) add('high', 'ssl-expiring', `The security certificate expires in ${result.ssl.daysLeft} days`, 'After that, browsers block the site with a warning.');
  else if (page.url.startsWith('http:') && !certFailed) add('medium', 'http-only', 'The site does not redirect to HTTPS', 'Visitors land on the "Not secure" version.');

  // 6. WordPress and PHP versions.
  const wp = detectWordPress(page.html);
  result.wordpress = wp;
  if (wp.isWp && wp.version) {
    const latest = await latestWordPress();
    wp.latest = latest;
    const behind = latest ? minorsBehind(wp.version, latest) : 0;
    if (behind >= 3) add('high', 'wp-outdated', `WordPress ${wp.version} is very out of date (latest is ${latest})`, 'Old versions have known security holes that bots scan for.');
    else if (behind >= 1) add('medium', 'wp-outdated', `WordPress ${wp.version} is out of date (latest is ${latest})`, 'Missing security and bug fixes.');
  }
  const php = page.headers.get('x-powered-by')?.match(/PHP\/(\d+\.\d+)/i)?.[1];
  if (php) {
    result.php = php;
    if (parseFloat(php) < 8.1) add('medium', 'php-old', `The server runs PHP ${php}, which no longer gets security fixes`, 'It also makes WordPress slower than it needs to be.');
  }

  // 7. Speed (slow: about 20 to 40 seconds per site).
  if (speed) {
    result.speed = await checkSpeed(page.url, googleKey);
    const s = result.speed;
    if (s && (s.score < 50 || (s.lcp && s.lcp > 4))) add('high', 'slow', `The site is slow on phones (score ${s.score}/100${s.lcp ? `, main content after ${s.lcp}s` : ''})`, 'Google recommends under 2.5 s. Slow sites lose visitors and rankings.');
    else if (s && s.score < 70) add('medium', 'slow', `The site could be faster on phones (score ${s.score}/100)`, 'Some easy wins are available.');
  }

  // 8. Contact emails (outreach only).
  if (emails) {
    result.emails = findEmails(page.html, host);
    if (!result.emails.length) {
      for (const path of ['/contact/', '/contact-us/']) {
        const p = await fetchPage(new URL(path, page.url)).catch(() => null);
        if (p && p.status < 400) result.emails = findEmails(p.html, host);
        if (result.emails.length) break;
      }
    }
  }

  issues.sort((a, b) => SEVERITY[a.severity] - SEVERITY[b.severity]);
  return result;
}
