---
title: "WordPress Pages 404 but Homepage Works: How to Fix It"
description: "WordPress pages 404 but homepage works? Fix permalinks not working: flush rewrite rules, restore .htaccess, enable mod_rewrite or fix Nginx try_files."
date: 2026-12-01
category: Troubleshooting
tags: [wordpress pages 404 but homepage works, wordpress permalinks not working, wordpress 404 after migration, htaccess, nginx, rewrite rules]
faq:
  - q: "Why do my WordPress pages show 404 but the homepage works?"
    a: "The homepage is served directly by index.php, so it loads without any rewrite rules. Pretty permalinks like /about/ are not real files, so the web server has to pass them to index.php. When the rewrite rules, the .htaccess file, Apache's mod_rewrite or the Nginx try_files line is missing or wrong, every page except the homepage returns 404."
  - q: "How do I fix WordPress permalinks not working?"
    a: "Go to Settings → Permalinks and click Save Changes without changing anything. That flushes WordPress's rewrite rules and, on Apache, tries to rewrite .htaccess. If that does not help, check .htaccess exists with the default WordPress block, that mod_rewrite is enabled and AllowOverride allows it, or on Nginx that location / has try_files $uri $uri/ /index.php?$args;."
  - q: "Why do I get 404 errors after migrating WordPress?"
    a: "The usual causes are a .htaccess file that was not copied (it is hidden), a new server that does not allow .htaccess overrides or has mod_rewrite off, a move to Nginx without a try_files rule, a changed subfolder, or a Site URL that still points to the old address. Re-saving permalinks fixes the first one in most cases."
  - q: "Does Nginx use .htaccess for WordPress?"
    a: "No. Nginx ignores .htaccess completely. The rewrite has to be in the Nginx server block, usually location / { try_files $uri $uri/ /index.php?$args; }. If you only have a control panel, ask your host to add it."
  - q: "How can I tell if my 404 is a server problem or a WordPress problem?"
    a: "Look at the 404 page. If it is your theme's 404 page, the request reached WordPress and the cause is inside WordPress, such as rewrite rules or a slug clash. If it is a plain server page (Apache, Nginx or LiteSpeed 'Not Found'), the request never reached WordPress and the cause is .htaccess or server configuration."
---

**Quick answer:** when your **WordPress pages 404 but the homepage works**, the problem is almost always rewrite rules. The homepage loads straight from `index.php`, but pretty URLs like `/about/` are not real files, so the web server must hand them to WordPress. First go to **Settings → Permalinks** and click **Save Changes**. If that does not fix it, check `.htaccess`, Apache's `mod_rewrite` and `AllowOverride`, or the `try_files` line on Nginx. Below is the order I check them in.

This is one of the most common problems after a migration, a server change or a new plugin. It looks scary because every page is "gone", but your content is safe in the database.

## Why only the homepage works

When someone visits `https://example.com/`, the server finds `index.php` in the folder and runs it. No rewrite needed.

When someone visits `https://example.com/about/`, there is no folder called `about` on the disk. The server needs a rule that says "if the file or folder does not exist, send the request to `index.php`". WordPress then reads the URL, matches it against its own rewrite rules and finds the page.

So there are two layers, and either can break:

1. **The server layer.** `.htaccess` on Apache and LiteSpeed, or the server block on Nginx.
2. **The WordPress layer.** The rewrite rules WordPress stores in the database.

A quick way to tell which one: look at the 404 page. If you see **your theme's 404 page**, WordPress received the request and the problem is in the WordPress layer. If you see a **plain white "Not Found" page** from Apache, Nginx or LiteSpeed, the request never reached WordPress, so look at the server layer.

## Confirm it with Plain permalinks

Before changing anything, prove that it is a permalink problem.

1. Go to **Settings → Permalinks**.
2. Choose **Plain** and save.
3. Visit a page. The URL will now look like `/?page_id=2`.

If pages load with Plain permalinks, your content and theme are fine and the rewrite is what is broken. You can also test without changing settings by visiting `https://example.com/?p=1` or `/?page_id=` with a real ID. Switch back to your normal structure once you have fixed the cause.

## Fix 1: Re-save permalinks (flush the rewrite rules)

This fixes a large share of cases, so try it first.

Go to **Settings → Permalinks** and click **Save Changes** without changing anything. WordPress rebuilds its rewrite rules and, on Apache, tries to write the rules into `.htaccess`. If it cannot write the file, it says so at the bottom of the page and shows the rules for you to copy in by hand.

With WP-CLI:

```bash
wp rewrite flush --hard
```

The `--hard` flag also updates `.htaccess`. WP-CLI cannot always detect Apache modules from the command line, so if `.htaccess` is not written, add this to a `wp-cli.yml` file in the site root and run it again:

```yaml
apache_modules:
  - mod_rewrite
```

## Fix 2: A missing or wrong .htaccess file

On Apache and LiteSpeed, `.htaccess` in the WordPress root holds the rewrite. It is a hidden file, so it is easy to lose in a migration. Many FTP clients and file managers hide dotfiles, and some backup tools skip them.

Check the file exists in the same folder as `wp-config.php`. The default WordPress block for a site in the root looks like this:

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

If the file is missing, create it with this block. If it exists, check that a security plugin, cache plugin or old rule above it is not blocking requests first. Keep a copy before editing. A typo in `.htaccess` can cause a 500 error instead, which my guide to the [WordPress 500 internal server error](/blog/wordpress-500-internal-server-error/) covers.

So WordPress can update the file itself, it needs write permission. A common safe setup is `644` on the file, owned by the user PHP runs as. Do not set it to `777`.

## Fix 3: Apache mod_rewrite is off or AllowOverride is None

This one mostly hits people on a fresh VPS or a self-managed server. Shared hosting almost always has this set up already.

Even a perfect `.htaccess` does nothing if Apache ignores it. Two settings matter:

- **`mod_rewrite` must be enabled.** On Debian and Ubuntu:

  ```bash
  sudo a2enmod rewrite
  sudo systemctl restart apache2
  ```

- **The virtual host must allow `.htaccess` overrides.** Many default Apache configs set `AllowOverride None`, which means `.htaccess` is read but ignored. In your site's vhost (often in `/etc/apache2/sites-available/` on Ubuntu), set it for your document root:

  ```apache
  <Directory /var/www/example.com/public_html>
      AllowOverride All
  </Directory>
  ```

  `AllowOverride FileInfo` is enough for rewrite rules if you want to be stricter, but some plugins add other directives, so `All` is the common choice.

Then test the config and restart:

```bash
sudo apachectl configtest
sudo systemctl restart apache2
```

On Red Hat-based systems the service is usually `httpd` and the config lives in `/etc/httpd/`.

## Fix 4: Nginx needs try_files (there is no .htaccess)

Nginx ignores `.htaccess` completely. Re-saving permalinks will not help, and editing `.htaccess` does nothing. The rewrite must be in the Nginx server block:

```nginx
location / {
    try_files $uri $uri/ /index.php?$args;
}
```

This says: serve the file if it exists, then the folder, otherwise pass the request to `index.php`. You also need a working `location ~ \.php$` block for PHP-FPM, which you already have if the homepage loads.

Test and reload:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

If you are on managed hosting with Nginx and cannot edit the config, ask support to add the WordPress rule. This is the classic cause of a **WordPress 404 after migration** from an Apache host to an Nginx one.

## Fix 5: WordPress in a subfolder

If the site lives in a subfolder, such as `https://example.com/shop/`, the rules must point to that folder. In `.htaccess` inside `/shop/`:

```apache
RewriteBase /shop/
RewriteRule . /shop/index.php [L]
```

On Nginx:

```nginx
location /shop/ {
    try_files $uri $uri/ /shop/index.php?$args;
}
```

This often breaks when a site moves from a subfolder to the root, or the other way round, and the old `.htaccess` comes along with it.

## Fix 6: Site URL mismatch after migration

If **Settings → General** still has the old domain or folder in the **WordPress Address** or **Site Address**, links point to the wrong place and some requests end up as 404s. Check both values match the address the site now loads from. You can check with WP-CLI:

```bash
wp option get home
wp option get siteurl
```

Fixing these can sometimes cause a redirect loop instead. If that happens, see my guide to [WordPress too many redirects](/blog/wordpress-too-many-redirects/). For a full move checklist, including search and replace of old URLs, see [moving WordPress to a new host](/blog/move-wordpress-to-new-host/).

## Fix 7: A plugin or custom post type clashing with your pages

If only some pages 404, or the 404 started after installing a plugin, look at custom post types and taxonomies.

- **Slug clashes.** A custom post type registered with `'rewrite' => array( 'slug' => 'services' )` and a normal page called "Services" both want `/services/`. One of them wins and the other breaks. Rename one slug.
- **Rules not flushed.** A new post type's rules do not exist until the rules are flushed. Re-save permalinks after adding one.
- **Flushing on every load.** In custom code, call `flush_rewrite_rules()` only on plugin activation, after registering the post type, never on `init`. Flushing on every request is slow and can cause odd, intermittent 404s.

```php
register_activation_hook( __FILE__, function () {
	acme_register_post_types(); // The same function you hook to init.
	flush_rewrite_rules();
} );
```

To find the plugin, deactivate plugins one at a time on staging and re-save permalinks after each.

## Fix 8: LiteSpeed and OpenLiteSpeed

LiteSpeed Enterprise reads `.htaccess` like Apache, so fixes 1 and 2 apply. OpenLiteSpeed handles it differently: as far as I know it only picks up rewrite rules if `.htaccess` loading is enabled for the virtual host, and it may need a graceful restart before changes take effect. Check your OpenLiteSpeed or control panel documentation for the exact setting.

## After changing your permalink structure: redirect old URLs

If you fixed the 404s by changing the permalink structure, for example from `/2024/05/post-name/` to `/post-name/`, every old link from Google, social media and other sites now points to a different URL. WordPress can guess some old URLs, but do not rely on it. Add 301 redirects from the old pattern to the new one, with a redirect plugin or server rules, and check Google Search Console for 404s over the next few weeks.

## Checklist

- [ ] Check whose 404 page it is: theme or server
- [ ] Test with Plain permalinks or `?p=` to confirm it is a rewrite problem
- [ ] Re-save Settings → Permalinks, or run `wp rewrite flush --hard`
- [ ] Confirm `.htaccess` exists with the WordPress block (Apache/LiteSpeed)
- [ ] Enable `mod_rewrite` and set `AllowOverride All` in the vhost (VPS)
- [ ] Add `try_files $uri $uri/ /index.php?$args;` on Nginx
- [ ] Fix `RewriteBase` for subfolder installs
- [ ] Check Site Address and WordPress Address after a migration
- [ ] Look for custom post type slug clashes
- [ ] Redirect old URLs if the structure changed

## When to get expert help

Re-saving permalinks takes seconds. Get help when:

- You do not have access to the Apache or Nginx config.
- The 404s started after a migration and other things are broken too.
- Only some content types 404 and you cannot find the clash.
- It is a live store or busy site and every hour costs traffic.

## Need help?

I fix broken permalinks, server rewrite rules and post-migration problems on Apache, Nginx and LiteSpeed, and I set up redirects so you keep your search traffic. If your pages are showing 404 right now, [hire me to fix it](/hire/#wp-support).
