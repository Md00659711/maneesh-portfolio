---
title: Why Is My WordPress Site So Slow? 11 Real Causes and How to Fix Them
seoTitle: "Why Is My WordPress Site Slow? 11 Causes and Fixes"
description: A slow WordPress site loses visitors and rankings. Here are the 11 causes I find most often when auditing sites, in the order I check them, with fixes.
date: 2026-11-02
category: Performance
tags: [wordpress speed, page speed, caching, hosting, core web vitals]
faq:
  - q: "How fast should a WordPress site load?"
    a: "Aim for the main content to appear in under 2.5 seconds on a mobile connection (Google's 'good' Largest Contentful Paint threshold) and for the server to respond in under 0.8 seconds. Most well-built WordPress sites can hit both."
  - q: "Will installing a caching plugin fix my slow site?"
    a: "Often it helps a lot for logged-out visitors, but it hides problems rather than fixing them. Logged-in users, WooCommerce carts and checkouts are not page cached, so slow queries and heavy plugins still hurt there."
  - q: "Do too many plugins slow down WordPress?"
    a: "It is not the number of plugins, it is what they do. One badly written plugin can do more damage than twenty small, well-built ones. Measure each one with Query Monitor instead of guessing."
  - q: "Is it my hosting or my website?"
    a: "Check Time to First Byte (TTFB). If the server takes more than a second to send the first byte on a cached page, hosting is a big part of the problem. If TTFB is fine but the page still feels slow, the cause is usually images, scripts or the theme."
---

"The site feels slow" is the most common message I get from new clients. Sometimes it is one big problem. More often it is five small ones stacked on top of each other.

After auditing a lot of WordPress sites, from small brochure sites to an enterprise platform with around 3 million visits on a busy Monday, I check things in roughly the same order every time. This post walks through that order, so you can find the cause yourself or at least know what to ask a developer.

## Measure before you change anything

Do not start by installing a "speed booster" plugin. Start by getting numbers, so you know whether a change helped.

- Run the page through my [free WordPress speed test](/free-wordpress-speed-test/) or Google PageSpeed Insights. Test your home page **and** your most important inner page, like a product or service page.
- Look at **field data** (real visitors, shown as "Discover what your real users are experiencing") before lab data. Lab scores swing from run to run. Field data is what Google uses for rankings.
- Install the free **Query Monitor** plugin on a staging copy. It shows how many database queries each page runs, how long they take and which plugin ran them.

Write the numbers down. Now work through the list.

## 1. Slow or overloaded hosting

If your server is slow, nothing else matters much. Check **Time to First Byte (TTFB)**: how long the server takes before it sends anything at all. Under 0.8 seconds is good. Over 1.5 seconds on a page that should be cached means the hosting is struggling.

Cheap shared hosting puts hundreds of sites on one machine. When a neighbour gets busy, your site slows down. Moving to a decent managed WordPress host or a small VPS is often the single biggest improvement, and it costs less than most people expect.

## 2. No page caching

Without page caching, WordPress builds every page from scratch for every visitor: load PHP, run dozens of database queries, render the theme. With caching, it builds the page once and serves a saved copy.

Many hosts include server-level caching. If yours does not, a caching plugin such as WP Rocket, LiteSpeed Cache (on LiteSpeed servers) or W3 Total Cache will do it. Use **one** caching plugin, not three. They fight each other.

## 3. A heavy theme or page builder

Multipurpose themes and page builders load CSS and JavaScript for every feature they offer, whether your page uses it or not. They also wrap content in many layers of `div`s, which makes the page heavier for the browser to lay out.

You do not always need to rebuild. Most builders now have performance settings (load assets only where used, lighter containers). Turn those on first. If the site is due for a redesign anyway, a block theme built on native Gutenberg blocks is usually much lighter. I compare the two in [Gutenberg vs Elementor](/blog/gutenberg-vs-elementor/).

## 4. Images that are far too big

This is the most common problem on small business sites. A photo straight off a phone can be 4–6 MB. Uploaded as-is and shown at 800 pixels wide, it still makes visitors download the whole file.

- Resize before uploading. Around 2000 pixels wide is plenty for a full-width hero.
- Serve WebP or AVIF. WordPress supports both, and most optimisation plugins convert automatically.
- Keep lazy loading on for images further down the page, but **not** for the main hero image. WordPress already tries to skip it, but some themes and plugins override that.

## 5. Plugins doing heavy work on every page

The number of plugins matters less than what they do. Common offenders:

- Related-posts plugins that run big queries on every page view.
- Statistics plugins that write to your database on every visit.
- Sliders, popups and form plugins that load their scripts site-wide when they are used on one page.
- Security plugins doing live scans on every request.

Query Monitor shows which plugin is responsible for slow queries. Deactivate suspects one at a time on staging and measure again.

## 6. Slow database queries

Some sites run 300 or more database queries to render one page. Each one is quick, but they add up. The classic pattern is a loop that runs one query per item instead of one query for all items.

On one large site I work on, fixing exactly this pattern, batching several lookups into one indexed query with caching, cut real-world page load time by around 65%. I wrote up how in [the query fix that made pages 65% faster](/blog/reduce-database-queries-wordpress/).

## 7. A bloated `wp_options` table

WordPress loads every "autoloaded" option on every request. Plugins you deleted years ago often leave their settings behind, sometimes several megabytes of them. If you have database access, this shows the total size of autoloaded options:

```sql
SELECT ROUND(SUM(LENGTH(option_value)) / 1024) AS autoload_kb
FROM wp_options
WHERE autoload IN ('yes', 'on', 'auto-on', 'auto');
```

Under 800 KB is fine. Several megabytes is a problem. Do not delete rows blindly. Find which plugin owns them first and take a backup.

## 8. Third-party scripts

Chat widgets, heatmaps, multiple analytics tools, ad scripts, embedded social feeds and video players all load code from other servers. You cannot cache them and you do not control how fast they are. I regularly see sites where third-party scripts take longer than the whole WordPress page.

List every script, ask whether anyone still uses it, and remove the rest. Load the ones you keep after the page is interactive, not in the `<head>`.

## 9. An old PHP version

PHP 8.x is noticeably faster than PHP 7.4, and 7.4 no longer gets security fixes. Most hosts let you switch in the control panel. Test on staging first, because old plugins sometimes break on newer PHP. If they do, that tells you which plugins need replacing anyway.

## 10. No object cache on a dynamic site

Page caching does not help logged-in users, membership sites or WooCommerce carts. For those, a persistent **object cache** (Redis or Memcached) stores database results in memory so WordPress does not ask the database the same question repeatedly. Many managed hosts offer Redis with one click. Pair it with the Redis Object Cache plugin.

## 11. Web fonts loaded the slow way

Loading four font families with six weights each from an external server adds requests and can delay text from showing. Use two families at most, only the weights you need, `font-display: swap`, and host them on your own domain if you can.

## The order I would fix things in

If you want a short plan:

1. Fix hosting if TTFB is bad.
2. Turn on page caching (one plugin, or the host's built-in cache).
3. Compress and resize images.
4. Remove scripts and plugins nobody uses.
5. Upgrade PHP on staging, then live.
6. Then dig into queries, the database and the theme.

Steps 1 to 4 fix most small business sites. Steps 5 and 6 are where a developer earns their fee.

## When to get help

If you have done the basics and the site is still slow, the cause is usually in code: a theme doing too much, a plugin running heavy queries, or a WooCommerce setup that needs tuning. That is the kind of work I do every week. Run the [free speed test](/free-wordpress-speed-test/) first, then book a free call and I will tell you honestly what is worth fixing and what is not.
