// Email templates for outreach: one short, personal email about a site's worst problem.
// Used by run.mjs (drafts for you to send) and daily.mjs (the automatic morning sender).

export const ME = {
  name: 'Maneesh',
  fullName: 'Maneesh Singh Dhanik',
  title: 'WordPress developer',
  site: 'https://maneesh-portfolio-ivory.vercel.app',
  whatsapp: '+91 70376 05632',
};

// ---------- Email drafts ----------
// The opening line is about the single worst problem, in words a business owner understands.
export const HOOKS = {
  down: (h) => [`${h} is not loading`, `I tried to visit ${h} today and it didn't load at all.`],
  http5xx: (h) => [`${h} is showing a server error`, `I visited ${h} today and got a server error page instead of your site.`],
  'error-page': (h, i) => [`${h} is showing an error`, `I visited ${h} today and it shows an error instead of your site: ${i.title.replace(/^The site shows /, '')}.`],
  blacklisted: (h) => [`Google is warning visitors away from ${h}`, `Google currently lists ${h} as unsafe, so Chrome shows visitors a red "Dangerous site" warning before they reach you.`],
  cloaking: (h) => [`${h} may be hacked (hidden spam for Google)`, `While checking ${h}, I found that Google is being shown hidden spam pages that your visitors don't see. This is a known WordPress hack that slowly wipes out search rankings.`],
  'cloaking-redirect': (h) => [`${h} may be hacked`, `While checking ${h}, I found that Google's crawler is being redirected to a different website. That's usually a sign of a hack.`],
  'mobile-redirect': (h, i) => [`${h} is sending phone visitors to another site`, `When someone opens ${h} on a phone from Google search, they are redirected to another website (${i.detail.match(/on ([^.]+)\./)?.[1] ?? 'a spam site'}). That's a common WordPress hack.`],
  spam: (h) => [`Spam on ${h}`, `While looking at ${h}, I noticed spam content on the home page that looks injected by malware.`],
  'japanese-spam': (h) => [`Spam on ${h}`, `While looking at ${h}, I noticed Japanese spam text on the page. That's usually the "Japanese keyword hack".`],
  'redirect-away': (h, i) => [`${h} redirects to another website`, `When I opened ${h}, it sent me to a different domain. If that's not intentional, it's often a sign of a hack.`],
  'ssl-expiring': (h, i) => [`${h}'s security certificate expires soon`, `I noticed the security certificate on ${h} ${i.title.match(/expires in .*/)?.[0] ?? 'expires soon'}. After that, browsers will block the site with a warning.`],
  'no-https': (h) => [`${h} shows "Not secure"`, `Browsers show ${h} as "Not secure" because it has no working HTTPS, which puts off visitors and lowers your Google ranking.`],
  'http-only': (h) => [`${h} shows "Not secure" to visitors`, `When I open ${h}, it loads the old http:// version, so browsers mark it "Not secure".`],
  'ssl-invalid': (h, i) => [`${h} shows a security warning`, `When I opened ${h}, my browser blocked it with a security warning (${i.detail.split(': ')[1]?.replace(/\.$/, '') ?? 'invalid certificate'}), so most visitors will leave right away.`],
  slow: (h, i) => [`${h} is slow on phones`, `I ran ${h} through Google's speed test: ${i.title.replace(/^The site is /, 'it is ').replace(/^The site could be faster/, 'it could be faster')}. Most visitors leave a page that takes more than 3 seconds.`],
  'low-traffic': (h) => [`More customers from ${h}`, `I was looking at ${h} and it seems to get very few visitors from Google at the moment.`],
  'wp-outdated': (h, i) => [`${h} is running an old version of WordPress`, `I noticed ${h} runs ${i.title.split(' (')[0].replace(' is very out of date', '').replace(' is out of date', '')}, which has known security holes that hacking bots look for.`],
};

export function draft(site, r) {
  const host = new URL(r.url).hostname.replace(/^www\./, '');
  const top = r.issues[0];
  const [subject, opening] = (HOOKS[top.id] ?? ((h, i) => [`A problem on ${h}`, `While looking at ${h}, I noticed: ${i.title.toLowerCase()}.`]))(host, top);
  const more = r.issues.slice(1, 4).map((i) => `- ${i.title}`);
  const greeting = site.business ? `Hi ${site.business} team,` : 'Hi there,';
  const body = [
    greeting,
    '',
    `${opening} ${top.detail}`,
    ...(more.length ? ['', 'I also spotted:', ...more] : []),
    '',
    `I'm a ${ME.title} with 6+ years of experience, and I fix exactly this kind of problem. I can send you a free check of the whole site and a fixed price before any work starts. Just reply "yes".`,
    '',
    'Best,',
    ME.fullName,
    `${ME.site} · WhatsApp ${ME.whatsapp}`,
    '',
    `P.S. If you'd rather not hear from me, just reply "no" and I won't email again.`,
  ].join('\n');
  return { subject, body };
}
