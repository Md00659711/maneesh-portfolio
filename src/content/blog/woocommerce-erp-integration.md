---
title: "WooCommerce ERP Integration: How to Sync Stock, Orders and Prices"
description: "WooCommerce ERP integration explained: what data to sync, source of truth, connector vs middleware vs custom code, stock sync without overselling, and testing."
date: 2026-12-30
category: WooCommerce
tags: [woocommerce erp integration, sync woocommerce inventory with erp, woocommerce inventory sync, woocommerce api, erp, woocommerce development]
faq:
  - q: "Can WooCommerce integrate with an ERP?"
    a: "Yes. WooCommerce has a REST API and webhooks, and most modern ERPs have an API too. You can connect them with a ready-made connector, a middleware or automation tool, or a custom integration. The right choice depends on your ERP, your order volume and how much your data needs to be transformed."
  - q: "How do I sync WooCommerce inventory with my ERP?"
    a: "Make the ERP the source of truth for stock, match products by SKU, and push stock changes to WooCommerce in batches on a schedule or when the ERP reports a change. Sync variations by their own SKUs, map warehouses clearly, and add a safety buffer for fast-selling items to reduce overselling."
  - q: "Which data should sync between WooCommerce and an ERP?"
    a: "Usually products, prices and stock flow from the ERP to WooCommerce. Orders, customers and payment details flow from WooCommerce to the ERP. Fulfilment status and tracking numbers then flow back from the ERP to the store so customers get shipping updates."
  - q: "Should I use a connector, Zapier or a custom integration?"
    a: "Use a well-maintained connector if one exists for your ERP and it handles your setup. Zapier, Make or n8n suit smaller volumes and simple mappings. A custom integration makes sense for high order volumes, complex pricing, multi-warehouse stock or ERPs without a good connector."
  - q: "How often should WooCommerce stock sync with the ERP?"
    a: "It depends on how fast stock moves and how many channels sell the same items. Many stores sync every few minutes, with changes pushed sooner for low-stock items. True real-time sync is possible but adds complexity. Whatever you choose, never run the sync on customer page loads."
---

**Quick answer:** a WooCommerce ERP integration keeps your store and your ERP in step. Products, prices and stock usually flow **from the ERP to WooCommerce**. Orders, customers and payments flow **from WooCommerce to the ERP**. Fulfilment and tracking flow **back to the store**. You can build it with a ready-made connector, a middleware tool, or custom code using the WooCommerce REST API and your ERP's API. The hard part is not the connection. It is deciding which system owns each field, and handling stock so you do not oversell.

I build WooCommerce stores and API integrations for clients in the US, UK and Europe, including connections to ERP, shipping and accounting tools. This post is how I plan an integration before any code is written.

## What data flows where

Draw the flows before choosing a tool. Most WooCommerce ERP integrations look like this:

| Data | Direction | Notes |
| --- | --- | --- |
| Products and descriptions | ERP → store (or store-owned) | Many teams keep marketing copy and images in WooCommerce |
| Prices and price lists | ERP → store | Including customer-group or wholesale prices |
| Stock levels | ERP → store | Per warehouse or combined |
| Orders | Store → ERP | With line items, taxes, discounts, shipping and payment method |
| Customers | Store → ERP | Create or match customer accounts |
| Payments and refunds | Store → ERP | Payment reference, amount, currency, refund lines |
| Fulfilment status and tracking | ERP → store | Updates the order and triggers the customer email |

## Decide the source of truth for every field

This is the most important step, and the one most often skipped. For every field, one system owns it and the other only reads it. If both systems can change the price, sooner or later one sync will overwrite the other and nobody will know which value is right.

A common split:

- **ERP owns:** SKU, cost, price, stock, tax class, weight, warehouse.
- **WooCommerce owns:** product title and description for the web, images, SEO fields, categories for navigation.
- **WooCommerce creates, ERP owns afterwards:** orders. Once an order is exported, status changes for fulfilment happen in the ERP and flow back.

Write this down as a simple table. It becomes the spec for whatever tool you choose.

## Option 1: a ready-made connector

Many popular ERP and accounting systems have WooCommerce connectors, from the vendor, from WooCommerce extension sellers or from third parties. You will find options for systems such as Odoo, ERPNext, Zoho, SAP Business One and NetSuite, and for accounting tools like Xero and QuickBooks.

Availability and quality vary a lot, and they change over time. Before you buy, check the connector's docs for:

- Which fields it syncs, and in which direction.
- Whether it supports variations, multiple warehouses, your tax setup and refunds.
- Whether it is compatible with **High-Performance Order Storage (HPOS)**.
- How it handles errors, and whether you can see a log of what failed.
- When it was last updated and how active its support is.

A good connector is usually the cheapest route. A poor one can quietly create duplicate orders or wrong stock, which costs far more.

## Option 2: middleware and iPaaS

Middleware sits between the two systems, receives data from one, transforms it and sends it to the other.

- **Zapier, Make and n8n** work well for smaller volumes and simple mappings, like sending each new order to an accounting tool. I cover practical examples in [automate WooCommerce with n8n](/blog/automate-woocommerce-with-n8n/).
- **Enterprise iPaaS platforms**, such as Celigo or Jitterbit, are built for larger volumes and more complex flows, and some offer prebuilt WooCommerce and ERP templates. Pricing and features vary, so check with the vendor.

Watch for per-task pricing as your order volume grows, and make sure failed runs are visible and can be retried.

## Option 3: a custom integration

A custom integration is code you own, usually a WordPress plugin or a small separate service. It makes sense when your ERP has no good connector, your pricing or warehouse rules are complex, or your volume is too high for task-based tools.

The building blocks:

- **WooCommerce REST API** to read and write products, stock and orders from outside.
- **WooCommerce webhooks** or order hooks to react when an order is placed or changes status.
- **Your ERP's API** for the other side. Its documentation quality often decides how long the project takes.
- **A queue.** WooCommerce ships with **Action Scheduler**, which runs background jobs reliably. Each sync job goes into the queue instead of running during a customer's request.
- **Idempotency.** Every job must be safe to run twice. Store the ERP's ID on the WooCommerce order (and the order number in the ERP), and check it before creating anything, so a retry never makes a duplicate order.
- **Retries with backoff.** APIs time out and hit rate limits. Failed jobs should retry a few times with growing delays, then stop and alert someone.
- **Logging.** Record what was sent, what came back and any error, so a problem can be traced to one order in minutes.

## Stock sync design: avoid overselling

If you want to sync WooCommerce inventory with your ERP reliably, these decisions matter more than the tool.

1. **Use SKU as the key.** Every product and every variation needs a unique SKU that matches the ERP exactly. Fix missing or duplicate SKUs before you start. This is often the longest part of the project.
2. **Handle variations separately.** Stock lives on each variation, not the parent product. A T-shirt in three sizes and four colours is twelve SKUs to sync.
3. **Choose a frequency.** Syncing every few minutes is enough for many stores. Fast-moving or low-stock items may need changes pushed as soon as the ERP records them. True real-time sync is possible but adds moving parts, so choose it only if you need it.
4. **Account for reservations.** When an order is placed, WooCommerce reduces its own stock. The ERP may not see that order for a few minutes. Decide whether the ERP's next stock update should subtract open, unexported orders, or you will briefly put back stock that is already sold.
5. **Map warehouses clearly.** If the ERP has several warehouses, decide which ones count towards online stock. Some stores sell only from one, some sum several, some need per-warehouse stock for shipping rules.
6. **Add a safety buffer.** For items sold in several channels, showing slightly less than the real stock is a simple way to reduce overselling.
7. **Send only changes.** Sync the products whose stock changed since the last run, not the whole catalogue every time.

## Order export: the details that break integrations

Orders look simple until they reach accounting. Plan for:

- **Statuses.** Decide which statuses trigger export, usually "processing", and what happens to "on hold", "cancelled" and "failed". My post on [orders stuck in pending payment](/blog/woocommerce-orders-pending-payment/) explains why not every new order is a paid one.
- **Taxes.** Send tax per line and per shipping line, with the rate and tax class, so totals match to the cent in the ERP.
- **Discounts.** Coupons can be per line or per order. Agree how the ERP should record them.
- **Shipping lines.** Shipping is usually its own line item with its own tax.
- **Fees and payment method.** Payment gateway fees, the transaction reference and the method used.
- **Refunds.** Full and partial refunds need to create credit notes or refund entries in the ERP, not just change a status.
- **Currency.** If you sell in several currencies, send the order currency and decide how exchange rates are handled.
- **B2B details.** Company names, VAT numbers, purchase order numbers and customer-specific prices. If you run trade accounts, see [WooCommerce wholesale and B2B](/blog/woocommerce-wholesale-b2b/).

## Performance: keep sync off the storefront

A badly built integration can slow the whole store down.

- **Never run sync on page loads.** Use Action Scheduler or a real server cron, not code that fires when a customer views a page.
- **Batch updates.** Update stock for many products per request where the API allows it, and pause between batches.
- **Use HPOS-compatible code.** Read and write orders with `wc_get_orders()` and the order object methods, not direct queries on posts and postmeta. Code that ignores HPOS breaks when the store switches. I cover this in my [WooCommerce HPOS migration](/blog/woocommerce-hpos-migration/) guide.
- **Avoid unnecessary saves.** Only save a product when a value actually changed, so you do not trigger cache clears and hooks for nothing.

## Testing, monitoring and error handling

- **Test on staging** with a sandbox or test company in the ERP. Never test order export against live accounting.
- **Test the awkward cases:** variations, partial refunds, coupons, free shipping, foreign currency, cancelled orders and an ERP that is offline.
- **Monitor.** Alert someone by email or Slack when jobs fail repeatedly, when the queue grows, or when no stock update has arrived for longer than expected.
- **Reconcile.** A daily report comparing order counts and totals in both systems catches silent problems early.
- **Make failures recoverable.** A failed order should stay in a list that someone can retry with one click once the cause is fixed.

## Checklist before you start

- [ ] Draw the data flows: what moves, in which direction
- [ ] Write the source of truth for every field
- [ ] Clean up SKUs so every product and variation matches the ERP
- [ ] Check for a well-maintained, HPOS-compatible connector for your ERP
- [ ] Decide sync frequency, warehouse mapping and safety buffer
- [ ] Agree how taxes, discounts, shipping, refunds and currency are exported
- [ ] Build and test on staging with a test ERP company
- [ ] Set up logging, alerts and a daily reconciliation

## Need help?

I build [WooCommerce stores and integrations](/hire/#woocommerce-custom) with ERP, shipping and accounting tools, as connectors you own rather than another fragile chain of plugins. If you need a separate service or dashboard between the systems, I build those in [Laravel and PHP](/hire/#laravel-apps), and I can automate the steps around it with [AI process automation](/hire/#ai-integration).

[Tell me which ERP you use and what you need to sync](/hire/), and I will reply with honest advice on connector vs custom and a free written estimate before any work starts. You can also see [my recent work](/projects/), including a WooCommerce platform with API integrations.
