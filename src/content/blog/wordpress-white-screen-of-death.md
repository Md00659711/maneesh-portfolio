---
title: "WordPress White Screen of Death: How to Fix a Blank Page"
description: "WordPress showing a blank white page? How to find the cause of the white screen of death with debug mode, then fix the plugin, theme or memory issue."
date: 2026-11-30
category: Troubleshooting
tags: [wordpress errors, white screen of death, blank page, wp_debug, plugin conflict]
faq:
  - q: "What is the WordPress white screen of death?"
    a: "It is a blank white page with no error message, shown when PHP hits a fatal error and the server is set to hide errors. Newer WordPress versions usually show 'There has been a critical error on this website' instead, but a blank screen still happens on some hosts and setups."
  - q: "What causes a blank white page in WordPress?"
    a: "Most often a plugin or theme conflict after an update, a PHP version the plugin does not support, running out of PHP memory, a syntax error in functions.php, or a failed update. Caching can also keep serving a blank page after the problem is fixed."
  - q: "How do I fix the white screen if I cannot access wp-admin?"
    a: "Use your host's file manager or SFTP. Rename wp-content/plugins to plugins-off to disable all plugins. If the site returns, rename it back and disable plugins one by one. If not, rename your active theme's folder so WordPress falls back to a default theme."
  - q: "Why is only wp-admin white, or only one page?"
    a: "A white screen only in wp-admin usually points to an admin-only plugin or a memory limit hit by the dashboard. A single blank page often comes from a page builder, a shortcode or a template that only that page uses."
  - q: "How do I see the real error behind the white screen?"
    a: "Turn on WordPress debug logging in wp-config.php with WP_DEBUG and WP_DEBUG_LOG set to true and WP_DEBUG_DISPLAY set to false, reload the page, then read wp-content/debug.log. The last fatal error names the file and plugin at fault."
---

**Quick answer:** a blank white page in WordPress means PHP hit a fatal error that the server is hiding. Turn on the debug log to see the real error, then disable the plugin or theme it names. If you cannot get into wp-admin, rename the `plugins` folder over SFTP to switch every plugin off at once.

Newer versions of WordPress usually show [There has been a critical error on this website](/blog/there-has-been-a-critical-error-wordpress/) instead of a blank page. The causes and fixes are the same.

## Step 1: Check what is white

| What you see | Most likely cause |
| --- | --- |
| Whole site and wp-admin are white | Plugin, theme or PHP memory |
| Only wp-admin is white | Admin-only plugin, or the memory limit |
| One page is white | Page builder, shortcode or template on that page |
| White straight after an update | The plugin, theme or core you just updated |
| White after editing `functions.php` | A syntax error in your edit |

## Step 2: Turn on the debug log

In `wp-config.php`, replace `define( 'WP_DEBUG', false );` with:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

Reload the white page, then open `wp-content/debug.log`. The last line starting with `PHP Fatal error` tells you the file, for example `wp-content/plugins/some-plugin/...`. That plugin is your culprit.

Turn debug mode off again when you are done. `debug.log` can reveal file paths to anyone who finds it.

## Step 3: Disable plugins without wp-admin

1. Connect with SFTP or your host's file manager.
2. Rename `wp-content/plugins` to `plugins-off`. WordPress deactivates every plugin.
3. If the site comes back, rename the folder back to `plugins`, then rename **individual** plugin folders one at a time until the white screen returns.

If you already know the plugin from the debug log, rename only that plugin's folder.

## Step 4: Switch the theme

If plugins were not the cause, rename your active theme's folder in `wp-content/themes`. WordPress falls back to a default theme such as Twenty Twenty-Five, if one is installed. If the site works now, the problem is in your theme, often in `functions.php`.

## Step 5: Raise the PHP memory limit

If the debug log says `Allowed memory size of ... bytes exhausted`, add this to `wp-config.php`:

```php
define( 'WP_MEMORY_LIMIT', '256M' );
```

If that does not help, your host caps memory lower. Ask them to raise `memory_limit`, or find the plugin that needs that much memory.

## Step 6: Check the PHP version

A plugin or theme written for older PHP can crash on PHP 8.x, and very new plugins can fail on old PHP. Check the version in your hosting panel and the plugin's requirements. A typical example is [call to undefined function create_function()](/blog/call-to-undefined-function-create-function-wordpress/) after a PHP 8 upgrade.

## Step 7: Clear every cache

Once it is fixed, clear your caching plugin, your host's cache and Cloudflare, otherwise visitors may keep seeing the old blank page.

## Could it be a hack?

If the white screen appeared without any update, and you find PHP files you do not recognise, changed core files, or new admin users, it may be malware breaking the site. See [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/).

## Need it fixed now?

I fix blank pages, critical errors and broken updates for UK, US and European WordPress sites, 24/7, usually the same day. You get a fixed price before I start, I take a full backup first, and **no fix, no fee**. [Get emergency WordPress help](/hacked-wordpress-repair/).
