---
title: "Redis Object Cache for WordPress: Setup, Settings and When It Helps"
seoTitle: "Redis Object Cache for WordPress: Setup and Settings"
description: "How to set up a Redis object cache in WordPress, fix the Site Health persistent object cache warning, and know when Redis really speeds up your site."
date: 2026-12-01
category: Performance
tags: [redis object cache wordpress, persistent object cache, redis, object cache, site health, wp-cli, woocommerce, performance]
faq:
  - q: "What does Redis object cache do in WordPress?"
    a: "It stores the results of database queries and other expensive work in memory, so the next request can reuse them instead of asking the database again. WordPress already caches this within a single request. Redis keeps it between requests, which is why it is called a persistent object cache."
  - q: "How do I fix 'You should use a persistent object cache' in Site Health?"
    a: "Ask your host to enable Redis (or Memcached), make sure the PHP Redis extension is installed, then install the Redis Object Cache plugin and click Enable Object Cache under Settings → Redis. Site Health should stop showing the recommendation once the drop-in is active."
  - q: "Is Redis object cache the same as page caching?"
    a: "No. Page caching saves the finished HTML of a page and serves it to visitors without running WordPress. Object caching speeds up WordPress itself when it does have to run, for example for logged-in users, the cart, checkout and wp-admin. Most busy sites benefit from both."
  - q: "Does every WordPress site need Redis?"
    a: "No. A small brochure site where almost every visit is served from page cache will see little difference. Redis helps most on WooCommerce stores, membership sites, multilingual sites, busy admin areas and sites with lots of logged-in traffic."
  - q: "Is it safe to run several WordPress sites on one Redis server?"
    a: "Yes, as long as each site has its own key prefix (WP_REDIS_PREFIX or WP_CACHE_KEY_SALT) or its own Redis database number. Without that, sites can read each other's cached data, and flushing one site can clear the others."
---

**Quick answer:** a Redis object cache for WordPress keeps the results of database queries in memory between requests, so WordPress does not repeat the same work on every page load. To set it up, enable Redis on your server or host, install the PHP Redis extension, install the free **Redis Object Cache** plugin and click **Enable Object Cache**. It helps most on WooCommerce, membership, multilingual and logged-in sites. It does little for a small site that is already fully page-cached.

If you have opened **Tools → Site Health** and seen "You should use a persistent object cache", this is what it means. I will cover what the object cache is, who really benefits, how to set it up safely and how to check it is working.

## Page cache vs object cache

These two get mixed up all the time, so let us separate them first.

**Page cache** saves the finished HTML of a page. The next visitor gets that saved copy, and WordPress barely runs. This is what caching plugins, your host's cache or a CDN usually do.

**Object cache** works one level lower. While WordPress builds a page, it loads options, posts, post meta, terms, users and the results of plugin queries. The object cache stores those pieces so they do not have to be fetched from the database again.

WordPress always has an object cache. The catch is that, by default, it is **non-persistent**. It lives in PHP memory for one request and is thrown away when the page finishes. The next request starts from zero and asks the database the same questions again.

A **persistent object cache** keeps that data between requests, in a fast in-memory store such as Redis or Memcached. WordPress supports this through a drop-in file, `wp-content/object-cache.php`. When that file exists, functions like `wp_cache_get()` and `wp_cache_set()` read and write to Redis instead of a temporary PHP array.

## Who benefits from a Redis object cache in WordPress

The object cache only helps when WordPress actually runs. So the question is: how often does your site skip the page cache?

Sites that usually see a clear difference:

- **WooCommerce stores.** Cart, checkout and My Account pages are not page-cached, and product data is heavy. See [how to speed up WooCommerce](/blog/speed-up-woocommerce/).
- **Membership, LMS and community sites**, where most visitors are logged in.
- **Multilingual sites.** Plugins like WPML load a lot of translation data on each request. I cover this in [WPML slowing down your site](/blog/wpml-slowing-down-site/).
- **The admin area.** wp-admin is never page-cached, so editors feel every slow query. More on that in [WordPress admin slow](/blog/wordpress-admin-slow/).
- **High-traffic sites**, where many requests miss the page cache after publishes, cache clears or for new URLs.

On a busy site, a persistent object cache is part of the basic setup. Without it, every page cache miss and every editor click goes straight to the database.

Sites that barely notice it:

- A small brochure or portfolio site, where almost every visit is served from page cache and only one or two people log in.

For those, Redis is not harmful, but it is not the first thing to fix either. Look at hosting, page caching and images first.

## Step 1: Get Redis running on the server

You need a Redis server and the PHP extension that lets WordPress talk to it.

**On managed hosting:** many hosts offer Redis as a one-click option in the control panel, sometimes on higher plans only. Turn it on and note the host, port and any password they give you. Some hosts also install their own object cache drop-in, so check their docs before adding a plugin.

**On your own VPS** (Ubuntu or Debian example):

```bash
sudo apt update
sudo apt install redis-server php-redis
sudo systemctl enable --now redis-server

# Restart PHP so it loads the new extension (adjust the version)
sudo systemctl restart php8.3-fpm

# Check Redis answers
redis-cli ping
# PONG
```

`php-redis` is the **phpredis** extension. You can confirm PHP sees it with `php -m | grep redis`, but remember the command line and PHP-FPM can use different settings, so the Site Health **Info** tab is the better check for what your website actually loads.

### Set a memory limit and eviction policy

A cache should throw out old data when it is full, not refuse new data. In `/etc/redis/redis.conf`, set something like:

```
maxmemory 256mb
maxmemory-policy allkeys-lru
```

Pick a size that fits your server. `allkeys-lru` tells Redis to remove the least recently used keys when it hits the limit, which is what you want for a pure cache. Restart Redis after changing the file.

Also make sure Redis only listens on localhost or a private network, not the public internet.

## Step 2: Add the wp-config.php constants

Before enabling the cache, tell WordPress where Redis is. Add these to `wp-config.php` **above** the line that says "That's all, stop editing!":

```php
define( 'WP_REDIS_HOST', '127.0.0.1' );
define( 'WP_REDIS_PORT', 6379 );
define( 'WP_REDIS_DATABASE', 0 ); // 0–15 by default
define( 'WP_REDIS_PREFIX', 'mysite_' );
// define( 'WP_REDIS_PASSWORD', 'your-password' ); // if your Redis needs one
```

If Redis runs on the same server with default settings, the host and port lines are optional. The **prefix is not optional** if more than one site uses the same Redis server. Without a unique prefix (or a unique `WP_CACHE_KEY_SALT`), two sites can read each other's cached options and posts. That leads to very strange bugs, such as one site showing another site's menu.

A separate database number per site also works, but a unique prefix is the simplest habit to keep.

## Step 3: Install the Redis Object Cache plugin

The most common free option is **Redis Object Cache** by Till Krüss.

1. Go to **Plugins → Add New** and search for "Redis Object Cache".
2. Install and activate it.
3. Go to **Settings → Redis**.
4. Check the status shows it can connect, then click **Enable Object Cache**.

This copies the `object-cache.php` drop-in into `wp-content`. The status should change to **Connected**.

If you prefer the command line, the plugin adds WP-CLI commands:

```bash
wp redis status    # connection details and drop-in status
wp redis enable    # install the object-cache.php drop-in
wp redis disable   # remove the drop-in
wp cache flush     # clear the object cache for this site
```

Check the plugin's current listing for exact options, since features change between versions.

## Step 4: Verify it is working

Do not assume. Check.

1. **Site Health.** Go to **Tools → Site Health**. The persistent object cache recommendation should be gone.
2. **Query Monitor.** Install the free Query Monitor plugin, load a page while logged in, and open its overview. It shows whether a persistent object cache is in use and the **object cache hit rate**. Load the page a second time. The hit rate should be high and the number of database queries should drop compared with before.
3. **Redis itself.** `redis-cli info stats` shows `keyspace_hits` and `keyspace_misses`. Hits should grow as you browse.

Compare page generation time on an uncached page, such as the cart or a wp-admin screen, before and after. That is where you should see the difference.

## Common pitfalls

These are the problems I see most often after Redis is turned on.

- **Shared Redis without a prefix.** Covered above, but it is the big one. Always set `WP_REDIS_PREFIX` or `WP_CACHE_KEY_SALT`.
- **`redis-cli FLUSHALL` on a shared server.** This wipes every key in every database on that Redis server, for every site using it. Use `wp cache flush` for one site instead, and be careful even then. Depending on the setup, flushing can still affect other sites sharing the same database number, which is another reason to keep them separate.
- **Stale data after direct database edits.** If you change an option or post directly in phpMyAdmin or with SQL, WordPress does not know, and Redis keeps serving the old value. Flush the object cache after any manual database change, or make changes through WordPress or WP-CLI instead.
- **Huge autoloaded options.** WordPress loads all autoloaded options together, and with an object cache they are stored as one large cached item. If a plugin has left megabytes of autoloaded data behind, every request still pays for it. Clean up `wp_options` first. I explain how in [reducing database queries in WordPress](/blog/reduce-database-queries-wordpress/).
- **Expecting Redis to fix bad code.** An object cache helps repeated lookups. It does not fix a slow query that runs once with different values each time, or a plugin calling an outside API on every page.
- **Redis goes down.** If Redis stops, the plugin normally falls back to the database, but the site can slow down sharply under load. Monitor Redis like any other service.

## Redis vs Memcached vs Object Cache Pro

**Memcached** is a solid alternative and works through its own drop-in. If your host only offers Memcached, use it. For most WordPress sites, either is fine. Redis is more common today and has more WordPress tooling around it.

**Object Cache Pro** is a paid plugin, also from Till Krüss, aimed at larger and busier sites. It adds more tuning and reporting. Some managed hosts include it. For most small and medium sites, the free plugin is enough to start with.

## Quick checklist

- Do you have real uncached traffic: WooCommerce, logged-in users, multilingual, a busy admin?
- Redis server running, and the PHP Redis extension loaded by your web server.
- `maxmemory` and `maxmemory-policy allkeys-lru` set.
- Unique `WP_REDIS_PREFIX` or `WP_CACHE_KEY_SALT` per site.
- Redis Object Cache plugin active and showing **Connected**.
- Site Health warning gone, Query Monitor showing a good hit rate.
- No `FLUSHALL` on shared servers. Flush the cache after direct database edits.

## Need help?

Redis is one of the easier wins for a busy WordPress site, but only if it is set up safely and the real bottleneck is the database. If you are not sure where your site is losing time, start with my [free WordPress speed test](/free-wordpress-speed-test/). If you want me to set up caching, measure it and fix what it cannot, you can [hire me for a speed audit](/hire/#performance-audit) or see everything I do on the [hire page](/hire/).
