---
title: "WordPress Too Many Redirects: How to Fix ERR_TOO_MANY_REDIRECTS"
description: "WordPress too many redirects error? Fix ERR_TOO_MANY_REDIRECTS step by step: cookies, cache, Site URL, Cloudflare SSL, .htaccess, plugins and wp-admin loops."
date: 2026-12-03
category: Troubleshooting
tags: [too many redirects, err_too_many_redirects, redirect loop, wordpress errors, cloudflare ssl, htaccess, wp-config]
faq:
  - q: "What causes ERR_TOO_MANY_REDIRECTS in WordPress?"
    a: "Two rules are sending the browser back and forth, so it never reaches a page. The most common causes are a WordPress Address and Site Address that do not match how the site is served (http vs https, www vs non-www), Cloudflare's Flexible SSL mode on a site that forces HTTPS, duplicate redirect rules in .htaccess or the host panel, and redirect, SSL or cache plugins."
  - q: "How do I fix \"redirected you too many times\" in WordPress?"
    a: "Start by clearing cookies or opening a private window. Then clear the site, server and CDN cache. If it still loops, check the WordPress Address and Site Address, your Cloudflare SSL mode, your .htaccess rules and your plugins, in that order. Use curl -I -L to see exactly where each redirect points."
  - q: "How do I change the WordPress URL if I cannot log in?"
    a: "Add define( 'WP_HOME', 'https://example.com' ); and define( 'WP_SITEURL', 'https://example.com' ); to wp-config.php, using your real address. Or run wp option update home and wp option update siteurl with WP-CLI. Both work without wp-admin."
  - q: "Which Cloudflare SSL mode should I use for WordPress?"
    a: "Use Full (strict) when your server has a valid SSL certificate, which most hosts provide for free. Flexible makes Cloudflare talk to your server over plain HTTP, so a site that redirects HTTP to HTTPS keeps redirecting forever."
  - q: "Can a hack cause too many redirects?"
    a: "It can, but it is less common. Malware usually sends visitors to a different, spammy site rather than looping on your own domain. If the redirect chain leaves your domain, or the siteurl and home options contain an address you do not recognise, treat it as a hack."
---

**Quick answer:** "WordPress too many redirects" (`ERR_TOO_MANY_REDIRECTS`, or "redirected you too many times") means two rules are bouncing the browser between addresses, so it never gets a page. Clear your cookies and cache first. If it still loops, the cause is almost always one of these: the WordPress Address and Site Address do not match how the site is served (http vs https, www vs non-www), Cloudflare is set to Flexible SSL, `.htaccess` has a duplicate redirect, or a plugin is redirecting. Below is the order I check them in.

A typical loop looks like this: the server says "go to https", Cloudflare fetches the page over http, the server says "go to https" again, and so on. The browser gives up after about 20 hops.

## Step 1: Clear cookies or try a private window

Browsers remember redirects. A 301 redirect can be cached even after you fix the cause, and stale login cookies can cause loops in wp-admin.

1. Open the site in a private or incognito window.
2. If it loads there, clear cookies and cached data for your domain in your normal browser.
3. Try another browser or your phone on mobile data.

If the private window loads fine, you are done. If it still loops, the problem is on the server.

## Step 2: Clear site, server and CDN cache

A caching plugin, your host's server cache or a CDN can keep serving an old redirect after you have fixed it. Clear all of them:

- Your caching plugin (WP Rocket, W3 Total Cache, LiteSpeed Cache and so on).
- Your host's cache, from its dashboard.
- Cloudflare or another CDN: **Caching → Configuration → Purge Everything**.

Do this again after every change below, or you may be testing an old answer.

## Step 3: Fix a WordPress Address and Site Address mismatch

This is the most common cause of a WordPress too many redirects error. WordPress stores two addresses: the **WordPress Address (siteurl)** and the **Site Address (home)**. If they say `http://` but your host forces `https://`, or they say `www` but the server strips it, each side keeps redirecting to its own version.

If you can log in, go to **Settings → General** and make both addresses match exactly how the site should load, for example `https://example.com`. Same protocol, same www or no www, no trailing slash.

If you cannot log in, set them in `wp-config.php`, above the line that says `/* That's all, stop editing! */`:

```php
define( 'WP_HOME', 'https://example.com' );
define( 'WP_SITEURL', 'https://example.com' );
```

These override the database values. Settings → General will show them greyed out while the defines are there.

With WP-CLI you can fix the database values directly:

```bash
wp option get home
wp option get siteurl
wp option update home 'https://example.com'
wp option update siteurl 'https://example.com'
```

If WordPress lives in a subfolder, `siteurl` includes that folder (for example `https://example.com/wp`) while `home` does not. Keep that difference if your site was set up that way.

## Step 4: HTTPS behind Cloudflare, a proxy or a load balancer

This one catches a lot of people. When Cloudflare's SSL mode is **Flexible**, visitors reach Cloudflare over HTTPS, but Cloudflare reaches your server over plain HTTP. Your server or WordPress sees an HTTP request and redirects to HTTPS. Cloudflare fetches it over HTTP again. Loop.

The fix: in Cloudflare, go to **SSL/TLS → Overview** and choose **Full (strict)**. This needs a valid certificate on your server. Most hosts give you one free (often Let's Encrypt), or you can install a Cloudflare Origin Certificate. Avoid Flexible on any site that forces HTTPS.

The same problem happens behind a load balancer or reverse proxy that ends SSL and talks to WordPress over HTTP. WordPress checks `$_SERVER['HTTPS']` to decide if the request is secure, and behind a proxy that is not set. The proxy usually sends an `X-Forwarded-Proto` header instead. Add this to `wp-config.php`, above the "stop editing" line:

```php
if ( isset( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && 'https' === $_SERVER['HTTP_X_FORWARDED_PROTO'] ) {
	$_SERVER['HTTPS'] = 'on';
}
```

Only use this when your site really sits behind a proxy you trust, such as Cloudflare, your host's load balancer or your own Nginx. Anyone can send that header. Ideally the server only accepts traffic from the proxy. Many managed hosts already handle this for you, so check with them before adding it.

## Step 5: Look for duplicate redirect rules in .htaccess

On Apache and LiteSpeed servers, `.htaccess` often contains HTTPS or www redirects added by a previous developer, a plugin or the host. If your host panel also has a "force HTTPS" switch, or the rule points the opposite way to your Site URL, you get a loop.

Download `.htaccess` from your site root and make a backup copy. A clean WordPress `.htaccess` looks like this:

```apache
# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress
```

Temporarily replace the file with only this block. If the loop stops, add your other rules back one at a time. Keep one HTTPS redirect in one place, either `.htaccess`, the host panel or Cloudflare, not all three.

On Nginx there is no `.htaccess`. Redirects live in the server config, so ask your host to check them.

## Step 6: Disable plugins that redirect

Redirect managers, SSL plugins, SEO plugins with redirect features, caching plugins and multilingual plugins can all add redirects. Two can easily fight each other.

Without wp-admin, rename `wp-content/plugins` to `plugins-off` over SFTP. WordPress then loads no plugins. If the site works, rename the folder back and turn plugins on one by one until the loop returns.

With WP-CLI it is quicker:

```bash
wp plugin list --status=active
wp plugin deactivate --all
```

Save the list first so you can turn them back on. Then reactivate them one at a time:

```bash
wp plugin activate plugin-name
```

If switching to a default theme also fixes it, look for `wp_redirect()` or `template_redirect` code in your theme's `functions.php`.

## Step 7: Loops only in wp-admin

If the front end works but `/wp-admin/` or `/wp-login.php` keeps redirecting, look at:

- **Cookies.** Clear them for the domain. A login cookie set on `www` will not work on the non-www address. Check for a `COOKIE_DOMAIN` define in `wp-config.php` that does not match your domain.
- **`FORCE_SSL_ADMIN`.** `define( 'FORCE_SSL_ADMIN', true );` sends wp-admin to HTTPS. Behind a proxy without the Step 4 fix, WordPress never sees HTTPS and keeps redirecting. Add the `X-Forwarded-Proto` fix, or remove the define while you test.
- **Security plugins** that move or protect the login URL.

For other ways to get back in, see my guide to [getting back in when you are locked out of WordPress admin](/blog/locked-out-of-wordpress-admin/).

## Use curl to see the redirect chain

Guessing is slow. `curl` shows every hop:

```bash
curl -I -L --max-redirs 10 https://example.com
```

`-I` asks only for headers, `-L` follows redirects and `--max-redirs` stops it looping forever. You get one block per hop. Read the status line and the `Location` header in each:

```text
HTTP/2 301
location: https://www.example.com/

HTTP/2 301
location: https://example.com/
```

Here `example.com` sends you to `www`, and `www` sends you back. One of those rules must go. Patterns to look for:

- **http → https → http:** Flexible SSL or a missing `X-Forwarded-Proto` fix.
- **www ↔ non-www:** Site URL and a server rule disagree.
- **Same URL every time:** usually a cache or a plugin.
- A `server` or `x-redirect-by` header can tell you who sent it. WordPress adds `X-Redirect-By: WordPress` to its own redirects, and some plugins add their name.

## When it is actually malware

A loop on your own domain is almost always configuration. But if curl shows the chain leaving your domain for an address you do not know, or `home` and `siteurl` contain a strange URL, the site may be hacked. Do not just change the setting back. Follow my [WordPress redirect hack fix](/blog/wordpress-redirect-hack-fix/) guide to remove the malware and the back door.

If the redirect stops but the site now shows a fatal error, see [there has been a critical error on this website](/blog/there-has-been-a-critical-error-wordpress/).

## Checklist

- [ ] Test in a private window and clear cookies
- [ ] Purge plugin, server and CDN cache after every change
- [ ] Make WordPress Address and Site Address match the real URL
- [ ] Set Cloudflare SSL to Full (strict), not Flexible
- [ ] Add the `X-Forwarded-Proto` fix only behind a trusted proxy
- [ ] Keep one HTTPS and one www redirect, in one place
- [ ] Disable plugins to find the one redirecting
- [ ] Use `curl -I -L` to read the chain

## When to get expert help

Most redirect loops take minutes once you see the chain. Get help when:

- Curl shows the redirect leaving your domain.
- The loop involves a load balancer, Nginx config or multisite domain mapping you cannot access.
- Fixing one loop breaks login, checkout or another language version of the site.
- It is your live store and every minute down costs sales.

## Need help?

I trace redirect loops hop by hop, fix the rule that causes them and leave one clean redirect in the right place. If your site is stuck in a loop right now, [hire me to fix it](/hire/#wp-support).
