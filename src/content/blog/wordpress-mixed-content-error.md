---
title: "WordPress Mixed Content Error: How to Fix It After Moving to HTTPS"
seoTitle: "WordPress Mixed Content Error: How to Fix It"
description: "WordPress mixed content or Not Secure warning after SSL? Find every http:// resource, fix the database safely with WP-CLI, then force HTTPS properly."
date: 2026-12-01
category: Troubleshooting
tags: [mixed content, https, ssl, not secure warning, wp-cli, search-replace, cloudflare ssl]
faq:
  - q: "What causes a mixed content error in WordPress?"
    a: "Your page loads over HTTPS, but some images, scripts, stylesheets, fonts or iframes on it still load from http:// addresses. This usually happens after adding SSL, because old URLs stay saved in the database, theme files, page builder CSS and settings."
  - q: "Why does WordPress still say Not Secure after installing SSL?"
    a: "Usually because of mixed content: the page itself is HTTPS, but parts of it are still loaded over HTTP. It can also mean the certificate is invalid or expired, or that the WordPress Address and Site Address in Settings → General still start with http://."
  - q: "How do I fix mixed content in WordPress without a plugin?"
    a: "Set both URLs in Settings → General to https, back up the database, then run wp search-replace 'http://example.com' 'https://example.com' --all-tables --precise with WP-CLI, after a dry run. Then fix any hard-coded URLs in theme files, regenerate page builder CSS and clear all caches."
  - q: "Is Really Simple SSL enough to fix mixed content?"
    a: "It can hide the problem quickly by rewriting http:// links as pages are served. That is fine as a stopgap. The lasting fix is to update the URLs in the database and files, so the site does not depend on a plugin to look secure."
  - q: "Can Cloudflare cause mixed content in WordPress?"
    a: "Yes. With Cloudflare's Flexible SSL mode, your server receives plain HTTP requests, so WordPress may build http:// links. Switch Cloudflare to Full (strict) with a valid certificate on your server."
---

**Quick answer:** a WordPress mixed content error means your page loads over HTTPS, but some images, scripts, stylesheets or iframes on it still load from `http://` addresses. Browsers then block parts of the page or show a "Not Secure" warning instead of the padlock. To fix it, set both URLs in **Settings → General** to `https://`, back up, then replace old `http://` URLs in the database with WP-CLI or a search-replace plugin. After that, fix hard-coded URLs in theme files, page builder CSS and third-party embeds.

It almost always shows up right after adding an SSL certificate or moving to a new host. WordPress stores full URLs in the database, so every image and link added before the switch still says `http://`.

## What mixed content is, and why browsers care

An HTTPS page is encrypted. If it pulls in a file over plain HTTP, that file can be read or changed on the way. A changed script could take over the whole page. So browsers treat mixed content as a security problem.

Roughly, browsers split it into two groups. Exact behaviour differs between browsers and versions, so treat this as a guide:

- **Active content**, such as scripts, stylesheets, iframes and fonts. Modern browsers block it. Your layout breaks, sliders stop working or forms disappear.
- **Passive content**, such as images, audio and video. Chrome and other modern browsers try to upgrade these to `https://` automatically, and block them if that fails. Some browsers still load them and drop the padlock or show a warning.

Either way, the fix is the same: every URL on the page should be `https://`.

## How to find mixed content

Do this first, so you know what you are fixing.

1. **Browser console.** Open the page, press F12 and go to the **Console** tab. Each problem appears as a message starting with "Mixed Content", naming the insecure URL.
2. **Security panel.** In Chrome DevTools, the **Security** panel (in newer versions, **Privacy and security**) shows whether the page is secure and why not.
3. **View source.** Press Ctrl+U (Cmd+Option+U on Mac) and search for `http://`. Ignore plain links to other sites. You are looking for `src=`, `href=` on stylesheets, `url(` in CSS and `srcset=`.
4. **From the command line**, to list every `http://` address on a page:

```bash
curl -s https://example.com/ | grep -o 'http://[^"'"'"' )]*' | sort -u
```

5. **Online scanners.** Several free mixed content checkers crawl a few pages for you. Useful for bigger sites, but check the important pages yourself too.

Check a few page types: the home page, a blog post, a product page, the checkout. Different templates often have different problems.

## Step 1: Set both WordPress URLs to HTTPS

Go to **Settings → General**. Both **WordPress Address (URL)** and **Site Address (URL)** should start with `https://`, and match exactly how the site loads (www or not).

If these fields are greyed out, they are set in `wp-config.php` with `WP_HOME` and `WP_SITEURL`. Change them there.

This only fixes URLs WordPress builds on the fly. Content already saved in the database still has the old addresses. That is the next step.

## Step 2: Fix the database with search-replace

This is where most mixed content lives: post content, image URLs, widgets, theme options and plugin settings.

**Back up the database first.** A search-replace touches every table, and a typo can break the site.

### With WP-CLI

Run a dry run first. It shows how many replacements would be made in each table without changing anything:

```bash
wp search-replace 'http://example.com' 'https://example.com' --all-tables --precise --dry-run
```

If the numbers look sensible, run it for real:

```bash
wp search-replace 'http://example.com' 'https://example.com' --all-tables --precise
```

What the options do:

- `--all-tables` includes every table in the database, not only the ones with your WordPress prefix. Leave it out if other apps share the database.
- `--precise` makes WP-CLI handle every value with PHP, which is slower but safer with serialized data.

WP-CLI unserializes data before replacing, so serialized widget and theme settings are not corrupted. This is why you should never do a plain SQL `REPLACE()` or a find-and-replace on an exported `.sql` file. Changing the length of a serialized string breaks it.

A few things to check:

- **www and non-www addresses.** If old content uses both, run it for `http://www.example.com` too, replacing it with your real address.
- **Escaped URLs.** Some plugins and page builders store URLs in JSON with escaped slashes, like `http:\/\/example.com`. A normal search will not match those. Run a dry run for that form too:

```bash
wp search-replace 'http:\/\/example.com' 'https:\/\/example.com' --all-tables --precise --dry-run
```

- **GUIDs.** The `guid` column in `wp_posts` holds post IDs that feeds use. Changing http to https there is usually harmless, but you can add `--skip-columns=guid` if you prefer to leave it alone.

### With a plugin

No SSH? **Better Search Replace** does the same job from wp-admin and also handles serialized data. Run it with "dry run" ticked first, then for real. Delete the plugin when you are done.

## Step 3: Hard-coded URLs in theme files

Some themes and child themes have `http://` written straight into `header.php`, `footer.php`, `functions.php` or CSS files. The database search will not touch those.

Search your theme folder over SSH:

```bash
grep -rn "http://" wp-content/themes/your-theme/
```

Change your own domain to `https://`. For external files, check the HTTPS version exists first. If the file is in a parent theme you did not build, update the theme or fix it in a child theme, or your change will be lost at the next update.

## Step 4: Page builders, widgets and the Customizer

**Elementor** keeps generated CSS files and its own data. Use **Elementor → Tools → Replace URL** to swap the old address, then regenerate CSS and data from the same Tools screen (the button names change between versions). Other builders like Divi, Beaver Builder and WPBakery have their own cache or CSS regeneration setting.

Also check:

- **Appearance → Customize → Additional CSS** for `url(http://...)` backgrounds.
- **Widgets** with custom HTML or image URLs.
- **Theme options panels** with logo, favicon or background URLs.
- **Menus** with custom links.

The database search-replace usually fixes these. If one survives, edit it by hand.

## Step 5: Third-party embeds and CDN URLs

Not every `http://` address is yours.

- **Old embeds**: maps, videos, widgets, ad scripts or chat tools pasted years ago. Most services support HTTPS now. Change the URL to `https://` and test. If a service has no HTTPS version, replace or remove it.
- **CDN settings**: if a CDN or optimisation plugin rewrites asset URLs to `http://cdn.example.com`, change that setting to `https://`.
- **Fonts and icon libraries** loaded by an old theme from `http://` addresses.

## Step 6: Force HTTPS with one redirect

Once the content is fixed, make sure every request ends up on HTTPS. On Apache or LiteSpeed, add this to `.htaccess`, above the `# BEGIN WordPress` block:

```apache
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}/$1 [R=301,L]
```

Many hosts have a "Force HTTPS" switch that does the same thing. Use one place, not both. On Nginx the redirect goes in the server config.

Behind Cloudflare or a load balancer, `%{HTTPS}` may always be "off" because the proxy talks to your server over HTTP. That rule then loops forever. Read [how to fix too many redirects in WordPress](/blog/wordpress-too-many-redirects/) before adding it there.

**HSTS** (`Strict-Transport-Security`) tells browsers to always use HTTPS for your domain. It is worth adding once everything works, but start with a short `max-age`. Browsers remember it, so a mistake can lock visitors out of any part of the site that is not on HTTPS yet.

## Step 7: Cloudflare Flexible SSL

If you use Cloudflare, check **SSL/TLS → Overview**. In **Flexible** mode, visitors get HTTPS from Cloudflare, but Cloudflare talks to your server over plain HTTP. WordPress sees an HTTP request and may build `http://` links for scripts and styles. That causes mixed content, and often redirect loops too.

Switch to **Full (strict)**. Your server needs a valid certificate for this, which most hosts provide free, or you can use a Cloudflare Origin Certificate.

## Safety nets, not fixes

Two tools can make the warnings go away quickly. Both are fine while you work, but neither fixes the cause.

**`upgrade-insecure-requests`.** This header tells the browser to request every `http://` resource on the page over `https://` instead:

```apache
Header always set Content-Security-Policy "upgrade-insecure-requests"
```

If a file does not exist on HTTPS, it simply fails to load. Use it as a backstop after fixing the data, not instead of it.

**Plugins like Really Simple SSL.** They rewrite `http://` links in the page as it is served. Quick and useful in an emergency. But the old URLs are still in your database, and the site now depends on the plugin. If it is ever removed, the warnings come back. Fix the data, then you can usually turn the fixer off.

## After the fix

1. Clear every cache: caching plugin, host cache, CDN and your browser.
2. Load the key pages and check the Console again.
3. Test forms, checkout, sliders and embeds.
4. In Google Search Console, make sure the HTTPS version of the site is added.

If you are mid-migration, my guide to [moving WordPress to a new host](/blog/move-wordpress-to-new-host/) covers SSL and URL changes as part of the move.

## Checklist

- [ ] Find the insecure URLs in the Console and page source
- [ ] Set WordPress Address and Site Address to https
- [ ] Back up the database
- [ ] Run `wp search-replace` with `--dry-run`, then for real
- [ ] Check www, non-www and escaped `http:\/\/` URLs
- [ ] Fix hard-coded URLs in theme and child theme files
- [ ] Replace URLs and regenerate CSS in your page builder
- [ ] Update embeds, CDN settings and fonts to https
- [ ] One HTTPS redirect, in one place
- [ ] Cloudflare on Full (strict), not Flexible
- [ ] Clear all caches and test again

## When to get expert help

Mixed content is usually a one-hour job once you find it. It gets harder when:

- You have no SSH access and the database is large.
- The site uses several page builders or a multisite network with different domains.
- Fixing it causes a redirect loop or breaks checkout.
- The `http://` addresses point to domains you do not recognise. That is not mixed content from a migration. It can be injected malware, and it needs cleaning, not search-replace.

## Need help?

I fix mixed content and SSL problems as part of [WordPress bug fixing and support](/hire/#wp-support): I find every insecure URL, fix the database safely, sort out Cloudflare and leave one clean HTTPS redirect. If you found scripts loading from strange domains, my [hacked WordPress repair](/hacked-wordpress-repair/) service removes the malware by hand and closes the hole. For anything else, [hire me](/hire/).
