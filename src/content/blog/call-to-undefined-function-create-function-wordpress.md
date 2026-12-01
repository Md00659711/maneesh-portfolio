---
title: "Fix \"Call to Undefined Function create_function()\" in WordPress (PHP 8)"
seoTitle: "Fix create_function() Undefined Error in WordPress (PHP 8)"
description: "PHP fatal error: Uncaught Error: Call to undefined function create_function()? Here is why it happens after a PHP 8 upgrade and how to fix it safely."
date: 2026-11-30
category: Troubleshooting
tags: [create_function, php 8, php fatal error, wordpress errors, critical error, php]
faq:
  - q: "Why does create_function() not exist any more?"
    a: "create_function() was deprecated in PHP 7.2 and removed completely in PHP 8.0. Any plugin or theme that still calls it crashes as soon as your host runs PHP 8 or newer."
  - q: "Is WordPress itself causing the error?"
    a: "No. WordPress core stopped using create_function() years ago. The error almost always comes from an old plugin, an old theme, or custom code in functions.php. The file path in the error message tells you which one."
  - q: "Can I just switch back to PHP 7.4?"
    a: "Only as a short emergency step to get the site back online. PHP 7.4 stopped getting security fixes in November 2022, so staying on it leaves the site exposed. Fix or replace the code, then move back to PHP 8."
  - q: "What do I replace create_function() with?"
    a: "An anonymous function (a closure). create_function('$a', 'return $a * 2;') becomes function ( $a ) { return $a * 2; }. If the old code glued an outside variable into the string, pass it in with use ( $variable )."
  - q: "Will editing the plugin fix it for good?"
    a: "Only until the plugin updates and overwrites your change. If the plugin is abandoned, replace it. If it is maintained, update it or report the bug to the author. Fix your own theme in a child theme so updates do not undo it."
---

Your host upgraded PHP, or you clicked "Update PHP" in the control panel, and now the site shows **"There has been a critical error on this website"**. The error log says something like this:

```text
PHP Fatal error: Uncaught Error: Call to undefined function create_function()
in /home/site/public_html/wp-content/plugins/old-widget-plugin/widget.php:42
```

Your content is safe. This is one of the easiest fatal errors to fix, because the message tells you exactly which file is broken. Here is what it means and how to fix it properly.

## Why this happens

`create_function()` was an old PHP way to build a small function from a string. It was slow, hard to read and a security risk, because the string was run like `eval()`.

- **PHP 7.2** marked it as deprecated. Sites still worked, with a warning in the log.
- **PHP 8.0** removed it completely. Any code that calls it now stops the page with a fatal error.

WordPress core has not used it for years, so the problem is always third-party code: an **old plugin**, an **old theme**, or a snippet someone pasted into **functions.php** years ago.

## Step 1: Find the file that is broken

The error message includes the full path. Read the part after `wp-content/`:

- `wp-content/plugins/some-plugin/...`: the plugin called `some-plugin` is the cause.
- `wp-content/themes/your-theme/...`: your theme (or its `functions.php`) is the cause.
- `wp-content/mu-plugins/...`: a "must use" plugin, often added by a developer or host.

If you only see the white "critical error" screen, find the message in one of these places:

1. **The recovery email.** WordPress sends an email to the admin address with the error and a special login link that pauses the broken plugin.
2. **Your host's PHP error log** in cPanel, Plesk or the host's dashboard.
3. **The WordPress debug log.** Add these lines to `wp-config.php` above "That's all, stop editing", reload the page, then open `wp-content/debug.log`:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

To check the whole site for other places with the same problem, search every file over SSH:

```bash
grep -rn "create_function" wp-content/plugins wp-content/themes wp-content/mu-plugins
```

If the search finds it in more than one place, fix all of them now. Otherwise the next page you open will crash in the same way.

## Step 2: Get the site back online

Pick the fastest option you can do safely:

- **Use the recovery link** from the email to log in, then deactivate the plugin or switch theme.
- **Rename the plugin folder** over FTP or your host's file manager, for example `old-widget-plugin` to `old-widget-plugin-off`. WordPress turns off a plugin when it cannot find its folder.
- **Use WP-CLI** if you have SSH access: `wp plugin deactivate old-widget-plugin --skip-plugins`
- **Switch PHP to 7.4 temporarily** in your hosting panel. This works, but treat it as a short-term emergency fix only. PHP 7.4 has had no security updates since November 2022.

## Step 3: Fix it properly

You have three options, from best to last resort.

### Option A: Update or replace the plugin or theme

Check for an update first. Most maintained plugins fixed this years ago. If the plugin has not been updated in several years, that is a bigger warning sign than this one error. Abandoned code often has security holes too. Look for a maintained alternative that does the same job.

### Option B: Rewrite the code with a closure

If the code is yours (your theme, a child theme or a custom plugin), replace `create_function()` with an anonymous function. These are the three patterns I see most often.

**1. Registering a widget.** This line appears in a lot of older themes and plugins:

```php
// Before: crashes on PHP 8.
add_action( 'widgets_init', create_function( '', 'return register_widget("My_Widget");' ) );

// After.
add_action( 'widgets_init', function () {
	register_widget( 'My_Widget' );
} );
```

**2. A function with arguments.** The first string lists the arguments and the second string is the body:

```php
// Before.
$double = create_function( '$n', 'return $n * 2;' );

// After.
$double = function ( $n ) {
	return $n * 2;
};
```

**3. An outside variable glued into the string.** This is the one people get wrong. The old code joined a variable into the string. A closure needs `use` to see it:

```php
// Before.
$min_price = 10;
$filter    = create_function( '$product', 'return $product->price >= ' . $min_price . ';' );

// After.
$min_price = 10;
$filter    = function ( $product ) use ( $min_price ) {
	return $product->price >= $min_price;
};
```

Closures need PHP 5.3 or newer, which every WordPress host has run for many years, so this change is safe.

### Option C: Patch someone else's plugin (last resort)

You can apply the same change inside a third-party plugin to get through the day. Remember that the next plugin update will overwrite it. Keep a note of the change, tell the plugin author, and plan to replace the plugin.

## Other PHP 8 errors that often show up at the same time

Old code that uses `create_function()` usually uses other removed functions too. If you fix this error and a new one appears, look for:

- `each()`, removed in PHP 8.0. Replace it with a `foreach` loop.
- `get_magic_quotes_gpc()`, removed in PHP 8.0. Delete the check, because magic quotes no longer exist.
- `money_format()`, removed in PHP 8.0. Use `number_format()` or `NumberFormatter`.
- Code that counts things which are not arrays, for example `count( null )`, which now throws a `TypeError`.

Fix each one the same way: read the file path, then update, replace or rewrite the code.

## Prevent it next time

1. **Test PHP upgrades on staging first.** Most hosts let you clone the site and change the PHP version on the copy.
2. **Run a compatibility scan.** Tools like PHPCompatibility for PHP_CodeSniffer list removed functions before you upgrade.
3. **Remove plugins that nobody maintains.** If a plugin has not been updated in two years or more, plan to replace it.

If you see the generic message but not this exact error, my guide to [fixing "There has been a critical error on this website"](/blog/there-has-been-a-critical-error-wordpress/) covers the other common causes. And if your site is down right now and you would rather not edit PHP yourself, book a free call. This fix usually takes me under an hour.
