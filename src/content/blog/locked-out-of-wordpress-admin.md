---
title: "Locked Out of WordPress Admin? 7 Ways to Get Back In"
description: "Can't log in to wp-admin? How to reset your WordPress password without email, fix login redirect loops and security plugin lockouts, and spot a hacked admin."
date: 2026-11-30
category: Troubleshooting
tags: [wordpress login, locked out, reset password, wp-admin, phpmyadmin]
faq:
  - q: "How do I reset my WordPress password without email?"
    a: "Use phpMyAdmin from your hosting panel: open the wp_users table, edit your user, choose MD5 in the function column for user_pass, type a new password and save. WordPress upgrades the hash the next time you log in. WP-CLI is quicker if you have it: wp user update USERNAME --user_pass=NEWPASSWORD."
  - q: "Why does wp-admin keep redirecting back to the login page?"
    a: "Usually a cookie or URL problem: the WordPress Address and Site Address do not match, HTTP and HTTPS are mixed, the browser is blocking cookies, or a caching plugin is caching the login page. Clear cookies, check the two URLs and exclude wp-login.php from caching."
  - q: "A security plugin locked me out. How do I get back in?"
    a: "Wait for the lockout to expire, or rename the security plugin's folder in wp-content/plugins over SFTP. That deactivates it and lets you log in, after which you can rename it back and whitelist your IP address."
  - q: "My admin account is gone or my role changed. Was I hacked?"
    a: "Very likely. Attackers often delete or demote the owner's account and add their own admin user. Check the wp_users table for users you do not recognise, and treat the site as hacked: clean it, remove rogue users and change every password."
  - q: "What if I changed the login URL and forgot it?"
    a: "Login-hiding plugins move wp-login.php to a custom address. Rename that plugin's folder in wp-content/plugins to turn it off, then log in at /wp-login.php as normal and set a new custom URL."
---

**Quick answer:** to get back into wp-admin, first try **Lost your password?** on the login page. If the email never arrives, reset the password in **phpMyAdmin** or with **WP-CLI**. If a plugin is blocking you, rename its folder over SFTP. If your admin account has disappeared, treat it as a hack.

## 1. Reset the password from the login page

Click **Lost your password?** on `yoursite.com/wp-login.php`. Check your spam folder. If the email never arrives, your site probably [is not sending emails](/blog/wordpress-not-sending-emails/). Use one of the methods below instead.

## 2. Reset the password in phpMyAdmin

1. Hosting panel → **phpMyAdmin** → select your WordPress database.
2. Open the **`wp_users`** table. The prefix may differ, for example `wpxy_users`.
3. Click **Edit** on your user.
4. In **`user_pass`**, choose **MD5** in the *Function* column and type a new password in *Value*.
5. Click **Go**, then log in with the new password.

WordPress replaces the MD5 hash with a stronger one the first time you log in.

## 3. Reset it with WP-CLI

If your host gives you SSH:

```bash
wp user list --role=administrator
wp user update your-username --user_pass='New-Strong-Password'
```

You can also create a fresh admin account:

```bash
wp user create newadmin you@example.com --role=administrator
```

## 4. Fix the login redirect loop

You log in, and you land back on the login page. Check:

- **Cookies**: clear them for your domain, or try a private window.
- **Site URLs**: in phpMyAdmin, open `wp_options` and check `siteurl` and `home`. They must match exactly, including `https://` and `www`.
- **Caching**: exclude `wp-login.php` and `/wp-admin/` from your cache plugin and CDN.
- **HTTPS**: if you recently added SSL, add `define( 'FORCE_SSL_ADMIN', true );` to `wp-config.php`.

## 5. Undo a security plugin lockout

"Too many failed login attempts" or "Your IP has been blocked" comes from a security plugin. Either wait for the lockout to expire, or rename the plugin's folder in `wp-content/plugins` (for example `wordfence` to `wordfence-off`) over SFTP. Log in, rename it back, then add your IP address to its allow list.

## 6. Find a forgotten custom login URL

If you used a plugin to hide `wp-login.php` and forgot the new address, rename that plugin's folder. The normal `/wp-login.php` works again.

## 7. Fix a white screen or error on login

If wp-admin shows a blank page, a [500 error](/blog/wordpress-500-internal-server-error/) or a [critical error](/blog/there-has-been-a-critical-error-wordpress/), you are not locked out: the dashboard is crashing. Fix that error first.

## Account missing or demoted? It may be a hack

Warning signs:

- your admin user has **disappeared** or is now a Subscriber,
- there are admin users you **did not create**,
- your email address on the account has **changed**,
- the password reset email goes **somewhere else**.

These are classic signs of a hacked site. Getting back in is only step one: the attacker still has a back door. Read [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/).

## Need back in right now?

I recover locked-out and hacked WordPress sites 24/7 for UK, US and European businesses. I restore your admin access, remove rogue users and close the hole they used. You get a fixed price before work starts, and **no fix, no fee**. [Get emergency WordPress help](/hacked-wordpress-repair/).
