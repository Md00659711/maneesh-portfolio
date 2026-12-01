---
title: "WooCommerce Google Merchant Center: Set Up Your Product Feed"
description: "WooCommerce Google Merchant Center setup: official plugin or a product feed, required attributes, variations, shipping, verification and fixing disapprovals."
date: 2027-01-10
category: WooCommerce
tags: [woocommerce google merchant center, woocommerce google shopping feed, woocommerce product feed, google shopping, woocommerce marketing]
faq:
  - q: "How do I connect WooCommerce to Google Merchant Center?"
    a: "Either install the official Google for WooCommerce plugin, which connects your Google account and syncs products to Merchant Center through the API, or use a product feed plugin that creates an XML feed URL, then add that URL in Merchant Center as a product data source with a scheduled fetch."
  - q: "Is a Google Shopping feed for WooCommerce free?"
    a: "Listing products in Google's free listings costs nothing, and the official Google for WooCommerce plugin is free to install. Shopping ads are paid per click. Some feed plugins have free and paid versions, so check the current listing for what each version includes."
  - q: "Do I need a GTIN for Google Merchant Center?"
    a: "Use the GTIN (barcode number such as a UPC or EAN) if the product has one, because Google uses it to match products. If a product genuinely has no GTIN, such as custom or handmade items, provide the brand and MPN where possible or set identifier_exists to no. Check Google's current product data specification for your category."
  - q: "Why are my WooCommerce products disapproved in Merchant Center?"
    a: "Common reasons are a price or availability mismatch between the feed and the product page, missing GTIN or brand, image problems, product pages Google cannot reach, and policy issues. Open the product in Merchant Center to see the exact issue, fix it in WooCommerce, then let the feed or sync update."
  - q: "How do I handle WooCommerce variations in a Google Shopping feed?"
    a: "Each variation should be sent as its own item with its own ID, price, availability, image and attributes such as size or colour. All variations of one product share the same item_group_id, usually the parent product ID, so Google knows they belong together."
---

**WooCommerce Google Merchant Center** setup comes down to one thing: getting accurate product data from your store into Merchant Center, and keeping it accurate. You can do it with the official **Google for WooCommerce** plugin, which syncs products through the API, or with a **WooCommerce product feed** plugin that creates an XML feed URL you add in Merchant Center. Once products are approved, they can appear in Google's free listings on the Shopping tab and in Shopping ads.

I build and maintain WooCommerce stores for clients in the US, UK and Europe, including integrations with outside services. This is the order I set up a Google Shopping feed in, and how I fix the errors that usually follow.

## Why connect WooCommerce to Google Merchant Center

Merchant Center is where Google gets product information for Shopping. With approved products you can get:

- **Free listings** on the Shopping tab and other Google surfaces, with no cost per click.
- **Shopping ads** through Google Ads, if you want to pay for more visibility.

Both use the same product data. If the feed is wrong, both suffer, so it is worth getting the data right once.

## Two routes: official plugin or product feed

### Route 1: Google for WooCommerce

Google for WooCommerce is the official free plugin. After you install it, the setup screen is usually under **Marketing → Google for WooCommerce** (menu names change between versions, so check the plugin's current docs).

1. Connect your WordPress.com account, Google account and a Merchant Center account (it can create one).
2. Choose the countries you sell to.
3. Set up shipping rates and times, or let the plugin import them from your store.
4. Review the product sync and fix any issues it reports.

It sends products to Merchant Center through Google's API rather than a file, and updates them when products change. It has an attributes mapping section where you can tell it which WooCommerce fields or attributes hold GTIN, MPN, brand, condition and so on, and you can also set some of these per product. It can also connect Google Ads if you want to run campaigns.

This route suits most simple stores.

### Route 2: a WooCommerce product feed plugin

Feed plugins, such as the Google Product Feed extension on the WooCommerce marketplace, Product Feed PRO or CTX Feed, generate a feed file (usually XML) at a public URL. In Merchant Center you add that URL as a product data source with a scheduled fetch, for example daily.

Merchant Center was redesigned (Google called the new version Merchant Center Next), so screen names have moved. At the time of writing, product sources live under the settings for **data sources**, but check Google's help pages for the current path.

A feed plugin makes sense when you need fine control: custom rules per category, several feeds for different countries or channels, or the same feed for other marketplaces. The trade-off is that a scheduled fetch is less immediate than an API sync.

Use **one route, not both**. Two sources sending the same products leads to duplicates and confusing errors.

## Required product data

Google's product data specification changes over time and depends on the country and category, so check the current version. The attributes nearly every product needs are:

| Attribute | Where it comes from in WooCommerce |
| --- | --- |
| `id` | Product or variation ID, or SKU. Keep it stable forever. |
| `title` | Product name |
| `description` | Product description (plain text, no HTML clutter) |
| `link` | Product page URL |
| `image_link` | Main product or variation image |
| `availability` | Stock status |
| `price` | Regular price, with `sale_price` for sales |
| `condition` | Usually "new". Needs a mapping or default. |
| `brand` | Usually an attribute or taxonomy you add |
| `gtin` | Barcode (UPC, EAN, ISBN) where one exists |

**GTINs.** If the product has a barcode from the manufacturer, include it. Google uses it to match your product with others. Recent WooCommerce versions have a GTIN/UPC/EAN/ISBN field in the product inventory settings, and plugins can map that or a custom field. If a product genuinely has no GTIN (handmade, custom or your own brand without barcodes), send brand and MPN where you can, or set `identifier_exists` to `no`. Do not invent GTINs. Google checks them.

**Do not change IDs.** If you switch the ID from product ID to SKU later, Google sees every product as new and loses its history.

## Variations

Each variation should be its own item in Merchant Center:

1. Its own `id` (usually the variation ID).
2. Its own price, availability and, ideally, image.
3. Attributes such as `size`, `color` or `material` filled in.
4. The same `item_group_id` across all variations of one product, usually the parent product ID.

A common mistake is sending only the parent product with a price range. Google wants one price per item, so variable products need variation-level data.

## Shipping, tax and returns

Merchant Center needs to know what shipping costs, and in many countries your returns policy too. You can set shipping and returns in Merchant Center itself, send shipping in the feed, or let Google for WooCommerce configure it. In the US, tax settings are also involved, and the rules have changed in recent years. Check Google's current help for your country.

Keep the shipping shown to Google in line with what checkout actually charges. If you tell Google shipping is free and checkout charges for it, expect a warning.

## Verify and claim your website

Merchant Center has to verify and claim your store's domain before products can show. Google for WooCommerce can do this for you. Otherwise you can usually verify through Google Search Console, an HTML tag or a file. Use the same domain (with or without www) that your product links use.

## Structured data and mismatches

Google also reads the product pages themselves. WooCommerce outputs Product structured data (schema) on product pages, and SEO plugins can add to it, for example with brand or GTIN. Google compares this, and what it sees on the page, with your feed.

That is where most **price and availability mismatch** disapprovals come from:

- **Caching.** A page cache serves an old price after a sale ends. Clear or purge product pages when prices change, and do not cache pages for logged-out users longer than your prices stay stable.
- **Tax display.** In the UK and EU, prices usually include VAT. In the US, they usually exclude tax. The feed price must match what the page shows for that country.
- **Currency switchers and geolocation.** If the page shows a different currency or price depending on location, Google's crawler may see a different price than the feed.
- **Scheduled sales.** Make sure the feed or sync updates when a sale starts and ends.

## Common errors and how to fix them

- **Price mismatch:** see the list above. Fix caching and tax display first.
- **Missing GTIN or brand:** map the fields, or set `identifier_exists` to `no` where products truly have no identifier.
- **Image issues:** images too small, placeholder images, watermarks or promotional text on the image. Use a clean product photo on a plain background where possible.
- **Landing page unavailable:** the product page returns an error, is blocked by robots.txt, needs a login, or a firewall blocks Google's crawler. Open the URL in a private window and check your security plugin's logs.
- **Policy issues:** some products and claims are restricted. Read the exact message in Merchant Center before changing anything.
- **Slow pages:** they are not a disapproval reason in themselves, but they hurt crawling and conversions. See [how to speed up WooCommerce](/blog/speed-up-woocommerce/).

## Keep the feed fresh

A feed that was correct on day one drifts. Prices, stock and products change.

1. With Google for WooCommerce, check the sync status screen now and then for failed products.
2. With a feed plugin, make sure the feed regenerates on a schedule (WP-Cron or a real server cron) and that Merchant Center fetches it after that.
3. If stock and prices come from an ERP, the feed is only as fresh as that sync. I cover that in [WooCommerce ERP integration](/blog/woocommerce-erp-integration/).

## Multiple countries and currencies

To sell in several countries, add each country as a target in Merchant Center. If you sell in one currency, Google can sometimes show converted prices, but checkout should still match. If you sell in several currencies, you usually need a feed (or sync) per country with the matching currency, prices and shipping, and product pages that show the same price for that country. Multi-currency plugins do this in different ways, so check yours supports feeds.

## Check diagnostics and tracking

Merchant Center shows product issues with a reason and an example. Check it weekly at first, then monthly. Fix the biggest issue first, because one mapping error often affects hundreds of products.

To see what Shopping brings in, make sure analytics is working on the store. If GA4 shows nothing, start with [GA4 not tracking WordPress](/blog/ga4-not-tracking-wordpress/).

## Quick checklist

- [ ] Choose one route: Google for WooCommerce or a feed plugin
- [ ] Verify and claim your domain
- [ ] Fill in brand, GTIN (or `identifier_exists`) and condition for every product
- [ ] Send variations as separate items with `item_group_id`
- [ ] Set shipping, returns and tax for each country
- [ ] Make prices on the page match the feed (cache, tax, currency)
- [ ] Check that product pages are reachable by Google
- [ ] Schedule feed updates and check diagnostics regularly

## Need help?

The plugin install is quick. The work is in clean product data, matching prices across caching, tax and currencies, and fixing disapprovals without breaking anything else. I build and fix [WooCommerce stores and integrations](/hire/#woocommerce-custom), and I can look at speed and caching problems in a [performance audit](/hire/#performance-audit). [Book a free call](/hire/) and tell me what Merchant Center is reporting, and I will give you honest advice and a free written estimate before any work starts.
