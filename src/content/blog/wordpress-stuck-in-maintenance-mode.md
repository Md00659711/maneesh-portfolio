---
title: "WordPress Stuck in Maintenance Mode? How to Fix It in 2 Minutes"
description: "WordPress stuck on 'Briefly unavailable for scheduled maintenance'? Delete one file to fix it, then make sure the failed update did not break anything."
date: 2026-11-30
category: Troubleshooting
tags: [wordpress errors, maintenance mode, failed update, briefly unavailable, wordpress update]
faq:
  - q: "Why is WordPress stuck on 'Briefly unavailable for scheduled maintenance'?"
    a: "During an update WordPress creates a file called .maintenance in the site's root folder and deletes it when the update finishes. If the update is interrupted, by a timeout, closing the browser or a server error, the file stays and the site shows the maintenance message to everyone."
  - q: "How do I get WordPress out of maintenance mode?"
    a: "Connect with your host's file manager or SFTP, open the folder that holds wp-config.php, and delete the file named .maintenance. It is a hidden file, so turn on 'show hidden files'. The site comes back immediately."
  - q: "I deleted .maintenance and now the site is broken. What now?"
    a: "The update that was interrupted probably left a plugin, theme or WordPress core half-updated. Reinstall that plugin or theme, or upload fresh WordPress core files, and check wp-content/debug.log for the error."
  - q: "Is it a maintenance mode plugin instead?"
    a: "Possibly. Plugins such as coming-soon or maintenance plugins show their own page. If there is no .maintenance file, disable maintenance or coming-soon plugins by renaming their folder in wp-content/plugins. Some hosts also have a maintenance toggle in their dashboard."
  - q: "How do I stop updates getting stuck?"
    a: "Update a few plugins at a time instead of all at once, keep a backup before updating, stay on the page until updates finish, and make sure your hosting has enough PHP memory and execution time. On important sites, test updates on a staging copy first."
---

**Quick answer:** delete the file called **`.maintenance`** from the folder that contains `wp-config.php`. WordPress creates it during an update and normally deletes it afterwards. When an update is interrupted, the file stays and your site keeps showing "Briefly unavailable for scheduled maintenance. Check back in a minute."

## How to delete the .maintenance file

1. Log in to your hosting panel's **File Manager**, or connect with **SFTP** (FileZilla, Cyberduck).
2. Open the site's root folder, usually `public_html` or `www`. It is the folder with `wp-config.php` and `wp-admin` in it.
3. Turn on **show hidden files**. Files starting with a dot are hidden by default.
4. Delete **`.maintenance`**.
5. Reload your site.

With WP-CLI you can do it from the command line: `wp maintenance-mode deactivate`.

## Then check the update did not break anything

The site was stuck because an update stopped halfway. Before you relax, check:

- **Dashboard → Updates**: run any updates still listed, **one at a time**.
- Open the **front end, a few key pages and wp-admin**. Test checkout if you run WooCommerce.
- If you now see a [critical error](/blog/there-has-been-a-critical-error-wordpress/) or a [white screen](/blog/wordpress-white-screen-of-death/), the half-finished plugin is broken. Rename its folder in `wp-content/plugins`, then reinstall it from WordPress.org or the vendor.
- If WordPress core was updating, upload fresh core files (everything except `wp-content` and `wp-config.php`) from a clean download of the same version.

## No .maintenance file?

Then something else is showing the message:

| What you see | Cause | Fix |
| --- | --- | --- |
| A styled "Coming soon" or "Under construction" page | A maintenance or coming-soon plugin | Disable it in wp-admin, or rename its folder |
| Message only for logged-out visitors | Page caching serving the old page | Clear your cache plugin, host cache and Cloudflare |
| A host-branded maintenance page | Your hosting dashboard | Turn off maintenance mode there |

## Why updates get stuck

- updating **many plugins at once** on shared hosting, which hits time or memory limits,
- **closing the browser tab** during an update,
- a **PHP timeout** or not enough memory,
- **file permission** problems that stop WordPress replacing files,
- a plugin update that **fails halfway** on the vendor's side.

## How to update WordPress safely

1. Take a **backup** first, files and database.
2. Update **a few plugins at a time**, and WordPress core on its own.
3. Stay on the page until every update says it is complete.
4. For business-critical sites, test updates on a **staging copy** first.

My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers the full monthly routine.

## Site still down after the fix?

If the site is broken after the stuck update, I can fix it fast. I handle WordPress emergencies 24/7 for UK, US and European businesses, with a fixed price up front and **no fix, no fee**. [Get emergency WordPress help](/hacked-wordpress-repair/).
