---
title: "How to Move WordPress to a New Host Without Downtime"
description: "How to move WordPress to a new host without downtime: lower DNS TTL, copy files and database, test with a hosts file, set up SSL, then switch DNS safely."
date: 2026-12-01
category: Development
tags: [wordpress migration, change hosting, dns, wp-cli, hosts file, ssl]
faq:
  - q: "How do I move WordPress to a new host without downtime?"
    a: "Copy the files and database to the new host while the old site stays live. Test the new server using your computer's hosts file, set up SSL, then change the DNS records. Lower the DNS TTL a day before, and keep the old host running for about a week while the change spreads."
  - q: "What is the easiest way to migrate a WordPress site to a new host?"
    a: "For most sites, a migration plugin such as Duplicator or All-in-One WP Migration, or the free migration tool many hosts offer. They package files and database together. Large sites may hit upload or size limits, and then a manual move with SFTP or rsync and WP-CLI is more reliable."
  - q: "Do I need to change URLs when moving WordPress to a new host?"
    a: "Not if the domain stays the same. The URLs in the database are already correct. You only run a search and replace when the domain or path changes, and you should use wp search-replace, which handles serialized data, with a dry run first."
  - q: "How long does a DNS change take?"
    a: "It depends on the TTL of your records and on caching by internet providers. With the TTL lowered to a few minutes a day in advance, most visitors reach the new server quickly. Some resolvers hold old records longer, which is why you keep the old host running for a while."
  - q: "Will moving hosts affect my email?"
    a: "It can. If your email is hosted by your old web host, or if you change nameservers without copying the MX, SPF and DKIM records, email can stop or go to spam. Record every DNS entry before the move and recreate them exactly."
---

**Quick answer:** to **move WordPress to a new host without downtime**, keep the old site live while you copy everything to the new server. Lower your DNS TTL a day ahead, take a full backup, copy the files and database, then test the new server privately by editing your computer's hosts file. Once it works, with SSL, switch the DNS. Keep the old host running for about a week so nobody lands on an empty server.

Downtime during a move almost always comes from doing things in the wrong order: changing DNS first and fixing problems after. If you **migrate a WordPress site to a new host** in the order below, visitors never notice.

## Step 1: Plan and record your DNS

Before touching any files, log in to wherever your DNS is managed and write down every record:

- **A** and **AAAA** records for the domain and `www`.
- **CNAME** records, for `www`, a CDN or other services.
- **MX** records for email.
- **TXT** records, including SPF, DKIM and any site verification records.

Save a screenshot or export. If you later move nameservers, you need to recreate all of these. Missing MX or SPF records is the most common way a host move breaks email.

**Lower the TTL** on the A (and `www`) records to something short, such as 300 seconds, at least a day before the switch. The TTL tells resolvers how long to cache a record. Lowering it in advance means the change takes effect quickly on move day. Many DNS providers show TTL as a simple dropdown.

Also note:

- your current PHP version (**Tools → Site Health → Info → Server**),
- the database name and table prefix in `wp-config.php`,
- any server cron jobs, custom `.htaccess` or Nginx rules.

Match the PHP version on the new host at first. If you want to upgrade, do it as a separate step later. My guide to [upgrading WordPress to PHP 8](/blog/upgrade-wordpress-php-8/) covers that.

## Step 2: Take a full backup

Back up the files and the database, and store the copy off both servers. This is your rollback if anything goes wrong. Do not rely only on the old host's backups, since you are about to cancel that account.

## Step 3: Copy files and database

There are two routes.

### The plugin route

For small and medium sites, a migration plugin is easiest:

- **Duplicator** builds a package (an archive plus an installer) you upload to the new server.
- **All-in-One WP Migration** exports to a single file you import on a fresh WordPress install. The free version has an import size limit.
- **Your new host's migration tool.** Many managed hosts offer a plugin or a free migration service.

These work well, but large sites can hit upload limits, timeouts or memory limits. If a plugin keeps failing, switch to the manual route.

### The manual route

This is what I use for larger sites. With SSH access on both servers and WP-CLI installed:

On the old server, export the database:

```bash
wp db export backup.sql
```

Copy the files to the new server. `rsync` is fast and can be rerun to copy only what changed:

```bash
rsync -avz /var/www/example.com/ user@203.0.113.10:/var/www/example.com/
```

If you only have SFTP, download the whole WordPress folder and upload it to the new server instead.

On the new server, create an empty database and user in the hosting panel. Then update the database details in `wp-config.php`:

```php
define( 'DB_NAME', 'new_database' );
define( 'DB_USER', 'new_user' );
define( 'DB_PASSWORD', 'new_password' );
define( 'DB_HOST', 'localhost' );
```

Keep the `$table_prefix` value the same as before. Then import:

```bash
wp db import backup.sql
```

If the new site shows "Error establishing a database connection", the details in `wp-config.php` are usually wrong. See [how to fix the database connection error](/blog/error-establishing-a-database-connection-wordpress/).

## Step 4: Only if the domain changes, replace URLs

If you are keeping the same domain, skip this step. The URLs in the database are already right.

If the domain or path changes, do not use a raw SQL find and replace. WordPress stores many settings as serialized PHP data, which records the length of each string. Changing the text without the length breaks it. `wp search-replace` handles this correctly. Always do a dry run first:

```bash
wp search-replace 'https://old-example.com' 'https://example.com' --all-tables --dry-run
wp search-replace 'https://old-example.com' 'https://example.com' --all-tables
```

The dry run shows how many replacements would be made in each table, so you can check before changing anything.

## Step 5: Test the new server before switching DNS

This is the step that prevents downtime. Your **hosts file** tells your own computer to use a specific IP address for a domain, ignoring public DNS. Everyone else still sees the old site.

Add a line with the new server's IP address and your domain:

```
203.0.113.10 example.com www.example.com
```

The file is at `/etc/hosts` on macOS and Linux, and `C:\Windows\System32\drivers\etc\hosts` on Windows. You need admin rights to edit it. You may need to clear your browser or DNS cache afterwards.

Now browse the site as normal. It loads from the new server. Check:

- the home page, a few posts and pages, and the admin,
- images and downloads,
- forms, search and login,
- checkout in test mode, if you run a store.

Some hosts also give you a temporary URL or preview link, which helps too. Remove the hosts line when you finish testing.

## Step 6: Set up SSL on the new host

The new server needs a valid certificate before visitors arrive, or they get a browser warning.

This can be a catch. A standard Let's Encrypt certificate is often issued by checking that the domain already points at the server, which it does not yet. Common ways around this, depending on your host:

- **DNS validation**, where the certificate is issued by adding a TXT record instead.
- **A host-provided certificate** or a tool your host offers for pre-issuing certificates before the switch.
- **A CDN in front** that handles the public certificate, such as Cloudflare.
- Issue the certificate in the first few minutes after the switch, with the low TTL keeping that window short.

Check your new host's documentation for what it supports.

## Step 7: Freeze changes on busy sites

On a brochure site, nothing much changes between copying and switching. On a **store, membership site or busy blog**, new orders, sign-ups and comments keep arriving on the old server.

- Copy the site, test it, then do a **final sync** of the database (and new uploads) just before the DNS change.
- Pause publishing and admin changes during that window.
- For a store, choose a quiet hour. Put up a short maintenance notice if you need a few minutes of guaranteed quiet.
- After the switch, check the old server for any order that arrived late and move it across.

## Step 8: Switch DNS

Change the A record (and `www`, if it is a separate record) to the new server's IP. With the low TTL, most visitors reach the new server quickly. Some resolvers cache records longer, so for a while both servers may get traffic.

**Keep the old host running for about a week.** Do not cancel it the same day. If anything goes wrong, you can point DNS back. Once everything is stable, raise the TTL again.

## After the move: check these

- **Email.** Send and receive from your business address. Check SPF and DKIM still pass.
- **Cron.** WordPress scheduled tasks run. If you used a server cron job, set it up again on the new host.
- **Caching and CDN.** Purge all caches. Update the CDN origin to the new server.
- **Permalinks.** If pages 404, go to **Settings → Permalinks** and click Save to rebuild the rewrite rules. On Nginx, check the server rules.
- **File permissions.** Usually 755 for folders and 644 for files. Uploads must be writable.
- **PHP version and extensions** match what the site needs.
- **Backups** are set up on the new host, and you have tested a restore.

## Quick checklist to move WordPress to a new host without downtime

- Record every DNS record. Lower TTL a day ahead.
- Take a full backup and store it off both servers.
- Copy files and database by plugin or manually.
- Update `wp-config.php` with new database details.
- Run `wp search-replace` only if the domain changes, with a dry run first.
- Test the new server with a hosts file edit.
- Have SSL ready, or a plan for it.
- Final sync for stores and membership sites.
- Switch DNS. Keep the old host for a week.
- Check email, cron, caches, permalinks and permissions.

After the move, keep the site in good shape with my [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/).

## Need help?

A simple site with a migration plugin is a fine DIY job. It is worth getting help when the site is large, runs a store or memberships, has custom server rules, or when email and DNS are tangled up with the old host. I move WordPress sites between hosts in the order above, test everything before the DNS switch, and stay on hand while the change settles. See my [WordPress support service](/hire/#wp-support), or [send me the details](/hire/) and I will tell you what the move involves.
