---
title: "Crawled – Currently Not Indexed in WordPress: What It Means and How to Fix It"
seoTitle: "Crawled – Currently Not Indexed in WordPress: How to Fix"
description: "Crawled currently not indexed in WordPress? What it and 'Discovered – currently not indexed' mean in Search Console, the usual WordPress causes and fixes."
date: 2026-12-09
category: Development
tags: [crawled currently not indexed wordpress, discovered currently not indexed, google search console, indexing, seo, sitemaps, yoast, rank math]
faq:
  - q: "What does 'Crawled – currently not indexed' mean?"
    a: "Google fetched the page but decided not to add it to its index, at least for now. It is not an error and there is no penalty behind it. It usually means Google did not see enough value in the page compared with other pages, or it was unsure the page was the main version of that content."
  - q: "What does 'Discovered – currently not indexed' mean?"
    a: "Google knows the URL exists, from a sitemap or a link, but has not crawled it yet. Common reasons are a new site with little authority, too many low-value URLs competing for Google's attention, or a slow or unstable server that makes Google crawl less."
  - q: "How long does it take Google to index a new WordPress post?"
    a: "There is no fixed time. On an established site with good internal links it can be days. On a new domain it can take weeks or longer, and some pages are never indexed. Google does not guarantee indexing for any page."
  - q: "Should I keep clicking Request Indexing in Search Console?"
    a: "No. Request it once for an important page after you have improved it. There is a daily quota, and asking repeatedly does not move a page up the queue. Better content, internal links and a clean sitemap do more than repeated requests."
  - q: "Is it a problem if tag and author archives are not indexed?"
    a: "Usually not. Tag, author, date, search and paginated archive pages are often thin or duplicate, and Google excluding them is normal. Worry when your real posts, pages, products or service pages are in the not-indexed list."
---

**Quick answer:** "**Crawled – currently not indexed**" in a WordPress site's Search Console means Google fetched the page and chose not to index it yet. "**Discovered – currently not indexed**" means Google knows the URL but has not crawled it. Neither is an error, and Google never guarantees indexing. Check the page with URL Inspection first. Then look for the usual WordPress causes: thin archive and attachment URLs, duplicate content, an accidental `noindex`, a canonical pointing elsewhere, weak internal links or a slow server. Fix the cause, then be patient.

These two statuses cause a lot of worry, because the list in Search Console can be long. Most of the time, a large part of that list is fine to ignore. The work is finding the pages that matter and working out why Google skipped them.

## What the two statuses mean

Both appear under **Indexing → Pages** in Google Search Console, in the "Why pages aren't indexed" table.

**Crawled – currently not indexed.** Googlebot visited the URL, downloaded it and then decided not to put it in the index. Google does not say why. In practice it usually means the page did not look useful enough, looked too similar to another page, or Google was not sure it should be the version shown in search. Google may revisit it later and change its mind.

**Discovered – currently not indexed.** Google found the URL, usually from your sitemap or a link, but has not crawled it yet. Google's own help text says this often happens because crawling the site was expected to overload it, so the crawl was postponed. It also happens when a site has many URLs and Google does not think they are worth crawling soon. New sites see this a lot.

The key point: Google does not promise to index every page it knows about. A page can be correct, fast and well written and still sit in one of these lists for a while.

## First, inspect one important URL

Do not try to fix the whole list at once. Pick one page that really should be in Google, such as a key service page or a recent post, and paste it into the **URL Inspection** bar at the top of Search Console.

Check these things:

1. **Page indexing status.** Confirm which status it shows, and the last crawl date.
2. **Test live URL.** This fetches the page now. It tells you if Google can reach it and whether indexing is allowed.
3. **View tested page.** Look at the rendered HTML and the screenshot. Is your main content actually there? If the content only loads with JavaScript and the HTML is nearly empty, that is a problem.
4. **Indexing allowed?** If it says "No: 'noindex' detected", you have found your cause.
5. **User-declared canonical vs Google-selected canonical.** If Google picked a different URL as canonical, it sees your page as a duplicate of that one.

This single check rules out half the possible causes in a couple of minutes.

## WordPress causes of "crawled currently not indexed"

WordPress creates many URLs you never wrote. Here are the ones I look at first.

### Thin or auto-generated URLs

- **Tag archives.** Ten tags used once each make ten near-empty pages.
- **Attachment pages.** Older WordPress sites give every uploaded image its own page with almost no text. WordPress 6.4 turned attachment pages off by default for new installs, but older sites may still have them. Yoast and Rank Math both have an option to redirect attachment URLs to the file or parent post. The setting names move between versions, so check the media or links section of your SEO plugin.
- **Author archives on a single-author site.** They duplicate the main blog listing.
- **Paginated, filter and search URLs.** `/page/2/`, WooCommerce filter parameters and `?s=` search results can create endless variations.
- **`?replytocom=` links** from threaded comments, and **feed URLs** like `/feed/` and `/comments/feed/`.

If these are what fill your report, Google is doing its job.

### Duplicate or near-duplicate content

Location pages with the town name swapped, product variants with the same description, or several posts answering the same question. Google tends to index one and skip the rest. URL Inspection's Google-selected canonical usually confirms this.

### An accidental noindex

This one is common after a site launch.

- **Settings → Reading → "Discourage search engines from indexing this site".** If it was ticked on staging and copied to live, the whole site is `noindex`.
- **Per-post SEO plugin settings.** Yoast and Rank Math let you set a single post or a whole post type to `noindex`. Check the post type defaults too.
- **An `X-Robots-Tag` header** sent by the server, a security plugin or a CDN rule. It does not show in the page source.

You can check the header from a terminal:

```bash
curl -sI https://example.com/your-page/ | grep -i x-robots-tag
```

If that prints `noindex`, find what is adding it. Strictly speaking, a `noindex` page shows as "Excluded by 'noindex' tag" rather than "Crawled – currently not indexed", but staging mix-ups often leave both kinds of problem behind, so it is worth ruling out.

### A canonical pointing somewhere else

SEO plugins let you set a custom canonical per post. A canonical copied from a template, a page builder duplicate or a migration that kept the old domain can tell Google "the real version is over there". Look in the page source for `<link rel="canonical"` and check it points to the page itself.

### Weak internal linking

A post that no other page links to (an orphan) is only found through the sitemap. Google reads that as a sign the page is not important. This is a quiet but common cause on blogs, where older posts fall off the front page and nothing links to them again.

### A new site with low authority

Be realistic here. New domains very often see long "Discovered" and "Crawled" lists, even with good content. Google is cautious with sites it does not know yet. This usually improves as the site earns links and mentions from other sites, and as time passes. There is no setting that skips this step.

### A slow or unstable server

If your server is slow or returns errors when Googlebot visits, Google crawls less. Check **Settings → Crawl stats** in Search Console for response times and server errors. Hosting, caching and heavy plugins all play a part. See [Core Web Vitals for WordPress](/blog/core-web-vitals-wordpress/) for the speed side, and [WordPress pages 404 but homepage works](/blog/wordpress-pages-404-homepage-works/) if URLs are returning errors after a migration.

### Content that needs JavaScript

Google can render JavaScript, but rendering costs it more and can happen later. If your main content only appears after a script runs, such as some page builders, sliders or headless front ends, it may be judged as thin. Content in the HTML source is the safer default. The same applies to AI crawlers, which I cover in [getting your website cited by ChatGPT and AI search](/blog/get-your-website-cited-by-chatgpt-ai-search/).

## How to fix discovered and crawled currently not indexed pages

Work through these in order. The first steps matter far more than the last.

1. **Sort the list.** Export the not-indexed URLs from Search Console. Split them into "should be indexed" (posts, pages, products, services) and "fine to skip" (archives, attachments, feeds, parameters).
2. **Improve, merge or redirect thin pages.** If a post is short and overlaps another, merge the two into one better post and 301 redirect the weaker URL. If a page has no reason to exist, remove it or redirect it.
3. **Clean up low-value archives.** In your SEO plugin, set tag archives, author archives (on single-author sites) and date archives to `noindex` if they add nothing, and redirect attachment pages. This also removes them from the plugin's XML sitemap.
4. **Keep the sitemap to real pages.** Your sitemap should list the pages you want indexed and nothing else. Submit it under **Indexing → Sitemaps**.
5. **Add internal links from strong pages.** Link to the skipped page from your homepage, a popular post or a relevant service page, with descriptive anchor text. This is one of the most reliable fixes I know.
6. **Fix technical blockers.** Remove stray `noindex` tags and headers, correct canonicals, and fix server errors and slow responses.
7. **Request indexing sparingly.** Use URL Inspection → **Request indexing** once for each important page after you have improved it. There is a daily quota, and repeat requests do not help.
8. **Click "Validate fix".** In the Pages report, open the status and click **Validate fix** once you have made changes. Google rechecks the affected URLs over the following days or weeks.
9. **Be patient.** Changes in indexing are slow. Check again after a few weeks, not a few hours.

## When to worry and when to ignore it

**Ignore it** when the list is mostly tag pages, author pages, date archives, `/page/2/` URLs, feeds, attachment pages, search results and URL parameters. Excluding those is normal and often good.

**Look closer** when:

- Important service pages, product pages or your best posts are listed.
- The number of indexed pages drops sharply after a migration, redesign or plugin change.
- Almost nothing on the site is indexed months after launch.
- URL Inspection shows a `noindex`, a wrong canonical or server errors.

A sudden change after a technical change usually has a technical cause. A slow, steady list on a new site is usually about authority and content.

## Quick checklist

- [ ] Inspected one important URL with a live test.
- [ ] Main content visible in the rendered HTML.
- [ ] "Discourage search engines" is unticked on the live site.
- [ ] No unwanted `noindex` in the SEO plugin or `X-Robots-Tag` header.
- [ ] Canonical points to the page itself.
- [ ] Thin tags, attachments and author archives handled.
- [ ] Sitemap lists only pages you want indexed.
- [ ] Skipped pages linked from strong pages.
- [ ] Server responses stable in Crawl stats.
- [ ] Indexing requested once, fix validated, then waited.

## Need help?

If important pages on your WordPress site are stuck in "Crawled – currently not indexed" or "Discovered – currently not indexed", I can audit the site: duplicate URLs, noindex and canonical settings, sitemaps, internal links and server speed. If speed is part of the problem, run the [free WordPress speed test](/free-wordpress-speed-test/) first. For a full review, see [WordPress bug fixing and support](/hire/#wp-support) or everything I offer on the [hire page](/hire/).
