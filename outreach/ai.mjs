// AI email writer: turns one site's real findings into a short, personal email with Claude.
// Used by run.mjs when ANTHROPIC_API_KEY is set. Claude only gets the facts the checker found, and is told
// not to add any, so every claim in the email is something you can verify on the site before sending.

import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-opus-5-5';

const SYSTEM = `You write short cold emails for Maneesh Singh Dhanik, a freelance WordPress developer (6+ years) who helps
UK small businesses. Services: fixing hacked, broken or slow websites, website redesigns, SEO basics, and adding
practical AI to a small business (a website chat assistant that answers customer questions and takes enquiries
24/7, online booking with automatic reminders, AI-written replies to reviews and emails, quote/enquiry forms that
qualify leads automatically).

Rules:
- British English, plain and friendly, no hype, no buzzwords, no exclamation marks. 90-150 words in the body.
- Open with the single most important problem from the findings, in words a business owner understands, and say
  why it costs them customers. Mention at most two other findings, briefly.
- Use ONLY facts from the findings. Never invent numbers, rankings, competitors, visitor counts or problems.
  If traffic is "low", you may say the site seems to get few visitors from Google, nothing stronger.
- Suggest ONE specific AI idea that fits this type of business (e.g. a dentist: a chat assistant that books
  check-ups out of hours). One sentence.
- Offer a free full check of the site and a fixed price before any work. Ask for a simple reply.
- Do not include a greeting name you don't know; use "Hi <business> team," when the business name is given,
  otherwise "Hi there,".
- End the body with exactly this sign-off block:
Best,
Maneesh Singh Dhanik
https://maneesh-portfolio-ivory.vercel.app · WhatsApp +91 70376 05632

P.S. If you'd rather not hear from me, just reply "no" and I won't email again.`;

const SCHEMA = {
  type: 'object',
  properties: {
    subject: { type: 'string', description: 'Email subject, under 60 characters, names their site or business' },
    body: { type: 'string', description: 'The full email body including greeting and sign-off' },
    ai_idea: { type: 'string', description: 'The AI idea suggested in the email, one short line, for your notes' },
  },
  required: ['subject', 'body', 'ai_idea'],
  additionalProperties: false,
};

let client;

/**
 * @param {{ business?: string, category?: string, city?: string, reviews?: string }} site  row from sites.csv
 * @param {object} r  result of analyse()
 * @returns {Promise<{subject: string, body: string, ai_idea: string} | null>}  null when Claude declined
 */
export async function aiDraft(site, r, traffic) {
  client ??= new Anthropic();
  const facts = {
    website: new URL(r.url).hostname.replace(/^www\./, ''),
    business: site.business || null,
    type_of_business: site.category || null,
    city: site.city || null,
    google_reviews: site.reviews || null,
    traffic: traffic ?? 'unknown',
    wordpress: r.wordpress?.isWp ? r.wordpress.version || 'yes' : 'no',
    mobile_speed_score: r.speed?.score ?? null,
    findings: r.issues.map((i) => ({ severity: i.severity, problem: i.title, detail: i.detail })),
  };

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: SYSTEM,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    // If Claude declines, the API retries on a fallback model in the same call.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    messages: [{ role: 'user', content: `Write the email for this business.\n\n${JSON.stringify(facts, null, 2)}` }],
  });

  if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') return null;
  const text = response.content.find((b) => b.type === 'text')?.text;
  return text ? JSON.parse(text) : null;
}
