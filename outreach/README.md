# Outreach finder

Checks a list of business websites for real problems and drafts a short, personal email for each site
that has one. **It never sends anything.** You read each draft, confirm the problem yourself, then send it.

## Use it

1. Copy `sites.example.csv` to `sites.csv` (gitignored) and add websites, one per line:
   `url,business,email`. Business and email are optional. If email is empty, the script looks for one on the site.
2. Run `npm run outreach`, or `npm run outreach -- --no-speed` to skip PageSpeed and run much faster.
3. Open `out/<date>-emails.md`. The drafts are sorted worst problem first. `out/<date>-results.csv` has every site.

## What it checks

Site down or showing errors (critical error, database error, PHP errors, maintenance mode), hacks (spam text,
Japanese keyword spam, obfuscated JavaScript, hidden links, spam shown only to Googlebot, phone visitors
redirected away), Google blacklist, broken or expiring SSL, no HTTPS, outdated WordPress, old PHP, and mobile speed.

## Google API key (free, recommended)

Without a key, the speed check and the Google blacklist check are skipped (Google's shared quota runs out quickly).

1. Google Cloud Console → create a project → enable **PageSpeed Insights API** and **Safe Browsing API**.
2. Credentials → Create API key.
3. Add `GOOGLE_API_KEY=...` to `.env` in the project root.

## Where to get site lists

**Automatic and free:** `npm run find` lists UK small businesses from OpenStreetMap (no key, no card) and fills
`sites.csv`. Businesses with no website of their own go to `no-website.csv` (website-design leads, call them).

- `npm run find -- --what "plumber,dentist" --where "Leeds,Bristol"` to choose types and cities.
- `npm run find -- --source google` uses Google Maps instead: more businesses, but it needs billing turned on.

By hand:

- Google Maps: search "dentist in Leeds", "physiotherapy Manchester" and so on, and copy the website links.
- Local business directories, chamber of commerce member lists, industry associations.
- Sites built with WordPress in a niche: BuiltWith or Wappalyzer lists.

## Every day, automatically (free)

`.github/workflows/daily-leads.yml` runs `outreach/daily.mjs` every day at 08:00 UTC (08:00 London in winter,
13:30 India). It:

1. searches a different UK city each day and checks up to 40 sites not checked before;
2. **emails up to 10 businesses by itself** (Monday to Friday), from your Gmail, one email each, ever;
3. emails you a report: who was emailed, who wasn't and why (send those yourself), and the no-website list.

A business is emailed automatically only when all of these are true (rules in `outreach/send.mjs`):

- its worst problem is serious (hacked, security warning, error page, very slow, very old WordPress), not "site down";
- the address is an info@/hello@/contact@-style address on the business's own domain;
- it is a registered company on Companies House, not a sole trader (UK law needs a sole trader's consent first);
- it was never emailed before (`outreach/sent.csv`) and is not on your do-not-contact list.

Setup once, in GitHub → repo → Settings → Secrets and variables → Actions → Secrets:

- `SMTP_USER`: your Gmail address.
- `SMTP_PASS`: a Gmail **app password** (Google Account → Security → turn on 2-Step Verification → App passwords).
- `COMPANIES_HOUSE_KEY`: **needed for sending to work well.** Free: register at
  developer.company-information.service.gov.uk → Your applications → Create an application (Live) → Create new
  key → REST. Without it, only businesses with "Ltd" or "Limited" in their name are emailed, which is very few.
- `DO_NOT_CONTACT`: emails or domains never to email, comma-separated. Add everyone who replies "no".
- `MAIL_TO` (optional): where to send your report. Defaults to `SMTP_USER`.
- `GOOGLE_API_KEY` (optional): the free PageSpeed key, for reliable speed results.

Pause the automatic emails (keep the report): Variables tab → `AUTO_SEND` = `off`. Change the daily limit:
variable `MAX_SEND` (default 10, keep it under 30).

Test it: GitHub → Actions → Daily leads → Run workflow (you can type a city). Locally,
`npm run daily -- --city Leeds` shows who **would** be emailed without sending; add `--send` to really send.

## Rules (keep this legal and your reputation clean)

- Business addresses only (info@, hello@, a named owner's work email), never personal ones.
- Each email is short, personal and about one real problem. Keep the daily limit low.
- Every email has the opt-out line. Honour every "no" and never email that site again.
- Send at most 20–30 a day from your own mailbox, so it doesn't get flagged as spam.
