---
title: "How to Restore a WordPress Site From a Backup, Step by Step"
description: "How to restore a WordPress site from a backup using your host, a backup plugin or a manual restore of files and database, plus what to check after a hack."
date: 2026-12-12
category: Troubleshooting
tags: [wordpress backup, restore wordpress, wordpress database, hacked wordpress, wordpress recovery]
faq:
  - q: "What do I need to restore a WordPress site from a backup?"
    a: "You need two parts: a copy of the files (WordPress core, wp-content and wp-config.php) and a copy of the database. A backup with only one of them will not give you a working site, so check both exist before you start."
  - q: "Will restoring a backup delete my recent orders, posts or comments?"
    a: "Yes. A full restore puts the database back to the moment the backup was taken, so anything added since is lost. Export recent orders, form entries and posts first if you need to keep them."
  - q: "Can I restore a backup if I cannot log in to WordPress?"
    a: "Yes. Use your hosting control panel's backup tool, or restore manually by uploading the files over SFTP and importing the database with phpMyAdmin. A backup plugin needs a working admin area, unless it offers a separate restore method."
  - q: "Does restoring an old backup fix a hacked WordPress site?"
    a: "Not on its own. The backup brings back the same outdated plugin or weak password the attacker used, and the backup may already contain a back door. You must update everything, change every password and scan the restored site."
  - q: "How often should I back up my WordPress site?"
    a: "Match it to how often the site changes. A shop taking orders every day needs daily database backups at least, while a brochure site that rarely changes can be backed up weekly. Always keep at least one copy stored away from your web host."
---

**Quick answer:** how to restore a WordPress site from a backup comes down to one rule: put back **both** the files and the database from the same point in time. The easiest route is your host's restore tool, then a backup plugin's restore button, then a manual restore over SFTP and phpMyAdmin. If the site was hacked, a restore alone is not enough: you must also close the hole the attacker used.

Here is how to pick the right method, do it safely and check the result.

## Before you restore: three quick checks

1. **Back up the current site first**, even if it is broken. If the restore goes wrong, you can get back to where you started.
2. **Pick the right backup.** Choose the newest one taken before the problem began. For a hack, that may be weeks earlier than you think.
3. **Note what you will lose.** Orders, form entries, comments and posts added after the backup date will disappear. Export anything you need to keep.

## Which restore method should you use?

| Method | Best when | Needs WordPress admin? |
| --- | --- | --- |
| Host backup | Your host keeps automatic backups | No |
| Backup plugin | You already use a backup plugin and can log in | Usually yes |
| Manual restore | You have the backup files but no tool to use them | No |

## How to restore a WordPress site from a backup with your host

Many hosts keep automatic daily backups. Look in your hosting control panel for a section called Backups or Restore.

1. Open the list of backups and choose a date.
2. Decide what to restore. Most hosts let you restore **files only**, **database only** or **both**. For a full rollback, pick both.
3. Start the restore and wait. Do not edit the site while it runs.
4. Clear any caching plugin, server cache or CDN cache afterwards.

If you are not sure your host has backups, ask their support team. Some only keep a few days, and some charge to restore.

## Restoring with a backup plugin

If you use a backup plugin, the restore normally sits inside that plugin's settings page.

1. Log in to WordPress and open the backup plugin.
2. Pick the backup set and tick the parts to restore: database, plugins, themes, uploads and others.
3. Run the restore and keep the browser tab open until it says it has finished.
4. Log in again, since your session may be reset.

If the site is too broken to reach the admin area, install a fresh copy of WordPress, install the same plugin, connect it to where your backups are stored (for example cloud storage) and restore from there. This only works if the backups were saved **off the server**.

## Manual restore: files plus database

Use this when you have a backup archive and a database `.sql` file but no tool to apply them.

### Restore the files

1. Connect to the server with **SFTP** or your host's file manager.
2. Rename the current site folder, or move it aside, so you keep a copy.
3. Upload the files from the backup into the web root.
4. Open `wp-config.php` and check the database name, user, password and host match the database you are about to use.

### Restore the database

1. Open **phpMyAdmin** from your hosting panel.
2. Select the site's database. Export it first as a safety copy.
3. Drop the existing tables, or create a new empty database and point `wp-config.php` at it.
4. Use **Import** to upload the `.sql` file from the backup.

Large databases can hit the upload limit in phpMyAdmin. In that case your host can import it for you, or it can be done over SSH with WP-CLI using `wp db import`.

### If the domain or address changed

If you restore to a different domain, or from `http` to `https`, the old address is stored throughout the database. Update it with a proper search and replace tool, such as `wp search-replace` in WP-CLI, which handles serialised data safely. A plain text find and replace in the `.sql` file can break widgets and settings. Moving hosts at the same time? See [how to move WordPress to a new host](/blog/move-wordpress-to-new-host/).

## Restoring after a hack: an old backup does not close the hole

This is where most restores go wrong. A clean backup from last month puts back the same site the attacker broke into, with the **same outdated plugin, the same weak password and the same open door**. The site is often reinfected within days.

Worse, the backup itself may contain the malware. Attackers often plant a back door weeks before they use it, so a backup from "before the hack" can still be infected.

After restoring a hacked site:

1. **Update WordPress, every plugin and every theme** straight away. Delete anything you do not use and anything nulled.
2. **Change every password**: hosting, SFTP, database and every WordPress admin.
3. **Rotate the security keys** in `wp-config.php`.
4. **Delete unknown admin users** in the restored copy.
5. **Look for PHP files in `wp-content/uploads`** and check `.htaccess`, `wp-config.php` and the theme files for code you did not add.
6. **Check every other site on the same hosting account**, as one infected site can reinfect the others.
7. **Run an outside scan** with my [WordPress hacked checker](/wordpress-hacked-checker/).

The full first-hour plan is in [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/).

## What to check after restoring

- **Front end:** home page, key pages, forms and checkout all load and work.
- **Admin:** you can log in, and the plugin and theme versions are what you expect.
- **Permalinks:** if posts show 404 errors, go to **Settings → Permalinks** and click **Save Changes**.
- **Emails:** send a test from your contact form. If nothing arrives, check your email or SMTP settings.
- **Errors:** a white screen or a critical error often means a plugin, theme or PHP version mismatch between the backup and the server.
- **Caches:** clear the plugin, server and CDN caches so visitors see the restored version.
- **Backups:** confirm your backup schedule is still running, and store a copy away from your host.

## How to make the next restore easier

- Keep backups in **at least two places**, one of them off your hosting account.
- Test a restore every few months on a staging copy. A backup you have never restored is a guess.
- Keep backups long enough to cover a hack that went unnoticed for weeks.

My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers backups as part of the monthly routine.

## Need the site restored now?

If a restore has failed, the backup is missing or the site was hacked, I can help. I restore and repair WordPress sites, then close the hole so it stays fixed. Help is available 24/7 for UK, US and European sites, with a fixed price agreed before work starts and **no fix, no fee**. [Get WordPress repair](/hacked-wordpress-repair/).
