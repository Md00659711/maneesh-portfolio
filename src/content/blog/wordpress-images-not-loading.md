---
title: "WordPress Images Not Showing? How to Find and Fix the Cause"
seoTitle: "WordPress Images Not Showing? 9 Fixes That Work"
description: "WordPress images not showing or the media library not loading? Find the cause in your browser console, then fix URLs, permissions, plugins, CDN or .htaccess."
date: 2027-01-18
category: Troubleshooting
tags: [wordpress errors, wordpress images, media library, wp-cli, file permissions]
faq:
  - q: "Why are my WordPress images not showing?"
    a: "The most common causes are image URLs that still point to the old domain or to http:// after a migration, wrong file or folder permissions on wp-content/uploads, a lazy-load, WebP or CDN plugin rewriting image URLs badly, hotlink protection, or a rule in an .htaccess file that blocks the uploads folder."
  - q: "Why is my WordPress media library not loading?"
    a: "The media library grid loads through admin-ajax.php. If a plugin or theme prints a PHP error or extra output in that request, the grid spins forever or shows nothing. Switch to list view, check the browser console and Network tab, and test with plugins turned off."
  - q: "Why did my images break after moving to HTTPS or a new host?"
    a: "WordPress stores full image URLs in the database. After a move, those URLs still point to the old domain or to http://. Run a search and replace on the database, for example with WP-CLI, then clear every cache."
  - q: "What permissions should the WordPress uploads folder have?"
    a: "On most hosts, folders should be 755 and files 644, owned by the user the web server runs as. Never use 777. It is a security risk and some hosts block files with those permissions."
  - q: "How do I regenerate WordPress thumbnails?"
    a: "With WP-CLI, run wp media regenerate --yes to rebuild every size, or add --only-missing to create only the sizes that do not exist yet. Without command line access, the free Regenerate Thumbnails plugin does the same job."
---

**Quick answer:** When WordPress images are not showing, open the page, press F12 and look at the **Console** and **Network** tabs. The error next to each broken image tells you the cause. A 404 usually means wrong URLs after a migration. A 403 points to permissions, hotlink protection or `.htaccess`. A "mixed content" warning means the image is still loading over `http://`. Fix the cause the browser shows you, then clear every cache.

Work through the steps below in order. Most sites are fixed by step 3.

## 1. Check the browser console first

Do not guess. The browser already knows why the image failed.

1. Open the page with the missing image in Chrome, Edge or Firefox.
2. Press **F12** (or right-click and choose **Inspect**).
3. Open the **Network** tab, filter by **Img**, and reload the page.
4. Look at the **Status** column for each image.

| What you see | What it usually means | Go to step |
| --- | --- | --- |
| 404 Not Found | File missing, or URL points to the old domain or folder | 2, 3, 8 |
| 403 Forbidden | File permissions, hotlink protection or `.htaccess` rule | 4, 6, 7 |
| "Mixed content" warning in Console | Image URL uses `http://` on an `https://` site | 2 |
| `ERR_NAME_NOT_RESOLVED` | CDN or old domain that no longer exists | 5 |
| 200 OK but nothing visible | Lazy-load or CSS problem | 5 |
| Image is fine, only the media library is blank | admin-ajax.php error | 9 |

Also check in a private window with ad blockers off. Some ad blockers hide images with names like `banner` or `ad-`, which shows as `ERR_BLOCKED_BY_CLIENT`.

## 2. Fix image URLs after a migration or HTTPS switch

WordPress saves full image URLs in posts, page builder data and theme settings. When the domain changes, or the site moves from `http://` to `https://`, those saved URLs do not update by themselves.

First check **Settings → General**. Both **WordPress Address** and **Site Address** should show the new `https://` address.

Then update the database. With WP-CLI, always run a dry run first and take a backup:

```bash
wp db export before-search-replace.sql
wp search-replace 'http://old-domain.com' 'https://new-domain.com' --all-tables --dry-run
wp search-replace 'http://old-domain.com' 'https://new-domain.com' --all-tables
```

WP-CLI handles serialised data safely. Do not run a plain SQL `REPLACE` query, because it breaks serialised arrays used by many plugins and page builders. If you do not have command line access, the Better Search Replace plugin does the same job.

If the console shows mixed content warnings, read [how to fix the WordPress mixed content error](/blog/wordpress-mixed-content-error/). If you have just moved hosts, check the steps in [how to move WordPress to a new host](/blog/move-wordpress-to-new-host/), because a missed `uploads` folder is a common cause of 404s.

## 3. Check the upload path settings

Old sites, and sites copied from another server, sometimes keep a custom upload path that points to a folder that no longer exists. Check it with WP-CLI:

```bash
wp option get upload_path
wp option get upload_url_path
```

Both should normally be empty. If they show an old server path such as `/home/olduser/public_html/wp-content/uploads`, clear them:

```bash
wp option update upload_path ''
wp option update upload_url_path ''
```

You can also check these in **Settings → Media**. WordPress only shows the upload path fields there when a value is set. If you see them, empty both fields and save.

Also open `wp-config.php` and look for `define( 'UPLOADS', ... );`. If it points to the wrong folder, fix or remove it.

## 4. Fix file and folder permissions

A 403 error on images often means the web server cannot read the files. This is common after copying files by FTP or restoring a backup as a different user.

On most Linux hosts the right values are **755 for folders** and **644 for files**:

```bash
find wp-content/uploads -type d -exec chmod 755 {} \;
find wp-content/uploads -type f -exec chmod 644 {} \;
```

On a VPS, also check the owner. If PHP runs as `www-data`, the uploads folder should belong to that user:

```bash
sudo chown -R www-data:www-data wp-content/uploads
```

On shared hosting, ask your host which user to use. Never set `777`. It lets anyone on the server write to your files.

## 5. Turn off lazy-load, WebP and CDN plugins one by one

Optimisation plugins change image HTML. When they go wrong, images break across the whole site.

- **Lazy-load plugins** often move the real address into `data-src` and load it with JavaScript. If another script fails, the image never appears. WordPress has had native `loading="lazy"` since version 5.5, so a separate lazy-load plugin is often not needed.
- **WebP and AVIF plugins** sometimes serve modern formats through rewrite rules. On Nginx, or when those rules are missing, the browser gets a 404. My guide to [WebP and AVIF image optimisation in WordPress](/blog/wordpress-image-optimization-webp-avif/) explains the safer setups.
- **CDN plugins** rewrite image URLs to the CDN domain. If the CDN account has lapsed or the domain is wrong, every image fails.

Turn each one off, clear its cache, and test. With WP-CLI:

```bash
wp plugin list --status=active
wp plugin deactivate plugin-name
wp cache flush
```

Remember to also purge the CDN and any server cache, or you will keep seeing the old broken page.

## 6. Check hotlink protection

Hotlink protection stops other sites from showing your images. If it is set up wrongly, it can block your own site too, for example after you add `www` or switch to `https://`.

- **cPanel:** open **Hotlink Protection** and make sure every version of your domain is in the allowed list, or turn it off to test.
- **Cloudflare:** search the dashboard for **Hotlink Protection** and turn it off to test.
- **Security plugins:** some add their own hotlink rules. Check their settings.

## 7. Check .htaccess files

On Apache and LiteSpeed servers, an `.htaccess` file can block access. Check two places:

1. The main `.htaccess` in the site root.
2. Any `.htaccess` inside `wp-content/uploads`.

A rule that blocks PHP files in uploads is normal and good for security. A rule like `Deny from all` or `Require all denied` with no file filter blocks every image. Rename the uploads `.htaccess` to `.htaccess-old` and test. If images come back, rebuild that file with only the rules you need.

If you find code you do not recognise, redirect rules to strange domains or long encoded strings, treat the site as possibly hacked.

## 8. Regenerate missing thumbnails

Sometimes the original image is fine but the resized versions are missing. This happens after a theme change, a partial migration or a failed upload. The console shows 404s for files like `photo-300x200.jpg`.

Rebuild them with WP-CLI:

```bash
wp media regenerate --only-missing --yes
```

To rebuild every size, which is slower on big sites:

```bash
wp media regenerate --yes
```

Without command line access, the free **Regenerate Thumbnails** plugin does the same from wp-admin.

## 9. When only the media library is not loading

If images show on the site but **Media → Library** is blank or keeps spinning, the problem is usually in the admin request that loads the grid.

1. Switch to list view by opening `/wp-admin/upload.php?mode=list`. If list view works, the grid request is failing.
2. In the **Network** tab, find the `admin-ajax.php` request and open its **Response**. A PHP warning or HTML at the start of the response breaks the grid.
3. Turn on logging in `wp-config.php` to see the exact error:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

The error is written to `wp-content/debug.log`. Turn debugging off again when you are done.

4. Test with plugins off and a default theme. The **Health Check & Troubleshooting** plugin lets you do this for your own login only, while visitors still see the normal site.

## Images still broken?

Broken images make a site look abandoned, and on a shop they stop sales. I fix WordPress problems for UK, US and European businesses, from missing images and broken migrations to hacked sites. You get a fixed price agreed before any work starts. [Tell me what you are seeing](/contact/), or if the site is down or hacked, [get emergency WordPress help](/hacked-wordpress-repair/).
