---
title: "How to Migrate Shopify to WooCommerce Without Losing Sales or SEO"
description: "How to migrate Shopify to WooCommerce: what moves and what does not, mapping variants, 301 redirects for Shopify URLs, payments, launch and DNS."
date: 2026-12-04
category: WooCommerce
tags: [migrate shopify to woocommerce, shopify to woocommerce migration, woocommerce migration, 301 redirects, ecommerce seo, woocommerce]
faq:
  - q: "Can I migrate my Shopify store to WooCommerce?"
    a: "Yes. Products, variants, images, customers, orders, coupons, pages and blog posts can all be moved, using Shopify's CSV exports, a migration plugin or service, or the Shopify API. Your theme, your apps' features and customer passwords cannot be moved. Those are rebuilt or reset in WooCommerce."
  - q: "Will customers need to reset their passwords after moving from Shopify?"
    a: "Yes. Shopify does not export customer passwords, so customer accounts arrive in WooCommerce without them. Plan a short, friendly email at launch asking customers to set a new password, and make the lost password link easy to find on the login page."
  - q: "How do I keep my SEO when moving from Shopify to WooCommerce?"
    a: "Keep the same domain, keep product titles, descriptions and meta data, and add a 301 redirect from every Shopify URL to its new WooCommerce URL. Shopify uses paths like /products/handle and /collections/handle, so map these before launch, then submit your new sitemap in Google Search Console."
  - q: "Can I move Shopify subscriptions to WooCommerce?"
    a: "Sometimes, but it is the hardest part. Recurring billing depends on saved payment tokens held by your payment provider, not by Shopify's export. Whether those tokens can be moved depends on the provider and the subscription app, so ask both before you plan the migration."
  - q: "How long does a Shopify to WooCommerce migration take?"
    a: "It depends on the size of the catalogue, how custom the design is and how many apps you need to replace. A small store with simple products is much quicker than one with thousands of variants, subscriptions and custom integrations. Get the data mapping and redirect list done first, then estimate."
---

To **migrate Shopify to WooCommerce**, you export your products, customers and orders from Shopify (by CSV, a migration plugin or the API), import them into WooCommerce on a staging site, rebuild the design, replace your Shopify apps, set up payments, shipping and tax, then add a 301 redirect from every Shopify URL before you point your domain at the new store. Your theme, app features and customer passwords do not come with you. Everything else can, with planning.

I work on WooCommerce stores every week, from checkout changes to payment gateways and integrations. This is the honest version of a **Shopify to WooCommerce migration**: why people do it, when they should not, and the steps that keep sales and rankings intact.

## Why stores move from Shopify to WooCommerce

Shopify is a good platform. Owners usually move when the business wants something Shopify makes hard or expensive:

- **Ownership.** With WooCommerce you own the code, the database and the hosting choice. You can move the store anywhere.
- **Fees.** Shopify has historically charged an extra transaction fee when you use a third-party payment provider instead of Shopify Payments, on top of the provider's own fee. This depends on your plan and country, so check Shopify's current terms for your store.
- **App costs.** Many Shopify features come from monthly apps. On WooCommerce, the same features often come from a one-off plugin, a yearly licence or a small piece of custom code.
- **Flexibility.** Custom checkout logic, unusual pricing rules, product builders and deep integrations with an ERP or warehouse are easier when you control the code.
- **Content and SEO.** WordPress is a strong content platform. You get full control over URLs, redirects, schema and blog structure.
- **B2B and custom rules.** Wholesale pricing, quotes, customer-specific catalogues and approval flows can be built exactly as your business runs them.

## Honest reasons to stay on Shopify

WooCommerce is not the right move for every store. Stay on Shopify if:

- the store works, sells well and you do not hit its limits,
- nobody wants to handle hosting, updates, backups and security,
- you depend on apps or Shopify features you would have to rebuild,
- your budget is better spent on marketing right now.

Shopify is fully managed. WooCommerce needs looking after. If you move, plan for good hosting and regular maintenance, done by you or by someone you pay. That cost is real, so include it when you compare.

## What can move, and what cannot

| Data | Can it move? |
| --- | --- |
| Products, variants and images | Yes. Shopify exports products to CSV, and migration tools move them with images. |
| Customers | Yes, without passwords. |
| Orders | Yes, as history. Usually through a migration tool or the API. |
| Discount codes | Usually, but check how each discount type maps. |
| Pages and blog posts | Yes, through migration tools or the API. Shopify's admin CSV exports do not cover them. |
| Theme and design | No. Rebuilt in WordPress. |
| App features | No. Replaced with plugins or custom code. |
| Customer passwords | No. Customers reset them. |
| Subscriptions and saved cards | Only with support from your payment provider and subscription app. |

For the move itself, you have three options:

- **Shopify's CSV exports** for products, customers and orders, imported with WooCommerce's product CSV importer (**Products → Import**) and other import tools. Fine for simple catalogues. The columns do not match one to one.
- **Migration plugins and services.** WooCommerce has been building its own Shopify migration tooling, and paid services such as Cart2Cart and LitExtension offer Shopify to WooCommerce migrations. Features and pricing change, so check the current listing and run a demo migration first.
- **A custom script using the Shopify API.** Best for large or complex stores, or when you need exact control over metafields and order history.

## Things that will not come across cleanly

- **Customer passwords.** Shopify does not export them. Plan a launch email asking customers to set a new password.
- **App data.** Reviews, loyalty points, wishlists, bundles and product options from apps live in the app's own system. Some apps offer exports. Many do not.
- **Subscriptions and payment tokens.** Recurring payments depend on saved cards held by the payment provider. Moving them usually needs the provider's help and a compatible WooCommerce subscription setup. Ask before you commit to a date.
- **Gift cards and store credit.** These often need a manual plan.

## Plan the data model before you import

This is where most migrations go wrong. Decide how each part of Shopify maps to WooCommerce:

- **Products with options and variants** become **variable products** with **attributes** and **variations**. A Shopify "Size" option becomes a WooCommerce "Size" attribute. Use global attributes (**Products → Attributes**) if you want shoppers to filter by them.
- **Collections** usually become **product categories**. Automated collections based on rules may need tags or a different approach.
- **Product types and vendors** can become categories, tags, attributes or brands.
- **Metafields** become **custom fields** (post meta), often managed with ACF or a similar plugin, and need to be shown in the theme.
- **SKUs, barcodes and stock** should map to WooCommerce's own fields, so stock syncs and integrations keep working.

Do a test import of 20 to 50 products, including the most complicated ones, and check them carefully before importing everything.

## Set up hosting and a staging site

Pick hosting built for WooCommerce. A store needs more than a brochure site: enough PHP workers, an object cache and a recent PHP version. My guide to [speeding up WooCommerce](/blog/speed-up-woocommerce/) explains what matters.

Build everything on a **staging site** while Shopify keeps selling. New WooCommerce stores already use High-Performance Order Storage. If you plan to import a large order history, read my [WooCommerce HPOS migration guide](/blog/woocommerce-hpos-migration/) so your import tools and custom code work with it.

## Map URLs and set up 301 redirects

Shopify uses fixed URL patterns:

- `/products/handle`
- `/collections/handle`
- `/collections/handle/products/handle`
- `/pages/handle`
- `/blogs/news/post-slug` (where `news` is the blog's name)

WooCommerce defaults to `/product/slug/` and `/product-category/slug/`. Under **Settings → Permalinks** you can set a custom product base, such as `/products/`, so product URLs stay almost the same. You still need redirects for the rest.

Export every URL from your Shopify sitemap (`yourdomain.com/sitemap.xml`) into a spreadsheet, add the new URL for each, then add **301 redirects** with the Redirection plugin or server rules. A pattern rule saves a lot of work for products listed inside collections. For example, a regex redirect in the Redirection plugin:

```text
Source: ^/collections/[^/]+/products/(.*)$
Target: /products/$1/
```

Redirect each old URL to its matching new page, never to the home page, and avoid chains. I use the same approach in my [Wix to WordPress migration guide](/blog/migrate-wix-to-wordpress/).

## Payments, shipping, tax and emails

Set these up fresh and test them properly:

1. **Payments.** Install and configure your gateway, such as Stripe or PayPal, with live keys and webhooks. Place real test orders.
2. **Shipping.** Recreate shipping zones, methods and rates. Check them against a few real addresses.
3. **Tax.** Set up tax rates for where you sell, or use a tax service. Check prices with and without tax.
4. **Emails.** Customise WooCommerce's order emails and set up SMTP or an email sending service so they actually arrive.
5. **Analytics.** Connect Google Analytics, ad pixels and Search Console, and check purchase events fire.

## Launch and DNS

1. Do a **final delta migration** of orders and customers created since your first import.
2. Put Shopify into a short pause, or launch at a quiet time.
3. Point your domain's DNS at the new host. If the domain was bought through Shopify, you can transfer it out or change its DNS records. Write down every DNS record first, especially email (MX, SPF, DKIM).
4. Check SSL, test checkout and send the password reset email to customers.
5. Submit the new sitemap in Google Search Console.

## Post-launch monitoring

For the first few weeks, watch:

- **404 errors** in Search Console and your redirect plugin's log. Add redirects for anything missed.
- **Orders and payments.** Check every order reaches the right status and every payment matches the gateway.
- **Rankings and traffic** for your top products and collections.
- **Speed and errors** in the server logs.

Keep your Shopify store available in some form for a short time so you can check anything you missed. Check Shopify's current plan options for doing this.

## Quick checklist

- Decide honestly whether moving is worth it.
- List what moves, what does not, and which apps need replacing.
- Map variants, collections and metafields before importing.
- Test import a small set of tricky products.
- Build on staging with good WooCommerce hosting.
- Map every Shopify URL and add 301 redirects.
- Set up and test payments, shipping, tax and emails.
- Run a final delta migration, then switch DNS.
- Send password reset emails and monitor 404s and orders.

## Need help?

A small store with simple products can be moved with a good migration tool and this guide. It gets harder with thousands of variants, subscriptions, B2B pricing, custom apps or integrations with stock and accounting systems, and mistakes show up as lost orders and lost rankings. I plan the data mapping, migrate and check the data, rebuild the features your apps provided, and set up redirects so your SEO comes with you. See my [WooCommerce development services](/hire/#woocommerce-custom), or [tell me about your store](/hire/) and I will tell you honestly whether moving makes sense.
