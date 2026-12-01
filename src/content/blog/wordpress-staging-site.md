---
title: "How to Create a WordPress Staging Site (and Push Changes Safely)"
description: "How to create a WordPress staging site: host one-click staging, plugins, a manual copy or a local setup, plus the protections staging needs and how to push changes."
date: 2026-12-24
category: Development
tags: [wordpress staging site, staging, wp-cli, search-replace, woocommerce, development workflow]
faq:
  - q: "How do I create a WordPress staging site?"
    a: "The easiest way is your host's one-click staging tool, if it has one. If not, use a staging plugin such as WP Staging or Duplicator, or copy the site by hand to a subdomain: copy the files, export and import the database, update wp-config.php and run wp search-replace to change the URLs. Then protect the copy with a password and stop it sending emails."
  - q: "Is a staging site bad for SEO?"
    a: "Only if search engines can find and index it, which can create duplicate content. Put the whole staging site behind HTTP basic auth or a password, and also tick Discourage search engines in Settings → Reading. The setting alone is only a request, so the password is what really keeps it private."
  - q: "Can I push a staging site to live?"
    a: "You can push code safely: themes, plugins and configuration, ideally through Git. Be careful with the database. Live keeps changing while you work, so overwriting the live database with staging can delete new posts, comments, orders and customers. On stores, push code and repeat settings changes on live by hand."
  - q: "Does a staging site send emails to real customers?"
    a: "It can. A staging copy has real customer and user data, so password resets, order emails and newsletters may go out from it. Install a mail-catching plugin, use an SMTP sandbox, or block wp_mail on staging before you do anything else."
  - q: "What is WP_ENVIRONMENT_TYPE?"
    a: "It is a wp-config.php constant, added in WordPress 5.5, that tells WordPress and plugins which environment they are running in: local, development, staging or production. Code can read it with wp_get_environment_type() and behave differently on staging, for example by blocking emails or turning off tracking."
---

**Quick answer:** a **WordPress staging site** is a private copy of your live site where you test updates, PHP upgrades and redesigns before real visitors see them. To create one, use your host's one-click staging if it has it, a staging plugin, a manual copy to a subdomain, or a local copy on your own computer. Then lock it down: password-protect it, stop it sending emails, put payments in test mode and turn off anything that talks to outside services. Push code back to live, not the whole database.

An update clicked on live is a gamble with real visitors watching. A staging site turns that gamble into a test you can throw away. This guide covers **how to create a WordPress staging site** four ways, the protections people forget, and how to move changes back without losing data.

## What a staging site is for

Staging is a copy of production that nobody outside your team can see. Use it whenever a change could break something:

- **Plugin, theme and core updates.** Especially major versions, page builders and WooCommerce.
- **PHP upgrades.** Switch staging to the new PHP version first and watch for errors. My guide to [upgrading WordPress to PHP 8](/blog/upgrade-wordpress-php-8/) walks through that.
- **Redesigns and new features.** Build and review them with real content before launch.
- **Debugging.** Turn on `WP_DEBUG`, install Query Monitor and poke around without slowing down or exposing the live site.

A staging site is only useful if it is close to live. Same PHP version, same plugins, recent data. A staging copy that is six months old tells you very little.

## Option 1: Your host's one-click staging

Many managed WordPress hosts include a staging tool in their dashboard. You click a button, it copies files and database to a staging URL, and some hosts can push changes back. This is the easiest route when it exists.

Things to check, because they vary by host and by plan:

- Whether staging is password-protected by default.
- Whether the push to live sends files only, the database only, or selected tables.
- Whether it copies the whole uploads folder, which matters on large sites.

Read your host's documentation before you rely on the push button. Hosts change these tools often.

## Option 2: A staging plugin

If your host has no staging, a plugin can create one. **WP Staging** creates a copy in a subfolder of your site. **Duplicator** packages the site so you can install it somewhere else, such as a subdomain. Other backup and migration plugins offer similar features.

The free versions usually cover creating a copy. Pushing changes back to live, scheduled clones and larger sites are often paid features, and the details change between versions. Check what the current free version does before you plan around it.

Plugin staging is fine for small and medium sites. On very large sites it can hit PHP time or memory limits, and then a manual copy is more reliable.

## Option 3: A manual staging site on a subdomain

This is the route I trust most, because I control every step. You need SSH and WP-CLI on the server. If the steps look familiar, it is the same process as [moving WordPress to a new host](/blog/move-wordpress-to-new-host/), just to a different address.

1. **Create the subdomain**, such as `staging.example.com`, with its own folder and an SSL certificate.
2. **Create a new, empty database** and a database user for it. Never point staging at the live database.
3. **Copy the files** from live to the staging folder:

```bash
rsync -a --exclude='wp-content/cache' /var/www/example.com/ /var/www/staging.example.com/
```

4. **Copy the database:**

```bash
cd /var/www/example.com
wp db export /tmp/live.sql
cd /var/www/staging.example.com
```

5. **Update `wp-config.php` on staging** with the new database details:

```php
define( 'DB_NAME', 'staging_db' );
define( 'DB_USER', 'staging_user' );
define( 'DB_PASSWORD', 'a-strong-password' );
define( 'DB_HOST', 'localhost' );
```

6. **Import the database and replace the URLs.** Always run a dry run first and read the counts:

```bash
wp db import /tmp/live.sql
wp search-replace 'https://example.com' 'https://staging.example.com' --all-tables --dry-run
wp search-replace 'https://example.com' 'https://staging.example.com' --all-tables
wp cache flush
rm /tmp/live.sql
```

Use `wp search-replace`, not a text editor on the SQL file. WordPress stores some settings as serialized PHP data, and a plain find and replace breaks it. WP-CLI handles serialized data safely.

7. **Log in to staging** and check a few pages, the admin and the permalinks. If pages 404, save **Settings → Permalinks** once.

## Option 4: A local staging copy

For development work, a copy on your own computer is often better than a server. It is fast, free and private by default. Popular tools include **LocalWP**, **DDEV** and **wp-env** from the WordPress project. I use Docker for local environments. Each tool works differently, so follow its current documentation for importing a site.

A local copy is great for building features. It is less good for final testing, because your laptop is not the live server. Before a big change, test on a server-based staging copy with the same PHP version and server setup as live.

## Must-do protections on any staging site

A staging copy contains real customers, real API keys and real scheduled jobs. If you skip this section, staging can email your customers, charge cards or end up in Google.

### Block search engines properly

Go to **Settings → Reading** and tick **Discourage search engines from indexing this site**. That adds a noindex instruction, but it is only a request. If a link to staging leaks, pages can still be found.

The real fix is a password on the whole site. With Apache, HTTP basic auth in `.htaccess` looks like this:

```apache
AuthType Basic
AuthName "Staging"
AuthUserFile /home/user/.htpasswd
Require valid-user
```

Create the password file with `htpasswd -c /home/user/.htpasswd yourname`, and keep it outside the web root. On Nginx, use `auth_basic` and `auth_basic_user_file`. Many hosts have a password-protect option in their panel. Basic auth can make Site Health report loopback errors, which is expected on a protected staging site.

### Tell WordPress it is staging

Add this to `wp-config.php` on the staging copy only:

```php
define( 'WP_ENVIRONMENT_TYPE', 'staging' );
```

WordPress and some plugins read this through `wp_get_environment_type()` and change their behaviour. Your own code can use it too, which makes the next step easy.

### Stop outgoing emails

Staging has your real users and customers. Password resets, order emails and form notifications can go out from it. Use a mail-catching plugin that logs emails instead of sending them, or route mail to an SMTP sandbox service. You can also block `wp_mail()` with a small must-use plugin, saved as `wp-content/mu-plugins/staging-no-mail.php`:

```php
<?php
// Block all wp_mail() calls on non-production environments.
add_filter( 'pre_wp_mail', function ( $return ) {
	if ( 'production' !== wp_get_environment_type() ) {
		return false;
	}
	return $return;
} );
```

This only catches mail sent through `wp_mail()`. Plugins that send through an email provider's API directly, such as some newsletter tools, need their own sending turned off or their keys removed.

### Payments, subscriptions, webhooks and cron

On a WooCommerce store this matters most:

- **Payment gateways:** switch every gateway to test or sandbox mode, with test keys.
- **WooCommerce Subscriptions:** it has its own duplicate site detection that should stop automatic renewal payments when the URL changes. Check that it shows its staging notice, and do not turn live mode back on.
- **Webhooks:** pause or delete them in **WooCommerce → Settings → Advanced → Webhooks**, so staging does not send fake orders to your CRM or fulfilment service.
- **Scheduled jobs:** anything that syncs stock, posts to social media or calls an external API can run from staging too. Disable those plugins, swap their keys for test keys, or add `define( 'DISABLE_WP_CRON', true );` while you test.

### Analytics off

Remove or disable your analytics and tag manager code on staging, so test visits do not pollute your reports or fire conversion events.

## Pushing changes from staging to live

This is where most staging mistakes happen. Split changes into two kinds.

**Code** is themes, plugins, mu-plugins and configuration. Code should move from staging to live, ideally through Git. On the sites I work on, theme and plugin code lives in a Git repository and is deployed by a pipeline, so staging and live run the same tested commit. Without Git, copy only the changed theme or plugin folders, not the whole site.

**Content and data** are posts, pages, comments, users, orders and customers. These are created on live, every day. They should stay on live.

That is why you should **never overwrite the live database with staging blindly**. On a store, every order and customer created while you were testing would disappear. On a blog, new posts and comments would go. Even on a quiet brochure site, form entries can be lost.

A safer merge strategy:

1. Push the code through Git or by copying the changed folders.
2. Write down every settings change you made in the admin on staging, and repeat it on live by hand. Settings that live in code, such as `theme.json` or ACF field groups saved as JSON, travel with the code instead.
3. For new pages built on staging, copy them with export and import tools or rebuild them on live.
4. If you truly need a database push, do it on a quiet site in a short content freeze, with a fresh backup of live first.

## A workflow checklist for updates

- Refresh staging from live, so the data is recent.
- Confirm staging is password-protected, emails are blocked and payments are in test mode.
- Take a backup of live before you start.
- Run the updates on staging, one plugin at a time for anything major.
- Test the key journeys: home page, forms, search, login, cart and checkout.
- Check the PHP error log and the browser console.
- Apply the same updates to live, or deploy the tested code.
- Test the same journeys on live, and keep the backup until you are sure.

If an update does break live, my guide on [what to do when a plugin update breaks your site](/blog/wordpress-plugin-update-broke-site/) walks through recovery. For the routine around all this, see my [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/).

## Need help?

Creating a WordPress staging site for a simple blog is a short job. It gets harder on stores, membership sites and large sites, where one wrong database push loses orders, or one forgotten email setting messages real customers. I set up staging with proper protections and a Git-based deploy, so updates are tested before they reach live. See my [WordPress support service](/hire/#wp-support), my [WooCommerce service](/hire/#woocommerce-custom) for stores, or [tell me about your site](/hire/) and I will suggest the simplest safe setup.
