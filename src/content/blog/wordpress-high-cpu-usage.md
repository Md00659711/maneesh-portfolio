---
title: "WordPress High CPU Usage: How to Find the Cause and Fix It"
seoTitle: "WordPress High CPU Usage: Find the Cause and Fix It"
description: "Host warning or suspending your WordPress site for high CPU usage? How to find the cause (bots, wp-cron, plugins, admin-ajax, slow queries) and fix it for good."
date: 2027-01-16
category: Performance
tags: [wordpress performance, high cpu usage, wp-cron, hosting, bots]
faq:
  - q: "What causes high CPU usage in WordPress?"
    a: "The usual causes are bots and crawlers hitting the site, brute-force attacks on wp-login.php or xmlrpc.php, wp-cron running on every page view, heavy plugins, frequent admin-ajax.php or Heartbeat requests, slow database queries and missing page caching. Real visitor traffic is less often the cause than people think."
  - q: "Why did my host suspend my site for resource usage?"
    a: "On shared hosting each account has a limit for CPU, memory and processes. If your site goes over that limit for too long, the host throttles it or suspends it to protect other customers. The fix is to find what is using the CPU, stop it, and then ask the host to lift the suspension."
  - q: "How do I see which plugin is using the most CPU?"
    a: "Install Query Monitor to see slow queries and which plugin runs them on each page. With WP-CLI you can also install the profile command and run wp profile stage to see where load time goes. Disabling plugins one by one on a staging copy confirms the culprit."
  - q: "Should I disable wp-cron?"
    a: "On most sites, yes. Add define('DISABLE_WP_CRON', true); to wp-config.php and set a real server cron job to call wp-cron.php every 5 or 15 minutes. Scheduled tasks still run, but not on every page view."
  - q: "When should I upgrade my hosting?"
    a: "Upgrade when you have blocked bad bots, added caching and fixed heavy plugins, and real visitor traffic still pushes CPU to its limit. Moving a badly configured site to bigger hosting only hides the problem for a while."
---

**Quick answer:** WordPress high CPU usage is usually caused by bots, brute-force attacks on `wp-login.php` or `xmlrpc.php`, wp-cron running on every visit, a heavy plugin, too many `admin-ajax.php` calls or slow database queries. Check your host's resource graphs and access logs first to see what is hitting the site, then block bad traffic, add page caching, move wp-cron to a real cron job and fix the plugin that is doing the work. Upgrade hosting only after that.

If your host has already sent a "resource usage" warning or suspended the account, work through the steps below in order. Most sites are back under their limits within a day.

## 1. Read your host's resource usage

Start with the numbers your host already gives you.

- **cPanel hosts** (many run CloudLinux): open **Resource Usage** or **CPU and Concurrent Connection Usage**. Look for "faults", which show when the account hit its CPU, memory or entry process limit, and note the times.
- **Managed WordPress hosts** usually have an analytics or "resource" page showing PHP workers, CPU and top requested URLs.
- **VPS**: run `top` or `htop` and see whether `php-fpm`, `mysqld` or something else is using the CPU.

The times matter. A spike at the same minute every hour points to a scheduled task. Constant load all day points to bots or a plugin. Load that follows your real traffic points to missing caching.

## 2. Check the access logs for bots and attacks

Download the raw access log from your hosting panel (cPanel: **Raw Access** or **Metrics → Raw Access**). Then count the busiest IP addresses and URLs:

```bash
# Top 20 IP addresses
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -20

# Top 20 requested URLs
awk '{print $7}' access.log | sort | uniq -c | sort -rn | head -20

# Top 20 user agents
awk -F'"' '{print $6}' access.log | sort | uniq -c | sort -rn | head -20
```

Look for:

- thousands of `POST` requests to `/wp-login.php` or `/xmlrpc.php` (brute-force attacks),
- one IP or a small range making most of the requests,
- aggressive crawlers and AI scrapers, often SEO tools or bots that ignore `robots.txt`,
- large numbers of requests to search pages (`/?s=`) or WooCommerce filter URLs, which cannot be cached.

## 3. Block bad bots and attacks

Bot traffic is the most common cause of CPU suspensions on shared hosting, and the cheapest to fix.

1. **Put the site behind Cloudflare** (the free plan is enough to start). Turn on Bot Fight Mode and add a rate-limiting or WAF rule for `/wp-login.php`.
2. **Block xmlrpc.php** if you do not use the WordPress mobile app or Jetpack features that need it. On Apache, add this to `.htaccess`:

```apache
<Files xmlrpc.php>
  Require all denied
</Files>
```

3. **Block specific bad user agents or IPs** you found in the logs, either in Cloudflare or in your security plugin.
4. **Limit login attempts** and use strong passwords and two-factor login for admins.

## 4. Move wp-cron to a real cron job

By default WordPress checks for scheduled tasks on page views. On a busy or heavily crawled site, that means wp-cron runs far more often than it needs to. Overdue tasks from backup, SEO or email plugins can then pile up and run together.

See what is scheduled with WP-CLI:

```bash
wp cron event list
```

Look for events that run every minute, or thousands of duplicate events left by an old plugin. Then turn off the page-view trigger in `wp-config.php`:

```php
define( 'DISABLE_WP_CRON', true );
```

And add a real cron job in your hosting panel (cPanel: **Cron Jobs**) to run every 5 or 15 minutes:

```bash
cd /home/USER/public_html && wp cron event run --due-now --quiet
```

If WP-CLI is not available, use this command in the cron job instead:

```bash
wget -q -O - "https://yoursite.com/wp-cron.php?doing_wp_cron" >/dev/null 2>&1
```

## 5. Calm down admin-ajax and Heartbeat

The WordPress Heartbeat API sends a request to `admin-ajax.php` every 15 to 60 seconds while someone has the dashboard or editor open. Several admins with open tabs can keep PHP busy all day. Some plugins, such as live chat, stats or page builders, also call `admin-ajax.php` on the front end.

If `admin-ajax.php` is near the top of your log counts:

- close dashboard tabs you are not using,
- slow Heartbeat down with a plugin such as Heartbeat Control, or with code:

```php
add_filter( 'heartbeat_settings', function ( $settings ) {
    $settings['interval'] = 60;
    return $settings;
} );
```

- check which plugin sends the front-end `admin-ajax.php` calls (the `action=` value in the request usually names it) and replace or reconfigure it.

If the dashboard itself is slow too, see [why the WordPress admin is slow](/blog/wordpress-admin-slow/).

## 6. Find heavy plugins and slow queries

Once bad traffic is gone, look at what WordPress does on each request.

1. **Install Query Monitor** and load your slowest pages. Check **Queries by Component** to see which plugin runs the most or slowest queries, and **Slow Queries** for anything over 0.05 seconds.
2. **Profile with WP-CLI** if your host allows it:

```bash
wp package install wp-cli/profile-command
wp profile stage --url=https://yoursite.com/
wp profile hook --all --spotlight --url=https://yoursite.com/
```

3. **Test on a staging copy** by disabling plugins one at a time and watching load time and CPU.

Common heavy plugins include related-posts tools that query on every page, statistics plugins that write to the database on each visit, broken-link checkers, and security plugins that scan files too often. Large `wp_options` autoload data and a bloated `wp_postmeta` table also slow every query. For fixes, read [how to reduce database queries in WordPress](/blog/reduce-database-queries-wordpress/).

## 7. Add page caching and an object cache

Without page caching, every visit runs PHP and MySQL. With it, most visits get a ready-made HTML file and use almost no CPU.

- Use your host's built-in cache or a plugin such as WP Rocket, LiteSpeed Cache (on LiteSpeed servers) or WP Super Cache.
- Add a persistent object cache with Redis if your host supports it. This helps logged-in users, WooCommerce carts and the admin, where page caching does not apply.
- Cache at the edge with Cloudflare so many requests never reach your server at all.

## 8. Ask the host to lift the suspension

When the cause is fixed, reply to your host's ticket with what you found and what you changed. For example: "We blocked xmlrpc.php brute-force traffic, moved wp-cron to a server cron and removed a statistics plugin." Hosts are usually quick to restore an account when they can see the problem is dealt with.

## When to upgrade your hosting

Upgrade when you have done the steps above and real visitor traffic still reaches your limits. Signs of that:

- CPU faults line up with your busiest sales or traffic hours, not with bots,
- you run WooCommerce or a membership site with many logged-in users, where page caching helps less,
- your host limits you to a small number of PHP processes and visitors start seeing 503 or 508 errors.

A good managed WordPress host or a small VPS with Redis is usually the next step. Moving a site with a bot or plugin problem to bigger hosting just makes the bill bigger.

## Want it fixed properly?

If your host keeps warning you, or the site is slow even when it stays online, I can find the cause and fix it. I work with UK, US and European businesses, and you get a fixed price agreed before any work starts. Start with the [free WordPress speed test](/free-wordpress-speed-test/), or [ask for speed and performance help](/contact/?need=speed).
