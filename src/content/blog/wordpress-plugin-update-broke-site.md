---
title: "Plugin Update Broke My WordPress Site: How to Fix It Fast"
description: "Plugin update broke your WordPress site? Disable the plugin over SFTP, use recovery mode, roll back to the last version and update safely in future."
date: 2026-12-17
category: Troubleshooting
tags: [wordpress plugins, plugin update, critical error, wordpress troubleshooting, rollback]
faq:
  - q: "How do I disable a plugin if I cannot log in to WordPress?"
    a: "Connect to your site with SFTP or your host's file manager, go to wp-content/plugins and rename the plugin's folder, for example from plugin-name to plugin-name-disabled. WordPress can no longer find it, so it deactivates the plugin."
  - q: "What is WordPress recovery mode?"
    a: "When a plugin or theme causes a fatal error, WordPress emails the site's admin address a special login link. Logging in through it pauses the faulty plugin for you, so you can deactivate it or fix it from the dashboard."
  - q: "How do I roll back a WordPress plugin to the previous version?"
    a: "Use a rollback plugin such as WP Rollback for plugins from WordPress.org, or download the older version from the plugin's Advanced View page on WordPress.org and upload it over the new one. For premium plugins, download the older version from your account with the developer."
  - q: "Can a plugin update break my site because of PHP?"
    a: "Yes. A new plugin version may use code that needs a newer PHP version, or may clash with another plugin under your current PHP version. Check your PHP version under Tools, Site Health, Info, Server and compare it with what the plugin needs."
  - q: "How do I update WordPress plugins safely?"
    a: "Take a full backup, test the updates on a staging copy first, update one plugin at a time on the live site, then check key pages, forms and checkout. Keep the backup until you are sure everything works."
---

**Quick answer:** if you are thinking "a plugin update broke my WordPress site", switch off that plugin first. Use the recovery mode email if you got one, or rename the plugin's folder over SFTP. Once the site is back, roll back to the previous plugin version, check your PHP version and clear every cache before you try the update again on a staging copy.

## Plugin update broke my WordPress site: signs it is the plugin

A plugin update is the likely cause if the problem started straight after you, or an auto-update, updated a plugin and you see:

- "There has been a critical error on this website",
- a blank white page,
- a 500 Internal Server Error,
- a broken layout, missing menus or a checkout that no longer works,
- the site stuck in maintenance mode.

If you see the critical error message, my guide to [there has been a critical error in WordPress](/blog/there-has-been-a-critical-error-wordpress/) explains it in more detail.

## Step 1: Use the recovery mode email

When a plugin causes a fatal error, WordPress tries to email the site's admin address. The subject is usually "Your Site is Experiencing a Technical Issue". It names the plugin that caused the error and includes a special recovery mode login link.

1. Open the email and click the recovery mode link.
2. Log in as normal. WordPress pauses the faulty plugin for this session.
3. Go to **Plugins** and deactivate the plugin named in the email.
4. Click **Exit Recovery Mode** in the admin bar.

If the email never arrived, check spam. If your site [is not sending emails](/blog/wordpress-not-sending-emails/) at all, it will not arrive, so move to Step 2.

## Step 2: Deactivate the plugin over SFTP

This works even when you cannot reach the dashboard.

1. Connect with **SFTP** or your host's **file manager**.
2. Go to `wp-content/plugins/`.
3. Find the plugin's folder and rename it, for example from `contact-form-x` to `contact-form-x-disabled`.
4. Reload your site.

WordPress cannot find the plugin any more, so it deactivates it. If the site loads, you have found the cause. Rename the folder back later, but do not reactivate it until you have rolled back or fixed it.

**Not sure which plugin?** Rename the whole `plugins` folder to `plugins-off`. That deactivates every plugin. If the site comes back, rename it to `plugins` again, then rename each recently updated plugin one at a time until the site breaks.

If you have WP-CLI access, `wp plugin deactivate plugin-slug` does the same job from the command line.

If you are locked out of the dashboard for another reason, see [locked out of WordPress admin](/blog/locked-out-of-wordpress-admin/).

## Step 3: Roll back to the previous plugin version

Leaving a plugin off is fine for a few hours, but you probably need what it does. Rolling back to the last working version gets it running again while the developer fixes the bug.

| Method | Best for | How |
| --- | --- | --- |
| Rollback plugin | Free plugins from WordPress.org | Install WP Rollback, then choose the earlier version from the plugin's Rollback link |
| Manual upload | Any plugin from WordPress.org | Download the older version from the plugin's **Advanced View** page, then replace the folder over SFTP |
| Developer account | Premium plugins | Download the earlier version from your account and upload it |
| WP-CLI | Sites with command line access | `wp plugin install plugin-slug --version=1.2.3 --force` |
| Backup restore | When you are unsure which version worked | Restore just that plugin's folder from last night's backup |

After rolling back, **pause auto-updates** for that plugin on the **Plugins** screen, or it will update itself again. Check the plugin's changelog and support forum for a fix before updating.

A word of caution: some plugins change the database during an update. Rolling back the files may not undo that. For big plugins like WooCommerce or page builders, restoring a full backup taken before the update is often safer.

## Step 4: Check for a PHP version conflict

Sometimes the plugin is fine, but it does not work with the PHP version your server runs. A new release may need a newer PHP version, or old code in another plugin may clash with it.

1. Go to **Tools → Site Health → Info → Server** to see your PHP version.
2. Check the plugin's page on WordPress.org for its **Requires PHP** value.
3. Turn on debug logging to see the exact error. In `wp-config.php`, set:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

The error is written to `wp-content/debug.log`. It names the file and line that failed, which usually points to the plugin at fault. Turn debugging off again when you are done.

If your PHP is old, plan a proper upgrade rather than a rushed switch. My guide to [upgrading WordPress to PHP 8](/blog/upgrade-wordpress-php-8/) walks through it.

## Step 5: Clear every cache

A fixed site can still look broken because an old copy is being served. Clear:

- your **caching plugin**,
- **server cache** from your hosting control panel,
- your **CDN**, such as Cloudflare,
- your **browser**, or test in a private window.

Also check for a leftover `.maintenance` file in the site's root folder. If an update stopped halfway, deleting it brings the site out of maintenance mode.

## A safe plugin update routine

Most broken updates can be avoided with a simple routine:

1. **Back up** files and database, stored off the server.
2. **Update on staging first.** Many hosts offer one-click staging.
3. **Read the changelog** for major version jumps.
4. **Update one plugin at a time** on live, not all at once.
5. **Test the pages that make money**: home page, contact forms, checkout, booking.
6. **Keep the backup** for at least a few days.

My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers the full monthly routine.

## Site still broken after a plugin update?

If you cannot get back in, or rolling back did not help, I can fix it for you. I offer 24/7 help for UK, US and European WordPress sites, with a **fixed price agreed before work starts** and **no fix, no fee**. [Get your WordPress site repaired](/hacked-wordpress-repair/).
