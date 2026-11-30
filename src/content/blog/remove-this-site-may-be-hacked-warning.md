---
title: "How to Remove \"This Site May Be Hacked\" From Google Search"
description: "Google shows 'This site may be hacked' under your site? What it means, how to clean the hacked content and request a Search Console review, step by step."
date: 2026-11-30
category: Security
tags: [hacked wordpress, google warning, search console, malware removal, japanese keyword hack]
faq:
  - q: "What does 'This site may be hacked' mean in Google?"
    a: "Google has found signs that a third party changed your site, usually spam pages, hidden links or redirects added by an attacker. It shows the warning in search results to protect searchers until the site is cleaned and reviewed."
  - q: "How long does it take Google to remove the 'This site may be hacked' warning?"
    a: "After you clean the site and request a review in Google Search Console, reviews for hacked content are usually processed within a few days. Spam pages that were indexed can take longer to drop out of search results, which you can speed up with the Removals tool."
  - q: "Can I remove the warning without fixing the hack?"
    a: "No. The warning is removed only after Google reviews the site and finds it clean. A review request on a site that is still infected is rejected, and repeated failed requests can make later reviews take longer."
  - q: "What is the Japanese keyword hack?"
    a: "It is a common WordPress hack that creates thousands of auto-generated pages in Japanese, usually selling fake brand goods, on your domain. It often adds the attacker as a Search Console owner and shows the spam only to Google, so you may only notice it in search results."
  - q: "Is 'This site may be hacked' the same as the red 'Deceptive site ahead' warning?"
    a: "No. 'This site may be hacked' is a label in search results. The red full-screen browser warnings such as 'Deceptive site ahead' or 'The site ahead contains malware' come from Google Safe Browsing and are more serious. Both are fixed by cleaning the site and requesting a review in Search Console."
---

**Quick answer:** Google removes the "This site may be hacked" label only after your site is **cleaned** and you **request a review** in Google Search Console. The steps are: confirm what was hacked, remove all hacked content and the way in, check Search Console's Security issues report, request a review, then remove leftover spam URLs from Google.

## What the warning means

Google adds "This site may be hacked" under a search result when it believes an attacker has changed the site: spam pages, hidden links, cloaked content or redirects. Searchers can still click, but many will not, so traffic and trust drop fast.

It is different from the red full-screen browser warnings ("Deceptive site ahead", "The site ahead contains malware"). Those come from **Google Safe Browsing** and block visitors outright. The clean-up process is the same, but those warnings are more urgent.

## Step 1: Confirm what Google found

- Open **Google Search Console → Security & Manual Actions → Security issues**. It lists the issue type and sample URLs.
- Search `site:yourdomain.com` on Google. Look for pages you never made, often in **Japanese**, or about pharmacy, casinos or brand-name goods.
- Check **Settings → Users and permissions** in Search Console. Remove any owner you do not recognise. Attackers often add themselves.

## Step 2: Find out what kind of hack it is

| What you see | Common hack |
| --- | --- |
| Thousands of Japanese pages selling brand goods | Japanese keyword hack |
| Pharmacy or casino pages and links | Pharma / gibberish hack |
| Visitors sent to scam pages | [Redirect hack](/blog/wordpress-redirect-hack-fix/) |
| Hidden links in your footer or posts | Link injection |

These hacks often show spam **only to Google** (cloaking), so the site may look fine to you. Use Search Console's **URL Inspection → Test live URL → View tested page** to see what Google sees.

## Step 3: Clean the site completely

Partial clean-ups fail review. You need to remove:

- injected files, fake plugins and PHP files in `wp-content/uploads`,
- spam posts, pages and database entries,
- unknown admin users and back doors,
- changes to `.htaccess`, `wp-config.php` and theme files.

Then close the hole: update WordPress, plugins and themes, remove nulled software, change every password and rotate the security keys. The full process is in [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/).

## Step 4: Make spam URLs return 404 or 410

Hacked pages that no longer exist should return **404 (not found)** or **410 (gone)**, not redirect to your home page. Google then drops them from its index.

## Step 5: Request a review in Search Console

1. Go to **Security issues** and confirm each issue is fixed.
2. Tick **"I have fixed these issues"** and click **Request review**.
3. Describe what you found, what you removed and how you closed the entry point.

Reviews for hacked sites are usually processed within a few days. If it is rejected, Google found something you missed: check the sample URLs again.

## Step 6: Clean up search results

- Use Search Console's **Removals** tool for the worst spam URLs to hide them quickly.
- Submit your **sitemap** again so Google recrawls your real pages.
- Watch **Pages** and **Performance** in Search Console over the next weeks for leftover spam queries.

## How to stop it happening again

Keep WordPress and plugins updated, remove plugins you do not use, never install nulled software, use strong unique passwords with two-factor login, and keep off-site backups. My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers the monthly routine.

## Want the warning gone fast?

I clean hacked WordPress sites, remove spam from Google, request the Search Console review and keep watching for 30 days. Fixed price, **no fix, no fee**, and requests answered 24/7 for UK, US and European sites. [Get hacked WordPress repair](/hacked-wordpress-repair/).
