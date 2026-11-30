---
title: "WordPress 500 Internal Server Error: Causes and How to Fix It"
description: "Getting a 500 Internal Server Error on WordPress? How to find the cause in the error log and fix .htaccess, plugin, memory and PHP problems step by step."
date: 2026-11-30
category: Troubleshooting
tags: [wordpress errors, 500 internal server error, htaccess, php error log, wordpress down]
faq:
  - q: "What does a 500 Internal Server Error mean in WordPress?"
    a: "The server hit a problem it could not describe more precisely. In WordPress the usual causes are a broken .htaccess file, a plugin or theme fatal error, the PHP memory limit, wrong file permissions, or a PHP timeout. The server's error log shows which one."
  - q: "How do I fix a 500 error caused by .htaccess?"
    a: "Rename .htaccess in the site root to .htaccess-old. If the site loads, log in to wp-admin and go to Settings, Permalinks and click Save Changes to create a fresh, clean .htaccess file."
  - q: "Why does the 500 error only happen in wp-admin?"
    a: "Usually a plugin that only runs in the dashboard, or a memory or time limit reached by heavy admin pages such as WooCommerce reports or page builders. Check the error log, raise the memory limit, and disable admin-heavy plugins one by one."
  - q: "Can a hack cause a 500 Internal Server Error?"
    a: "Yes. Malware often adds broken rules to .htaccess or injects PHP that crashes. If .htaccess or index.php contain code you do not recognise, or the error returns after you fix it, the site may be hacked."
  - q: "Where is the error log for a 500 error?"
    a: "In your hosting panel, often under Logs, Errors or 'error_log' in cPanel. Many hosts also write an error_log file in the site's folder. WordPress's own debug.log in wp-content works too once WP_DEBUG_LOG is turned on."
---

**Quick answer:** a 500 Internal Server Error means something on the server failed. In WordPress it is nearly always one of five things: a broken `.htaccess` file, a plugin or theme crash, the PHP memory limit, wrong file permissions or a PHP timeout. Read the **error log** first. It usually names the cause in one line.

## Step 1: Read the error log

The fastest fix starts with the real error:

- **cPanel**: Metrics → **Errors**, or the `error_log` file in your site's folder.
- **Managed hosts** (SiteGround, Kinsta, WP Engine and others): look in the dashboard under **Logs**.
- **WordPress debug log**: set `WP_DEBUG` and `WP_DEBUG_LOG` to `true` in `wp-config.php` and read `wp-content/debug.log`.

| The log says | Go to |
| --- | --- |
| `Invalid command`, `RewriteRule` or `.htaccess` | [Step 2](#step-2-reset-htaccess) |
| `PHP Fatal error` in `wp-content/plugins/...` | [Step 3](#step-3-disable-the-plugin-or-theme) |
| `Allowed memory size ... exhausted` | [Step 4](#step-4-raise-the-memory-limit) |
| `Permission denied` | [Step 5](#step-5-fix-file-permissions) |
| `Maximum execution time exceeded` | [Step 6](#step-6-fix-timeouts) |

## Step 2: Reset .htaccess

A corrupted `.htaccess` file is the classic cause, especially after installing a security, cache or redirect plugin.

1. Rename `.htaccess` in the site root to `.htaccess-old`.
2. Load the site. If it works, log in and go to **Settings → Permalinks → Save Changes**. WordPress writes a clean file.

The default WordPress `.htaccess` looks like this:

```apache
# BEGIN WordPress
RewriteEngine On
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
# END WordPress
```

If the old file contained long, unreadable rules or redirects to other domains, that is a sign of a [redirect hack](/blog/wordpress-redirect-hack-fix/).

## Step 3: Disable the plugin or theme

If the log names a plugin, rename that plugin's folder in `wp-content/plugins` over SFTP. If you cannot tell which, rename the whole `plugins` folder, check the site, then switch plugins back on one at a time. Do the same for the active theme in `wp-content/themes`.

## Step 4: Raise the memory limit

Add this to `wp-config.php`:

```php
define( 'WP_MEMORY_LIMIT', '256M' );
```

If your host caps PHP memory lower, ask them to raise it. If one plugin keeps exhausting memory, it needs replacing, not more memory.

## Step 5: Fix file permissions

WordPress expects **folders at 755** and **files at 644**, with `wp-config.php` at 640 or 600. Files set to 777 cause a 500 error on many hosts, because the server refuses to run them for security reasons. Your host can reset permissions for you.

## Step 6: Fix timeouts

`Maximum execution time exceeded` means a task ran too long: an import, a backup, a big WooCommerce report or a slow external API. Raise `max_execution_time` in your hosting panel's PHP settings, and run big jobs with WP-CLI or in smaller batches.

## Step 7: Check the PHP version

Switching PHP versions in the hosting panel can break old plugins. If the error started after a PHP upgrade, update the plugins, or switch back temporarily while you fix them.

## 500 error that keeps coming back?

If you fix `.htaccess` and the bad rules return, or the error returns days later, something is rewriting your files. That is usually malware. See [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/).

## Need it fixed now?

I fix 500 errors, critical errors and broken WordPress sites 24/7 for UK, US and European businesses. You get a fixed price before any work starts, I take a full backup first, and **no fix, no fee**. [Get emergency WordPress help](/hacked-wordpress-repair/).
