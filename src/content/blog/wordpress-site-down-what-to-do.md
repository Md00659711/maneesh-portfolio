---
title: "WordPress Site Down? What to Do in the First 10 Minutes"
description: "WordPress site down? What to do in the first 10 minutes: check if it is down for everyone, your domain, your host and the error message, then fix it safely."
date: 2026-12-21
category: Troubleshooting
tags: [wordpress site down, wordpress errors, website down, troubleshooting, wordpress help]
faq:
  - q: "How do I know if my WordPress site is down for everyone or just me?"
    a: "Open the site on your phone using mobile data instead of your Wi-Fi, or use an online 'is it down' checker. If it loads elsewhere, the problem is likely your own connection, browser cache or network rather than the site."
  - q: "Why is my WordPress site down when I have not changed anything?"
    a: "Something else may have changed: an automatic plugin or WordPress update, a PHP version change by your host, a server outage, an expired domain or SSL certificate, or a hack. Check your host's status page and your domain renewal date first."
  - q: "Can an expired domain take my WordPress site down?"
    a: "Yes. When a domain expires, the registrar usually stops it pointing to your hosting, so the site and often your email stop working. Renewing it promptly normally restores both, though it can take a little time to work again everywhere."
  - q: "Should I restore a backup when my WordPress site goes down?"
    a: "Only after you know the cause. A backup can undo a bad update, but restoring it will also wipe any orders, forms or posts added since, and it will not help with a server outage or an expired domain."
  - q: "When should I call a WordPress developer?"
    a: "Call for help if you cannot reach the dashboard, the error does not match a simple fix, the site shows spam or redirects, or it is an online shop losing sales. Guessing at server files can make the problem worse."
---

**Quick answer:** if your WordPress site is down, do not panic and do not start changing things at random. First check it is down for everyone, then check your domain and your host's status page, then read the exact error message and think about what changed recently. That tells you what to do next, and whether you need help.

## WordPress site down: what to do first

Here is the calm order to work through. Each step takes a minute or two, and each one rules out a whole group of causes.

1. Is it down for everyone, or just you?
2. Has the domain or DNS stopped working?
3. Is your host having an outage?
4. What exactly does the error say?
5. What changed recently?
6. Do you have a recent backup?

## Minute 1-2: is it down for everyone?

Before anything else, make sure the problem is the site and not your connection.

- Open the site on your **phone using mobile data**, not your office Wi-Fi.
- Try a **private or incognito window** to rule out your browser cache.
- Use an online "is it down for everyone" checker.

If the site loads elsewhere, the problem is on your side: your network, your browser, or sometimes a security plugin or firewall that has blocked your IP address. If it is down everywhere, keep going.

## Minute 2-4: check your domain and DNS

An expired domain looks exactly like a broken website. It is one of the easiest causes to miss and one of the easiest to fix.

- Log in to wherever you **registered the domain** and check the expiry date.
- Look for renewal reminder emails that went to an old address or spam.
- If you changed nameservers or DNS records recently, that change may be wrong or still spreading.

Signs it is a domain or DNS problem: the browser says the site **cannot be found** or the server's IP address could not be found, or you see a registrar's parking page instead of your site. Your email on the same domain may also have stopped.

If the domain has expired, renew it straight away. It may then take a little time before it works for everyone.

## Minute 4-5: check your hosting status

Your host may be having a problem that is nothing to do with your site.

- Look for your host's **status page** or service announcements.
- Log in to the hosting control panel and look for warnings about **suspension**, unpaid bills or going over resource limits.
- Check whether other sites on the same hosting are also down.

If the host is having an outage, there is little to do except wait and keep an eye on updates. Do not start editing files during an outage.

## Minute 5-7: read the error message

The exact message on screen tells you a lot. Write it down or take a screenshot. Here is what the common ones usually mean:

| What you see | What it usually means | Guide |
| --- | --- | --- |
| "There has been a critical error on this website" | A plugin, theme or PHP problem | [Critical error fix](/blog/there-has-been-a-critical-error-wordpress/) |
| Blank white page | A PHP error with errors hidden | [White screen of death](/blog/wordpress-white-screen-of-death/) |
| 500 Internal Server Error | Server-side error, often `.htaccess`, a plugin or PHP | [500 error fix](/blog/wordpress-500-internal-server-error/) |
| "Error establishing a database connection" | WordPress cannot reach the database | [Database connection fix](/blog/error-establishing-a-database-connection-wordpress/) |
| "Briefly unavailable for scheduled maintenance" | An update did not finish | [Stuck in maintenance mode](/blog/wordpress-stuck-in-maintenance-mode/) |
| "Too many redirects" | Site URL, SSL or redirect settings loop | [Too many redirects fix](/blog/wordpress-too-many-redirects/) |
| "Allowed memory size exhausted" | PHP ran out of memory | [Memory exhausted fix](/blog/wordpress-memory-exhausted-error/) |
| Spam pages, redirects or a red browser warning | The site has probably been hacked | [Hacked site: what to do](/blog/wordpress-site-hacked-what-to-do/) |

If the front of the site works but you cannot log in, that is a different problem. See [locked out of WordPress admin](/blog/locked-out-of-wordpress-admin/).

## Minute 7-9: what changed recently?

Most WordPress sites go down straight after something changed. Think back over the last day or two:

- Did you, or an automatic update, **update a plugin, theme or WordPress** itself?
- Did your host **change the PHP version**?
- Did anyone **edit theme files**, `functions.php` or `.htaccess`?
- Did you **install a new plugin** or change a setting?
- Did you **move the site** or change the domain or SSL?

If you can link the outage to one change, undoing that change is often the fix. For example, if a plugin update broke the site, renaming that plugin's folder in `wp-content/plugins` by SFTP or the host's file manager will deactivate it.

## Minute 9-10: check your backups

Find out what backups you have before you touch anything:

- your host's automatic backups, and how far back they go,
- a backup plugin's copies, ideally stored off the server,
- any copy you made before the last change.

Do not rush to restore. A restore wipes anything added since the backup, such as WooCommerce orders, form entries and new posts. And it will not fix an expired domain or a host outage. Restore only once you know the cause and know what you will lose.

## When to call for help

It is time to get help if:

- you cannot reach the dashboard and do not know how to use SFTP or the database,
- the error does not match any of the simple fixes above,
- the site shows spam, redirects or a browser warning,
- it is an online shop or booking site and every hour is costing you money,
- you have tried a fix and made it worse.

Random changes to server files, the database or `wp-config.php` can turn a ten-minute problem into a long one. Stop, keep your screenshots and notes, and hand them over.

To make the next outage less likely, keep updates, backups and uptime checks on a routine. My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers it.

## Site down right now?

If your WordPress site is down and you need it back, I help UK, US and European sites 24/7. I find the cause, fix it properly and tell you what happened. You get a fixed price agreed before work starts, and **no fix, no fee**. [Get WordPress repair now](/hacked-wordpress-repair/).
