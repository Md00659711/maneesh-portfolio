---
title: "Japanese Keyword Hack in WordPress: How to Find and Remove It"
description: "Japanese spam pages in Google for your site? How to confirm the Japanese keyword hack in WordPress, find the hidden files, clean it and fix Google."
date: 2026-12-31
category: Security
tags: [japanese keyword hack wordpress, japanese spam pages google, japanese characters in google search results, hacked wordpress, seo spam, malware removal]
faq:
  - q: "What is the Japanese keyword hack in WordPress?"
    a: "It is an SEO spam hack. Attackers get into a WordPress site and make it serve thousands of auto-generated pages in Japanese, usually selling fake brand goods. The pages are often shown only to Googlebot, so the owner sees a normal site while Google indexes the spam under their domain."
  - q: "Why do Japanese characters show in Google search results for my site?"
    a: "If you did not publish Japanese content, it almost always means the site has been hacked and is serving spam pages to Google. Search site:yourdomain.com and check Google Search Console's Security issues and Pages reports. Treat it as a hack until you have proved otherwise."
  - q: "Why can't I see the Japanese spam pages when I visit my site?"
    a: "The malware uses cloaking. It checks the visitor's user agent, IP address or referrer and shows the spam only to search engine crawlers, or only to visitors arriving from Google. Use URL Inspection in Search Console and 'View crawled page' to see what Google actually got."
  - q: "How do I remove Japanese spam pages from Google?"
    a: "First clean the site so the spam URLs return 404 or 410. Remove them from your sitemap and let Google recrawl. Use the Removals tool in Search Console for urgent URLs, and request a review if Google has flagged a security issue. Deindexing takes time, often weeks."
  - q: "Can the Japanese keyword hack come back after cleaning?"
    a: "Yes, if a back door is missed or the original entry point stays open. Attackers often leave several back doors, add hidden admin users or add themselves as Search Console owners. Remove all of them, rotate every password and the WordPress security keys, and update or replace the vulnerable plugin or theme."
---

**Quick answer:** the **Japanese keyword hack in WordPress** makes your site serve thousands of auto-generated spam pages in Japanese, usually selling fake brand goods. The pages are often shown only to Googlebot, so your own visits look normal. If you see Japanese titles in Google for your domain and you never wrote any, your site is hacked. To fix it you need to remove the spam generator and every back door, close the entry point, and then help Google drop the spam URLs.

Here is how to confirm it, where it hides, and how I would clean it up step by step.

## What the Japanese keyword hack is

Attackers break in, usually through an outdated plugin, a stolen password or a nulled theme. They then add code that generates spam pages on the fly. Each page has a Japanese title and text stuffed with keywords and links to a shop.

The goal is not your visitors. It is your domain's standing with Google. Your site lends trust to their spam, and their pages rank under your name.

Most versions use **cloaking**. The code checks who is asking:

- If it looks like **Googlebot**, it serves the spam page.
- If it is a normal visitor, it shows your real site or a 404.
- Some versions also send visitors who arrive **from Google** to the spam shop.

That is why owners often find out late. The site looks fine in the browser. The problem only shows up in search results, or when Search Console sends a warning.

## How to confirm the Japanese keyword hack

Do these checks in order. Any one of them is usually enough to confirm it.

### 1. Search Google for your own domain

Search for:

```text
site:yourdomain.com
```

Scroll through the results and look for Japanese titles or URLs you do not recognise. You can also add a Japanese word that is common in this spam, for example:

```text
site:yourdomain.com 販売
```

If the hack is large, Google may show many thousands of results, far more than the pages you actually have.

### 2. Check Google Search Console

Search Console shows what Google sees. Look at:

- **Security issues.** Google may list "Hacked: content injection" or similar, with sample URLs.
- **Manual actions.** Check this too, since spam can lead to a manual action.
- **Pages (indexing) report.** A sudden spike in indexed or discovered pages is a strong sign.
- **Performance → Queries.** Search queries in Japanese that have nothing to do with your business.
- **Sitemaps.** A sitemap you did not submit, or a sitemap with thousands of odd URLs.

### 3. See the cloaked page with URL Inspection

Take one of the spam URLs and paste it into **URL Inspection**. Click **View crawled page** to see the HTML Google stored. You can also run **Test live URL** and then view the tested page. If Google got Japanese spam while your browser gets a 404 or your homepage, that is cloaking.

### 4. Fetch the page as Googlebot with curl

You can also compare what a normal browser and Googlebot get:

```bash
# As a normal visitor
curl -s https://yourdomain.com/some-spam-url/ | head -40

# Pretending to be Googlebot
curl -s -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://yourdomain.com/some-spam-url/ | head -40
```

If the second command returns Japanese text and the first does not, the site is cloaking. A clean result does not prove the site is clean. Some malware also checks that the request comes from a real Google IP address, which curl cannot fake. URL Inspection is the more reliable test.

### 5. Check Search Console users and owners

Go to **Settings → Users and permissions**. Attackers often verify themselves as an owner so they can submit their own sitemaps. If you see an owner you do not know, remove them. You also need to remove their **verification token**, or they can verify again. That usually means a `google*.html` file in your site root, or an extra `google-site-verification` meta tag in your theme or an SEO plugin. Delete the file or tag, then remove the user.

## Where the Japanese keyword hack hides

The spam pages are rarely stored as normal posts. They are generated by code. Look in these places:

- **Rogue PHP files** in the site root, `wp-includes`, or `wp-content/uploads`. They often have random or harmless-looking names.
- **`.htaccess`**: rewrite rules that send unknown URLs to the spam script.
- **`index.php`**: extra code at the top of the root `index.php` that loads the generator before WordPress.
- **Fake plugins**: a plugin you did not install, sometimes hidden from the plugin list.
- **Theme files**: `functions.php` or `header.php` in the active theme.
- **The database**: some versions insert real spam posts or pages, or store code in the options table.
- **Sitemaps**: injected sitemap files or a modified sitemap that lists the spam URLs.

A quick way to find files changed recently:

```bash
# PHP files changed in the last 30 days
find . -name "*.php" -mtime -30 -not -path "./wp-content/cache/*"

# PHP files inside uploads (there should be none)
find wp-content/uploads -name "*.php"
```

Attackers can fake modification dates, so use this as a starting point, not proof.

## How to remove the Japanese keyword hack from WordPress

This is the order I would follow. It assumes you have SSH and WP-CLI. If you do not, the same steps can be done over SFTP, just more slowly.

1. **Back up everything first.** Files and database, infected or not. It is your safety net and your evidence.
2. **Isolate the site.** Put it in maintenance mode if you can. If other sites share the same hosting account, assume they may be infected too.
3. **Reinstall WordPress core** without touching `wp-content`:

   ```bash
   wp core download --force --skip-content
   wp core verify-checksums
   ```

   The second command compares core files against the official checksums. It reports changed files and, in recent WP-CLI versions, files that should not be there. Delete those extra files after checking them.
4. **Verify plugins:**

   ```bash
   wp plugin verify-checksums --all
   ```

   This only works for plugins from WordPress.org. Premium plugins cannot be checked this way, so reinstall them from a fresh download from the vendor. Delete any plugin you do not recognise, and anything nulled.
5. **Compare your theme** with a clean copy. Reinstall it from the source. If it is a custom theme, compare it with your Git repository or an old backup from before the hack.
6. **Clean `.htaccess`, `index.php` and `wp-config.php`** by hand. Compare them with a default WordPress install.
7. **Remove PHP from uploads**, then block PHP from running in that folder.
8. **Search the database** for spam posts, unknown options and injected code. `wp db search` can help you find a keyword or domain across tables.
9. **Remove unknown admin users:**

   ```bash
   wp user list --role=administrator
   ```

10. **Rotate everything.** Hosting, SFTP, database and every WordPress admin password. Then replace the security keys and salts:

    ```bash
    wp config shuffle-salts
    ```

    This logs everyone out.
11. **Patch the entry point.** Update WordPress, every plugin and the theme. Find the plugin or account that let the attacker in. If you skip this, the hack returns.

For the wider first-hour steps, read [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/). If you have cleaned it before and it came back, read [why a WordPress site keeps getting hacked](/blog/wordpress-site-keeps-getting-hacked/).

## Cleaning up Google after the Japanese spam pages

A clean site does not clean Google straight away. The spam URLs stay in the index until Google recrawls them.

1. **Let spam URLs return 404 or 410.** Do not redirect them to your homepage. A 404 or 410 tells Google the page is gone.
2. **Fix your sitemap.** Make sure it lists only real pages, delete any injected sitemap and resubmit the correct one in Search Console.
3. **Use the Removals tool** for the most visible or embarrassing URLs. This hides them for a while. It is temporary, so the pages must also return 404 or 410.
4. **Request a review** if Search Console shows a security issue. Explain what you removed and how you closed the hole.
5. **Be patient.** Thousands of spam URLs can take weeks to drop out.

If Google or a browser is showing a warning, see [how to remove the "This site may be hacked" warning](/blog/remove-this-site-may-be-hacked-warning/) and [how to fix "Deceptive site ahead"](/blog/deceptive-site-ahead-warning-wordpress/).

## How to stop it coming back

The Japanese keyword hack often returns because a back door was missed or the original hole is still open. After cleaning:

- Keep WordPress, plugins and themes updated, and remove anything you do not use.
- Use strong, unique passwords and two-factor login for admins.
- Block PHP in uploads and disable file editing in the dashboard.
- Keep off-site backups you can restore from.
- Watch Search Console for new security issues and unexpected owners.

My [WordPress security hardening checklist](/blog/wordpress-security-hardening-checklist/) goes through each step.

## Quick checklist

- Search `site:yourdomain.com` for Japanese titles.
- Check Search Console: Security issues, Pages, Performance queries, Sitemaps.
- Use URL Inspection and "View crawled page" to see cloaked content.
- Remove unknown Search Console owners and their verification files or tags.
- Back up, then reinstall core and verify checksums.
- Verify plugins, reinstall premium ones, check the theme.
- Clean `.htaccess`, `index.php`, uploads and the database.
- Remove unknown admins, rotate passwords and salts.
- Patch the entry point.
- Let spam URLs 404, fix the sitemap, request a review.

## Need help?

The Japanese keyword hack hurts your rankings every day it stays live, and it is easy to miss a back door. If you want it cleaned properly, I remove it by hand, close the entry point and handle the Search Console clean-up. You get a fixed price after a free diagnosis, **no fix, no fee**, and a 30-day reinfection guarantee. See [hacked WordPress repair](/hacked-wordpress-repair/), or run my free [WordPress hacked checker](/wordpress-hacked-checker/) first. For ongoing care after the clean-up, see [WordPress support](/hire/#wp-support) or [get in touch](/hire/).
