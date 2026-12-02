---
title: "WordPress Website Audit Checklist: 12 Areas to Review"
description: "A WordPress website audit checklist for owners and marketing teams: access, backups, plugins, security, speed, SEO, accessibility, forms, WooCommerce and code."
date: 2026-12-03
category: Development
tags: [wordpress website audit checklist, wordpress site audit, website audit, wordpress review, technical seo, site health]
faq:
  - q: "What is a WordPress website audit?"
    a: "It is a structured review of a WordPress site: who owns and can access it, whether backups work, how up to date plugins and themes are, security, speed, technical SEO, accessibility, forms and tracking, and code quality. The result is a prioritised list of what to fix."
  - q: "How long does a WordPress site audit take?"
    a: "A quick pass through the main areas can be done in a few hours with free tools. A thorough audit of a large site or a WooCommerce store, including code review and test orders, takes longer. Size, the number of plugins and how much custom code there is all make a difference."
  - q: "What free tools can I use to audit a WordPress site?"
    a: "WordPress Site Health (Tools → Site Health), Google PageSpeed Insights, Google Search Console, the Query Monitor plugin, WAVE or axe DevTools for accessibility, the Rich Results Test for schema, and an email checker such as MXToolbox for SPF, DKIM and DMARC records."
  - q: "How often should I audit my WordPress website?"
    a: "Do a full audit when you take over a site, before a redesign or migration, and after a change of developer or agency. After that, a lighter review once or twice a year works for most sites, alongside regular maintenance."
  - q: "What should I fix first after a WordPress audit?"
    a: "Anything that risks losing the site or customers comes first: missing access to the domain or hosting, backups that do not restore, known vulnerable plugins, broken checkout and forms that do not deliver. Speed, SEO and content improvements come after those are safe."
---

**Quick answer:** a **WordPress website audit checklist** covers twelve areas. Start with access and ownership, backups (with a test restore) and plugin updates. Then security, performance and Core Web Vitals, technical SEO, accessibility, forms, emails and tracking, WooCommerce if you run a store, code quality and content. Finish with a prioritised action list. Most of it can be checked with free tools in a few hours. Below, each area lists what to check, how to check it and what "good" looks like.

This guide is for people who have just inherited a WordPress site, or who need to review one: a new marketing manager, a business owner changing agency, or someone about to plan a redesign. You do not need to be a developer for most of it. Where you do, I say so.

A few notes before you start. Work on a staging copy where you can, especially for anything that sends emails or takes payments. Write things down as you go. And do not fix anything during the audit. Finish the review first, then fix in priority order.

## 1. Access and ownership

The most common problem I find on inherited sites has nothing to do with code. Nobody knows who controls the domain.

**What to check:**

- **Domain registrar.** Which company, which account, whose name and email, and when it renews.
- **DNS.** Where DNS is managed. It may be the registrar, Cloudflare or the host.
- **Hosting.** Which host, whose account, which plan, and who pays.
- **WordPress admin accounts.** Who has Administrator access, and do they all still need it?
- **Licences.** Premium plugins and themes: which account owns each licence, and when they expire.
- **Third-party services.** Analytics, Search Console, email sending, CDN, payment gateways.

**How:** use the ICANN lookup (lookup.icann.org) for registrar and expiry dates. In WordPress, go to **Users** and filter by Administrator. With WP-CLI, `wp user list --role=administrator` does the same.

**Good looks like:** the business owns every account, at least two people have access, renewals are on auto-renew with a current card, and there are no admin accounts for people who have left.

## 2. Backups and a restore test

A backup you have never restored is a hope, not a backup.

**What to check:** how often backups run, where they are stored, how long they are kept, and whether they include both files and the database.

**How:** check the backup plugin or hosting panel. Then restore a recent backup to a staging site and click around.

**Good looks like:** automatic daily backups (more often for busy stores) stored off the server, several weeks of history, and a restore that has actually been tested.

## 3. Updates and plugin inventory

**What to check:**

- Updates waiting for WordPress core, plugins and themes.
- **Abandoned plugins.** On each plugin's WordPress.org page, look at "Last updated" and whether it has been closed.
- **Duplicate plugins.** Two SEO plugins, three caching plugins, several form builders.
- **Inactive plugins and themes** still installed.
- **Nulled (pirated) plugins or themes.** Premium products with no licence and no update source are a big warning sign.

**How:** **Dashboard → Updates** and the **Plugins** screen. With WP-CLI, `wp plugin list` shows versions, status and available updates in one table.

**Good looks like:** everything current or with a clear reason not to be, one plugin per job, nothing inactive, nothing nulled, and every premium plugin under a licence the business owns.

## 4. Security

**What to check:** 2FA on admin accounts, login protection, file editing turned off in `wp-config.php`, PHP blocked in uploads, a firewall, malware scanning and vulnerability alerts.

**How:** work through my [WordPress security hardening checklist](/blog/wordpress-security-hardening-checklist/). If you think something is already wrong, the [free WordPress hacked checker](/wordpress-hacked-checker/) is a quick first look. With WP-CLI, `wp core verify-checksums` compares core files against the official release.

**Good looks like:** no known-vulnerable plugins, 2FA for every admin, and alerts going to someone who reads them.

## 5. Performance and Core Web Vitals

**What to check:** Core Web Vitals (LCP, INP and CLS) for real visitors, how fast the server responds, page weight and image sizes, and slow database queries.

**How:** run your key pages through Google PageSpeed Insights. Look at the "real users" field data first, not just the lab score. Or use my [free WordPress speed test](/free-wordpress-speed-test/). In Search Console, open the **Core Web Vitals** report. On staging, Query Monitor shows slow queries and heavy plugins.

**Good looks like:** Core Web Vitals passing on mobile for your main templates, and no single plugin dominating page time. My guide to [Core Web Vitals in WordPress](/blog/core-web-vitals-wordpress/) explains each metric and how to fix it.

## 6. Technical SEO

**What to check:**

- **Indexing.** Make sure **Settings → Reading → "Discourage search engines"** is not ticked on the live site. This happens more often than you would think after a launch.
- **Sitemap.** One XML sitemap, submitted in Search Console, with no junk URLs such as tag archives or attachment pages you do not want indexed.
- **Search Console page indexing report.** Look at pages "not indexed" and the reasons given.
- **Redirects.** Old URLs redirect to the right new pages, with no redirect chains or loops.
- **Titles and meta descriptions.** Unique, descriptive, and not missing on key pages.
- **Broken links.** Internal links pointing at 404 pages.
- **Structured data.** Schema for the business, products, articles or FAQs where it fits.

**How:** Google Search Console for indexing and sitemaps. A crawler such as Screaming Frog SEO Spider for titles, redirects and broken links (the free version has a URL limit). Google's Rich Results Test for schema.

**Good looks like:** the important pages are indexed, there are no unexpected errors in Search Console, redirects are one hop, and every key page has its own title and description.

## 7. Accessibility basics

If you sell to consumers in the EU, accessibility may also be a legal question now. My [European Accessibility Act guide for WordPress](/blog/european-accessibility-act-wordpress/) covers who is in scope.

**What to check:** image alt text, colour contrast, form labels, heading order, and whether the whole site works with a keyboard alone.

**How:** run WAVE or axe DevTools on your main templates. Then put the mouse away and press Tab through the menu, a form and, on a store, the checkout.

**Good looks like:** no serious automated errors, visible focus outlines, and every task possible with a keyboard. Automated tools only catch part of the problem, so the keyboard test matters.

## 8. Forms, emails and tracking

**What to check:**

- Every form actually delivers to the right inbox.
- WordPress sends email through a proper SMTP or email service, not PHP mail.
- The domain has **SPF**, **DKIM** and **DMARC** records.
- Analytics is installed once, not twice, and records conversions.
- A cookie consent banner is in place where you need one, and tags respect the visitor's choice.

**How:** submit every form yourself and check the inbox and spam folder. Use MXToolbox to check SPF, DKIM and DMARC. Use your analytics tool's real-time or debug view while you click around.

**Good looks like:** every form arrives in minutes and lands in the inbox, the email records pass, and conversions show up in analytics.

## 9. WooCommerce

Skip this section if you do not run a store.

**What to check:**

- **A full test order:** add to cart, coupon, shipping, payment, confirmation page and emails.
- **Payment gateways:** live mode, not test mode, and webhooks working.
- **Order emails:** the customer and admin both receive them.
- **HPOS:** under **WooCommerce → Settings → Advanced → Features**, see whether High-Performance Order Storage is on and whether all extensions support it.
- **WooCommerce → Status:** template overrides marked as outdated, and failed or past-due actions under **Scheduled Actions**.

**How:** place a real low-value order, or use the gateway's test mode on staging. Then refund it.

**Good looks like:** a clean test order, emails delivered, no outdated templates, and no pile of failed scheduled actions.

## 10. Code quality

This is the part where a developer helps most, but you can still spot warning signs.

**What to check:**

- **Child theme.** If the theme has been customised, are the changes in a child theme? Otherwise the next theme update will wipe them.
- **Custom code in `functions.php`.** Large amounts of code there usually belong in a small custom plugin instead.
- **PHP version.** Look in **Tools → Site Health → Info → Server**. Compare it with the supported versions listed on php.net.
- **Error log.** Check for repeating PHP warnings and fatal errors.
- **Site Health.** Look at the critical issues and recommendations in **Tools → Site Health**.
- **Version control.** Is the custom code in Git anywhere, or only on the server?

**How:** Site Health, the hosting panel's error log, and a look through the theme folder. If you can, have a developer skim the custom code.

**Good looks like:** a supported PHP version, a quiet error log, customisations in a child theme or plugin, and custom code kept in version control.

## 11. Content

**What to check:** pages with outdated information (prices, team members, opening hours, old offers), thin pages with little useful content, duplicate pages, test pages left published, and old blog posts that no longer reflect the business.

**How:** sort **Pages** and **Posts** by date. Cross-check with Search Console's **Performance** report to see which pages get traffic and which get none.

**Good looks like:** every published page is accurate and useful. Anything else is updated, merged and redirected, or removed.

## 12. A prioritised action list

An audit is only useful if it turns into a short, ordered list. I sort findings into three groups:

1. **Critical.** Risk of losing the site, data or customers. Examples: no access to the domain, backups that do not restore, vulnerable or nulled plugins, broken checkout, forms that do not deliver, the site blocked from search engines. Fix these now.
2. **Important.** Costing traffic, sales or time. Examples: failing Core Web Vitals, outdated PHP, indexing errors, missing email authentication, serious accessibility issues. Plan these over the next few weeks.
3. **Nice to have.** Clean-up and improvements. Examples: duplicate plugins, thin content, tidier code. Fold these into regular maintenance.

Once the critical and important items are done, keep the site that way with a routine. My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers what to do weekly, monthly and yearly.

## Printable WordPress website audit checklist

- [ ] Domain, DNS, hosting and licences owned by the business
- [ ] Admin accounts reviewed, ex-staff removed
- [ ] Daily offsite backups, restore tested
- [ ] Core, plugins and themes updated
- [ ] No abandoned, duplicate, inactive or nulled plugins
- [ ] Security hardening checklist done, 2FA on admins
- [ ] Core Web Vitals checked in PageSpeed Insights and Search Console
- [ ] Site not set to discourage search engines
- [ ] Sitemap submitted, indexing report reviewed
- [ ] Redirects and broken links checked
- [ ] Titles, meta descriptions and schema in place
- [ ] Accessibility scan and keyboard test done
- [ ] Every form tested, SMTP set up, SPF/DKIM/DMARC passing
- [ ] Analytics and consent banner working
- [ ] WooCommerce test order, payments, emails and HPOS checked
- [ ] Child theme used, custom code in a plugin and in Git
- [ ] Supported PHP version, error log reviewed
- [ ] Outdated and thin content listed
- [ ] Findings sorted into critical, important and nice to have

## Need help?

You can do much of this audit yourself. If you would rather have a developer go through it, I can review your WordPress or WooCommerce site for you. I check the code as well as the settings, explain what I find in plain words, and give you a fixed-price quote for the fixes before any work starts. Start with the [free WordPress speed test](/free-wordpress-speed-test/), or [hire me](/hire/) for [WordPress support and maintenance](/hire/#wp-support), [speed optimisation](/hire/#performance-audit) or [WooCommerce work](/hire/#woocommerce-custom).
