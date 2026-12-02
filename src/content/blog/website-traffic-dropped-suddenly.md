---
title: "Website Traffic Dropped Suddenly? How to Find the Cause on WordPress"
seoTitle: "Website Traffic Dropped Suddenly? WordPress Checks"
description: "Website traffic dropped suddenly? Check whether tracking broke or visits really fell, then find the cause: Google updates, noindex, hacks or a bad migration."
date: 2027-01-12
category: Troubleshooting
tags: [traffic drop, google search console, seo, wordpress seo, google updates]
faq:
  - q: "Why did my website traffic drop suddenly?"
    a: "The most common causes are broken analytics tracking, a Google core or spam update, pages accidentally set to noindex or blocked in robots.txt, a hacked site serving spam, or a migration or redesign that changed URLs without redirects. Seasonal demand and AI Overviews taking clicks can also lower traffic."
  - q: "How do I know if it is a tracking problem or a real traffic drop?"
    a: "Compare Google Analytics with Google Search Console. If clicks in Search Console are steady but Analytics shows a fall, the tracking is broken. If both fall on the same days, the drop is real."
  - q: "How do I check if a Google update caused my traffic drop?"
    a: "Note the date the drop started in Search Console, then check the Google Search Status Dashboard for ranking updates that began around that date. A drop that lines up with a core update and affects many pages gradually is usually an update, not a technical fault."
  - q: "How long does it take to recover from an organic traffic drop?"
    a: "Technical problems such as noindex, robots.txt or missing redirects often recover within days to a few weeks once fixed and Google recrawls the pages. Drops from core updates usually need content improvements and can take until the next core update to recover."
  - q: "Can a hacked WordPress site lose Google traffic?"
    a: "Yes. Hacks that add spam pages, redirect visitors or show different content to Google can lead to security warnings, manual actions and lost rankings. Check the Security issues report in Search Console and scan the site straight away."
---

**Quick answer:** When website traffic drops suddenly, first check that it is real. Compare Google Analytics with Google Search Console. If Search Console clicks are steady, your tracking broke. If both fell, check in this order: noindex or robots.txt mistakes, a recent migration or redesign, a hack, then Google updates and seasonal demand. Most sudden, sharp drops on WordPress have a technical cause you can fix.

Here is how to work through it step by step, starting with the checks that take minutes.

## 1. Check whether the drop is real or tracking broke

A large share of "traffic drops" are really analytics problems. A plugin update, a new cookie banner, a theme change or a caching plugin can stop the GA4 tag from loading.

1. Open **Google Search Console → Performance → Search results**.
2. Set the date range to cover a few weeks before and after the drop.
3. Look at **Total clicks**.

Now compare with GA4:

- **Search Console steady, GA4 down:** tracking is broken, not your traffic. Follow [GA4 not tracking on WordPress](/blog/ga4-not-tracking-wordpress/).
- **Both down on the same days:** the drop is real. Carry on below.
- **Only direct or referral traffic down:** check your email campaigns, ads and links from other sites, not SEO.

Search Console data runs about two days behind, so do not panic over the last day or two.

## 2. Find exactly what dropped

Before fixing anything, narrow it down. In the Performance report, click **Compare** on the date filter and compare the period after the drop with the same length of time before it. Then look at the tabs:

- **Pages:** did the whole site fall, or a few pages? One section losing traffic points to a template, category or redirect problem. Everything falling at once points to a sitewide issue.
- **Queries:** did you lose rankings (position went down) or just clicks (position stayed similar but click-through rate fell)?
- **Countries and Devices:** a drop only on mobile can point to a mobile layout or speed issue.

Write down the **exact date** the drop began. You will need it for the next steps.

## 3. Check for noindex and robots.txt mistakes

These are the most common causes of a sudden, steep fall on WordPress, and the easiest to fix.

1. In WordPress, go to **Settings → Reading** and make sure **"Discourage search engines from indexing this site"** is **not** ticked. This often gets left on after moving a site from staging.
2. Open `https://yoursite.com/robots.txt`. Look for `Disallow: /` under `User-agent: *`. That blocks the whole site.
3. In your SEO plugin (Yoast, Rank Math or similar), check that posts, pages and products are set to show in search results.
4. In Search Console, open **Indexing → Pages** and look for a jump in **"Excluded by 'noindex' tag"** or **"Blocked by robots.txt"** around the drop date.
5. Use **URL Inspection** on one of your top pages and click **Test live URL**. It tells you if the page can be indexed.

If pages are dropping out of the index for other reasons, see [website not showing on Google](/blog/website-not-showing-on-google/).

## 4. Check what changed on the site

Think back to the drop date. Did anything happen that week?

- **Migration or new host:** check that every old URL returns a **301 redirect** to its new URL, not a 404. Check that HTTPS works and the site does not load on both `www` and non-`www` without redirecting.
- **Redesign or new theme:** check that page titles, headings and main content were not lost or hidden. Page builders sometimes load content in a way Google sees less of.
- **Changed permalinks:** a change in **Settings → Permalinks** changes every post URL. Without redirects, Google treats the old ones as gone.
- **New plugin:** some security, caching or SEO plugins can block Googlebot, add noindex tags or break canonical tags.
- **Slower site:** a big speed loss rarely causes a sudden crash on its own, but it hurts over time and on mobile.

In Search Console, the **Indexing → Pages** report showing a rise in **"Not found (404)"** or **"Page with redirect"** after the drop date is a strong sign of a migration problem.

## 5. Check for a hack or spam pages

Hacked WordPress sites often keep looking normal to you while showing spam to Google. Signs to look for:

- **Security & Manual Actions → Security issues** or **Manual actions** in Search Console shows a warning.
- Searching `site:yoursite.com` on Google shows pages you did not create, often in Japanese or selling pills, bags or casino links.
- New, odd queries appear in your Performance report.
- Visitors from Google get redirected to another site, but you do not when you type the address directly.

If you see spam pages in Japanese characters, follow the [Japanese keyword hack guide](/blog/japanese-keyword-hack-wordpress/). Clean the site first, then request a review in Search Console if there is a manual action or security issue.

## 6. Check for a Google update

If the site is technically fine, the drop may be a ranking change. Open the **Google Search Status Dashboard** and look at the ranking incidents. Google runs several core updates a year, plus spam updates.

Signs the drop is an update rather than a fault:

- it started within a few days of an update's start date,
- positions fell across many queries, but pages are still indexed,
- it happened over several days, not overnight.

Core update drops do not have a quick technical fix. Google's advice is to review your content honestly: is it helpful, written from real experience, up to date and better than what now ranks above you? Improve the pages that lost the most, remove or merge thin pages, and expect recovery to take months, often around the next core update.

## 7. Rule out seasonality and fewer clicks overall

Not every drop is a problem with your site.

- **Seasonal demand:** compare with the same months last year in Search Console. Many businesses have quiet periods.
- **Fewer clicks, same rankings:** if positions and impressions are steady but clicks fell, Google may be answering the query on the results page, for example with an AI Overview. That is a click-through problem, not a ranking problem. Better titles and descriptions can help, but some of that traffic will not come back.
- **Lost a featured snippet or local pack spot:** check the queries that lost the most clicks and search them yourself.

## How to stop it happening again

- Check Search Console once a week, or set up its email alerts.
- Test robots.txt, noindex settings and redirects before and after every migration or redesign.
- Keep WordPress, plugins and themes updated, and run a security scan regularly.
- Keep a simple change log, so you can match any future drop to a date.

## Need help finding the cause?

A traffic drop costs enquiries and sales every day it goes unfixed. I find and fix the cause for UK, US and European businesses on WordPress: tracking, indexing, migrations, hacks and recovery after updates. You get a fixed price agreed before any work starts. [Ask for a free traffic drop audit](/contact/). You can also run the [free WordPress speed test](/free-wordpress-speed-test/) or the [WordPress hacked checker](/wordpress-hacked-checker/) to rule out the quick ones first.
