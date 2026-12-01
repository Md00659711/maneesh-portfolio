---
title: "Fix \"Allowed Memory Size Exhausted\" in WordPress (and Find the Cause)"
seoTitle: "Fix \"Allowed Memory Size Exhausted\" in WordPress"
description: "Allowed memory size exhausted in WordPress? Raise the limit in wp-config.php or php.ini, then find the plugin, import or query that is using all the memory."
date: 2026-12-01
category: Troubleshooting
tags: [allowed memory size exhausted, php memory limit, wp_memory_limit, wordpress errors, php fatal error, debug log]
faq:
  - q: "What does \"Allowed memory size of 134217728 bytes exhausted\" mean?"
    a: "It means a PHP script tried to use more than 134217728 bytes, which is 128 MB, the memory limit set for PHP. PHP stops the script with a fatal error. The rest of the message names the file that was running when it ran out."
  - q: "How do I increase the memory limit in WordPress?"
    a: "Add define( 'WP_MEMORY_LIMIT', '256M' ); to wp-config.php above the line that says \"That's all, stop editing\". If that does not change anything, raise memory_limit in php.ini, .user.ini or your host's control panel, because many hosts set a cap that WordPress cannot go over."
  - q: "What is the difference between WP_MEMORY_LIMIT and WP_MAX_MEMORY_LIMIT?"
    a: "WP_MEMORY_LIMIT is the limit WordPress asks for on normal requests. WP_MAX_MEMORY_LIMIT is the higher limit it asks for in wp-admin and for heavy tasks such as image processing. By default WordPress uses 40 MB (64 MB on multisite) and 256 MB."
  - q: "How much PHP memory does WordPress need?"
    a: "A typical site runs well at 128 MB to 256 MB. WooCommerce stores and sites with page builders often need 256 MB. If a site needs 512 MB or more for normal pages, something is usually wrong and worth finding."
  - q: "Is raising the memory limit a real fix?"
    a: "Sometimes, if the site simply grew. But often it only hides the problem. A plugin loading thousands of posts at once or a loop that never ends will use up any limit. Read the file path in the error and find out what was using the memory."
---

**Quick answer:** "Allowed memory size exhausted" in WordPress means a PHP script used more memory than PHP allows, so PHP stopped it. Raise the limit with `WP_MEMORY_LIMIT` in `wp-config.php` (or `memory_limit` in `php.ini` if your host caps it). Then read the file path in the error. It tells you which plugin or theme was using the memory, and that is the real thing to fix.

The full error usually looks like this, in your log or on screen:

```text
PHP Fatal error: Allowed memory size of 134217728 bytes exhausted (tried to allocate 20480 bytes)
in /home/site/public_html/wp-content/plugins/some-plugin/includes/export.php on line 212
```

On newer WordPress versions you might only see "There has been a critical error on this website", or a blank page. The error above is what is behind it. Here is how to read it and fix it properly.

## What "allowed memory size exhausted" means in WordPress

PHP gives each request a fixed amount of memory. If a script tries to use more, PHP stops it straight away with a fatal error.

The numbers are in bytes. Divide by 1024 twice to get MB:

| Bytes in the error | Memory limit |
| --- | --- |
| 67108864 | 64 MB |
| 134217728 | 128 MB |
| 268435456 | 256 MB |
| 536870912 | 512 MB |

So "Allowed memory size of 134217728 bytes exhausted" means the limit is **128 MB** and the site hit it.

The "tried to allocate" part is usually small. It is just the last piece the script asked for, not the total. Do not read much into it.

The important part is the **file path at the end**. That is the code that was running when memory ran out.

## Step 1: Check your current memory limit

Go to **Tools → Site Health → Info**:

- Open **Server** and look at **PHP memory limit**. This is the limit set by your host.
- Open **WordPress Constants** and look at `WP_MEMORY_LIMIT` and `WP_MAX_MEMORY_LIMIT`. These are the limits WordPress asks for.

If you have WP-CLI, this shows the PHP limit too:

```bash
wp eval 'echo ini_get( "memory_limit" );'
```

If you cannot get into wp-admin at all, skip ahead to Step 2 and come back here once the site loads.

## Step 2: Raise the limit in wp-config.php

Open `wp-config.php` over SFTP or your host's file manager. Add these lines **above** the line that says `/* That's all, stop editing! */`:

```php
define( 'WP_MEMORY_LIMIT', '256M' );
define( 'WP_MAX_MEMORY_LIMIT', '512M' );
```

What each one does:

- **`WP_MEMORY_LIMIT`** is used for normal requests, front end included. WordPress's default is 40 MB (64 MB on multisite), and it only applies if PHP's own limit is lower.
- **`WP_MAX_MEMORY_LIMIT`** is used in wp-admin and for heavy jobs such as resizing uploaded images. The default is 256 MB.

Reload the page. If the error is gone, good. Still read Step 5 before you move on.

## Step 3: If wp-config.php does not work, raise PHP's memory_limit

WordPress can only ask PHP for more memory. Many hosts set a hard limit at the server level, and then `WP_MEMORY_LIMIT` cannot go above it. You will see this in Site Health: the constant says 256M, but the PHP memory limit still says 128M.

In that case, raise the PHP limit itself. Pick the option your host supports.

**cPanel:** go to **Software → MultiPHP INI Editor**, choose your domain, set `memory_limit` to `256M` and save.

**php.ini or .user.ini:** on many hosts you can create or edit a file in your site's root folder:

```ini
memory_limit = 256M
```

Use `php.ini` if your host reads it, or `.user.ini` on PHP-FPM setups. Changes to `.user.ini` can take a few minutes to apply, because PHP caches it.

**Managed hosts** such as WP Engine, Kinsta or SiteGround often control this from their own dashboard or support team. If nothing you change makes a difference, ask them. It is a quick request.

After any change, check **Tools → Site Health → Info → Server** again to confirm the new value.

## Step 4: Get the site back if you cannot log in

If the error stops the whole site, you need to switch off the code that causes it:

1. Read the file path in the error. `wp-content/plugins/some-plugin/` means that plugin.
2. Rename the plugin folder over SFTP, for example to `some-plugin-off`. WordPress turns off a plugin when its folder is missing.
3. If the path points to `wp-content/themes/`, rename the theme folder so WordPress falls back to a default theme.

If you only see a blank page and no error at all, my guide to the [WordPress white screen of death](/blog/wordpress-white-screen-of-death/) shows how to get the message out of hiding.

## Step 5: Find the real cause

This is the part most guides skip. Raising the limit often hides the symptom. If a plugin tries to load your whole database into memory, it will hit 256 MB next month, then 512 MB the month after.

Turn on the debug log so you can see every memory error, not just the one you happened to catch. Add these to `wp-config.php`:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

Reproduce the problem, then open `wp-content/debug.log`. Look at the file path in each "Allowed memory size" line, and at **what you were doing** when it happened. These are the causes I see most often.

### A plugin importing or exporting data

Import, export, backup and migration plugins often try to load everything at once. A CSV export of 50,000 orders built in one go will run out of memory. Good plugins work in batches. Check the plugin's settings for a batch size, or run the job with WP-CLI if the plugin supports it, because the command line often has a higher limit.

### Processing very large image uploads

Resizing a huge photo straight from a phone or camera uses a lot of memory, because the image is unpacked in memory first. If the error happens on upload and the path points to image functions or an image optimisation plugin, resize photos before you upload them, or raise `WP_MAX_MEMORY_LIMIT`.

### A query that loads every post

Custom code that uses `posts_per_page => -1` loads every matching post into memory at once:

```php
// Loads every product into memory. Fine with 50, fatal with 50,000.
$all = new WP_Query( [
	'post_type'      => 'product',
	'posts_per_page' => -1,
] );
```

Load in batches instead, and only load what you need:

```php
$page = 1;

do {
	$query = new WP_Query( [
		'post_type'      => 'product',
		'posts_per_page' => 200,
		'paged'          => $page,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	] );

	foreach ( $query->posts as $post_id ) {
		// ...work with one ID at a time.
	}

	$page++;
} while ( count( $query->posts ) === 200 );
```

If the path points to your theme or a custom plugin, search it for `posts_per_page' => -1` and `numberposts' => -1`.

### A loop that never ends

Infinite recursion is a classic. A function hooked to `save_post` calls `wp_update_post()`, which fires `save_post` again, which calls `wp_update_post()` again. Memory climbs until PHP stops it. If the same file and line appear every time, and the error happens on save, look for this pattern. Remove the hook before you update the post, then add it back.

### WooCommerce reports and large stores

Reports, analytics and order exports on stores with many orders can need a lot of memory. If the error happens on WooCommerce admin screens, look at which report you were opening and whether a background job in **Tools → Scheduled Actions** is stuck.

## Only in wp-admin, or on the front end too?

Where the error happens is a good clue.

- **Only in wp-admin:** usually a plugin settings screen, a report, an import or the editor. Raise `WP_MAX_MEMORY_LIMIT`, then look at what that screen does. Heavy dashboards also make the admin slow in general, which I cover in [WordPress admin slow](/blog/wordpress-admin-slow/).
- **On the front end:** this is more serious, because visitors see it. Look for a theme template, a shortcode or a widget that runs a large query. Front-end pages should rarely need more than 128 MB to 256 MB.
- **Only during cron or on a schedule:** a background job such as a backup, sync or import. Check the time in the debug log against your scheduled tasks.

If the error comes and goes with no clear pattern, it might show as a [500 internal server error](/blog/wordpress-500-internal-server-error/) instead, so check that guide too.

## Checklist

- [ ] Convert the bytes in the error to MB so you know the current limit
- [ ] Check the limits in Tools → Site Health → Info
- [ ] Add `WP_MEMORY_LIMIT` and `WP_MAX_MEMORY_LIMIT` to `wp-config.php`
- [ ] Raise `memory_limit` in php.ini, .user.ini or your host panel if needed
- [ ] Turn on the debug log and read the file path in every memory error
- [ ] Fix the cause: batch imports, smaller images, paged queries, no recursion
- [ ] Turn debug logging off again when you are done

When you are finished, set `WP_DEBUG` back to `false`. The log file can grow large and should not stay public. For other fatal errors, see [fixing "There has been a critical error on this website"](/blog/there-has-been-a-critical-error-wordpress/).

## When to get expert help

Raising the limit is a five-minute job. Get help when:

- The error comes back after you have raised the limit.
- The file path points to custom code or a theme you did not write.
- The error happens on the front end or at checkout, where it costs you sales.
- You do not have safe SFTP, staging or backup access to test changes.

## Need help?

A memory error that keeps coming back means something is wrong in the code, not just in the settings. I trace it to the exact plugin, query or loop, fix it properly, and tell you what I changed and why. If your site is down or throwing this error right now, [hire me to fix it](/hire/).
