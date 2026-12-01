// Automatic sending for daily.mjs: picks the leads that are safe to email without a human check, and sends
// each one a single email from your Gmail. Every rule below exists to keep this legal (UK PECR/GDPR), to keep
// your Gmail out of spam folders, and to avoid emailing about a problem the checker got wrong.
//
// A lead is emailed only when ALL of these are true:
//   1. Its worst problem is critical or high, and is not "site down" (could be our network, and mail may bounce).
//   2. The email address is on the business's own domain (not gmail.com etc., not their web designer's).
//   3. It is a role address (info@, hello@, contact@…), not a person's own inbox.
//   4. It is a company, not a sole trader: an active match on Companies House (free COMPANIES_HOUSE_KEY),
//      or "Ltd", "Limited", "LLP" or "PLC" in the business name when there is no key.
//   5. That domain and address were never emailed before, and are not on the DO_NOT_CONTACT list.
// At most MAX_SEND (default 10) a day, Monday to Friday, with a pause of 1-3 minutes between emails.

import fs from 'node:fs';
import path from 'node:path';
import { parseCsv, csvCell } from './env.mjs';
import { ME } from './draft.mjs';

const ROLE = /^(info|hello|contact|enquiries|enquiry|enquire|office|admin|sales|mail|reception|bookings|booking|team|support|help|studio|accounts|general|clinic|surgery|appointments)$/i;
const COMPANY_WORDS = /\b(ltd|limited|llp|plc)\b\.?/i;
const SKIP_PROBLEMS = new Set(['down', 'low-traffic']);

const domainOf = (u) => {
  try {
    return new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};
const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\b(ltd|limited|llp|plc|the|uk)\b\.?/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Companies House: is there an active company with (almost) this name? null when the check could not run.
async function isCompany(name, key) {
  if (!key) return COMPANY_WORDS.test(name);
  const want = norm(name);
  if (!want) return false;
  try {
    const res = await fetch(`https://api.company-information.service.gov.uk/search/companies?q=${encodeURIComponent(name)}&items_per_page=10`, {
      headers: { Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}` },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json.items ?? []).some((c) => c.company_status === 'active' && norm(c.title) === want);
  } catch {
    return null;
  }
}

/**
 * @param {object[]} leads   from run.mjs's -leads.json, best first
 * @param {{ dir: string, send: boolean, max?: number, quiet?: boolean, transport?: object, pause?: number }} opts
 *   transport and pause are for tests: a nodemailer transport to use instead of Gmail, and the pause between emails.
 * @returns {Promise<{ sent: object[], skipped: object[] }>}
 */
export async function autoSend(leads, { dir, send, max = 10, quiet = false, transport: testTransport, pause = 60_000 }) {
  const sentPath = path.join(dir, 'sent.csv');
  const sentBefore = fs.existsSync(sentPath) ? parseCsv(fs.readFileSync(sentPath, 'utf8')) : [];
  const sentDomains = new Set(sentBefore.map((r) => r.domain));
  const sentEmails = new Set(sentBefore.map((r) => r.email.toLowerCase()));
  const blocked = (process.env.DO_NOT_CONTACT ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean);
  const chKey = process.env.COMPANIES_HOUSE_KEY;

  const sent = [];
  const skipped = [];
  const skip = (lead, why) => skipped.push({ ...lead, why });

  // Weekdays only, in UK time: nobody wants a sales email on Sunday.
  const ukDay = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'Europe/London' }).format(new Date());
  const weekend = ukDay === 'Sat' || ukDay === 'Sun';

  // Pick who qualifies first, then send, so one slow Companies House lookup doesn't delay an email.
  const queue = [];
  const queued = new Set();
  for (const lead of leads) {
    const domain = domainOf(lead.url);
    const candidates = [lead.email, ...(lead.emailsFound ?? [])].filter(Boolean).map((e) => e.toLowerCase());
    const email = candidates.find((e) => {
      const [local, host = ''] = e.split('@');
      return ROLE.test(local) && (host === domain || host.endsWith(`.${domain}`) || domain.endsWith(`.${host}`));
    });
    if (!lead.worst || !['critical', 'high'].includes(lead.worst.severity) || SKIP_PROBLEMS.has(lead.worst.id)) skip(lead, 'problem not serious enough');
    else if (!email) skip(lead, candidates.length ? 'no info@-style address on their own domain' : 'no email address');
    else if (sentDomains.has(domain) || sentEmails.has(email)) skip(lead, 'already emailed before');
    else if (queued.has(domain) || queued.has(email)) skip(lead, 'same business listed twice today');
    else if (blocked.some((b) => email === b || domain === b || domain.endsWith(`.${b}`))) skip(lead, 'on the do-not-contact list');
    else queue.push({ ...lead, domain, email }), queued.add(domain), queued.add(email);
  }

  const transport = testTransport ?? (send
    ? (await import('nodemailer')).default.createTransport({ service: 'gmail', auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS.replace(/\s+/g, '') } })
    : null);

  for (const lead of queue) {
    if (sent.length >= max) {
      skip(lead, `daily limit of ${max} reached (try tomorrow)`);
      continue;
    }
    const company = await isCompany(lead.business, chKey);
    if (company === null) {
      skip(lead, 'Companies House check failed');
      continue;
    }
    if (!company) {
      skip(lead, chKey ? 'not found as an active company (may be a sole trader)' : 'no Ltd/Limited in the name (add COMPANIES_HOUSE_KEY to check properly)');
      continue;
    }
    if (weekend) {
      skip(lead, 'weekend: waiting for Monday');
      continue;
    }
    if (!send) {
      sent.push({ ...lead, dryRun: true });
      continue;
    }
    if (sent.length) await sleep(pause + Math.random() * pause * 2);
    try {
      await transport.sendMail({
        from: `${ME.fullName} <${process.env.SMTP_USER}>`,
        to: lead.email,
        subject: lead.subject,
        text: lead.body,
        headers: { 'List-Unsubscribe': `<mailto:${process.env.SMTP_USER}?subject=unsubscribe>` },
      });
    } catch (e) {
      skip(lead, `sending failed: ${e.message}`);
      if (/auth|login|credentials|535|534/i.test(e.message)) break; // wrong password: stop, don't hammer Gmail
      continue;
    }
    sent.push(lead);
    // Written after every email, so a crash mid-run can never cause a second email to the same business.
    const row = [new Date().toISOString(), lead.domain, lead.email, lead.business, lead.worst.id, lead.subject].map(csvCell).join(',');
    if (!fs.existsSync(sentPath)) fs.writeFileSync(sentPath, 'date,domain,email,business,problem,subject\n');
    fs.appendFileSync(sentPath, row + '\n');
    sentDomains.add(lead.domain);
    if (!quiet) console.log(`   ✉️  ${lead.email}  (${lead.subject})`);
  }
  return { sent, skipped };
}
