---
title: "WordPress Redirect Hack: How to Fix a Site Redirecting to Spam"
description: "WordPress site redirecting to spam or scam pages? Why it happens, why you may not see it yourself, and how to find and remove the redirect for good."
date: 2026-11-30
category: Security
tags: [hacked wordpress, redirect hack, malware removal, wordpress security, spam redirect]
faq:
  - q: "Why is my WordPress site redirecting to another site?"
    a: "Usually because malware has been injected into your files or database. It adds code that sends some visitors to spam, gambling, fake prize or scam pages. Less often, a wrong Site URL setting or a bad redirect rule causes a redirect loop, which is a configuration problem rather than a hack."
  - q: "Why does the redirect only happen sometimes?"
    a: "Redirect malware is designed to hide. It often targets only mobile visitors, only people coming from Google, only first-time visitors, or skips anyone logged in to WordPress. That is why the site can look normal to you while customers see spam."
  - q: "Where is WordPress redirect malware usually hidden?"
    a: "Common places are the .htaccess file, wp-config.php, index.php, the active theme's header.php or functions.php, fake or modified plugins, wp-content/uploads, and the database: the siteurl and home options, widget content and scripts injected into posts."
  - q: "Will a security plugin remove a redirect hack?"
    a: "It may find part of it. Redirect malware is often obfuscated and split between files and the database, and there is usually a back door that lets it return. A full manual clean-up and closing the original entry point are needed to stop it coming back."
  - q: "How do I stop the redirect hack coming back?"
    a: "Remove every infected file and database entry, delete unknown admin users, update WordPress, plugins and themes, replace nulled software, change all passwords and the WordPress security keys, and block PHP from running in the uploads folder."
---

**Quick answer:** if your WordPress site sends visitors to spam, gambling or scam pages, malware has almost certainly been injected into your files or database. To fix it you need to remove the redirect code **and** the back door that put it there, then close the hole the attacker used. Otherwise it returns within days.

Here is how redirect hacks work, how to confirm one, and how to remove it properly.

## Why you might not see the redirect yourself

Redirect malware is built to stay hidden from the site owner. It commonly:

- redirects **only mobile** visitors,
- redirects **only visitors coming from Google** or social media,
- redirects **only once per visitor** (using a cookie),
- **skips anyone logged in** to WordPress.

So the site looks fine on your laptop while customers on their phones end up on a scam page. Test properly before deciding it is not hacked.

## How to confirm a redirect hack

1. Open your site in a **private window on your phone**, using mobile data rather than your office Wi-Fi.
2. Search Google for your business and **click your own result**.
3. Search `site:yourdomain.com` and look for pages you never created.
4. Check **Google Search Console → Security issues**.
5. Use an online scanner to fetch your site from outside.

If any of these show a redirect or spam, treat the site as hacked.

## Not every redirect is a hack

| Symptom | Likely cause |
| --- | --- |
| Redirects to spam, gambling, "you won" or fake update pages | **Malware** |
| "Too many redirects" / redirect loop to your own site | Site URL, SSL or redirect plugin settings |
| Redirects only after a domain or HTTPS change | Configuration |

If it is a loop to your own domain, check **Settings → General**, your SSL setup and any redirect plugins first.

## Where redirect malware hides

- **`.htaccess`**: rewrite rules sending certain visitors elsewhere.
- **`wp-config.php` and `index.php`**: a few lines of obfuscated PHP at the very top or bottom.
- **Theme files**: `header.php`, `footer.php` and `functions.php` of the active theme.
- **Fake plugins**: plugins with harmless-sounding names you never installed, sometimes hidden from the plugin list.
- **`wp-content/uploads`**: `.php` files that should not be there.
- **The database**: changed `siteurl` and `home` options, `<script>` tags injected into posts, widgets or theme options.
- **JavaScript files**: code appended to theme or plugin `.js` files.

## How to remove a WordPress redirect hack

1. **Back up everything first**, infected or not. It is your safety net and your evidence.
2. **Change all passwords**: hosting, SFTP, database, every WordPress admin.
3. **Replace WordPress core files** with a fresh copy (keeping `wp-content` and `wp-config.php`).
4. **Reinstall every plugin and theme** from the official source. Delete anything nulled or unknown.
5. **Inspect `wp-config.php`, `.htaccess` and the active theme** line by line.
6. **Remove PHP files from `uploads`**, then block PHP from running there.
7. **Search the database** for `<script`, `eval(`, `base64_decode` and unfamiliar domains, and check `siteurl` and `home`.
8. **Delete unknown admin users** and rotate the security keys in `wp-config.php`.
9. **Update everything**, then test again on a phone, from Google, in a private window.
10. **Request a review in Search Console** if Google flagged the site. See [how to remove the "This site may be hacked" warning](/blog/remove-this-site-may-be-hacked-warning/).

For the full first-hour checklist, read [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/).

## Why the redirect keeps coming back

If you clean it and it returns days later, a **back door** was missed, or the original hole (usually an outdated plugin) is still open. Other infected sites on the **same hosting account** can also reinfect a clean site. Every site on the account has to be cleaned together.

## Need it fixed now?

Every hour a site redirects to spam costs you visitors, Google rankings and trust. I remove redirect hacks by hand, close the entry point and handle the Google review, with a fixed price, **no fix, no fee**, and a 30-day reinfection guarantee. [Hacked WordPress repair, 24/7](/hacked-wordpress-repair/).
