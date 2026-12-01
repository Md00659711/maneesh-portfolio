---
title: "WordPress Admin Slow? How to Fix a Slow wp-admin Dashboard"
description: "WordPress admin slow? Find the real cause with Query Monitor, then fix external requests, Heartbeat, autoloaded options, WP-Cron and hosting limits."
date: 2026-12-04
category: Performance
tags: [wordpress admin slow, wp-admin slow, wordpress dashboard, query monitor, heartbeat api, wp-cron, object cache]
faq:
  - q: "Why is my WordPress admin slow when the front end is fast?"
    a: "The front end is usually served from page cache, so visitors never wait for PHP and the database. The admin is never page-cached. Every click in wp-admin runs every active plugin and every query from scratch, so slow code only shows up there."
  - q: "How do I find what is slowing down wp-admin?"
    a: "Install the free Query Monitor plugin, ideally on a staging copy. Open a slow admin screen and check Queries by Component, Slow Queries, Duplicate Queries and HTTP API Calls. They show which plugin is spending the time and whether it is waiting on outside servers."
  - q: "Should I disable the WordPress Heartbeat API?"
    a: "Usually not completely. Heartbeat handles autosave and post locking, which stop two people overwriting each other's work. It is safer to slow it down with the heartbeat_settings filter, for example to once every 60 seconds."
  - q: "Can too many plugins make the WordPress dashboard very slow?"
    a: "The number matters less than what each plugin does. One plugin that calls an outside server on every admin page load can do more damage than twenty small ones. Measure with Query Monitor before you start removing plugins."
  - q: "Will a better host fix a slow WordPress admin?"
    a: "Sometimes. Old PHP versions, too few PHP workers and slow shared databases all hurt the admin. But if the cause is a plugin or bloated database, a bigger server only hides it for a while. Find the cause first."
---

**Quick answer:** WordPress admin slow but the front end fine? That is because wp-admin is never page-cached. Every admin click runs all your plugins and queries from scratch. Install Query Monitor, open a slow admin screen and look at slow queries and **HTTP API calls**. The usual causes are plugins calling outside servers, bloated autoloaded options, the Heartbeat API, WP-Cron, old PHP and no object cache.

Clients often tell me the same thing: "The site is fast, but the dashboard takes ten seconds to load." Editing a post feels like wading through mud. Saving a product takes forever.

The good news is that a slow wp-admin almost always has a clear cause, and you can find it in a few minutes. Here is how I do it.

## WordPress admin slow but the front end fast? Here is why

Your visitors usually get a cached copy of each page. Your caching plugin, your host or a CDN serves saved HTML, and PHP barely runs.

The admin is different:

- **It is never page-cached.** Every screen is built fresh for the logged-in user.
- **Every plugin loads.** Many plugins do most of their work in the admin: settings pages, notices, license checks, update checks.
- **It runs extra background requests.** Heartbeat, admin-ajax calls and WP-Cron all run while you work.

So a slow admin is a more honest view of how heavy your site really is. Logged-in customers, the cart and checkout pay the same cost.

## Step 1: Measure with Query Monitor

Do not guess. On a **staging copy** if you can:

1. Install and activate the free **Query Monitor** plugin.
2. Open a slow admin screen, such as the dashboard, the posts list or the post editor.
3. Click the Query Monitor bar in the admin toolbar.

Look at these panels:

- **Queries by Component.** Shows how much database time each plugin and the theme take. One name usually stands out.
- **Slow Queries** and **Duplicate Queries.** Slow queries point at heavy reports or missing indexes. Duplicates often mean the N+1 problem I wrote about in [how one query fix made pages 65% faster](/blog/reduce-database-queries-wordpress/).
- **HTTP API Calls.** This is the one people miss. It lists every request WordPress made to an outside server while building the page, and how long each one took.

Also note the total page generation time at the top. Write it down. You will want to compare it after each fix.

## Step 2: Look for slow external requests

This is the most common cause of a very slow WordPress dashboard that I see.

A premium plugin checks its license server on every admin page load. A theme fetches news for a dashboard widget. A plugin checks for updates on its own server. If that server is slow, or down, your admin waits for it, sometimes for several seconds per request.

In Query Monitor's **HTTP API Calls** panel, look for:

- Calls that take more than a few hundred milliseconds.
- Calls that time out or return errors.
- The same domain called on every page.

To test whether outside calls are the problem, you can block them on staging by adding this to `wp-config.php`:

```php
define( 'WP_HTTP_BLOCK_EXTERNAL', true );
// Allow the hosts you still need, comma separated.
define( 'WP_ACCESSIBLE_HOSTS', 'api.wordpress.org,*.wordpress.org' );
```

If the admin suddenly becomes fast, you have found your cause. Do not leave this on in production without care, because it also blocks payment gateways, APIs and license activation. The real fix is to update the plugin, contact its author, or replace it.

## Step 3: Update PHP

Old PHP is slow PHP. Newer versions are generally faster, and old versions no longer get security fixes either.

Check your version in **Tools → Site Health → Info → Server**. If you are below the versions WordPress currently recommends, plan an upgrade. Test it on staging first, because old plugins can break on PHP 8. If you see a fatal error after upgrading, my guide to [the create_function() PHP 8 error](/blog/call-to-undefined-function-create-function-wordpress/) covers the most common one.

## Step 4: Trim heavy plugins and dashboard widgets

Query Monitor tells you which plugins cost the most. For each heavy one, ask: do we still need it? Is there a lighter option?

The dashboard home screen has its own problem: widgets. SEO plugins, WooCommerce, security plugins and page builders all add boxes, and some of them run reports or call outside servers.

Hide the ones you do not need with **Screen Options** at the top right of the dashboard. If a widget is slow even when hidden, remove it in code:

```php
add_action( 'wp_dashboard_setup', function () {
	remove_meta_box( 'dashboard_primary', 'dashboard', 'side' ); // WordPress Events and News.
	remove_meta_box( 'dashboard_quick_press', 'dashboard', 'side' ); // Quick Draft.
} );
```

Use the widget's ID from your browser's inspector to remove widgets added by plugins.

## Step 5: Slow down the Heartbeat API

The Heartbeat API sends a request to `admin-ajax.php` every 15 to 60 seconds while you have an admin tab open. In the post editor it runs more often. With several editors and several tabs each, that adds up quickly on a small server.

Do not switch it off completely. It handles autosave and post locking. Instead, slow it down with the `heartbeat_settings` filter in a small plugin or your child theme's `functions.php`:

```php
add_filter( 'heartbeat_settings', function ( $settings ) {
	$settings['interval'] = 60; // Seconds between requests.
	return $settings;
} );
```

A tip for editors: close admin tabs you are not using. Each open tab runs its own Heartbeat.

## Step 6: Clean up autoloaded options

WordPress loads every autoloaded option from the `wp_options` table on every request, admin included. Plugins often store big settings, caches or logs there and never clean them up. Deleted plugins leave them behind too.

Check how much is autoloaded. WordPress 6.6 changed the autoload values, so this query covers both old and new ones (change the `wp_` prefix if yours is different):

```sql
SELECT SUM(LENGTH(option_value)) / 1024 / 1024 AS autoload_mb
FROM wp_options
WHERE autoload IN ('yes', 'on', 'auto-on', 'auto');
```

Then list the biggest offenders:

```sql
SELECT option_name, LENGTH(option_value) / 1024 AS size_kb
FROM wp_options
WHERE autoload IN ('yes', 'on', 'auto-on', 'auto')
ORDER BY LENGTH(option_value) DESC
LIMIT 20;
```

A total under about 1 MB is usually fine. Several MB is a problem. Look at the option names. The prefix normally tells you which plugin owns them. Take a database backup before you delete or change anything here.

## Step 7: Add a persistent object cache

Without a persistent object cache, WordPress loads the same data from the database on every request. With **Redis** or Memcached, it keeps that data in memory between requests.

This helps the admin more than the front end, because the admin cannot use page cache. Many managed hosts offer Redis with one click. Then you add a drop-in such as the Redis Object Cache plugin. On the large multilingual WordPress platform I work on, an object cache is not optional. Without it, every logged-in request would hit the database far harder.

If you run WPML, slow admin screens have a few extra causes. I cover them in [WPML slowing down your site](/blog/wpml-slowing-down-site/).

## Step 8: Check admin-ajax and WooCommerce Analytics

Open your browser's developer tools, go to the **Network** tab and reload a slow admin screen. Filter by `admin-ajax.php` and look at how long each request takes. Slow requests here often come from page builders, live stats widgets or WooCommerce.

On WooCommerce stores, two things often slow the admin:

- **WooCommerce Analytics** and its dashboard reports, especially on stores with many orders. Newer versions let you turn features on and off under **WooCommerce → Settings → Advanced → Features**.
- **Action Scheduler.** Check **Tools → Scheduled Actions**. Thousands of pending or failed actions point to a stuck background job.

For the store side, see my guide to [speeding up WooCommerce](/blog/speed-up-woocommerce/).

## Step 9: Show fewer items on long lists

The Posts, Pages, Products and Orders screens can get very slow when they show many rows, especially when plugins add extra columns. Each column can mean more queries per row.

Open **Screen Options** on the list screen and lower **Number of items per page** to 20. While you are there, untick columns you never look at.

## Step 10: Move WP-Cron to a real cron job

By default, WP-Cron runs scheduled tasks during normal page loads. If a heavy task starts while you are in the admin, you feel it.

Turn off the built-in trigger in `wp-config.php`:

```php
define( 'DISABLE_WP_CRON', true );
```

Then run cron from the server every five minutes instead. With WP-CLI, the crontab line looks like this (change the path to your WordPress folder):

```bash
*/5 * * * * cd /path/to/wordpress && wp cron event run --due-now > /dev/null 2>&1
```

Make sure the real cron job works before you leave it. If it does not run, scheduled posts, emails and backups quietly stop.

## Step 11: Check your hosting limits

If everything above looks clean, the server itself may be the limit. Things to ask your host about:

- **PHP workers.** Each worker handles one uncached request at a time. A few editors plus Heartbeat plus cron can use them all, and new requests wait in a queue.
- **CPU and memory limits** on shared plans.
- **Database speed**, especially if the database runs on a different, busy server.

A bigger plan can help, but only after you have removed the waste. Otherwise you pay more for the same slow plugin.

## Checklist: fixing a slow WordPress admin

- [ ] Measure with Query Monitor and write down the page generation time
- [ ] Check HTTP API Calls for slow license or update checks
- [ ] Update PHP to a supported version
- [ ] Remove heavy plugins and unused dashboard widgets
- [ ] Slow Heartbeat down with `heartbeat_settings`
- [ ] Shrink autoloaded options
- [ ] Add Redis or Memcached as a persistent object cache
- [ ] Check admin-ajax, WooCommerce Analytics and Scheduled Actions
- [ ] Lower items per page in Screen Options
- [ ] Move WP-Cron to a real server cron job
- [ ] Check PHP workers and other hosting limits

If the front end is slow too, start with [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/) for the bigger picture.

## When to get expert help

You can do most of these steps yourself. Get help when:

- Query Monitor points at a plugin you cannot replace, and you need its code fixed.
- Slow queries come from custom code or your theme.
- Autoloaded options are huge and you are not sure what is safe to change.
- The site is busy, earns money, and you cannot risk testing on production.

## Need help?

A slow admin costs your team time every single day. I find the real cause with profiling, not guesswork, fix it in the code or the setup, and explain what I changed. If you want a quick view of the front end first, run my [free WordPress speed test](/free-wordpress-speed-test/). If you would rather hand the whole thing over, [hire me to fix your slow WordPress admin](/hire/).
