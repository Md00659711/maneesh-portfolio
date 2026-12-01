---
title: "Error Establishing a Database Connection in WordPress: How to Fix It"
seoTitle: "Error Establishing a Database Connection: WordPress Fix"
description: "Seeing 'Error establishing a database connection' in WordPress? The 6 causes, how to check each one in minutes, and how to fix it without losing data."
date: 2026-11-30
category: Troubleshooting
tags: [wordpress errors, database connection, wp-config, mysql, wordpress down]
faq:
  - q: "What causes 'Error establishing a database connection' in WordPress?"
    a: "WordPress cannot talk to its MySQL or MariaDB database. The usual causes are wrong database details in wp-config.php, a database server that is down or overloaded, a corrupted database, a host that has hit its connection limit, or, less often, a hacked or changed wp-config.php file."
  - q: "Will I lose my content if I see this error?"
    a: "Usually not. The error means WordPress cannot reach the database, not that the database is gone. Your posts, pages and orders are normally still there. Take a backup of the database from your hosting panel before changing anything."
  - q: "Why does the error come and go?"
    a: "An error that appears and disappears usually means the database server is overloaded: too much traffic, bots, a slow query or a hosting plan with a low connection limit. Caching, blocking bad bots and fixing slow queries, or moving to better hosting, solves it."
  - q: "How do I repair a corrupted WordPress database?"
    a: "Add define('WP_ALLOW_REPAIR', true); to wp-config.php, open yoursite.com/wp-admin/maint/repair.php, run Repair Database, then remove the line again. You can also repair tables in phpMyAdmin. Back up the database first."
  - q: "Can a hack cause a database connection error?"
    a: "Yes. Malware sometimes edits wp-config.php or changes the database password, and some hosts suspend the database when they find malware. If wp-config.php contains code you do not recognise, treat the site as hacked."
---

**Quick answer:** "Error establishing a database connection" means WordPress cannot reach its database. In most cases the cause is wrong details in `wp-config.php`, a database server that is down or overloaded, or a corrupted database. Check them in that order. Your content is almost always still safe.

## Is it the whole site or only wp-admin?

- **Front end and wp-admin both show the error**: a connection problem. Follow the steps below.
- **wp-admin shows "One or more database tables are unavailable. The database may need to be repaired"**: the database is reachable but damaged. Jump to [Repair the database](#5-repair-a-corrupted-database).

## 1. Check the database details in wp-config.php

Open `wp-config.php` in the site's root folder through your host's file manager or SFTP and check these four lines:

```php
define( 'DB_NAME', 'database_name' );
define( 'DB_USER', 'database_user' );
define( 'DB_PASSWORD', 'password' );
define( 'DB_HOST', 'localhost' );
```

Compare them with the database name, user and host shown in your hosting panel (cPanel → MySQL Databases, or your host's dashboard). This is the most common cause after a **site migration**, a **host change** or a **password reset**.

`DB_HOST` is not always `localhost`. Some hosts use a separate address, such as `mysql.yourhost.com` or `localhost:3307`. Your host's documentation lists it.

## 2. Test that the user can log in

In your hosting panel, open **phpMyAdmin** and log in with the same user and password. If that fails, the password is wrong: reset it in the panel, then put the new one in `wp-config.php`. Also check the user is **assigned to the database with all privileges**.

## 3. Check whether the database server is down

- Look at your host's **status page** or ask support: "Is the MySQL server for my account up?"
- If you run several sites on the same account and **all** show the error, the database server is the problem, not WordPress.
- On a VPS, restart MySQL or MariaDB (`sudo systemctl restart mysql`) and check the disk is not full (`df -h`). A full disk stops MySQL.

## 4. Check for too much traffic

If the error appears **only at busy times**, the database is running out of connections or memory. Common reasons:

- no page caching, so every visit hits the database,
- bots or a brute-force attack hammering `wp-login.php` or `xmlrpc.php`,
- slow plugin queries (see [how to reduce database queries in WordPress](/blog/reduce-database-queries-wordpress/)),
- a shared hosting plan with a low connection limit.

Add page caching, block bad bots with a firewall such as Cloudflare, and upgrade hosting if needed.

## 5. Repair a corrupted database

Back up the database first. Then add this line to `wp-config.php`, just above `/* That's all, stop editing! */`:

```php
define( 'WP_ALLOW_REPAIR', true );
```

Open `https://yoursite.com/wp-admin/maint/repair.php`, click **Repair Database**, and **remove the line again** afterwards. That page works without logging in, so leaving it on is a security risk.

## 6. Check for a hack

Look at the top and bottom of `wp-config.php` for code you do not recognise, such as `eval(`, `base64_decode` or long strings of random characters. Also check whether your host has emailed you about malware or suspended the database. If so, follow [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/).

## How to stop it happening again

- Use page caching so most visits never touch the database.
- Keep off-site daily database backups.
- Clean up old revisions, transients and unused plugin tables.
- Watch uptime with a free monitor so you hear about it before your customers do.

## Site still down?

A site showing a database error is losing sales and Google trust every hour. I fix WordPress emergencies 24/7 for UK, US and European businesses: database errors, critical errors, 500 errors and hacked sites. You get a fixed price before any work starts, and **no fix, no fee**. [Get emergency WordPress help](/hacked-wordpress-repair/).
