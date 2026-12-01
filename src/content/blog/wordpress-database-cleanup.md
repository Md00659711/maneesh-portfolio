---
title: "WordPress Database Cleanup: A Safe Guide to a Faster Site"
description: "A safe WordPress database cleanup: find the big tables, clear revisions, transients and Action Scheduler logs, fix a large wp_options autoload, and optimize."
date: 2026-12-10
category: Performance
tags: [wordpress database cleanup, optimize wordpress database, wp_options autoload, wp-cli, revisions, transients, action scheduler]
faq:
  - q: "How do I clean up my WordPress database?"
    a: "Take a full backup first. Then find the biggest tables, delete old revisions, auto-drafts, trash, spam comments and expired transients, check large autoloaded options in wp_options, and clear old WooCommerce Action Scheduler entries. Use WP-CLI or a plugin like WP-Optimize, preview what will be removed, and finish with an optimize."
  - q: "Is it safe to clean the WordPress database?"
    a: "Yes, if you take a full backup first and only remove things you understand. Revisions, expired transients and spam comments are safe. Options you do not recognise, unknown tables and anything to do with WooCommerce orders need checking before you delete them."
  - q: "What does it mean when wp_options autoload is too big?"
    a: "WordPress loads every autoloaded option on every page, front end and admin. If the total grows past roughly 1 MB, every request does extra work. The cause is usually one or two large options, often from plugins you deleted, which you can remove or stop autoloading after checking them."
  - q: "Does optimizing the WordPress database make the site faster?"
    a: "It helps most when the database has real bloat, such as a huge options autoload, millions of Action Scheduler rows or tens of thousands of revisions. On a small, tidy database the difference is small. A persistent object cache and fewer queries usually matter more."
  - q: "How often should I clean the WordPress database?"
    a: "For most sites, a light cleanup once a month is enough: expired transients, spam and trash. Busy WooCommerce stores may need Action Scheduler and session data checked more often. Schedule it off-peak and keep backups."
---

A **WordPress database cleanup** removes the rows and tables your site no longer needs: old post revisions, auto-drafts, trashed posts, spam comments, expired transients, orphaned metadata, leftover tables from deleted plugins and old WooCommerce background job logs. It also means fixing a bloated `wp_options` autoload. Take a full backup first, find what is actually big, clean that, then optimize the tables.

I work on large WordPress sites, including multi-gigabyte databases, and the rule I follow is simple: measure first, delete second. This guide shows how to do it safely with WP-CLI, SQL you can run read-only, and plugins.

## Step 0: back up before any WordPress database cleanup

Every step below changes data that cannot be recovered without a backup. Before you start:

1. Take a full database backup and download it somewhere off the server. With WP-CLI: `wp db export backup-before-cleanup.sql`.
2. If the site matters, do the cleanup on a **staging copy** first, check the site still works, then repeat on live.
3. Pick a quiet time. Some steps lock tables briefly.

## What bloats a WordPress database

These are the usual suspects, roughly in the order I find them:

- **Post revisions.** WordPress keeps every saved version of every post by default. Busy editorial sites build up tens of thousands.
- **Auto-drafts and trash.** Unfinished drafts and posts sitting in the bin.
- **Spam and trashed comments.**
- **Expired transients.** Cached values in `wp_options` that should have been cleared.
- **Orphaned metadata.** Rows in `wp_postmeta` or `wp_termmeta` whose post or term no longer exists.
- **Tables from deleted plugins.** Most plugins leave their tables behind when you delete them.
- **Large autoloaded options.** Settings loaded on every request, often left by old plugins.
- **WooCommerce background jobs.** The Action Scheduler tables (`wp_actionscheduler_actions` and `wp_actionscheduler_logs`) keep completed, failed and cancelled actions. On busy stores they can reach millions of rows.
- **WooCommerce sessions and logs.** The `wp_woocommerce_sessions` table and, if logs are stored in the database, old log entries.

## Step 1: find the big tables

Do not clean blindly. Run this read-only query in phpMyAdmin, Adminer or with `wp db query`:

```sql
SELECT table_name,
       table_rows,
       ROUND((data_length + index_length) / 1024 / 1024, 1) AS size_mb
FROM information_schema.tables
WHERE table_schema = DATABASE()
ORDER BY size_mb DESC
LIMIT 20;
```

`table_rows` is an estimate for InnoDB tables, but it is good enough to spot a problem. WP-CLI can also show sizes with `wp db size --tables` (run `wp help db size` to see the options your version supports).

Now you know where to focus. If `wp_actionscheduler_actions` is the biggest table on a store with a few hundred products, that is your job for today. If `wp_postmeta` is huge, look for orphans and plugin data.

## Step 2: check the wp_options autoload

WordPress loads every autoloaded option on **every request**, front end and admin, before anything else. If your wp_options autoload is too big, every page pays for it. Check the total:

```sql
SELECT ROUND(SUM(LENGTH(option_value)) / 1024 / 1024, 2) AS autoload_mb
FROM wp_options
WHERE autoload IN ('yes', 'on', 'auto-on', 'auto');
```

WordPress 6.6 changed the autoload values, which is why the query checks four of them. Then list the biggest ones:

```sql
SELECT option_name, ROUND(LENGTH(option_value) / 1024) AS size_kb
FROM wp_options
WHERE autoload IN ('yes', 'on', 'auto-on', 'auto')
ORDER BY LENGTH(option_value) DESC
LIMIT 20;
```

Recent WP-CLI versions can do the same with `wp option list --autoload=on --orderby=size_bytes --order=desc --fields=option_name,size_bytes`. If your version does not accept those flags, use the SQL.

Total autoload above about 1 MB is a warning sign. Recent versions of **Tools → Site Health** flag it too. For each large option, find out which plugin owns it (the name usually gives it away). If the plugin is long gone, the option can usually be deleted with `wp option delete option_name`. If the plugin is still active, ask its developer, or stop the option autoloading with a plugin like Advanced Database Cleaner. My post on [WPML slowing down a site](/blog/wpml-slowing-down-site/) shows a real example of one oversized option.

## Step 3: clear revisions, transients, drafts and trash with WP-CLI

WP-CLI is the fastest and safest way to do this, because it uses WordPress's own functions and cleans the related metadata too.

**Expired transients:**

```bash
wp transient delete --expired
```

`wp transient delete --all` removes every transient. Plugins rebuild them when needed, so it is safe, but the next few page loads will be slower.

**Old revisions:**

```bash
wp post delete $(wp post list --post_type=revision --format=ids) --force
```

On a site with tens of thousands of revisions, that list can be too long for the shell. Delete in batches instead:

```bash
wp post list --post_type=revision --format=ids | xargs -n 200 wp post delete --force
```

**Auto-drafts and trashed posts** work the same way with `--post_status=auto-draft` or `--post_status=trash` (use `--post_type=any` to cover all types).

**Spam and trashed comments:**

```bash
wp comment delete $(wp comment list --status=spam --format=ids) --force
```

If you prefer a dashboard, **WP-Optimize** and **Advanced Database Cleaner** do all of the above with a preview of what will be removed. Check the current listings for features, and always look at the preview before you click delete.

## Step 4: clean WooCommerce Action Scheduler and sessions

On stores, Action Scheduler is often the biggest table by far. Look at **WooCommerce → Status → Scheduled Actions** first:

- A pile of **pending or past-due** actions means background jobs are not running. Fix that first (often WP-Cron is disabled with nothing replacing it), or the table will just fill again.
- Thousands of **failed** actions point to a plugin with a bug. Open a few and read the log message before deleting them.
- **Completed** and **cancelled** actions are history. Action Scheduler normally purges old ones itself (after 30 days by default), but on some sites that cleanup falls behind.

Recent Action Scheduler versions include a WP-CLI clean command. Run `wp action-scheduler --help` to see whether yours has it and which options it takes. Otherwise, a plugin with Action Scheduler cleanup, or a developer, can clear completed and failed actions safely.

For sessions, WooCommerce cleans expired ones on a schedule. **WooCommerce → Status → Tools** also has a button to clear customer sessions. That empties every active cart, so only use it off-peak and only if the table is clearly out of control.

## Step 5: orphaned metadata and leftover tables

**Orphaned postmeta.** Count them first:

```sql
SELECT COUNT(*)
FROM wp_postmeta pm
LEFT JOIN wp_posts p ON p.ID = pm.post_id
WHERE p.ID IS NULL;
```

A few hundred is normal noise. Hundreds of thousands is worth cleaning. I let a plugin such as WP-Optimize remove them, after a backup, rather than writing a `DELETE` by hand.

**Tables from deleted plugins.** Go back to your list from Step 1 and look for tables that do not match a plugin you still use. Before you drop one:

1. Check the **prefix**. A table without your site's prefix (`wp_` or whatever yours is) may belong to another application sharing the database. Leave it alone.
2. Search the table name to find which plugin created it.
3. Confirm the plugin is deleted, not just deactivated, and that you will not reinstall it.
4. Export that table on its own before dropping it.

Advanced Database Cleaner can show which plugin probably owns each table. Treat that as a hint, not proof.

## Step 6: optimize the tables

After deleting a lot of rows, the space is not always given back. Optimizing rebuilds the tables:

```bash
wp db optimize
```

On InnoDB, which almost every modern WordPress site uses, `OPTIMIZE TABLE` is really a full table rebuild. That is fine now and then, but on a big table it takes time and can slow or lock writes. Run it off-peak, and do not schedule it every night.

## Step 7: stop the bloat coming back

Limit revisions and slow autosave in `wp-config.php`, above the line that says "That's all, stop editing":

```php
define( 'WP_POST_REVISIONS', 5 );
define( 'AUTOSAVE_INTERVAL', 120 ); // seconds, default is 60
define( 'EMPTY_TRASH_DAYS', 7 );    // default is 30
```

These are standard WordPress constants, but some hosts and plugins override them, so check revisions still behave as expected afterwards. Pick numbers that suit your editors. Some teams need more history.

Then schedule a light cleanup. WP-Optimize can run on a schedule, or a monthly WP-CLI job on the server can clear expired transients, spam and trash. It belongs in your [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) next to backups and updates.

## What not to delete

- **Options you do not recognise.** Search the name first. Deleting the wrong row in `wp_options` can break a plugin or log everyone out.
- **WooCommerce order data.** Orders live in `wp_posts` and `wp_postmeta`, or in the `wc_orders` tables if you use HPOS. Never "clean" these to save space. You need them for accounting and refunds.
- **Tables without your prefix**, or anything you cannot link to a deleted plugin.
- **Pending scheduled actions**, until you know why they are stuck.

## When cleanup is not enough

A clean database is a good base, but it rarely fixes a slow site on its own. If pages are still slow, the cause is more often too many queries per page or no persistent object cache. My posts on [reducing database queries](/blog/reduce-database-queries-wordpress/), [Redis object cache for WordPress](/blog/redis-object-cache-wordpress/) and a [slow WordPress admin](/blog/wordpress-admin-slow/) cover those next steps.

## Quick checklist

1. Full backup downloaded, staging copy ready.
2. Biggest tables listed with the `information_schema` query.
3. Autoload total checked and large options traced to their plugins.
4. Expired transients, revisions, auto-drafts, trash and spam deleted.
5. Action Scheduler checked: stuck jobs fixed, old completed and failed actions cleared.
6. Orphaned postmeta counted and cleaned with a plugin.
7. Leftover tables confirmed and exported before dropping.
8. `wp db optimize` run off-peak.
9. Revision limits set and a monthly cleanup scheduled.

## Need help?

I clean up and tune WordPress and WooCommerce databases for clients in the US, UK and Europe, including large sites where a wrong delete is expensive. I measure first, work on staging and show you what changed. See [WordPress speed optimisation](/hire/#performance-audit), or [get in touch](/hire/) for a free written estimate.
