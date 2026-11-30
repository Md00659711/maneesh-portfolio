---
title: "WordPress Site Hacked? What to Do in the First Hour (and After)"
description: Spam redirects, a Google warning or unknown admin users? A calm, step-by-step guide to cleaning a hacked WordPress site and stopping it from happening again.
date: 2026-10-22
updated: 2026-11-30
category: Security
tags: [hacked wordpress, malware removal, wordpress security, redirects]
faq:
  - q: "Can someone fix my hacked WordPress site urgently?"
    a: "Yes. A WordPress specialist can usually clean a single hacked site within 24 hours of getting access, including removing back doors and requesting a Google review. Look for a fixed price, a reinfection guarantee and someone who closes the entry point, not just runs a scan."
  - q: "How did my WordPress site get hacked?"
    a: "Most often through an outdated plugin or theme with a known vulnerability. Weak or reused passwords, 'nulled' (pirated) premium plugins and other infected sites on the same shared hosting account are the next most common causes."
  - q: "Can I clean a hacked site with a security plugin alone?"
    a: "A scanner is a good start for finding infected files, but it can miss malware stored in the database or hidden in files that look legitimate. You also need to close the hole that let the attacker in, or they will be back within days."
  - q: "How long does it take Google to remove the 'This site may be hacked' warning?"
    a: "After you clean the site and request a review in Google Search Console, reviews are usually processed within a few days. Spam pages that were indexed can take longer to drop out of search results."
  - q: "Should I just restore an old backup?"
    a: "Only if you know the backup is from before the infection, and even then you must update everything and change all passwords, because the original weakness is still there."
---

Your site is redirecting visitors to a spam page. Or Google shows "This site may be hacked" under your listing. Or your host just suspended the account for malware. It feels personal, but it almost never is. Most WordPress hacks are automated bots scanning millions of sites for one known weakness.

The good news: hacked WordPress sites can almost always be cleaned fully. The important part is doing it in the right order, so you do not destroy evidence or leave a back door behind.

## Signs your WordPress site is hacked

- Visitors (often only mobile visitors, or only people coming from Google) are redirected to spam, gambling or fake "you won" pages.
- Searching `site:yourdomain.com` on Google shows pages you never made, often in Japanese or full of pharmacy and brand-name spam.
- Google Search Console shows a **Security issues** warning, or Chrome shows a red warning page.
- There are administrator users you do not recognise.
- Your host has suspended the site or sent a malware notice.
- There are `.php` files inside `wp-content/uploads/`. That folder should only contain images and documents.

## Step 1: Do not panic, and do not delete everything

The tempting move is to delete the site and start again. Don't, at least not yet. You need to see what changed, so you can find how they got in.

Take a full backup of the infected site (files and database) and store it somewhere separate. Label it clearly as infected. This is your evidence.

## Step 2: Change every password

Attackers often steal passwords as well as planting files. Change all of these, from a computer you trust:

- Your hosting control panel.
- SFTP / FTP and SSH accounts.
- The database user (then update the password in `wp-config.php`).
- Every WordPress administrator account.
- The email account linked to the WordPress admin, because password resets go there.

## Step 3: Put the site in maintenance mode

If the site is redirecting visitors to malicious pages, take it offline or show a simple maintenance page while you clean. It protects your visitors and your reputation with Google.

## Step 4: Find what was changed

If you have SSH and WP-CLI, these commands compare your files with the official copies on WordPress.org:

```bash
# Core files that were modified or added
wp core verify-checksums

# Plugins from WordPress.org that were modified
wp plugin verify-checksums --all
```

Then look for files that should not exist and files changed recently:

```bash
# PHP files in uploads: almost always malicious
find wp-content/uploads -name "*.php"

# PHP files modified in the last 7 days
find . -name "*.php" -mtime -7 -print
```

Check the list of admins too:

```bash
wp user list --role=administrator
```

No SSH access? A scanner plugin such as Wordfence, or a service like Sucuri SiteCheck, can find many of the same things. Treat their results as a starting point, not a guarantee.

## Step 5: Clean it properly

1. **Replace WordPress core** with a fresh copy (`wp core download --force --skip-content`). Do not try to "fix" infected core files by hand.
2. **Reinstall every plugin and theme from a fresh download.** Delete the plugin folder and install it again. Delete any plugin or theme you are not using.
3. **Remove nulled software.** If you installed a "free" copy of a premium plugin from a random website, it very likely came with the malware. Buy the real one or replace it.
4. **Check `wp-config.php` and `.htaccess`** for code you did not add. Redirect hacks often hide there.
5. **Check the database.** Look at `siteurl` and `home` in `wp_options`, and search posts for injected `<script>` tags or strange iframes.
6. **Delete unknown admin users** and make sure the remaining ones are really yours.
7. **Clean the uploads folder** of anything that is not media.

Then force everyone to log in again by refreshing the security keys:

```bash
wp config shuffle-salts
```

## Step 6: Update everything and close the hole

Cleaning without fixing the cause is like mopping the floor with the tap still running. Update WordPress, every plugin and every theme. If a plugin has been abandoned (no update in a year or more), replace it.

Most WordPress vulnerabilities reported each year are in plugins and themes, not in WordPress core itself. An outdated plugin is the most likely way in.

## Step 7: Tell Google the site is clean

In Google Search Console, open **Security & Manual Actions → Security issues**, confirm the problems are fixed and click **Request review**. Reviews usually take a few days. If spam pages were indexed, use the Removals tool for the worst ones and let the rest drop out naturally.

## How to stop it happening again

- **Keep everything updated**, and test updates on staging first.
- **Use two-factor authentication** for every admin account.
- **Give people the lowest role they need.** Your content writer does not need to be an administrator.
- **Turn off the file editor** in the dashboard by adding this to `wp-config.php`:

```php
define( 'DISALLOW_FILE_EDIT', true );
```

- **Keep daily backups off the server**, so a hacked server cannot delete them.
- **Use a firewall**, either at the host or a service like Cloudflare.
- **Do not use nulled plugins or themes.** Ever.

My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) has the full monthly routine.

## When to get a professional

If the infection keeps coming back, if your host has suspended you, or if it is a WooCommerce store handling customer data, get help from someone who cleans sites regularly. Reinfections almost always mean a back door was missed. Book a free call and tell me what you are seeing. I will tell you honestly whether it is something you can clean yourself.

Need it fixed urgently, in the UK, US or Europe? I offer [hacked WordPress repair with 24/7 emergency requests](/hacked-wordpress-repair/): fixed price, no fix no fee, and a 30-day reinfection guarantee. Related guides: [fixing a redirect hack](/blog/wordpress-redirect-hack-fix/) and [removing the "This site may be hacked" warning](/blog/remove-this-site-may-be-hacked-warning/).
