---
title: "Cloudflare APO for WordPress: Setup, Testing and Is It Worth It?"
description: "Cloudflare APO for WordPress caches full HTML at the edge. How it works, who it helps, how to set it up and check it, and whether Cloudflare APO is worth it."
date: 2026-12-11
category: Performance
tags: [cloudflare apo wordpress, is cloudflare apo worth it, cloudflare, page cache, edge caching, ttfb, cdn, performance]
faq:
  - q: "What is Cloudflare APO for WordPress?"
    a: "APO (Automatic Platform Optimization) is a Cloudflare feature that caches the full HTML of your WordPress pages at Cloudflare's edge, not just images, CSS and JavaScript. Visitors get the page from a nearby Cloudflare location, so the origin server does less work and time to first byte usually drops."
  - q: "Is Cloudflare APO worth it?"
    a: "It is usually worth it for content sites, blogs and business sites with visitors in several countries or a slow origin server. It helps less on WooCommerce stores, membership sites and pages that change per visitor, because those requests bypass the cache. Measure TTFB before and after to decide."
  - q: "How much does Cloudflare APO cost?"
    a: "Historically it has been a paid add-on of about $5 per month on the Free plan and included in the Pro, Business and Enterprise plans. Pricing can change, so check Cloudflare's current pricing page before you decide."
  - q: "Do I still need a caching plugin with Cloudflare APO?"
    a: "Often you keep a page cache on the server, because APO still sends cache misses, logged-in users and bypassed pages to your origin. What you should avoid is several layers each serving HTML without being purged together. Pick one main HTML cache and make sure updates clear it."
  - q: "How do I know if Cloudflare APO is working?"
    a: "Open the page in a private window, check the response headers in your browser's DevTools Network tab or with curl -I, and look for cf-cache-status: HIT. APO also adds headers such as cf-apo-via. Load the page twice, since the first request after a purge is usually a MISS."
---

**Quick answer:** **Cloudflare APO for WordPress** (Automatic Platform Optimization) caches the full HTML of your pages at Cloudflare's edge, so most visitors never wait for your server to build the page. Normal Cloudflare does not cache HTML by default. To use APO, your site must be proxied through Cloudflare (orange cloud), and you install the official Cloudflare WordPress plugin, which purges the cache when content changes. **Is Cloudflare APO worth it?** For blogs, content sites and global audiences, usually yes. For WooCommerce carts, checkout and logged-in sites, less so. Check Cloudflare's current pricing.

A lot of WordPress sites already sit behind Cloudflare and still have a slow first byte. That surprises people. The reason is simple: Cloudflare caches your static files, but by default it still asks your server for every HTML page. APO changes that.

## What Cloudflare APO actually does

When someone opens a page on a normal WordPress site:

1. The browser asks for the HTML.
2. Your server runs PHP, queries the database and builds the page (unless a page cache already has it).
3. The HTML travels from your server to the visitor, wherever they are.
4. Then the browser loads CSS, JavaScript and images.

Without APO, Cloudflare by default caches step 4 only, based on file extensions such as `.css`, `.js` and `.jpg`. HTML goes back to your origin every time.

With APO, Cloudflare stores the HTML too. A visitor in Sydney gets the page from a Cloudflare location near Sydney, not from your server in Frankfurt or Texas. The server is only asked when the edge has no copy.

## APO vs host page cache vs Cache Rules

These three overlap, so it helps to compare them.

**Host or plugin page cache.** Your host's cache, or a plugin like WP Rocket, W3 Total Cache or LiteSpeed Cache, stores HTML on your server. PHP no longer runs for each visit, which is a big win. But the HTML still travels from one location. A visitor far from your server still pays for that distance.

**Cloudflare APO.** Stores the HTML at the edge, close to visitors. It is built for WordPress, and the plugin handles purging when you publish or update content. It also bypasses the cache for logged-in users and for visitors with certain WordPress and WooCommerce cookies. Cloudflare documents the exact cookie list, and it can change, so check their docs if you rely on a specific cookie.

**Cache Rules you build yourself.** You can make Cloudflare cache HTML with a Cache Rule that marks requests as eligible for cache. This can work without APO, but you take on the hard parts: bypassing the cache for `wp-admin`, logged-in cookies, cart and checkout pages and previews, and purging when content changes. Get the bypass wrong and one visitor can see a page meant for another. I only recommend this route if you are comfortable testing it carefully. For most WordPress sites, APO is the safer option because the bypass and purge logic is already done.

## Who benefits from Cloudflare APO, and who less

**Good fit:**

- **Blogs, news and content sites** where most visitors are anonymous and pages are the same for everyone.
- **Business and brochure sites** with a mostly static set of pages.
- **Global audiences.** If your visitors are spread across the US, UK, Europe and beyond, edge caching removes the distance to your server.
- **Slow origins.** Shared hosting with a slow time to first byte (TTFB) gains the most, because the origin is asked far less often.

**Less benefit:**

- **WooCommerce stores.** Product and category pages can be cached, but once a visitor adds to cart, WooCommerce cookies usually make APO bypass the cache. Cart, checkout and My Account always go to the origin.
- **Membership, LMS and community sites**, where most visitors are logged in.
- **Highly personalised pages**, such as prices by location or content that changes per visitor.

For those sites, the uncached requests still hit your server, so server-side speed matters more. A [Redis object cache](/blog/redis-object-cache-wordpress/) and lean plugins do more there than edge caching.

## How to set up Cloudflare APO for WordPress

Take a full backup before you start, especially before changing DNS.

1. **Add your site to Cloudflare and move DNS.** Add the domain in the Cloudflare dashboard, check the imported DNS records, then change your nameservers at the registrar to the ones Cloudflare gives you.
2. **Proxy the records.** The `A` or `CNAME` records for your domain and `www` must show the orange cloud (Proxied). A grey cloud means traffic skips Cloudflare and APO does nothing.
3. **Set SSL/TLS to Full (strict).** Your server needs a valid certificate (Let's Encrypt is fine). Avoid **Flexible**: it connects to your server over plain HTTP, and WordPress often answers with a redirect to HTTPS, which creates a loop. I explain that in [WordPress too many redirects](/blog/wordpress-too-many-redirects/).
4. **Install the official Cloudflare plugin.** In WordPress, go to **Plugins → Add New**, search for "Cloudflare" and install the plugin published by Cloudflare. APO needs it so the cache is purged when content changes.
5. **Connect the plugin.** Create an API token in your Cloudflare profile, following the plugin's instructions for the permissions it needs, and paste it into the plugin settings. The plugin has supported a Global API key as well, but a scoped token is the safer choice.
6. **Enable APO.** Turn on Automatic Platform Optimization from the plugin or from the Cloudflare dashboard (under the speed or optimization section; the menu location has moved over time). On the Free plan, this is where you add the paid add-on.
7. **Optionally, cache by device type.** If your theme serves different HTML to mobile and desktop (not just responsive CSS), turn on the "cache by device type" option so each gets its own copy. Most modern responsive themes do not need it. Check the current option name in Cloudflare's APO settings.

## How to check APO is working

Open the page in a private window so you are not logged in. Then check the response headers.

**In the browser:** open DevTools, go to the **Network** tab, reload, click the first (document) request and look at **Response Headers**.

**From a terminal:**

```bash
curl -sI https://example.com/ | grep -i -E 'cf-cache-status|cf-apo-via|cf-edge-cache'
```

Run it twice. The first request after a purge is often a `MISS`. You want to see:

- `cf-cache-status: HIT` on the HTML document.
- An APO header such as `cf-apo-via`. Its exact value varies, and Cloudflare may change header names, so treat their current docs as the reference.

If you see `BYPASS` or `DYNAMIC`, check that you are logged out, that no cookie such as a WooCommerce or plugin cookie is set, and that the plugin is connected.

## How purging works

When you publish or update a post, the Cloudflare plugin asks Cloudflare to purge the affected URLs, such as the post itself and related pages like the homepage. You can also use **Purge Everything** in the plugin or dashboard after big changes, like a theme update or a menu change.

Changes that WordPress does not see as a content update, such as editing a template file over SFTP, may not trigger a purge. Purge manually in those cases.

## Conflicts with other page caches

The most common APO problem I would watch for is stacked caches that are not purged together.

Here is the trap. You update a post. The Cloudflare plugin purges the edge. The next visitor's request goes to your origin, but your host's page cache still has the old HTML, so Cloudflare caches the old version again.

To avoid this:

- **Keep one source of truth for HTML.** Decide which layer is the main one. With APO, the edge is the main HTML cache.
- **Make sure the origin cache clears on updates.** Most host caches and caching plugins do this already. Test it: update a post and check the change shows in a private window.
- **Turn off overlapping features.** Do not run two plugins that both cache pages or both minify files. Let one plugin own each job.
- **Purge in order** after big changes: origin cache first, then Cloudflare.

## Measure before and after

Do not assume APO helped. Measure it.

1. Before enabling APO, test the same three or four pages, such as the homepage, a post and a service page.
2. Use [PageSpeed Insights](https://pagespeed.web.dev/) and note TTFB and Largest Contentful Paint. Field data there comes from real Chrome users and updates slowly.
3. Use [WebPageTest](https://www.webpagetest.org/) from locations far from your server, and run it more than once so the edge cache is warm.
4. Enable APO, wait for the cache to fill, then repeat the same tests from the same locations.

If TTFB barely changes, check the headers again. A `BYPASS` usually means a cookie or setting is blocking the cache. And if TTFB is fine but the page is still slow, the problem is elsewhere: large images, heavy JavaScript or render-blocking CSS. My guides on [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/) and [Core Web Vitals for WordPress](/blog/core-web-vitals-wordpress/) cover those.

## Quick checklist

- [ ] Backup taken before changing DNS.
- [ ] DNS on Cloudflare, records proxied (orange cloud).
- [ ] SSL/TLS set to Full (strict), not Flexible.
- [ ] Official Cloudflare plugin installed and connected with an API token.
- [ ] APO enabled. Pricing checked on Cloudflare's site.
- [ ] Cache by device type only if your theme needs it.
- [ ] `cf-cache-status: HIT` seen on the HTML while logged out.
- [ ] Origin page cache clears on updates, no overlapping cache plugins.
- [ ] TTFB measured before and after.

## Need help?

Cloudflare APO can make a real difference to a WordPress site's first byte, but only when DNS, SSL, the plugin and your other caches work together. If you are not sure where your site is losing time, start with my [free WordPress speed test](/free-wordpress-speed-test/). If you want me to set up Cloudflare and caching, test it and fix what caching cannot, [hire me for a speed audit](/hire/#performance-audit) or see everything I offer on the [hire page](/hire/).
