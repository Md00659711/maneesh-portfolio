---
title: "WPML Slowing Down Your Site? 9 Fixes for Front End and Admin Speed"
seoTitle: "WPML Slowing Down Your Site? 9 Speed Fixes"
description: "WPML slows down your WordPress site or admin? Find the real cause with Query Monitor, then clean string tables, fix autoload and set up caching per language."
date: 2026-11-30
category: Performance
tags: [wpml, wpml slow, multilingual wordpress, wordpress speed, object cache, query monitor]
faq:
  - q: "Does WPML slow down WordPress?"
    a: "It adds work to every page, because WordPress has to look up which language each post, term and string belongs to. On a well-set-up site the extra time is small. Big slowdowns usually come from overgrown string tables, a large autoloaded settings option, no object cache, or conflicts with other plugins."
  - q: "Why is the WordPress admin so slow with WPML?"
    a: "The admin is never served from page cache, so every extra query shows. The usual causes are large string translation tables, string tracking left switched on, the translation dashboard loading many posts, and no persistent object cache."
  - q: "Will a caching plugin fix WPML slowness?"
    a: "Page caching hides the problem for logged-out visitors, but logged-in users, the admin, the cart and checkout still pay the full cost. Find and fix the cause first, then add caching on top."
  - q: "Is Polylang faster than WPML?"
    a: "Polylang is often lighter, but switching is a big migration with its own risks. Most slow WPML sites can be made fast with the cleanup and caching steps in this guide, so try those first."
  - q: "Is it safe to use WPML's troubleshooting cleanup tools?"
    a: "They are built for this, but they change the database. Take a full backup first, and try them on a staging copy if the site is important."
---

You added WPML, and now pages take longer to load, the admin feels heavy, or WooCommerce gets slow when you switch language. Search the WPML support forum and you will find hundreds of threads like "WPML slows down site drastically".

WPML does add work to every request, because WordPress has to work out which language every post, term and string belongs to. But a well-set-up multilingual site should not feel slow. I work on a large multilingual WordPress platform, and when WPML looks like the problem, the cause is usually one of the few things below.

## First, measure. Do not guess

Before you change anything, find out what is slow. On a **staging copy** of the site:

1. Install the free **Query Monitor** plugin.
2. Open a slow page, both front end and admin.
3. Check **Queries by Component** to see how much time WPML and its add-ons take compared with other plugins.
4. Check **Duplicate Queries** and **Slow Queries** to see which tables are being hit again and again.

This tells you whether WPML is really the cause, and which part of it. In WPML's own forum, support staff often find that the slowdown is a different plugin, or a combination of plugins, that only shows up once translation is switched on.

A quick test is to **turn off WPML String Translation** on staging and reload the page. If the time drops sharply, focus on fixes 2 and 3.

## 1. Update WPML and all its add-ons together

WPML is several plugins: the core (Multilingual CMS), String Translation, Media Translation, WooCommerce Multilingual and others. Versions that do not match can run extra queries or cause conflicts. Update all of them to the latest version at the same time. Also check the **Known Issues** page on wpml.org for your version, because performance bugs are listed and fixed there.

## 2. Clean up WPML's own tables

WPML has built-in cleanup tools under **WPML → Support → Troubleshooting**. After a full backup, run these:

- **Clear the cache in WPML**
- **Remove ghost entries from the translation tables**
- **Fix element_type collation** and **Fix WPML table collation**
- **Cleanup and optimize string tables**

On older sites, the string tables (`icl_strings`, `icl_string_translations` and `icl_string_positions`) can grow very large. To see how big they are, run this in phpMyAdmin or WP-CLI (`wp db query`):

```sql
SELECT table_name,
       ROUND((data_length + index_length) / 1024 / 1024, 1) AS size_mb
FROM information_schema.tables
WHERE table_schema = DATABASE()
  AND table_name LIKE '%icl%'
ORDER BY size_mb DESC;
```

If a WPML table is hundreds of megabytes on a site with a few hundred pages, cleaning it up is likely to help a lot.

## 3. Stop string tracking and auto-registration

WPML String Translation can watch pages as they load to find text to translate and to record where each string appears. This is useful while you set up the site, but it adds work to every page and fills the string tables. In **WPML → String Translation** settings, switch off any option for tracking where strings appear or registering strings automatically once your translations are in place. Switch it back on only for a short time when you add new themes or plugins.

## 4. Check autoloaded options

WordPress loads every "autoload" option from `wp_options` on **every single request**, front end and admin. WPML stores its settings in an option called `icl_sitepress_settings`, and WPML has acknowledged a known issue where it can grow too large. To see your biggest autoloaded options:

```sql
SELECT option_name, ROUND(LENGTH(option_value) / 1024) AS size_kb
FROM wp_options
WHERE autoload IN ('yes', 'on', 'auto-on', 'auto')
ORDER BY LENGTH(option_value) DESC
LIMIT 20;
```

Total autoload above 1 MB is a warning sign. Look at the top entries. Some may be WPML. Others are often left behind by plugins you deleted long ago, and those are safe to remove once you have checked them. Do not delete WPML's own settings by hand. Use its troubleshooting tools or ask WPML support.

## 5. Add a persistent object cache (Redis or Memcached)

This is often the biggest single win for WPML. WPML asks the database the same language questions over and over: "what language is this post?", "what is its translation?". A persistent object cache stores those answers in memory, so the next request does not have to ask the database again.

Most good hosts offer Redis with one click. Turn it on, install the matching plugin (for example **Redis Object Cache**), and check that it says "Connected". This helps most where page caching cannot: the admin, logged-in users, cart and checkout.

## 6. Make page caching work per language

Your page cache must store **a separate copy for each language**. Otherwise visitors get the wrong language or the cache gets cleared all the time.

- Use **language folders in the URL** (`/de/`, `/fr/`) or separate domains. WPML sets this in **WPML → Languages → Language URL format**. Folders and domains cache cleanly.
- Avoid the **language as a parameter** format (`?lang=de`) if you can. Many caches skip or mishandle query strings.
- If you show a **language switcher with automatic browser redirect**, make sure your cache plugin is compatible with it, or turn off the redirect.

## 7. Watch WooCommerce Multilingual and multi-currency

On WooCommerce stores, **WooCommerce Multilingual (WCML)** adds currency conversion, translated products and translated attributes on top of WPML. If the store slowed down mainly in the shop and cart:

- Turn off **multi-currency** if you do not really need it, or make sure your cache varies by currency.
- Check that product variations and attributes are not duplicated or left as ghost entries (the cleanup in fix 2 helps here too).
- Read my wider guide to [speeding up WooCommerce](/blog/speed-up-woocommerce/), because most WooCommerce speed problems apply to multilingual stores too.

## 8. Improve the database indexes

The default WordPress table indexes were designed many years ago, and multilingual sites push them hard. The free **Index WP MySQL For Speed** plugin adds better indexes to the core tables. Some WPML users have reported good results with it. Take a backup first, and test on staging.

## 9. Find plugin conflicts

If WPML on its own is fine but the site is still slow, a conflict is the likely cause. On staging, switch to a default theme, deactivate every plugin except WPML, then switch them back on one at a time while you watch Query Monitor. A plugin that queries posts or options in a loop can become far slower once WPML adds its language filter to each query. My post on the [N+1 query problem](/blog/reduce-database-queries-wordpress/) shows how to spot this pattern.

## What not to do

- **Do not hide the problem with page caching alone.** Visitors see a fast page, but your editors, customers at checkout and Google's crawler on uncached URLs still hit the slow path.
- **Do not delete WPML tables or options by hand** to "make it faster". Translations are linked across several tables, and a wrong delete can break the links between languages.
- **Do not switch to another multilingual plugin in a panic.** Moving languages, URLs and SEO data is a big project. Clean up first. Most slow WPML sites become fast again without a migration.

## Quick checklist

1. Measure with Query Monitor on staging.
2. Update WPML and every add-on together.
3. Run WPML's troubleshooting cleanup after a backup.
4. Switch off string tracking and auto-registration.
5. Check autoloaded options and keep the total under about 1 MB.
6. Turn on Redis or Memcached.
7. Use language folders or domains, and cache each language separately.
8. Check WooCommerce Multilingual and multi-currency.
9. Look for plugin conflicts one at a time.

If you want the full picture beyond WPML, start with [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/). And if your multilingual site is still slow after all this, book a free call. Tracking down slow queries on large multilingual WordPress sites is a big part of my day job.
