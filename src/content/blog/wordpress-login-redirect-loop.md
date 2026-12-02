---
title: "WordPress Login Redirect Loop: Why wp-admin Keeps Sending You Back"
seoTitle: "WordPress Login Redirect Loop: How to Fix It"
description: "WordPress keeps redirecting you back to the login page? The 7 causes of the wp-admin login loop, how to check each one, and the fixes that get you back in."
date: 2027-01-10
category: Troubleshooting
tags: [wordpress errors, login redirect loop, wp-admin, wp-config, cookies]
faq:
  - q: "Why does WordPress keep redirecting me to the login page?"
    a: "WordPress accepts your password but cannot keep you logged in, so wp-admin sends you back to wp-login.php. The usual causes are old cookies, a mismatch between the WordPress Address and Site Address (http and https, or www and non-www), an HTTPS problem behind Cloudflare or a proxy, a plugin conflict, a broken .htaccess file or a cache serving the login page."
  - q: "How do I fix the WordPress login loop without access to wp-admin?"
    a: "Use your host's file manager or SFTP. Clear your browser cookies first, then set WP_HOME and WP_SITEURL in wp-config.php, rename the plugins folder to disable all plugins, and rename .htaccess so WordPress can create a fresh one. You do not need wp-admin for any of these steps."
  - q: "Can Cloudflare cause a WordPress login redirect loop?"
    a: "Yes. With Cloudflare's SSL mode set to Flexible, visitors use https but Cloudflare talks to your server over http. WordPress then thinks the request is insecure and keeps redirecting. Switch the SSL mode to Full (strict) or tell WordPress the request is https in wp-config.php."
  - q: "Will clearing cookies fix the WordPress login loop?"
    a: "Sometimes. Old or duplicate login cookies, often left over after a move from http to https or a domain change, are a common cause. Clear cookies for your site only, or try a private window. If the loop also happens in a private window, the problem is on the site, not in your browser."
  - q: "Can a hacked site cause a login redirect loop?"
    a: "Yes. Malware sometimes adds redirect code to wp-config.php, .htaccess, the theme or a fake plugin, or changes the site URL in the database. If you find code you do not recognise or admin users you did not create, treat the site as hacked."
---

**Quick answer:** A WordPress login redirect loop means WordPress accepts your password but cannot keep you logged in, so `/wp-admin/` sends you straight back to `wp-login.php`. Clear your cookies first. If that does not work, check that the site URL matches exactly (https and www), fix HTTPS behind Cloudflare or a proxy, disable plugins, and reset `.htaccess`. All of these can be done without wp-admin.

Work through the steps below in order. Each one takes a few minutes.

## Is it a login loop or "too many redirects"?

These two look similar but have different fixes.

- **Login loop**: the login page loads, you enter your details, and you land back on the login page. Sometimes `reauth=1` appears in the address bar. Follow this guide.
- **Too many redirects**: the browser shows "ERR_TOO_MANY_REDIRECTS" and no page loads at all. See [how to fix too many redirects in WordPress](/blog/wordpress-too-many-redirects/).

Before you change anything, take a backup of the site files and database from your hosting panel.

## 1. Clear cookies and try a private window

WordPress keeps you logged in with cookies. If old cookies are left from a move to https or a domain change, your browser may send the wrong ones.

1. Clear cookies for your site only (in Chrome: padlock icon in the address bar, then **Cookies and site data**).
2. Open a private or incognito window and log in again.
3. Try another browser or your phone on mobile data.

If you can log in from a private window, the problem was your browser. If the loop happens everywhere, the problem is on the site. Carry on.

## 2. Check the site URL matches exactly

This is the most common cause. WordPress stores two addresses: **WordPress Address** (`siteurl`) and **Site Address** (`home`). If they say `http://` but the site runs on `https://`, or one has `www` and the other does not, the login cookie is set for one address and checked on the other.

Open `wp-config.php` in the site's root folder through your host's file manager or SFTP. Add these lines just above `/* That's all, stop editing! */`, using your real address:

```php
define( 'WP_HOME', 'https://www.example.com' );
define( 'WP_SITEURL', 'https://www.example.com' );
```

Use the exact version your site loads on, with or without `www`, and no slash at the end. These lines override the database values, so you can test straight away.

You can also fix it in the database. In phpMyAdmin, open the `wp_options` table (your prefix may differ) and edit the `siteurl` and `home` rows.

## 3. Fix HTTPS behind Cloudflare, a proxy or a load balancer

If your site uses Cloudflare, a CDN or a host with a load balancer, the visitor may use https while your server receives the request over http. WordPress then thinks the login is insecure, especially if `FORCE_SSL_ADMIN` is on, and keeps redirecting.

- **Cloudflare**: go to **SSL/TLS** and change the mode from **Flexible** to **Full (strict)**. Your server needs a valid certificate for this. Most hosts give one free through Let's Encrypt.
- **Other proxies**: tell WordPress the request is secure. Add this near the top of `wp-config.php`:

```php
if ( isset( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https' ) {
    $_SERVER['HTTPS'] = 'on';
}
```

## 4. Disable all plugins

Security, redirect, membership, caching and login customiser plugins can all break the login. To test, disable every plugin at once without wp-admin:

1. In the file manager or SFTP, go to `wp-content`.
2. Rename the `plugins` folder to `plugins-off`.
3. Try to log in.

If it works, rename the folder back to `plugins`. WordPress will show all plugins as inactive. Turn them back on one at a time until the loop returns. That plugin is the cause. Update it, replace it or ask its developer. If the loop started right after an update, the same method applies.

If you have WP-CLI on your server, `wp plugin deactivate --all` does the same job.

## 5. Switch to a default theme

A theme can also redirect the login, usually through custom login code in `functions.php`. In `wp-content/themes`, rename your active theme's folder. WordPress falls back to a default theme such as Twenty Twenty-Five, if one is installed. If the login then works, the theme is the cause.

## 6. Reset the .htaccess file

A broken or edited `.htaccess` file on Apache or LiteSpeed servers can send login requests to the wrong place. Rename `.htaccess` in the root folder to `.htaccess-old`, then create a new one with the default WordPress rules:

```apache
# BEGIN WordPress
RewriteEngine On
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
# END WordPress
```

Later, go to **Settings → Permalinks** and click **Save** to rebuild it properly. On Nginx servers there is no `.htaccess`. Ask your host to check the server rules instead.

## 7. Clear every cache and refresh the security keys

A cache that stores `wp-login.php` or `/wp-admin/` will show every visitor the same logged-out page.

- Purge your caching plugin, your host's server cache and your CDN.
- Make sure `/wp-admin/` and `wp-login.php` are excluded from page caching. Most hosts do this by default, but custom rules can break it.

Next, refresh the security keys. This logs everyone out and removes all old login cookies. Get a new set from `https://api.wordpress.org/secret-key/1.1/salt/` and replace the eight `AUTH_KEY` to `NONCE_SALT` lines in `wp-config.php`.

Also check `wp-config.php` for a `COOKIE_DOMAIN` line. If it names a different domain, remove it or correct it.

## Could it be a hack?

If none of the steps work, or the loop came back after you fixed it, look for signs of malware:

- code you do not recognise in `wp-config.php`, `.htaccess` or the theme, such as `eval(`, `base64_decode` or long strings of random characters,
- a `siteurl` or `home` value in the database that points to a strange domain,
- admin users you did not create,
- plugins in the folder that you never installed.

Any of these means you should follow [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/) before you do anything else.

## How to stop it happening again

- When you move to https or change domain, update both URLs and test the login in a private window.
- Use Cloudflare's Full (strict) mode, never Flexible.
- Test plugin updates on a staging copy first.
- Keep daily off-site backups so you can roll back quickly.

## Still locked out?

Being locked out of your own site means no new orders, no updates and no way to fix anything else. I fix WordPress emergencies 24/7 for UK, US and European businesses: login loops, lockouts, critical errors and hacked sites. You get a fixed price before any work starts, and **no fix, no fee**. [Get emergency WordPress help](/hacked-wordpress-repair/).
