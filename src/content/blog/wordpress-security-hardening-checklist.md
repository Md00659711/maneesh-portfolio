---
title: "WordPress Security Hardening Checklist: 40 Steps in Priority Order"
seoTitle: "WordPress Security Hardening Checklist: 40 Steps"
description: "A WordPress security hardening checklist in priority order: updates, 2FA, login protection, hosting, wp-config.php, uploads, headers and backups."
date: 2026-12-01
category: Security
tags: [wordpress security, security hardening, wordpress security checklist, harden wordpress, wp-config, 2fa, backups]
faq:
  - q: "What is the most important WordPress security step?"
    a: "Keeping plugins, themes and WordPress core updated, and deleting the ones you do not use. Most hacked WordPress sites are broken into through a plugin or theme with a known vulnerability that already had a fix available."
  - q: "Is a security plugin enough to harden WordPress?"
    a: "No. A security plugin helps with login protection, scanning and alerts, but it cannot fix an outdated plugin, a weak hosting setup, shared passwords or missing backups. Hardening is a set of habits and settings, and a plugin is only one part of it."
  - q: "What file permissions should WordPress use?"
    a: "On most hosts, 755 for folders and 644 for files. wp-config.php can be tighter, such as 440, 400 or 600, depending on how your server runs PHP. Test after changing it, and ask your host if the site stops loading."
  - q: "Should I disable XML-RPC in WordPress?"
    a: "If nothing on your site uses it, yes. It is a common target for password guessing. Check first: Jetpack, the WordPress mobile app and some publishing tools rely on it, and disabling it will break them."
  - q: "How often should I go through a WordPress security checklist?"
    a: "Do the full checklist once, then review it every few months and after any big change, such as a new developer, a new host or a redesign. Updates, backups and monitoring should run every week, ideally automatically."
---

**Quick answer:** a WordPress security hardening checklist is a list of settings and habits that make your site harder to break into. In priority order: keep everything updated and delete what you do not use, lock down admin accounts with 2FA, protect the login page, run on supported PHP with SFTP or SSH, harden `wp-config.php`, block PHP in uploads, keep tested offsite backups, and set up monitoring and vulnerability alerts. Below is the full list, with the exact settings I use.

I clean hacked WordPress sites for a living. Almost every one I see was broken into through something on this list: an old plugin, a reused password, a forgotten admin account or another infected site on the same hosting account. None of these steps are exotic. Doing them in order matters more than doing them perfectly.

Before you change anything, take a full backup of files and database. A few of these steps can lock you out or break a feature if your host is set up differently.

## 1. Updates and inventory

This is the top priority. Most attacks are bots scanning for one known hole in one popular plugin.

1. **Update WordPress core, plugins and themes.** Turn on automatic updates for minor core releases at least. For plugins, auto-update the simple ones and test bigger ones on staging first.
2. **Delete plugins you do not use.** A deactivated plugin is still on the server, and its files can still be attacked. If you are not using it, delete it.
3. **Delete unused themes.** Keep your active theme, its parent if it is a child theme, and one default theme as a fallback.
4. **Replace abandoned plugins.** On WordPress.org, check "Last updated". A plugin that has not been updated in a year or two, or was closed, will not get security fixes.
5. **Never use nulled (pirated) plugins or themes.** They often ship with a back door built in.

With WP-CLI you can see the whole picture in two commands:

```bash
wp plugin list
wp theme list
```

## 2. Accounts and passwords

Stolen or guessed passwords are the second most common way in.

6. **One person, one account.** No shared "office" logins. When someone leaves, you can remove only their access.
7. **Least privilege.** Only people who manage the site need the Administrator role. Writers can be Authors or Editors. Shop staff can be Shop Managers.
8. **Turn on two-factor authentication (2FA)** for every administrator, and ideally every editor. The Two Factor plugin or most security plugins can do this.
9. **No user called "admin".** It is the first name bots try. Create a new administrator with a different username, log in as them, then delete the old account and assign its content to the new one.
10. **Strong, unique passwords from a password manager.** Not your email password, not the hosting password.
11. **Remove old users.** Former staff, old agencies, test accounts. Check the list now:

```bash
wp user list --role=administrator
```

If you see an administrator you do not recognise, stop here and read [what to do when your WordPress site is hacked](/blog/wordpress-site-hacked-what-to-do/).

12. **Review application passwords.** Under **Users → Profile**, WordPress lists application passwords used by apps and integrations. Revoke any you do not recognise.
13. **Secure the admin email account.** Password resets go there. If that inbox is weak, so is your site.

## 3. Login protection

14. **Limit login attempts.** WordPress allows unlimited attempts by default. A security plugin, or a dedicated limit-login plugin, blocks an IP after a few failures.
15. **Put a web application firewall (WAF) in front of the site.** Cloudflare, your host's firewall or a plugin-based firewall all help. A firewall at the network edge (Cloudflare, Sucuri and similar) stops bad traffic before it reaches your server.
16. **Rate limit or challenge `wp-login.php`.** On Cloudflare, a rule that challenges requests to `/wp-login.php` cuts most brute force noise. Test that you can still log in afterwards.

Changing the login URL can reduce bot noise, but it is not real protection. Do 2FA first. If you do lock yourself out, see [how to get back into WordPress admin](/blog/locked-out-of-wordpress-admin/).

## 4. Hosting and server

17. **Run a supported PHP version.** Old PHP versions stop getting security fixes. Check the current list on php.net. PHP 8.2 reaches the end of its security support at the end of 2026, so plan for 8.3 or newer. My guide to [upgrading WordPress PHP safely](/blog/upgrade-wordpress-php-8/) covers testing first.
18. **Isolate sites from each other.** On many shared hosting accounts, every site runs as the same user. One infected site can then write to all the others. Separate accounts or a host that isolates each site stops that spread.
19. **Use SFTP or SSH, not plain FTP.** FTP sends your password unencrypted. Most hosts offer SFTP on the same login. Turn plain FTP off if you can.
20. **Use HTTPS everywhere** with a valid certificate. Most hosts include one free.
21. **Remove leftovers from the web root.** Old `backup.zip` files, database dumps, `phpinfo.php`, old copies of the site in folders like `/old/` or `/test/`. Attackers look for these.

## 5. wp-config.php hardening

Add these above the line that says `/* That's all, stop editing! */`.

22. **Disable the built-in file editor.** This removes the theme and plugin editor from wp-admin, so a stolen admin login cannot be used to edit PHP straight from the browser:

```php
define( 'DISALLOW_FILE_EDIT', true );
```

23. **Optionally disable all file changes from wp-admin:**

```php
define( 'DISALLOW_FILE_MODS', true );
```

Be careful with this one. It also blocks installing and updating plugins, themes and core from the dashboard, including automatic updates. Only use it if you update another way, such as Composer, Git deployments or WP-CLI. Otherwise your site will fall behind on updates, which is worse.

24. **Use unique security keys and salts.** Generate a fresh set at `https://api.wordpress.org/secret-key/1.1/salt/` and replace the existing block, or run:

```bash
wp config shuffle-salts
```

Changing them logs everyone out. That is expected, and useful after staff changes or a suspected hack.

25. **Force HTTPS for wp-admin:**

```php
define( 'FORCE_SSL_ADMIN', true );
```

If your site sits behind Cloudflare or a proxy and this causes a loop, read my guide to [fixing too many redirects](/blog/wordpress-too-many-redirects/).

26. **Set file permissions.** On most hosts, folders should be `755` and files `644`. From the WordPress root:

```bash
find . -type d -exec chmod 755 {} \;
find . -type f -exec chmod 644 {} \;
```

27. **Tighten `wp-config.php`.** `440` or `400` works on many hosts. Some setups need `600` or `640` because of how PHP runs. Change it, then load the site. If it breaks, go back to `644` and ask your host what they recommend:

```bash
chmod 440 wp-config.php
```

28. **Optionally move `wp-config.php` one folder up.** WordPress will look for it one level above the WordPress folder, outside the web root. It is a small extra layer, not a must. Skip it if your host's setup does not allow it.

## 6. Block PHP in the uploads folder

29. The `wp-content/uploads` folder should only hold images and documents. A PHP file there is almost always malware. Blocking PHP from running there stops many back doors from working, even if one gets uploaded.

On Apache 2.4 or LiteSpeed, create `wp-content/uploads/.htaccess` with:

```apache
<FilesMatch "\.(?i:php|phtml|phar)$">
  Require all denied
</FilesMatch>
```

Open a test URL like `https://example.com/wp-content/uploads/test.php` afterwards. You should get a 403, not a 404 from WordPress. Then delete any test file.

On Nginx there is no `.htaccess`. Add a rule to the server block, before the main `location ~ \.php$` block, or ask your host:

```nginx
location ~* ^/wp-content/uploads/.*\.php$ {
    deny all;
}
```

## 7. XML-RPC

30. `xmlrpc.php` is an old remote publishing API. Bots use it to guess passwords. If nothing on your site needs it, block it. On Apache, in the main `.htaccess`:

```apache
<Files xmlrpc.php>
  Require all denied
</Files>
```

Check first. Jetpack, the WordPress mobile app and some publishing and integration tools still use XML-RPC. Blocking it will break them. The modern REST API is separate and is not affected.

## 8. Security headers

31. Security headers tell the browser to be stricter with your site. These are a sensible starting set for Apache with `mod_headers`:

```apache
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Strict-Transport-Security "max-age=300"
</IfModule>
```

A few notes, because headers can break things:

- **Test on staging first**, then check the site, checkout, embeds and page builder.
- **HSTS** (`Strict-Transport-Security`) makes browsers refuse plain HTTP for your domain. Start with a short `max-age` like the 300 seconds above. Raise it to `31536000` (one year) once HTTPS works everywhere, including subdomains. Do not add `includeSubDomains` or `preload` until you are sure every subdomain has HTTPS.
- **`X-Frame-Options`** stops other sites showing yours in a frame. The modern way is `Content-Security-Policy: frame-ancestors 'self'`. If another site of yours needs to embed this one, adjust it.
- Many hosts and Cloudflare can set these headers for you. Do not set them in two places.

## 9. Backups

32. **Automatic daily backups** of files and database, more often for busy shops.
33. **Stored offsite**, not only on the same server. If the server is hacked or lost, so are backups kept on it.
34. **Follow 3-2-1:** three copies, on two kinds of storage, one of them offsite.
35. **Test a restore.** A backup you have never restored is a hope, not a backup. Restore to a staging site every few months.

My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers backups and update routines in more detail.

## 10. Monitoring

36. **Uptime monitoring** that alerts you by email or phone when the site goes down.
37. **File change detection.** Many security plugins alert you when core, plugin or theme files change. With WP-CLI you can check core and WordPress.org plugins yourself:

```bash
wp core verify-checksums
wp plugin verify-checksums --all
```

38. **Regular malware scans**, from a plugin, your host or both.
39. **Google Search Console.** Add your site and turn on email alerts. The **Security issues** report is often the first place a hack shows up.

## 11. Vulnerability alerts

40. Know when a plugin you use has a known hole, before bots find it. Vulnerability databases such as WPScan, Patchstack and Wordfence Intelligence track WordPress plugin and theme issues, and several offer alerts or plugin integrations. What each one covers and charges changes over time, so check their current offering. Pick one and act on its alerts quickly.

## Printable WordPress security checklist

- [ ] Core, plugins and themes updated, auto-updates where safe
- [ ] Unused and abandoned plugins and themes deleted, nothing nulled
- [ ] One account per person, least privilege roles
- [ ] 2FA on every admin
- [ ] No "admin" username, old users and app passwords removed
- [ ] Unique passwords in a password manager
- [ ] Login attempts limited, WAF or Cloudflare in front
- [ ] Supported PHP version, sites isolated, SFTP or SSH only
- [ ] `DISALLOW_FILE_EDIT` set, fresh salts, `FORCE_SSL_ADMIN`
- [ ] Permissions 755 folders, 644 files, tighter `wp-config.php`
- [ ] PHP blocked in `wp-content/uploads`
- [ ] XML-RPC blocked if unused
- [ ] Security headers tested, HSTS rolled out slowly
- [ ] Daily offsite backups, restore tested
- [ ] Uptime, file change and malware monitoring
- [ ] Search Console alerts on
- [ ] Vulnerability alerts for your plugins

## When to get expert help

You can do most of this yourself in an afternoon. It is worth bringing someone in when:

- You manage several sites on one hosting account and do not know which share files or users.
- Your site runs WooCommerce or holds customer data, and a mistake costs real money.
- You are not comfortable with SSH, file permissions or server config.
- You find something strange while working through the list: an unknown admin, PHP files in uploads, or code you did not add.

## Need help?

I harden WordPress sites as part of ongoing [WordPress support and maintenance](/hire/#wp-support): updates, backups, security checks and fixes, so this list stays done. If you have already found signs of a hack, do not just harden over it. My [hacked WordPress repair](/hacked-wordpress-repair/) service removes the malware by hand, closes the hole and hardens the site, with a fixed price and a 30-day reinfection guarantee. For anything else, [hire me](/hire/).
