---
title: "How to Upgrade WordPress to PHP 8 Safely (Step by Step)"
description: "How to upgrade WordPress to PHP 8 safely: check your version, back up, test on staging, scan for incompatible code, fix common errors and roll back if needed."
date: 2026-12-06
category: Troubleshooting
tags: [php 8, update php version wordpress, php upgrade, staging, wordpress maintenance, php]
faq:
  - q: "How do I check which PHP version my WordPress site uses?"
    a: "In the WordPress admin, go to Tools → Site Health, open the Info tab and expand the Server section. The PHP version is listed there. Your hosting control panel shows it too."
  - q: "Is it safe to update the PHP version in WordPress?"
    a: "Yes, if you do it in the right order: full backup, staging copy, update WordPress, plugins and theme, scan for incompatible code, switch PHP on staging and test the important pages first. Switching the live site without testing is where things break."
  - q: "Will upgrading to PHP 8 break my WordPress site?"
    a: "WordPress core runs on PHP 8, and so do most maintained plugins and themes. Breakages usually come from old or abandoned plugins, old themes and custom code that use removed functions such as create_function() or each(), or that count non-countable values."
  - q: "Why should I upgrade from PHP 7.4?"
    a: "PHP 7.4 stopped getting security fixes in November 2022, so any new PHP vulnerability stays open on your server. Newer PHP versions are also usually faster, and more plugins now require PHP 8."
  - q: "How do I roll back if the PHP upgrade breaks my site?"
    a: "Switch the PHP version back in your hosting control panel. That takes effect within a minute or two and restores most sites straight away. If plugins changed the database after the switch, restore the backup you took before the upgrade."
---

**Quick answer:** to upgrade WordPress to PHP 8 safely, check your current PHP version in **Tools → Site Health → Info → Server**, take a full backup, make a staging copy, update WordPress, plugins and theme, scan the code for PHP 8 problems, then switch PHP on **staging** first. Test login, forms and checkout, read the debug log, fix what breaks, and only then switch the live site in a quiet hour. Switching back is one click if something goes wrong.

Most sites move to PHP 8 without drama. The ones that break almost always have an old plugin, an old theme or custom code that nobody has touched for years. This guide is the order I follow on client sites, so you find those problems on a copy instead of on your live site.

## Why update the PHP version of WordPress

- **Security.** Every PHP version gets security fixes for a limited time. PHP 7.4 stopped getting them in November 2022. An unsupported PHP version is a real risk, not a cosmetic one.
- **Speed.** Newer PHP versions are generally faster at running WordPress, so pages build quicker before caching even helps.
- **Compatibility.** More and more plugins and themes now require PHP 8. Staying on 7.x means you eventually cannot update them, which is its own security problem.

Aim for a PHP version that is still in active or security support. The php.net "Supported Versions" page lists the dates, and WordPress lists its recommended version on its requirements page.

## Step 1: Check your current PHP version

In the WordPress admin go to **Tools → Site Health**, open the **Info** tab, and expand **Server**. Look for **PHP version**.

Your hosting control panel (cPanel, Plesk or your host's own dashboard) shows the same, and it is where you will change it later. If you have WP-CLI, `wp --info` also prints the PHP version used on the command line, which can differ from the web server's version.

## Step 2: Take a full backup

Back up **files and database**, and store a copy off the server. Do not rely only on a backup kept on the same hosting account. Check the backup actually contains your `wp-content` folder and a database export before you go on.

## Step 3: Make a staging copy

Most good hosts offer one-click staging. If yours does not, a backup plugin can clone the site to a subdomain. Make sure the staging copy:

- has its own database,
- is blocked from search engines,
- does not send real emails or take real payments (put payment gateways in test mode).

Everything from here happens on staging.

## Step 4: Update core, plugins and themes first

On staging, update WordPress core, then every plugin and theme. Many PHP 8 fixes are already in the latest versions, so this step alone solves most problems.

While you are there, list plugins that have **not been updated in two years or more**. Those are the most likely to break, and also a security risk. Plan to replace them.

## Step 5: Scan the code for PHP 8 problems

A compatibility scan finds removed functions and syntax problems before you switch. I use **PHPCompatibilityWP**, a ruleset for **PHP_CodeSniffer** that knows which functions WordPress provides itself. On a copy of the site, with Composer installed:

```bash
composer config allow-plugins.dealerdirect/phpcodesniffer-composer-installer true
composer require --dev dealerdirect/phpcodesniffer-composer-installer phpcompatibility/phpcompatibility-wp:"*"
```

Then scan your plugins and themes against PHP 8.0 and newer:

```bash
vendor/bin/phpcs -p wp-content/plugins wp-content/themes \
  --standard=PHPCompatibilityWP \
  --extensions=php \
  --runtime-set testVersion 8.0-
```

Run it from the site root of the staging copy, or a local copy, not on the live server. The report lists each file and line, with errors (will break) and warnings (deprecated, will break later).

Treat the scan as a guide, not a guarantee. The current stable release of PHPCompatibility has full checks only up to PHP 7.4. It still flags functions like `create_function()` and `each()`, which were deprecated before PHP 8 and then removed, but many changes that are new in PHP 8 are only covered by the newer 10.x versions. The scan also reads code without running it, so it cannot catch every problem, especially type errors that depend on real data. That is why the next steps matter.

## Step 6: Turn on the debug log on staging

Add these lines to `wp-config.php` on staging, above "That's all, stop editing":

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

Errors and warnings now go to `wp-content/debug.log` instead of the screen.

## Step 7: Switch PHP on staging and click through

Change the PHP version for the **staging site only** in your hosting panel. Then test the paths that make you money, not just the home page:

1. Log in and out, and reset a password.
2. Submit every important form (contact, quote, booking).
3. Add to cart and complete a test checkout, including emails sent.
4. Open a few post types, archives and search results.
5. In wp-admin, edit a post, save settings in your main plugins, and open the page builder if you use one.
6. Run anything scheduled: imports, syncs, membership renewals.

## Step 8: Read the log and fix what breaks

Open `wp-content/debug.log`. The file path in each message tells you which plugin or theme is the cause. These are the PHP 8 breakages I see most:

- **Removed functions.** `create_function()`, `each()`, `money_format()` and `get_magic_quotes_gpc()` were removed in PHP 8.0 and now cause a fatal error. See [fixing "Call to undefined function create_function()"](/blog/call-to-undefined-function-create-function-wordpress/) for how to rewrite the most common one.
- **Stricter type errors.** Many built-in functions now throw a `TypeError` when given the wrong type, instead of a warning. For example, `count()` on something that is not an array or countable object:

```php
// Before: a warning on PHP 7, a fatal TypeError on PHP 8.
$total = count( $maybe_null );

// After.
$total = is_countable( $maybe_null ) ? count( $maybe_null ) : 0;
```

- **String and number comparison changes.** In PHP 8, comparing a number with a non-numeric string compares them as strings. `0 == 'abc'` was `true` in PHP 7 and is `false` in PHP 8. Old checks that relied on the loose behaviour can quietly change result.
- **Required parameter after an optional one.** A function such as `function my_fn( $a = [], $b )` triggers a deprecation notice in PHP 8.0. It still runs, but fix it by reordering the parameters or removing the default.
- **Later deprecations.** On PHP 8.1 and newer you may see notices about passing `null` to built-in functions that expect a string, and on 8.2 about creating dynamic properties. These do not break the site today, but they show which code needs work.

For each problem: update the plugin or theme if a fix exists, replace it if it is abandoned, or rewrite your own code. If a fatal error leaves you with the white error screen, my guide to [fixing "There has been a critical error on this website"](/blog/there-has-been-a-critical-error-wordpress/) shows how to get back in.

Repeat steps 7 and 8 until the log stays quiet during your tests.

## Step 9: Go live in a quiet hour

When staging is clean:

1. Take a **fresh backup** of the live site.
2. Apply the same plugin and theme updates and code fixes to live.
3. Pick your lowest-traffic hour, and avoid running sales or campaigns.
4. Switch PHP on the live site in the hosting panel.
5. Clear page and object caches, then repeat the key tests from step 7.
6. Watch the host's PHP error log for the next day or two.

Keep `WP_DEBUG_DISPLAY` set to `false` on the live site, so errors never show to visitors.

## How to roll back

If something breaks on live that you did not catch on staging:

1. **Switch the PHP version back** in the hosting panel. This usually takes effect within a minute or two and restores most sites.
2. If a plugin changed the database after the switch, or you deployed code changes, **restore the backup** from step 9.
3. Note the error from the log, reproduce it on staging, fix it, and try again.

Rolling back is a temporary step. Plan the fix quickly, because the old PHP version is still unsupported.

## Checklist to upgrade WordPress to PHP 8 safely

- [ ] Checked the current PHP version in Site Health
- [ ] Full backup stored off the server
- [ ] Staging copy with emails and payments in test mode
- [ ] Core, plugins and theme updated on staging
- [ ] PHPCompatibilityWP scan run and errors fixed
- [ ] Debug log on, key flows tested, log read and clean
- [ ] Fresh backup, then live switch in a quiet hour
- [ ] Rollback plan ready

## Need help?

If your site has old custom code, a busy WooCommerce store, or a host warning that PHP 7.4 is being switched off, I can do the upgrade for you. I do it on a staging copy first, fix or replace what breaks, test checkout, forms and logins, and only then switch the live site, with a fixed price agreed in writing before work starts. [Hire me for your PHP 8 upgrade](/hire/), or book a free call to talk it through.
