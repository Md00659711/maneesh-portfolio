---
title: "WooCommerce Slow? 9 Fixes for Faster Product Pages and Checkout"
description: Why WooCommerce stores slow down as they grow, and the fixes that make the biggest difference for product pages, cart and checkout, in plain English.
date: 2026-10-08
updated: 2026-11-30
category: WooCommerce
tags: [woocommerce speed, woocommerce slow, checkout, redis, hpos]
faq:
  - q: "Why is my WooCommerce checkout so slow?"
    a: "The usual causes are live shipping-rate lookups from carrier APIs, several payment gateways loading their scripts at once, extra checkout-field and validation plugins, slow tax or address services, and hosting without an object cache. Watch the browser's network tab on checkout to see which request takes longest."
  - q: "Why is WooCommerce add to cart slow?"
    a: "Add to cart runs uncached on every click. It is slowed by the cart fragments request, a bloated sessions table, dynamic pricing or discount plugins recalculating the cart, and no object cache. Each of these can be measured and fixed."
  - q: "Why is the WooCommerce admin (backend) so slow?"
    a: "Common causes are a huge Action Scheduler table, orders still stored in the old posts table instead of HPOS, heavy analytics, too many plugins adding admin notices and checks, and too few PHP workers on the hosting plan."
  - q: "Why is my WooCommerce site slower than my old WordPress blog?"
    a: "A blog can be page cached almost completely. A store cannot: the cart, checkout and account pages are different for every shopper, so WordPress has to build them on every request. That makes server speed, database queries and object caching far more important."
  - q: "What is HPOS and should I turn it on?"
    a: "High-Performance Order Storage keeps orders in their own database tables instead of mixing them into the posts table. It has been the default for new stores since WooCommerce 8.2. For older stores it usually speeds up order-heavy admin pages, but check your plugins support it and test on staging first."
  - q: "Does a slow checkout really lose sales?"
    a: "Yes. Checkout is the step where shoppers are most likely to give up, and every extra second of waiting is one more reason to leave. A fast, simple checkout is one of the best returns on investment in a store."
  - q: "How many products can WooCommerce handle?"
    a: "Tens of thousands of products run fine on good hosting with proper caching and indexing. Problems usually come from the hosting, heavy filter plugins or products with huge numbers of variations, not from the product count itself."
---

WooCommerce is brilliant until the store grows. Then product pages start to drag, filters take seconds, and the checkout spinner turns for longer than shoppers want to wait.

I have customised a lot of WooCommerce checkouts, product rules and payment integrations, and slow stores usually come down to the same handful of problems. Here they are, in the order I check them.

## Why stores are harder to speed up than normal sites

On a normal WordPress site, a cache plugin can save a finished copy of each page and serve it to everyone. On a store, **cart, checkout and my-account pages are different for every shopper**, so they cannot be cached that way. WordPress builds them fresh on every request.

That means the real speed of your store depends on the server, the database and the code, not just a cache plugin. Keep that in mind for everything below.

## 1. Hosting with too few PHP workers

Each uncached request (an add-to-cart, a checkout, an admin page) needs a **PHP worker**. Cheap plans often have very few. During a sale, shoppers queue for a free worker and the store feels frozen even though nothing is "broken".

If the store slows down mainly at busy times, ask your host how many PHP workers you have and whether the plan is meant for WooCommerce. This is often the single biggest fix.

## 2. No object cache

A persistent **object cache** (Redis or Memcached) keeps database answers in memory, so WordPress does not ask the database the same question again and again. For WooCommerce, where so many pages cannot be page cached, it makes a big difference.

Many managed hosts offer Redis with one click. Enable it, install the Redis Object Cache plugin, and compare cart and checkout times before and after.

## 3. Old order storage

Older stores keep orders in the same `wp_posts` table as your blog posts and pages, with order details spread across `wp_postmeta`. With thousands of orders, that table gets heavy and order searches crawl.

**High-Performance Order Storage (HPOS)** moves orders into dedicated tables. It is the default for new stores since WooCommerce 8.2, but many older stores have never switched. You will find it under **WooCommerce → Settings → Advanced → Features**. Check that your extensions support it, enable compatibility mode, let it sync, and test on staging before switching on live.

## 4. A huge Action Scheduler table

WooCommerce and many extensions use the **Action Scheduler** to run background jobs: emails, subscription renewals, webhooks, imports. Completed and failed jobs pile up in the `wp_actionscheduler_actions` table. I have seen it reach millions of rows.

Check **Tools → Scheduled Actions**. If there are huge numbers of failed or past-due actions, something is wrong (often a broken webhook or an extension trying the same job forever). Fix the cause, then clean up old completed actions.

## 5. Heavy product filter plugins

Layered navigation ("filter by size, colour, price") can run very expensive queries, especially with many attributes and variations. Some filter plugins calculate counts for every option on every page view.

Look for filter plugins that build their own index of products (they rebuild it in the background) instead of querying live on every click. Use Query Monitor to see how long filter queries actually take.

## 6. Products with hundreds of variations

A T-shirt with 5 sizes and 10 colours is 50 variations. Add a material option and you have hundreds. Large variable products slow down product pages and the admin. If you have products like this, consider whether some options could be simple add-ons instead of variations, or whether the product should be split.

## 7. Scripts loading on every page

Many stores load WooCommerce and payment gateway scripts on pages that do not need them: the blog, the about page, the contact page. Older stores and some themes also still run the **cart fragments** request on every page, a background call that refreshes the mini-cart.

Check what loads on a blog post. If it includes checkout scripts, payment SDKs and cart refresh calls, they can usually be limited to shop, cart and checkout pages.

## 8. WooCommerce checkout slow? The usual causes

When checkout itself is slow, the usual suspects are:

- **Shipping rate lookups** calling an external API (carrier rates) on every change of address or quantity.
- **Payment gateway scripts** for several gateways loading at once.
- **Too many checkout fields** and plugins adding their own validation.
- **Tax and address validation services** responding slowly.

Use your browser's network tab on checkout and watch which requests take the longest. Often it is one third-party call that can be cached or simplified.

### WooCommerce add to cart slow

Add to cart is never page cached, so every click hits PHP and the database. The usual causes:

- **Cart fragments:** the `wc-ajax=get_refreshed_fragments` request refreshing the mini cart on every page. Limit it to pages that show the cart.
- **A bloated sessions table:** `wp_woocommerce_sessions` growing to hundreds of thousands of rows. Clear expired sessions.
- **Pricing and discount plugins** recalculating the whole cart on every change.
- **No object cache**, so the same product and settings data is loaded from the database again and again.

### WooCommerce admin (backend) slow

If the dashboard, orders screen or product editor drags:

- **Turn on HPOS** (see section 3) so orders get their own tables.
- **Clean the Action Scheduler** table (section 4).
- **Check WooCommerce Analytics** imports and other reporting plugins.
- **Limit the Heartbeat API** on admin screens that do not need it.
- Check your plan's **PHP workers**: one slow admin request can block shoppers too.

## 9. Images and the theme

Product images are often uploaded large and never optimised. Resize them, serve WebP, and make sure the main product image is not lazy loaded so it appears quickly. Heavy themes and page builders also hurt stores just like any other site.

My guide to [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/) covers hosting, images and themes in more depth.

## Measure, then fix

Before changing anything, time these pages: home, a category page, a product page, add-to-cart, cart and checkout. Then change one thing at a time and time them again. Use the [free speed test](/free-wordpress-speed-test/) for the public pages and Query Monitor on staging for the rest.

## Need your store faster before a sale?

WooCommerce performance is a mix of hosting, database and code, and it is easy to waste money on the wrong fix. I work on WooCommerce checkouts, payment gateways and store performance regularly. Book a free call, show me the store, and I will tell you where the time is going and what is worth fixing first.

Checkout completely broken, not just slow? That is an emergency: [WordPress and WooCommerce emergency support, 24/7](/hacked-wordpress-repair/#errors).
