---
title: "\"There Has Been a Critical Error on This Website\": How to Fix It Step by Step"
seoTitle: "Fix \"There Has Been a Critical Error\" in WordPress"
description: Seeing the WordPress critical error message? Your content is safe. Here is how to find the cause in minutes and get the site back, with or without admin access.
date: 2026-10-28
updated: 2026-11-30
category: Troubleshooting
tags: [critical error, white screen, wordpress errors, debug, php]
faq:
  - q: "Will I lose my posts and pages because of the critical error?"
    a: "No. Your content lives in the database, and this error comes from PHP code (usually a plugin or theme). Once the faulty code is disabled or fixed, everything comes back exactly as it was."
  - q: "I never received the recovery mode email. What now?"
    a: "WordPress sends it to the admin email in Settings → General, and many hosts do not send email reliably. Check spam, then skip it and disable the plugin through your host's file manager or SFTP instead, as described in this guide."
  - q: "Does a critical error mean my site has been hacked?"
    a: "Usually not. It is almost always a plugin update, a theme change or a PHP version upgrade that broke something. If you see unfamiliar file names in the error log, or changes nobody made, read the hacked-site guide as well."
  - q: "Can I just restore a backup?"
    a: "Yes, if you have a recent one, restoring is often the fastest fix. But find the cause first, or the same update will break the site again next time."
---

You open your website and instead of your home page you see one line:

> There has been a critical error on this website. Please check your site admin email inbox for instructions.

It is stressful, especially if the site makes you money. But this message is good news in one way: WordPress caught the crash. Your posts, pages, products and orders are still in the database. Something in the PHP code broke, and we only need to find out what.

Here is the process I follow, from the quickest fix to the more involved ones.

## What the error actually means

Since WordPress 5.2, when PHP hits a *fatal error* (code that cannot continue), WordPress shows this friendly message instead of a blank white screen. Before 5.2 you would just get the "white screen of death".

In my experience, the cause is one of these, roughly in this order:

1. A plugin that was just updated, installed or auto-updated.
2. A theme update, or code added to `functions.php`.
3. Your host upgraded PHP, and an old plugin uses code newer PHP no longer supports.
4. PHP ran out of memory.
5. A failed or half-finished WordPress update.

## Step 1: Check your email for the recovery link

WordPress tries to email the site admin address with the subject "Your Site is Experiencing a Technical Issue". The email names the plugin or theme that crashed and includes a special **recovery mode** link.

Click it, log in, and WordPress lets you into the dashboard with the broken plugin paused. Deactivate it, and the site comes back for everyone.

If the email never arrived (very common, because many hosts do not send email reliably), carry on.

## Step 2: Turn on the debug log

You need the actual error message. Open `wp-config.php` in your host's file manager or over SFTP. Find the line that says `define( 'WP_DEBUG', false );` and replace it with:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

This writes errors to a file without showing them to visitors. Reload the broken page once, then open `wp-content/debug.log`. Near the bottom you will see something like:

```text
PHP Fatal error: Uncaught Error: Call to undefined function create_function()
in /wp-content/plugins/old-slider/includes/init.php:42
```

The path tells you who is responsible. Here it is a plugin called `old-slider`. Read the error from the bottom up and look for the first path inside `wp-content/plugins/` or `wp-content/themes/`.

When you are done, set `WP_DEBUG` back to `false`. The log file can grow large and should not stay public.

## Step 3: Disable the plugin without the dashboard

You do not need wp-admin to turn off a plugin. In the file manager, go to `wp-content/plugins/` and rename the plugin's folder, for example `old-slider` to `old-slider-off`. WordPress cannot find it, so it deactivates it.

If you have SSH access and WP-CLI, it is one command:

```bash
wp plugin deactivate old-slider --skip-plugins --skip-themes
```

If you cannot tell which plugin it is, rename the whole `plugins` folder to `plugins-off`. If the site loads, rename it back and re-enable plugins one by one from the dashboard until it breaks again.

## Step 4: Rule out the theme

If the log points to `wp-content/themes/your-theme/`, rename that theme's folder. WordPress falls back to a default theme (like Twenty Twenty-Five) if one is installed. With WP-CLI:

```bash
wp theme activate twentytwentyfive
```

If the problem started right after someone edited `functions.php`, undo that edit. One missing semicolon is enough to take a site down.

## Step 5: Check the PHP version

Hosts regularly move sites to newer PHP versions. PHP 8 removed old functions like `create_function()` and `each()`, so plugins that have not been updated for years crash straight away.

You have two options:

- **Better:** update or replace the outdated plugin.
- **Short term:** switch back to the previous PHP version in your hosting panel to get the site online, then fix it properly.

Do not stay on an old PHP version for long. Versions out of support stop getting security fixes.

## Step 6: Memory exhausted

If the log says `Allowed memory size of 134217728 bytes exhausted`, PHP ran out of memory. Add this to `wp-config.php`, above the line that says "That's all, stop editing!":

```php
define( 'WP_MEMORY_LIMIT', '256M' );
```

If that does not help, your host caps memory lower and you need to raise it in the hosting panel. Also ask why a page needs that much memory. Usually a plugin is loading far more data than it should.

## Step 7: A broken WordPress core update

If an update was interrupted, core files can be incomplete. With WP-CLI you can check every core file against the official copy:

```bash
wp core verify-checksums
```

If files are missing or changed, reinstall core without touching your content:

```bash
wp core download --force --skip-content
```

Without WP-CLI, download WordPress from wordpress.org and upload the `wp-admin` and `wp-includes` folders over your existing ones. Never overwrite `wp-content` or `wp-config.php`.

If instead you see "Briefly unavailable for scheduled maintenance", that is a different issue: delete the `.maintenance` file in the site's root folder.

## Common error messages and what they mean

| Error in debug.log | Likely cause | Fix |
| --- | --- | --- |
| `Call to undefined function` | Plugin needs another plugin, or uses removed PHP functions | Update or disable the plugin |
| `Allowed memory size exhausted` | PHP memory limit too low, or a plugin loading too much | Raise `WP_MEMORY_LIMIT`, then investigate |
| `Cannot redeclare function` | Same code loaded twice, often a copied snippet | Remove the duplicate |
| `syntax error, unexpected` | Typo in edited PHP code | Undo the last edit |
| `Class not found` | Missing files after a failed update | Reinstall the plugin or theme |

## Every version of the message

WordPress shows slightly different wording depending on version and context. All of these mean the same thing, and the steps above fix them:

- "There has been a critical error on this website."
- "There has been a critical error on this website. Please check your site admin email inbox for instructions."
- "There has been a critical error on your website."
- "There has been a critical error on this website. Learn more about troubleshooting WordPress."
- "There has been a critical error on your website. Learn more about debugging in WordPress."
- "…If you continue to have problems, please try the support forums."

If the error appeared together with strange new files, unknown admin users or spam redirects, the site may be hacked: read [what to do when WordPress is hacked](/blog/wordpress-site-hacked-what-to-do/).

## How to stop it happening again

- Test updates on a **staging** copy first. Most good hosts offer one-click staging.
- Update plugins one at a time, not 25 at once, so you know which one broke things.
- Keep automatic daily backups stored off the server.
- Remove plugins you no longer use. Fewer plugins means fewer things that can break.

I cover the full routine in my [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/).

## Still stuck?

Sometimes the log points somewhere confusing, the error only happens on checkout, or you simply do not have file access. If your site is down and losing money, email me the error message and the site link through my [24/7 WordPress emergency support](/hacked-wordpress-repair/#errors), or book a free call. Fixing broken WordPress sites is a big part of what I do, and most critical errors take less than an hour to resolve.
