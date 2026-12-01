---
title: "How to Migrate Wix to WordPress Without Losing Your SEO"
description: "How to migrate Wix to WordPress: what can and cannot be exported, rebuilding pages, moving blog posts and products, 301 redirects, domain and email."
date: 2026-12-06
category: Development
tags: [wix to wordpress, wix migration, website migration, 301 redirects, woocommerce, seo]
faq:
  - q: "Can I export my Wix site to WordPress?"
    a: "Not as a whole. Wix has no export that WordPress can read for pages, design or layouts. You rebuild the pages and design in WordPress, then move the content. Blog posts and store products can be moved with more help from tools, but they still need checking."
  - q: "How do I move my Wix blog posts to WordPress?"
    a: "Older Wix blogs have an RSS feed that the WordPress RSS importer can read, but feeds often hold only recent posts and may not include full content. For bigger blogs, people use a paid migration service such as CMS2CMS or copy posts across by hand. Check every post and image afterwards."
  - q: "Will I lose my Google rankings if I move from Wix to WordPress?"
    a: "Not if you plan it. Keep the same domain, keep page titles, meta descriptions and content, and add a 301 redirect from every old Wix URL that changes to its new WordPress URL. Submit the new sitemap in Google Search Console and watch it for a few weeks."
  - q: "Can I keep my domain when I leave Wix?"
    a: "Yes. If you bought the domain through Wix you can transfer it to another registrar, or keep it at Wix and point its DNS at your new host. If the domain is registered elsewhere, you only change the DNS records. Copy your email (MX) records first so email keeps working."
  - q: "Is WordPress cheaper than Wix?"
    a: "Often, as a site grows, but not always. WordPress itself is free, and you pay for hosting, a domain, any premium theme or plugins, and someone to maintain it. Wix bundles hosting and support into a monthly plan. Compare the full cost for your own site, including your time."
---

**Quick answer:** you cannot export a Wix site straight into WordPress. To **migrate Wix to WordPress**, you list every URL on your Wix site, download your images, set up WordPress on new hosting, rebuild the pages and design, move blog posts and products, then add a 301 redirect from every old Wix URL to its new one before you point your domain at WordPress. Planned this way, you keep your content, your domain and your Google rankings.

Most people who ask me how to **move from Wix to WordPress** expect a converter. There is no reliable one. That sounds bad, but it is also a chance to fix what was not working. Here is the honest version of the process.

## Why people move from Wix to WordPress

Wix is a good place to start a site. Owners usually leave when the business outgrows it:

- **Ownership.** On Wix, your site lives on Wix. You cannot move the site's code or design to another host. With WordPress, you own the files and the database and can move them anywhere.
- **SEO control.** WordPress gives you full control over URLs, redirects, schema, sitemaps and how pages are built. Plugins such as Yoast SEO or Rank Math make this easy to manage.
- **Speed.** A well-built WordPress site on good hosting can be very fast, and you control what loads on each page. I cover how in [Core Web Vitals for WordPress](/blog/core-web-vitals-wordpress/).
- **Plugins and integrations.** Bookings, memberships, CRMs, custom forms and complex stores are easier when you can install or build exactly what you need.
- **Cost at scale.** Several Wix sites, apps with monthly fees and higher plans add up. WordPress costs are different, not zero, but they often scale better.

## Honest reasons to stay on Wix

Moving is not always the right call. Stay on Wix if:

- the site is small, works well and brings in the leads you need,
- nobody on your team wants to handle updates, backups or hosting,
- you rely on a Wix feature you would have to rebuild or pay for elsewhere,
- your budget is better spent on content or ads right now.

WordPress needs looking after. If you move, plan for updates and backups, whether you do them or pay someone. My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) shows what that involves.

## What you can and cannot move when you migrate Wix to WordPress

This is what decides the size of the job.

| Part of the site | Can it be exported? |
| --- | --- |
| Pages and design | No. Rebuilt in WordPress. |
| Text and images | Copied across by hand, or downloaded. |
| Blog posts | Partly, depending on the method (see below). |
| Store products | Wix Stores can export products to CSV, which can be imported into WooCommerce. |
| Forms and submissions | Forms are rebuilt. Export old submissions if you need them. |
| Domain | Yes, it can be transferred or pointed elsewhere. |

One thing to know: **WordPress.com** has a Wix importer. It is built for sites hosted on WordPress.com, not for self-hosted WordPress, and what it brings across may change over time. If you plan to host WordPress yourself, check its current limits before you rely on it.

## Step 1: List every URL on your Wix site

Every Wix site has a sitemap at `yourdomain.com/sitemap.xml`. It links to smaller sitemaps for pages, blog posts and products. Open each one and copy every URL into a spreadsheet.

Add columns for:

- the old URL,
- the page title and meta description,
- the new WordPress URL,
- whether it gets traffic (from Google Search Console or your analytics).

This sheet becomes your redirect map later. Do not skip it. Lost URLs are the main reason rankings drop after a migration.

## Step 2: Download your media

Download your images, PDFs and videos from the Wix Media Manager. Keep the original files where you can, not resized copies.

**Check image licences.** Images you added from Wix's own free or premium media library are usually licensed for use on Wix only. Read the current terms, and replace any stock images you are not allowed to take with you.

## Step 3: Choose hosting and a theme

Pick a good managed WordPress host. Cheap shared hosting often undoes the speed gain you moved for.

For the theme, you have three main options:

- **A block theme** you customise with the site editor. Light and fast.
- **A well-supported commercial theme.** Quick to set up.
- **A custom theme** built from your design. More work up front, but it matches your brand and only loads what you need.

If you are weighing up who should build it and what it might cost, I explain the options in [how much a WordPress developer costs](/blog/how-much-does-a-wordpress-developer-cost/).

## Step 4: Rebuild the site on a staging domain

Build the new site somewhere private, such as a staging site from your host or a temporary subdomain. Your Wix site stays live the whole time.

1. Set up the theme, header, footer and menus.
2. Set the permalink structure under **Settings → Permalinks**. "Post name" is a good default.
3. Rebuild each page. Copy the content, headings, images and alt text across.
4. Keep the same page slugs where you can. If `/about-us` was on Wix, use `/about-us/` on WordPress. Fewer changes means fewer redirects.
5. Add each page's title and meta description from your spreadsheet into your SEO plugin.
6. Block search engines on staging, so Google does not index a copy of your site.

## Step 5: Move your blog posts

You have three realistic options.

- **RSS import.** Older Wix blogs publish an RSS feed, often at `/blog-feed.xml`. The WordPress RSS importer (**Tools → Import → RSS**) can read it. Feeds often contain only recent posts and may not include full content or images, so treat it as a starting point and check what Wix provides for your site.
- **A paid migration service.** Services such as CMS2CMS offer Wix to WordPress migrations. Check what they move for your site today, and run their demo first.
- **Copy by hand.** For a blog with a few dozen posts, this is often the most reliable. You also get to update old posts as you go.

Whatever you use, check each post for missing images, broken formatting, categories, tags and the publish date.

## Step 6: Forms and the store

**Forms.** Rebuild each form with a plugin such as Gravity Forms, WPForms or Contact Form 7. Send a test entry from every form. Set up SMTP so form emails actually arrive.

**Store.** Wix Stores lets you export products to a CSV file. WooCommerce has a built-in product CSV importer under **Products → Import**. The columns will not match one to one, so map them carefully and test with a few products first. Variations, product options and images usually need extra work.

Customers' saved passwords cannot be moved. Order history and customer lists can sometimes be exported, but check what your Wix plan allows and what you are allowed to move under your privacy policy. Payment gateways, shipping and tax are set up fresh in WooCommerce.

## Step 7: Wix to WordPress migration SEO: redirects and metadata

Wix uses its own URL patterns. Blog posts usually sit at `/post/post-slug`, and products at `/product-page/product-slug`. WordPress uses different paths by default, so these need redirects.

Fill in the "new URL" column of your spreadsheet, then add a **301 redirect** from every old URL that changes. You can use the Redirection plugin, your SEO plugin, or server rules. For example, in `.htaccess` on Apache, above the WordPress block:

```apache
Redirect 301 /post/my-first-post /blog/my-first-post/
Redirect 301 /product-page/blue-mug /product/blue-mug/
```

A few rules:

- Redirect each old URL to its **matching** new page, not the home page.
- Avoid chains, where one redirect leads to another.
- Keep titles, meta descriptions, headings and content as close to the original as you can at launch. Improve them after the move, not during.

## Step 8: Domain and email

You have two choices for the domain:

- **Point the DNS** at your new host. The domain stays where it is registered, and you change the A record (and `www` record) to the new server.
- **Transfer the domain** to another registrar. Wix allows transfers out, with the usual registrar rules, such as a waiting period after registration.

**Be careful with email.** If your business email runs through Google Workspace or Microsoft 365, it depends on the MX records, plus TXT records for SPF and DKIM. Before you change anything, write down every DNS record. If you move nameservers, recreate all of them at the new DNS provider, or email stops.

## Launch checklist

- Every URL from the Wix sitemap returns a 200 or a single 301.
- Staging "discourage search engines" setting is turned off on live.
- SSL is active and the site loads only on `https://`.
- Every form sends, and email arrives.
- Store test order goes through, if you have one.
- Analytics and Search Console are connected.
- The new sitemap is submitted in Google Search Console.
- Email still sends and receives after the DNS change.
- Keep your Wix plan for a short time after launch, in case you missed something.

## Need help?

A small brochure site can be moved by a confident owner with this guide. It gets harder with a busy blog, a store, bookings, forms tied to other tools, or pages that bring in most of your leads. I build custom WordPress themes from your existing design, set up WooCommerce, and plan the redirects so your rankings come with you. See my [custom theme development service](/hire/#custom-theme), or [tell me about your site](/hire/) and I will tell you honestly whether moving is worth it.
