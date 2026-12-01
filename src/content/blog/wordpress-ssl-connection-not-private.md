---
title: "Fix \"Your Connection Is Not Private\" Error on WordPress"
description: "Visitors see 'Your connection is not private' on your WordPress site? Find the cause: expired SSL, wrong domain name, failed renewal or Cloudflare settings."
date: 2026-12-18
category: Troubleshooting
tags: [wordpress ssl, ssl certificate, https, cloudflare, lets encrypt]
faq:
  - q: "What does 'Your connection is not private' mean on my WordPress site?"
    a: "The browser could not verify your site's SSL certificate, so it stops the page loading. The usual causes are an expired certificate, a certificate issued for a different name, or no valid certificate on the server at all."
  - q: "Why does my site work with www but not without it?"
    a: "Your certificate probably covers only one version of the domain. A certificate for www.example.com does not cover example.com unless both names are listed on it. Reissue the certificate with both names and redirect one version to the other."
  - q: "Why did my free Let's Encrypt certificate expire?"
    a: "Let's Encrypt certificates last 90 days and must renew automatically. Renewal fails when the domain points to a different server, a rule blocks the /.well-known/acme-challenge/ path, or the hosting control panel's renewal task stops running."
  - q: "Which Cloudflare SSL mode should I use for WordPress?"
    a: "Use Full (strict) with a valid certificate on your server, such as a Let's Encrypt or Cloudflare Origin CA certificate. Flexible sends traffic to your server unencrypted and often causes redirect loops on WordPress."
  - q: "Is 'Your connection is not private' the same as a mixed content warning?"
    a: "No. 'Your connection is not private' is a certificate problem and blocks the whole page. Mixed content means the certificate is fine but some images, scripts or styles load over plain HTTP, so the padlock disappears or parts of the page break."
---

**Quick answer:** the "your connection is not private" error on WordPress means the browser does not trust your SSL certificate. It is almost always expired, issued for the wrong name (www vs non-www), or missing after a host or DNS change. Check the error code on the warning page, fix the certificate on your server or Cloudflare, then clear any forced redirects that hide the real problem.

Here is how to find which one you have and fix it.

## What visitors actually see

Every major browser shows a full-page warning instead of your site:

| Browser | Warning |
| --- | --- |
| Chrome and Edge | "Your connection is not private" |
| Firefox | "Warning: Potential Security Risk Ahead" |
| Safari | "This Connection Is Not Private" |

To get past it, a visitor has to click **Advanced** and choose to continue to an "unsafe" site. Most people will not. They go back to Google and click a competitor. Contact forms, logins and checkouts all stop working for anyone who does not trust the warning, so treat it as an outage, not a cosmetic issue.

## Your connection is not private error on WordPress: read the code first

In Chrome, the warning page shows a code under the message. Click it, or click **Advanced**, to see it. The code tells you the cause:

| Error code | What it means |
| --- | --- |
| `NET::ERR_CERT_DATE_INVALID` | The certificate has expired (or the visitor's device clock is wrong) |
| `NET::ERR_CERT_COMMON_NAME_INVALID` | The certificate is for a different domain name |
| `NET::ERR_CERT_AUTHORITY_INVALID` | The certificate is self-signed or not from a trusted authority |

If only one visitor sees the error and everyone else is fine, check their device date and time first. A wrong clock makes valid certificates look expired.

## How to check a certificate in the browser

1. Open your site in Chrome, using `https://`.
2. Click the icon to the left of the address in the address bar.
3. Open the connection details and view the certificate.
4. Check three things: **who it was issued to**, **who issued it**, and the **expiry date**.

Look at the list of names on the certificate (Subject Alternative Names). Both `example.com` and `www.example.com` should be there. You can also run your domain through an online SSL checker such as Qualys SSL Labs for a full report, including missing intermediate certificates.

## Cause 1: the certificate has expired

This is the most common cause. Paid certificates expire if nobody renews them. Free certificates expire when automatic renewal silently fails.

**Fix:** renew or reissue the certificate in your hosting control panel (cPanel, Plesk and most managed hosts have an SSL or Let's Encrypt section). Then reload the site in a private window to confirm the new expiry date.

## Cause 2: the certificate is for the wrong name

A certificate only covers the names listed on it. Common mismatches:

- the certificate covers `www.example.com` but people visit `example.com`, or the other way round,
- a new subdomain (such as `shop.` or `staging.`) was added without a certificate,
- the domain was moved to a new host and the server is still serving the host's default certificate.

**Fix:** reissue the certificate with every name you use, then redirect the non-preferred version to the preferred one. Make sure **Settings → General** in WordPress uses the same version in both the WordPress Address and Site Address.

## Cause 3: Let's Encrypt auto-renewal is failing

Let's Encrypt certificates last 90 days, so renewal must be automatic. It usually fails because:

- **DNS points somewhere else.** The domain now points to Cloudflare, a new host or an old IP, so the validation check never reaches your server.
- **The challenge path is blocked.** A security plugin, `.htaccess` rule or redirect blocks `/.well-known/acme-challenge/`.
- **A CAA DNS record** allows only a different certificate authority.
- **The renewal task stopped.** The cron job or control panel task is not running.

**Fix:** check the renewal log in your control panel, correct the DNS or blocking rule, then trigger a manual renewal. After that, set a calendar reminder a few weeks before the next expiry date so you can confirm it renewed.

## Cause 4: Cloudflare SSL mode is wrong

If your site uses Cloudflare, the SSL/TLS encryption mode matters:

| Mode | What happens | Use it? |
| --- | --- | --- |
| Flexible | Visitor to Cloudflare is encrypted, Cloudflare to your server is plain HTTP | No. Often causes redirect loops |
| Full | Encrypted both ways, but the server certificate is not validated | Only as a short-term step |
| Full (strict) | Encrypted both ways, server certificate must be valid | Yes |

Flexible mode and a WordPress site that forces HTTPS often cause an endless loop. See [WordPress too many redirects](/blog/wordpress-too-many-redirects/) if that is what you see. With Full (strict), Cloudflare shows **error 526** if the certificate on your server is invalid or expired.

**Fix:** install a valid certificate on your server (Let's Encrypt or a free Cloudflare Origin CA certificate), then set the mode to **Full (strict)**. Remember that an Origin CA certificate is only trusted by Cloudflare, so the DNS record must stay proxied (orange cloud). If you switch it to DNS only, visitors get the "not private" error.

## Certificate errors vs mixed content

These two get confused, but they are different problems:

- **Certificate error:** the browser blocks the whole page with a full-screen warning.
- **Mixed content:** the page loads, but the padlock is missing or shows "Not secure", because some images, scripts or styles load over `http://`.

If your certificate is valid and you only lose the padlock, read [how to fix the WordPress mixed content error](/blog/wordpress-mixed-content-error/) instead.

## Do not hide the problem with plugins

A plugin that forces HTTPS will not fix a broken certificate. It only makes the redirect happen faster. Fix the certificate on the server first, then use one clean HTTP to HTTPS redirect. If you recently [moved WordPress to a new host](/blog/move-wordpress-to-new-host/), check the certificate was issued on the new server before you switched DNS.

## How to stop it happening again

- Keep DNS, hosting and Cloudflare settings documented in one place.
- After any DNS or host change, check the certificate the same day.
- Check the expiry date as part of your monthly routine. My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) includes it.

## Need your SSL fixed now?

Every hour the warning shows, visitors leave and enquiries stop. I fix SSL, Cloudflare and redirect problems on WordPress sites, with help 24/7 for UK, US and European sites. You get a fixed price agreed before work starts, and **no fix, no fee**. [Get WordPress repair help](/hacked-wordpress-repair/).
