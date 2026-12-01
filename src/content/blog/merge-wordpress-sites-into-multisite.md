---
title: "How to Merge WordPress Sites into Multisite (Without Losing SEO)"
description: "How to merge WordPress sites into Multisite: when it fits, network setup, domain mapping, migration methods, serialized data, users and 301 redirects."
date: 2026-12-01
category: Development
tags: [wordpress multisite, multisite migration, wp-cli, search-replace, domain mapping, seo]
faq:
  - q: "Can I merge existing WordPress sites into one Multisite network?"
    a: "Yes. You enable Multisite on one install (or a fresh one), create an empty subsite for each existing site, then move each site's content, media and settings into its subsite. Small sites can use the WordPress Importer. Larger ones need a migration tool or a careful database import."
  - q: "Will moving a site into Multisite hurt SEO?"
    a: "Not if you plan it. Keep the same domain with domain mapping where you can. If URLs change, add a 301 redirect from every old URL to its new one, update canonicals and sitemaps, and watch Search Console for a few weeks."
  - q: "Can each site in a WordPress Multisite have its own domain?"
    a: "Yes. Domain mapping is built into WordPress core since version 4.5. You set the subsite's address to the full domain in Network Admin, point the domain's DNS at the server and add an SSL certificate for it."
  - q: "Why can't I just use find and replace in SQL to change URLs?"
    a: "WordPress stores many settings as serialized PHP data, which records the length of each string. Changing a URL with raw SQL changes the length without updating that count, and the data breaks. Use wp search-replace, which handles serialized data safely."
  - q: "What happens to users when sites are merged into Multisite?"
    a: "A network has one shared users table. Each person gets one account, which can be added to any number of sites with a different role on each. If the same email exists on two old sites, those accounts must be merged and post authors reassigned."
---

**Quick answer:** to merge WordPress sites into Multisite, set up one Multisite network, create an empty subsite for each existing site, then move each site's content, media, users and settings into its subsite. Use the WordPress Importer for small sites, and WP-CLI or a dedicated migration tool for larger ones. Fix URLs with `wp search-replace`, never raw SQL, and keep your rankings with domain mapping or 301 redirects.

A **WordPress Multisite migration** is a project, not a plugin click. Done well, you go from five separate installs with five sets of updates to one network you manage in one place. Done badly, you get broken settings, missing images and lost traffic.

I work on Multisite every day. One network I build for, [CasinoBee](/projects/casinobee/), runs 12 country and language sites from one codebase. Here is how I approach moving existing sites into a network.

## When Multisite fits, and when it does not

Multisite is a good fit when the sites are **related** and managed by **one team**:

- Brands or product lines from the same company.
- Regions or countries, such as `/uk/`, `/de/` and `/au/`.
- Language versions that share a design.
- Franchise or location sites built on the same template.

In these cases, sharing one theme, one set of plugins and one user base saves a lot of work. A fix ships to every site at once.

Multisite is a poor fit when:

- **The sites are unrelated.** Different clients or businesses should not share a database, admin and update schedule.
- **The sites need very different plugins.** Every plugin is installed for the whole network. Twenty plugins that only one site uses make the network heavier and riskier.
- **One site needs its own server.** A very busy shop or a site with special compliance needs may be better on its own host.
- **A plugin you rely on does not support Multisite.** Check this before you start, especially for WooCommerce extensions, membership and backup plugins.

If one problem in the network can take every site down, that is the trade-off. Decide whether the shared management is worth it.

## Step 1: Enable Multisite

Work on a staging server, with full backups of every site. You can convert one of the existing sites (usually the main brand) or start a fresh install.

1. Deactivate all plugins.
2. Add this to `wp-config.php`, above the line that says "That's all, stop editing!":

```php
define( 'WP_ALLOW_MULTISITE', true );
```

3. Go to **Tools → Network Setup**, choose subdomains or subdirectories, and click Install.
4. WordPress then gives you code for `wp-config.php` and `.htaccess`. Copy it exactly. The `wp-config.php` part looks like this:

```php
define( 'MULTISITE', true );
define( 'SUBDOMAIN_INSTALL', false );
define( 'DOMAIN_CURRENT_SITE', 'example.com' );
define( 'PATH_CURRENT_SITE', '/' );
define( 'SITE_ID_CURRENT_SITE', 1 );
define( 'BLOG_ID_CURRENT_SITE', 1 );
```

The `.htaccess` rules replace the normal WordPress block. For a subdirectory network on Apache they look like this:

```apache
RewriteEngine On
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteBase /
RewriteRule ^index\.php$ - [L]

# add a trailing slash to /wp-admin
RewriteRule ^([_0-9a-zA-Z-]+/)?wp-admin$ $1wp-admin/ [R=301,L]

RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteRule ^([_0-9a-zA-Z-]+/)?(wp-(content|admin|includes).*) $2 [L]
RewriteRule ^([_0-9a-zA-Z-]+/)?(.*\.php)$ $2 [L]
RewriteRule . index.php [L]
```

On Nginx you need equivalent rules in the server config instead. If you prefer the command line, `wp core multisite-convert` does the same conversion (add `--subdomains` for a subdomain network).

5. Log in again. You now have **My Sites → Network Admin**.

Note: WordPress does not offer subdirectories when converting a site that is more than a month old, because the new site paths could clash with existing permalinks. You can work around it, but that is a sign to think about the URL plan first.

## Step 2: Choose subdomains, subdirectories or mapped domains

- **Subdirectories** (`example.com/uk/`): one domain, one SSL certificate, and authority is shared across sites. Good for regions and languages.
- **Subdomains** (`uk.example.com`): needs wildcard DNS and a wildcard certificate.
- **Mapped domains** (`brand-two.com`): each subsite keeps its own domain. Domain mapping has been built into core since WordPress 4.5. In **Network Admin → Sites → Edit**, set the site address to the full domain, point that domain's DNS at the server and add SSL for it.

When you merge sites that already rank on their own domains, **mapping them to their current domains** is usually the safest choice for SEO. Nothing changes for visitors or Google except the server behind it.

## Step 3: Move each site into its subsite

Create an empty subsite first. Note its ID: it is shown in **Network Admin → Sites**. Then choose a method.

**WordPress Importer (small, simple sites).** On the old site, use **Tools → Export → All content**. On the new subsite, install the WordPress Importer and import the file. It maps authors and can download media. It does not move theme settings, widgets or most plugin settings, so those are set up again by hand.

**WP Migrate (originally by Delicious Brains).** The paid version has multisite tools that can import a single site into a subsite of a network, including the media files. It handles the table prefixes and URL changes for you. This is my usual choice for mid-sized sites.

**10up's MU-Migration (WP-CLI).** A WP-CLI package built for moving single sites into a network and back. You export a site to a zip on the source and import it on the network:

```bash
wp package install 10up/mu-migration
wp mu-migration export all site.zip           # on the old site
wp mu-migration import all site.zip --new_url=https://brand-two.com  # on the network
```

Check that it works with your WordPress and PHP versions on staging first.

**Manual table import (large or unusual sites).** Subsite tables use the prefix `wp_N_`, where N is the site ID: `wp_3_posts`, `wp_3_options` and so on. You export the old site's content tables, rename the prefix to match the subsite, and import them. Then:

- Rename the `wp_user_roles` row in `wp_N_options` to `wp_N_user_roles`, or roles will break.
- Copy the old `wp-content/uploads/` files into `wp-content/uploads/sites/N/`.
- Do **not** import the old `wp_users` and `wp_usermeta` tables. Users are shared across the network (more on that below).

Only use this method if you are comfortable in SQL and have a tested rollback.

## Step 4: Fix URLs safely with wp search-replace

After the move, the database is full of old URLs and old upload paths. WordPress stores many options and widgets as **serialized PHP data**, which records the length of each string. A raw SQL find and replace changes the text but not the length, and the data silently breaks.

Use WP-CLI instead. Target one subsite with `--url`, and always do a dry run first:

```bash
wp search-replace 'https://old-brand.com' 'https://example.com/brand' \
  --url=example.com/brand --skip-columns=guid --dry-run

wp search-replace 'https://old-brand.com' 'https://example.com/brand' \
  --url=example.com/brand --skip-columns=guid
```

If uploads moved, run a second replace for the media path, for example `/wp-content/uploads/` to `/wp-content/uploads/sites/3/`. Then flush caches and permalinks (`wp rewrite flush --url=...`).

## Step 5: Merge users and fix authors

A network has **one** `wp_users` table. Each person has one account and a role on each site.

- If the same email exists on two old sites, they become one network user. Decide which account wins.
- Post authors are stored as user IDs. After the move, those IDs must point at the right network users. The Importer handles this with its author mapping. With a manual import, you remap `post_author` yourself.
- Ask everyone to reset their password after launch. It also confirms who still needs access.

## Step 6: Plugins, themes and licences

- **Network activate** only what every site needs. Activate the rest per site.
- Themes must be network-enabled before a subsite can use them.
- **Check premium licences.** Many are sold per site or per domain. A network with mapped domains may need a higher plan, or a licence per subsite.
- Re-check plugin settings on each subsite. They live in that site's own options table.

## Step 7: Protect your SEO

- If a site keeps its domain through mapping, check that every URL still returns 200.
- If URLs change, add a **301 redirect from every old URL to its exact new URL**, not to the home page. Keep the old domain registered and redirecting for good.
- Update canonicals, the XML sitemap and hreflang tags if the sites are language versions.
- In Google Search Console, add the new property and submit the sitemap. For a move from one domain to another, use the **Change of Address** tool. Page-level 301s matter in every case.

If the sites are multilingual, my notes on [WPML performance](/blog/wpml-slowing-down-site/) are worth a read before you add translation on top of a network.

## Testing checklist before go-live

- Every subsite loads on its final URL, with SSL.
- Login works on every domain, including mapped ones.
- Images, PDFs and downloads load from `uploads/sites/N/`.
- Menus, widgets and theme settings are right on each site.
- Forms send emails, and payments work in test mode.
- User roles are correct on each site.
- A crawl of old URLs shows only 200s and single 301s.
- Backups cover the whole network, and you have tested a restore.

After launch, keep the network healthy with a regular routine. My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) applies to a network too, with the extra step of testing updates on every subsite.

## Need help?

Merging sites into a network touches the database, URLs, users and SEO all at once, so planning matters more than speed. I build and maintain WordPress Multisite networks, including one that serves 12 country and language sites, and I can plan your migration, move the sites on staging and switch over without losing traffic.

[Hire me for your project](/hire/), or see [my case studies](/projects/) first.
