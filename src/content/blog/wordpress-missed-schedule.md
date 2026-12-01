---
title: "WordPress Missed Schedule: Why Scheduled Posts Are Not Publishing and How to Fix It"
seoTitle: "WordPress Missed Schedule Error: Fix Scheduled Posts"
description: "WordPress missed schedule error? Why WP-Cron fails (low traffic, caching, loopbacks, timezone) and how to fix scheduled posts with a real server cron."
date: 2026-12-02
category: Troubleshooting
tags: [missed schedule, wp-cron, scheduled posts, wordpress cron, wp-cli, action scheduler, troubleshooting]
faq:
  - q: "Why does WordPress say missed schedule?"
    a: "WordPress publishes scheduled posts through WP-Cron, which only runs when someone loads a page that runs PHP. If nobody visits at the right moment, a cache serves every page without touching PHP, WP-Cron is disabled without a real cron job, or the server cannot make a loopback request to itself, the publish event never runs and the post shows Missed schedule."
  - q: "How do I fix scheduled posts not publishing in WordPress?"
    a: "Replace visitor-triggered WP-Cron with a real server cron job. Add define( 'DISABLE_WP_CRON', true ); to wp-config.php, then create a cron job that calls wp-cron.php or runs wp cron event run --due-now every five minutes. Also check the timezone in Settings → General and fix any failing loopback request shown in Site Health."
  - q: "How do I know if WP-Cron is working?"
    a: "Open Tools → Site Health and look for warnings about late or failed scheduled events and loopback requests. With WP-CLI, run wp cron test to check that WordPress can spawn cron, and wp cron event list to see what is due. The WP Crontrol plugin shows the same list in wp-admin and flags overdue events."
  - q: "Is it safe to set DISABLE_WP_CRON to true?"
    a: "Yes, as long as you add a real cron job at the same time. DISABLE_WP_CRON only stops WordPress from triggering cron on page visits. Without a server cron, a host cron panel or an external cron service calling it instead, nothing runs at all: no scheduled posts, no update checks and no scheduled WooCommerce tasks."
  - q: "Does WooCommerce depend on WP-Cron?"
    a: "Yes. WooCommerce uses WP-Cron and Action Scheduler for scheduled sale prices, some emails, webhooks, stock and order clean-up tasks, and extensions such as subscriptions use it for renewals. If cron is broken, these tasks pile up as past-due actions under Tools → Scheduled Actions."
---

**Quick answer:** "WordPress missed schedule" means the event that should publish your post never ran. WordPress does not have a real clock. It uses WP-Cron, which only runs when someone loads a page that runs PHP. On a quiet site, behind full-page caching or a CDN, with `DISABLE_WP_CRON` set and no real cron job, or when the server cannot call itself (a blocked loopback), scheduled posts stop publishing. The reliable fix is to switch WP-Cron to a real server cron job, then check the timezone and loopback requests. Here is how I diagnose and fix it.

The same problem shows up under different names: scheduled posts not publishing in WordPress, WP-Cron not working, WooCommerce sale prices that never start, or emails that go out hours late. They all have one root cause.

## How WP-Cron actually works

When you schedule a post, WordPress saves it with the status `future` and adds a one-off event with the hook `publish_future_post` for that exact time. The event sits in the `cron` option in the database.

On each PHP request, WordPress checks whether any event is due. If one is, it sends a quick background request to `wp-cron.php` on your own site. This is called a loopback request. That second request runs the due events, including publishing your post.

So three things must happen for a scheduled post to go live on time:

1. A request reaches PHP after the scheduled time.
2. WordPress can send the loopback request to `wp-cron.php`.
3. The events in the queue run without a fatal error stopping them.

If any one fails, you see "Missed schedule" next to the post in the posts list.

## Why WordPress misses the schedule

These are the causes I check, roughly from most to least common.

- **Low traffic.** If nobody visits between 9:00 and 11:00, a post scheduled for 9:00 waits until someone does. On a small site that can be hours.
- **Full-page caching or a CDN.** This is the big one on well-optimised sites. If your caching plugin, server cache or CDN serves the cached HTML, PHP never runs, so WP-Cron never checks the queue. You can have plenty of visitors and still miss every schedule.
- **`DISABLE_WP_CRON` set without a real cron.** Someone added `define( 'DISABLE_WP_CRON', true );` to `wp-config.php` (often a host, a previous developer or a performance guide) but never set up the server cron that should replace it. Nothing runs at all.
- **Blocked loopback requests.** The server cannot reach its own `wp-cron.php`. Common reasons: HTTP basic auth on a staging site, a security plugin or firewall blocking the request, a Cloudflare rule challenging it, a server that cannot resolve its own domain, or an SSL certificate the server does not trust.
- **Timezone mismatch.** The time in **Settings → General** is not what you think it is, so the post is scheduled for a different hour than you intended. It looks missed when it is really just early or late.
- **A failing cron event.** WP-Cron runs due events one after another in a single request. If another plugin's event throws a fatal error, the events after it may not run. The queue can also become huge if a plugin keeps adding events and never cleans them up.

## Step 1: Check Site Health

Go to **Tools → Site Health**. WordPress tests cron and loopbacks for you. Look for:

- **"A scheduled event is late"** or **"A scheduled event has failed"**. This confirms WP-Cron is not running on time, and it usually names the event.
- **"Your site could not complete a loopback request"**. This points straight at the loopback cause above. The details often include the error, such as a 401 (basic auth), a 403 (firewall) or a timeout.

If Site Health is clean but posts still miss their time, suspect caching or the timezone.

## Step 2: Look at the cron queue

The free **WP Crontrol** plugin adds **Tools → Cron Events**. It lists every scheduled event, its next run time and the function it calls, and it marks overdue events. If you see a pile of events that are minutes or hours overdue, WP-Cron is not running. You can also run an event by hand from there.

With WP-CLI you get the same information faster:

```bash
# Is WordPress able to spawn cron? Reports success or the error it hit.
wp cron test

# List scheduled events with their next run time.
wp cron event list --fields=hook,next_run_gmt,next_run_relative,recurrence

# Find posts stuck as scheduled.
wp post list --post_status=future --fields=ID,post_title,post_date
```

`wp cron test` is useful because it reports the actual error from the loopback, not just "it failed". If you see events that are due in the past, cron is not running often enough.

To publish the stuck posts right now, you can run the publish events by hook:

```bash
wp cron event run publish_future_post
```

Or open each post and click **Publish**. That clears today's backlog, but it does not stop tomorrow's post from missing too.

## Step 3: Fix the timezone

Open **Settings → General** and check **Timezone**. Pick a city, such as `London` or `New York`, not a fixed offset like `UTC+0`. A city follows daylight saving time. A fixed offset does not, so twice a year every schedule is an hour off.

Then check that "Local time" on the same screen shows the time you expect. If your server clock is wrong, that is a hosting issue, so tell your host.

## Step 4: Replace WP-Cron with a real server cron job

This is the fix that actually lasts. Instead of hoping a visitor triggers cron, the server calls it every few minutes, whatever the traffic or cache.

First, stop WordPress from triggering cron on page loads. Add this to `wp-config.php`, above the line that says `/* That's all, stop editing! */`:

```php
define( 'DISABLE_WP_CRON', true );
```

Then add a real cron job. On a server with shell access, run `crontab -e` and add one of these lines. The simplest calls `wp-cron.php` over HTTP every five minutes:

```bash
*/5 * * * * wget -q -O - "https://example.com/wp-cron.php?doing_wp_cron" >/dev/null 2>&1
```

If `wget` is not installed, `curl` does the same job:

```bash
*/5 * * * * curl -s "https://example.com/wp-cron.php?doing_wp_cron" >/dev/null 2>&1
```

My preferred option, where WP-CLI is available, skips HTTP completely. It runs due events directly in PHP, so it is not affected by firewalls, basic auth or Cloudflare:

```bash
*/5 * * * * /usr/local/bin/wp cron event run --due-now --path=/var/www/example.com --quiet >/dev/null 2>&1
```

Use the full path to `wp` (find it with `which wp`) and to your WordPress folder, because cron runs with a minimal environment. Run the job as the same user that owns the site files, not as root, so any files it creates have the right owner.

Every five minutes is a sensible default. A post scheduled for 9:00 then goes live by about 9:05. Go to every minute if you need tighter timing and your host allows it.

### No shell access? Use your host's cron panel

Most control panels have a cron section: **cPanel → Cron Jobs**, Plesk's **Scheduled Tasks**, and many managed hosts have their own screen. Paste the `wget` or `curl` command there with a five-minute schedule. Some managed WordPress hosts already run a server cron for you and set `DISABLE_WP_CRON` themselves. Ask before adding a second one.

### Or an external cron service

If your host has no cron at all, an external cron service can request `https://example.com/wp-cron.php?doing_wp_cron` every few minutes. Make sure the request is not blocked by your firewall or Cloudflare, and check the service's logs after setting it up.

After any of these, run `wp cron event list` or check WP Crontrol a little later. Overdue events should be gone.

## Step 5: Fix loopback requests

Even with a server cron using WP-CLI, a broken loopback still breaks other things: Site Health tests, the theme and plugin file editor, and some background processing. So fix it if Site Health complains.

- **Basic auth on staging.** Allow requests from the server's own IP, or exclude `wp-cron.php` from the password prompt.
- **Security plugins and firewalls.** Look in their logs for blocked requests to `wp-cron.php` or `admin-ajax.php` from your server's IP, and allow them.
- **Cloudflare.** Bot protection or a WAF rule can challenge the server's request to itself. Check **Security → Events** for blocked requests to `wp-cron.php`.
- **DNS and SSL.** If the server cannot resolve its own domain, or does not trust its certificate, the request fails. Your host can confirm this quickly.

As a short-term workaround, `define( 'ALTERNATE_WP_CRON', true );` makes WordPress run cron through a redirect on the visitor's request instead of a loopback. It is an old fallback, it can add a visible `?doing_wp_cron` to URLs, and a real cron job is better. I only use it while waiting for a host to fix something.

## Step 6: Clean up failing and runaway events

If cron runs but some events still fail, look at the PHP error log around the time cron runs. A fatal error in one plugin's scheduled task can stop the rest of the batch. My guide to [there has been a critical error on this website](/blog/there-has-been-a-critical-error-wordpress/) shows how to turn on the debug log safely.

In WP Crontrol, look for events whose function no longer exists (left behind by deleted plugins) and for the same hook scheduled hundreds of times. Delete the orphans. A bloated cron option is loaded on many requests, and it can also make the dashboard sluggish, which I cover in [why WordPress admin is slow](/blog/wordpress-admin-slow/).

## What about "missed schedule" plugins?

There are plugins that check for posts stuck in the "missed schedule" state and publish them on the next request. Names come and go, so search the plugin directory for "missed schedule" and check when each was last updated. They work as a stopgap, but they still need a PHP request to run, so behind heavy caching they have the same weakness as WP-Cron. A real cron job fixes the cause instead.

## WooCommerce and Action Scheduler depend on cron too

On a store, broken cron hurts more than a late blog post. WooCommerce uses WP-Cron and its bundled Action Scheduler library for jobs such as:

- Starting and ending scheduled sale prices.
- Sending some emails and delivering webhooks.
- Cleaning up unpaid orders and other background tasks.
- Extensions such as subscriptions, which use it for renewal payments and reminders.

Check **Tools → Scheduled Actions** (also linked from **WooCommerce → Status**). A long list of past-due pending actions means cron is not keeping up. The server cron from Step 4 fixes most of this. On busy stores, very large queues may need more than that, and it is worth reviewing what is creating so many actions.

If your store is also sending emails late or not at all, read my guide to [WordPress not sending emails](/blog/wordpress-not-sending-emails/), because the two problems often show up together.

## Checklist

- [ ] Check Tools → Site Health for late events and loopback errors
- [ ] Install WP Crontrol or run `wp cron event list` to see overdue events
- [ ] Run `wp cron test` to see the exact loopback error
- [ ] Set the timezone to a city in Settings → General
- [ ] Add `DISABLE_WP_CRON` **and** a real server cron, never one without the other
- [ ] Use the WP-CLI cron command where possible
- [ ] Fix basic auth, firewall or Cloudflare rules blocking loopbacks
- [ ] Delete orphaned and duplicated cron events
- [ ] Check Tools → Scheduled Actions on WooCommerce stores

Cron health is one of the things I check during regular site care. It is on my [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) for that reason.

## When to get expert help

You can do all of this yourself if you are comfortable editing `wp-config.php` and have access to cron. Bring in a developer when:

- Your host has no cron and the loopback is blocked in a way you cannot change.
- WooCommerce renewals, sale prices or order emails are failing and costing money.
- Action Scheduler has a huge backlog of past-due or failed actions.
- Cron runs, but a plugin's event keeps crashing and you cannot tell which one.

## Need help?

I find why WP-Cron is not running, set up a real server cron, fix blocked loopbacks and clear stuck queues, including WooCommerce scheduled actions. If your scheduled posts or store tasks keep missing their time, [hire me to fix it](/hire/#wp-support) or [get in touch](/hire/) with a short description of what is failing.
