---
title: "The WordPress Maintenance Checklist: Weekly, Monthly and Yearly Tasks"
seoTitle: "WordPress Maintenance Checklist: Weekly, Monthly, Yearly"
description: "A practical WordPress maintenance checklist: backups, updates, security, speed, forms and SEO, so small problems never become a broken or hacked site."
date: 2026-09-17
category: Security
tags: [wordpress maintenance, backups, updates, wordpress security, checklist]
faq:
  - q: "How often should I update WordPress plugins?"
    a: "Security updates as soon as possible, ideally within a few days. Other updates can be grouped weekly or every two weeks, tested on staging first, and applied one at a time so you know which update caused a problem."
  - q: "Should I turn on automatic updates?"
    a: "Automatic minor and security updates for WordPress core are safe for most sites and are on by default. For plugins, auto-updates are fine for simple, well-maintained ones. For WooCommerce, page builders and anything business-critical, update manually after testing."
  - q: "How much does WordPress maintenance cost?"
    a: "Doing it yourself costs a few hours a month. Paid maintenance plans commonly range from about $50 to $300 a month depending on the size of the site, how much testing is included and whether small fixes are covered."
  - q: "Where should I store WordPress backups?"
    a: "Somewhere other than the server the site runs on, such as cloud storage or your host's separate backup system. If the server fails or is hacked, backups stored on it can be lost too."
---

Most WordPress disasters I am asked to fix were not sudden. A plugin went three years without updates. Backups had been failing silently since March. The contact form stopped sending emails and nobody noticed for two months.

A little routine maintenance prevents nearly all of it. Here is the checklist I use, split by how often each task needs doing. Copy it, adapt it, and put it in your calendar.

## Every week

- [ ] **Check that backups actually ran.** Look at the date of the latest backup, not just that the plugin is installed.
- [ ] **Apply security updates** for WordPress core, plugins and themes.
- [ ] **Look at the site** on a phone: home page, a key landing page and the contact page. Two minutes is enough to spot something broken.
- [ ] **Check uptime alerts.** A free uptime monitor emails you when the site goes down.
- [ ] **WooCommerce stores:** look at recent orders and failed payments for anything unusual.

## Every month

- [ ] **Update plugins and themes on staging first**, then on the live site, one at a time.
- [ ] **Test every form.** Submit the contact form and check the email arrives. WordPress email is unreliable on many hosts; an SMTP plugin connected to a proper email service fixes that.
- [ ] **WooCommerce: place a test order**, including payment and the confirmation email.
- [ ] **Run a speed test** on your key pages and compare with last month. My [free speed test](/free-wordpress-speed-test/) works for this.
- [ ] **Check Google Search Console** for new errors, security issues and Core Web Vitals problems.
- [ ] **Review users.** Remove accounts for people who no longer need access, and make sure nobody has a higher role than they need.
- [ ] **Delete plugins and themes you do not use.** Deactivated plugins can still be exploited if their files are on the server.
- [ ] **Check for broken links** on important pages.

## Every quarter

- [ ] **Test restoring a backup** to a staging site. A backup you have never restored is a hope, not a backup.
- [ ] **Check the PHP version.** Keep it on a supported release. Test upgrades on staging.
- [ ] **Clean the database:** old revisions, spam comments, expired transients. With WP-CLI:

```bash
wp transient delete --expired
wp db optimize
```

- [ ] **Review plugins for abandonment.** If a plugin has not been updated in over a year, find an alternative before it becomes a security problem.
- [ ] **Check the size of autoloaded options** and of tables like `wp_actionscheduler_actions` on WooCommerce sites. See [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/).
- [ ] **Change important passwords** if anyone with access has left.

## Every year

- [ ] **Renew the domain and check auto-renew is on.** Losing a domain is far worse than a broken plugin.
- [ ] **Check the SSL certificate renews automatically.**
- [ ] **Renew premium licences** for plugins and themes, or replace them.
- [ ] **Review hosting.** Is the plan still right for your traffic? Is support any good?
- [ ] **Review content:** outdated prices, old staff, dead offers, last year's dates.
- [ ] **Accessibility and design check.** Is the site still easy to use on a phone?

## Backups done properly

Follow the 3-2-1 idea: **three copies, on two different kinds of storage, one stored off-site**. In practice, for most WordPress sites:

- Daily automatic backups by your host.
- Daily or weekly backups by a plugin, sent to cloud storage you control.
- A manual backup before any big change.

Back up the files **and** the database. One without the other is not enough to restore the site.

## Updates without breaking things

The safe routine:

1. Take a backup.
2. Update on a staging copy.
3. Click through the key pages and test forms (and checkout, for stores).
4. Apply the same updates to the live site, one at a time.
5. Check the live site again.

If an update breaks the site anyway, my guide to [the WordPress critical error](/blog/there-has-been-a-critical-error-wordpress/) walks through fixing it.

## Basic security habits

- Two-factor authentication for every admin.
- Unique, strong passwords stored in a password manager.
- No nulled (pirated) themes or plugins.
- The dashboard file editor turned off (`DISALLOW_FILE_EDIT`).
- A firewall at the host or through a service like Cloudflare.

If the worst does happen, here is [what to do when a WordPress site is hacked](/blog/wordpress-site-hacked-what-to-do/).

## Do it yourself, or hand it off?

For a small site, this checklist takes a couple of hours a month once you get used to it. If you would rather spend that time on your business, or the site is too important to risk, I offer ongoing WordPress support as a small fixed monthly plan. Book a free call and we can work out what your site really needs.
