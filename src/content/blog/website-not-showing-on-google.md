---
title: "Why Is My Website Not Showing on Google? 8 Causes and Fixes"
description: "Why is my website not showing on Google? Check if it is indexed, find a stray noindex or robots.txt block, use Search Console and fix the cause, step by step."
date: 2026-12-15
category: Troubleshooting
tags: [google indexing, search console, seo, noindex, wordpress seo]
faq:
  - q: "Why is my website not showing on Google?"
    a: "The most common reasons are that the site is new and not crawled yet, a noindex setting or robots.txt rule is blocking Google, or the site is indexed but not ranking for the words you searched. Search Console's URL Inspection tool tells you which one it is."
  - q: "How do I check if Google has indexed my website?"
    a: "Search Google for site:yourdomain.com. If nothing appears, Google has not indexed the site. For an exact answer on a single page, use the URL Inspection tool in Google Search Console."
  - q: "How long does it take for a new website to show on Google?"
    a: "Google says crawling and indexing a new site can take from a few days to a few weeks. Adding the site to Search Console and submitting a sitemap helps Google find it, but does not guarantee indexing or rankings."
  - q: "Does WordPress block Google by default?"
    a: "No, but WordPress has a setting called 'Discourage search engines from indexing this site' under Settings, Reading. It is often ticked while a site is built and then forgotten at launch, which tells Google not to index the site."
  - q: "Can a hacked website disappear from Google?"
    a: "Yes. Hacked sites can be flagged, lose rankings or receive a manual action, and attackers sometimes add noindex rules or redirects. Check the Security issues and Manual actions reports in Search Console."
---

**Quick answer:** if you are asking "why is my website not showing on Google", first search `site:yourdomain.com` to see if Google has indexed it at all. If nothing shows, the site is either too new, blocked by a noindex tag or robots.txt, or penalised. If pages show but not for your keywords, it is indexed but not ranking, which is a content and links problem.

Work through the checks below in order. Most sites are fixed at step two or three.

## Step 1: The site: search check

Go to Google and search:

`site:yourdomain.com`

| Result | What it means |
| --- | --- |
| No results at all | Google has not indexed the site. Check steps 2 to 5 |
| Some pages, not others | Partial indexing. Check Search Console's Pages report |
| Pages show, but not for your keywords | Indexed but not ranking. See steps 6 and 7 |
| Spam pages you never created | Your site may be hacked. See step 5 |

The `site:` search is a rough guide, not a full count. For a definite answer on any page, use URL Inspection in Search Console (step 4).

## Step 2: Check for a noindex left on

This is the most common cause on new WordPress sites. Developers tick a box to keep Google out during the build, and nobody unticks it at launch.

In WordPress, go to **Settings → Reading** and look at **Search engine visibility**. If **"Discourage search engines from indexing this site"** is ticked, untick it and save.

Then check for noindex in other places:

- **SEO plugins** such as Yoast or Rank Math can set noindex on individual pages, posts or whole post types. Check the page's SEO settings and the plugin's global settings.
- **Page source:** open the page, view source and search for `noindex`. A tag like `<meta name="robots" content="noindex">` keeps that page out of Google.
- **Server headers:** an `X-Robots-Tag: noindex` header does the same job. Your host or developer can check this.
- **"Coming soon" or maintenance plugins** and password protection hide the whole site from Google.

## Step 3: Check robots.txt

Open `yourdomain.com/robots.txt`. A rule like this blocks Google from crawling the whole site:

```
User-agent: *
Disallow: /
```

Remove it unless you really mean it. Note that robots.txt controls **crawling**, not indexing. If you block a page there, Google cannot see a noindex tag on it, and the URL can sometimes still appear in results with no description. Use noindex to keep pages out, and robots.txt only to stop crawling.

## Step 4: Set up Google Search Console

If you have not done this, do it now. It is free and it is the only place Google tells you directly what it thinks of your site.

1. Add your site at Google Search Console. A **Domain** property (verified through DNS) covers every version of your domain.
2. **Submit your sitemap** under **Sitemaps**. WordPress creates one at `/wp-sitemap.xml`, and SEO plugins usually create their own, such as `/sitemap_index.xml`.
3. Use **URL Inspection** on your home page. It tells you whether the URL is on Google and, if not, why.
4. Click **Test live URL** to check that Google can fetch the page now, then **Request indexing**.
5. Open the **Pages** report to see which URLs are not indexed and the reason for each.

If the report says "Crawled - currently not indexed", Google has seen the page and chosen not to index it yet. I cover that one in detail in [Crawled - currently not indexed on WordPress](/blog/crawled-currently-not-indexed-wordpress/).

Also check that each page's **canonical** points to itself. A canonical pointing at a staging site or another page tells Google to index that URL instead.

## Step 5: Rule out manual actions and hacks

In Search Console, open **Security & Manual Actions**:

- **Manual actions** lists any penalty a Google reviewer has applied, such as for spam or unnatural links.
- **Security issues** lists hacked content or malware Google has found.

Hacked sites often show spam only to Google, so the site can look normal to you. Signs include Japanese or pharmacy pages in your `site:` search, or a "This site may be hacked" label. Run a quick scan with my [free WordPress hacked checker](/wordpress-hacked-checker/), and if Google has flagged you, follow [how to remove the "This site may be hacked" warning](/blog/remove-this-site-may-be-hacked-warning/).

## Step 6: Be patient with a new site

A brand-new domain with no links pointing to it can take time to be found. Google says crawling and indexing can take anywhere from a few days to a few weeks. You can help by:

- submitting the sitemap and requesting indexing for key pages,
- adding your site to your Google Business Profile, social profiles and relevant directories,
- linking to it from any existing site you own.

Requesting indexing again and again does not speed things up. Once is enough.

## Step 7: Indexed but not ranking

If your site shows for its own name but not for "plumber in Leeds" or "accountant in Austin", Google has indexed it but does not see it as the best answer. Common reasons:

- **Thin content:** a few lines per service page, or text copied from other sites.
- **No links:** few or no other websites link to you.
- **Weak local signals:** no Google Business Profile, or a name, address and phone number that differ across the web.
- **Slow or broken pages:** poor mobile experience and errors. Try the [free WordPress speed test](/free-wordpress-speed-test/).
- **Competitive searches:** new sites rarely rank for broad terms straight away. Start with specific, local searches.

Write a proper page for each service and location, answer the questions customers actually ask, and earn links from local and industry sites.

## Step 8: Check you are searching correctly

Your own searches are personalised by location and history. Use a private window, or check the **Performance** report in Search Console, which shows the real searches your site appears for and its average position.

## Still invisible on Google?

If your site has dropped out of Google, has been hacked, or a setting is blocking it and you cannot find it, I can help. I fix WordPress sites for UK, US and European businesses 24/7, with a fixed price agreed before work starts and **no fix, no fee**. [Get your WordPress site fixed](/hacked-wordpress-repair/).
