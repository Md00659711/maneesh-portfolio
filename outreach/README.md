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

## Every day, by email (free)

`.github/workflows/daily-leads.yml` runs `outreach/daily.mjs` every morning at 08:00 India time. It searches a
different UK city each day, checks up to 40 sites not checked before, and emails you the top leads, with the
email drafts, all results and the no-website list attached. It never contacts the businesses.

Setup once, in GitHub → repo → Settings → Secrets and variables → Actions:

- `SMTP_USER`: your Gmail address.
- `SMTP_PASS`: a Gmail **app password** (Google Account → Security → turn on 2-Step Verification → App passwords).
- `MAIL_TO` (optional): where to send the list. Defaults to `SMTP_USER`.
- `GOOGLE_API_KEY` (optional): the free PageSpeed key, for reliable speed results.

Test it: GitHub → Actions → Daily leads → Run workflow (you can type a city). Locally: `npm run daily -- --city Leeds`.

## Rules (keep this legal and your reputation clean)

- Business addresses only (info@, hello@, a named owner's work email), never personal ones.
- Each email is personal and about a real problem you checked. No bulk sending from tools.
- Every email has the opt-out line. Honour every "no" and never email that site again.
- Send at most 20–30 a day from your own mailbox, so it doesn't get flagged as spam.
