---
title: "Automate WooCommerce with n8n: 7 Workflows That Save Real Time"
description: "How to automate WooCommerce with n8n: connect the REST API, then build 7 practical workflows for orders, stock, follow-ups, reviews, AI tagging and CRM sync."
date: 2026-12-01
category: AI
tags: [n8n woocommerce automation, automate woocommerce with n8n, n8n, woocommerce automation, ai automation, workflow automation]
faq:
  - q: "Can n8n connect to WooCommerce?"
    a: "Yes. n8n has a WooCommerce node for reading and changing orders, products and customers, and a WooCommerce Trigger node that starts a workflow when something happens in the store, such as a new order. Both connect with a WooCommerce REST API key."
  - q: "How do I connect n8n to WooCommerce?"
    a: "In WordPress, go to WooCommerce → Settings → Advanced → REST API and add a key with the permissions the workflow needs. In n8n, create a WooCommerce credential with your store URL, the consumer key and the consumer secret, then use it in the WooCommerce or WooCommerce Trigger node."
  - q: "Is n8n free to use with WooCommerce?"
    a: "You can self-host n8n's community edition without a licence fee, though you pay for your own server and maintenance. n8n Cloud is a paid hosted plan. Pricing and plan limits change, so check n8n's website for current details."
  - q: "Is n8n better than Zapier for WooCommerce?"
    a: "It depends on the job. Zapier and Make are quicker to start with and need no server. n8n is more flexible, handles branching and code steps well, and can be self-hosted so store data stays on your own server. For high-volume or business-critical logic, custom plugin code is sometimes better than either."
  - q: "Can n8n recover abandoned carts in WooCommerce?"
    a: "Not on its own. WooCommerce does not create an order until the customer submits checkout, so there is nothing for n8n to see. n8n can follow up on failed or pending payment orders. For true abandoned carts, use a plugin that captures the email at checkout and send that data to n8n."
---

To **automate WooCommerce with n8n**, create a WooCommerce REST API key, add it as a credential in n8n, and build workflows with the WooCommerce Trigger node (which starts on store events such as `order.created`) and the WooCommerce node (which reads and updates orders, products and customers). From there you can send order alerts, watch stock, follow up on failed payments, push sales into Google Sheets, request reviews, add AI steps and sync your CRM, without writing a plugin.

I build automations that connect WordPress and WooCommerce to the other tools a business uses. Here is how I would set up n8n for a store, seven workflows worth building, and the mistakes to avoid.

## What n8n is

n8n is a workflow automation tool. You connect "nodes" on a canvas: a trigger (a new order, a schedule, a webhook) followed by steps (filter, transform, call an API, send a message). It is similar to Zapier or Make, with two differences that matter for stores:

- **You can self-host it.** Run it on your own server with Docker, so order and customer data does not pass through another company's platform. n8n also offers a hosted service, n8n Cloud.
- **It handles logic well.** Branches, loops, code steps and AI nodes are built in, so you are not paying per step for complex workflows.

n8n's licence is "fair-code" rather than a classic open-source licence. Using it for your own business is fine, but check the terms if you plan to resell it as a service. Prices and plan limits for n8n Cloud change, so check the current pricing page before you decide.

## How to automate WooCommerce with n8n: connect your store

1. In WordPress, go to **WooCommerce → Settings → Advanced → REST API** and click **Add key**.
2. Give it a clear description ("n8n – order alerts"), choose a user, and set the permissions. Use **Read** if the workflow only reads data. Use **Read/Write** if it updates orders or if you use the WooCommerce Trigger node, which creates webhooks in your store.
3. Copy the **consumer key** and **consumer secret**. WooCommerce shows the secret only once.
4. In n8n, create a **WooCommerce** credential with your store URL, key and secret.
5. Add a **WooCommerce Trigger** node, pick an event such as `order.created`, and activate the workflow. n8n registers the webhook in your store for you. You can see it under **WooCommerce → Settings → Advanced → Webhooks**.

Your store needs HTTPS and pretty permalinks for the REST API to work smoothly. If you have a security plugin or firewall, make sure it does not block `/wp-json/wc/` requests from your n8n server.

## 7 n8n WooCommerce automation workflows

Each one below is trigger → steps → result. Start with one, run it for a couple of weeks, then add the next.

### 1. New order alerts to Slack, Telegram or WhatsApp

- **Trigger:** WooCommerce Trigger, `order.created`.
- **Steps:** a Set node to pick the order number, total, items and shipping method; an IF node to flag orders over a certain value or with express shipping; a Slack, Telegram or WhatsApp Business Cloud node to send the message.
- **Result:** the team sees new orders where they already work, and big or urgent orders stand out.

### 2. Low stock report on a schedule

- **Trigger:** Schedule Trigger, every morning.
- **Steps:** WooCommerce node, Product → Get Many; a Filter node keeping products where `stock_quantity` is below your threshold; a message or email listing them with links to edit.
- **Result:** one daily summary instead of a stream of separate low stock emails. WooCommerce's own low stock emails still work, so turn those off if this replaces them.

### 3. Failed and pending payment follow-up

- **Trigger:** WooCommerce Trigger, `order.updated`, or a Schedule Trigger that fetches orders with the status `failed` or `pending` older than an hour.
- **Steps:** an IF node checking the status; a Wait node; a second check that the order is still unpaid; then a friendly email with the order's payment link.
- **Result:** some sales that would have been lost come back without anyone chasing them by hand.

This is not full abandoned cart recovery. WooCommerce has no order until checkout is submitted, so a plugin has to capture the email first.

### 4. Orders into Google Sheets or accounting

- **Trigger:** WooCommerce Trigger, `order.created` (or `order.updated` filtered to `completed`).
- **Steps:** a Set or Code node to flatten line items, tax and shipping; a Google Sheets node to append a row, or an HTTP Request node or built-in node for your accounting tool.
- **Result:** sales data lands where your bookkeeper works, without CSV exports. For accounting, send completed orders only, and handle refunds as a separate workflow so the books stay correct.

### 5. Review request after delivery

- **Trigger:** WooCommerce Trigger, `order.updated`, filtered to orders that have just become `completed`.
- **Steps:** a Wait node for a few days (longer for slow shipping regions); a WooCommerce node to re-fetch the order and confirm it was not refunded; an email asking for a review, with direct links to the products.
- **Result:** steady, recent reviews with no manual work. WooCommerce has no "delivered" status by default, so if your courier provides tracking data, use that instead of a fixed delay.

### 6. AI steps: product descriptions, support emails and order tagging

n8n has AI nodes (such as an AI Agent, an LLM chain and a Text Classifier) that work with providers like OpenAI or Anthropic.

- **Product drafts:** a Schedule Trigger finds draft products with an empty description, an LLM node writes a draft from the attributes, and the WooCommerce node saves it back **as a draft for a person to review**.
- **Support emails:** an email trigger, a Text Classifier node sorting messages into "where is my order", "return", "product question" and "other", and a step that labels the email or posts it to the right person. For "where is my order", a WooCommerce node can fetch the order status to include in the reply draft.
- **Order tagging:** read the customer note on new orders and flag gift messages, complaints or delivery instructions.

Keep a person in the loop for anything customers see. I explain where AI helps a store and where it causes trouble in [AI for WooCommerce stores](/blog/ai-for-woocommerce-stores/).

### 7. CRM sync

- **Trigger:** WooCommerce Trigger, `customer.created` and `order.created`.
- **Steps:** look up the contact in your CRM by email; create or update it; add the order total, last order date and products bought; add a tag such as "repeat customer" after the second order.
- **Result:** sales and marketing see real purchase history, and you can build segments without exporting anything. n8n has nodes for HubSpot and many other CRMs, and the HTTP Request node covers the rest.

## Self-hosting n8n safely

A self-hosted n8n holds the keys to your store, so treat it like production software.

1. **Least privilege.** Create a separate REST API key per workflow or purpose, with Read only where possible. Revoke keys you no longer use.
2. **HTTPS only**, behind a reverse proxy such as Nginx or Caddy. Set `WEBHOOK_URL` so n8n generates the correct public webhook addresses.
3. **Protect the editor** with strong passwords and two-factor login, and do not leave it open to the whole internet if you can avoid it.
4. **Secure incoming webhooks.** For your own Webhook nodes, use header authentication or a secret, and reject anything without it.
5. **Set and back up `N8N_ENCRYPTION_KEY`.** n8n encrypts saved credentials with it. Lose it and every credential must be entered again.
6. **Back up** the database and your exported workflows, and keep n8n updated.

## n8n vs Zapier, Make or custom plugin code

- **Zapier or Make** if you want something running today, the workflow is simple and the volume is low. No server to look after.
- **n8n** if workflows have branches, loops or AI steps, if volume makes per-task pricing expensive, or if you want data to stay on your own server.
- **Custom plugin code** when the logic must run inside the checkout or order process itself (for example, changing a price or blocking an order), when it must be instant and reliable at high volume, or when it is core to how the store works. An outside tool cannot stop a checkout. A plugin can.

Many stores end up with a mix: plugin code for anything inside WooCommerce, n8n for everything that happens after.

## Common pitfalls

- **Duplicate triggers.** `order.updated` fires on every change, including notes and meta updates. Check the status actually changed, or store a flag on the order (or in a sheet) so the same order is not processed twice.
- **Rate limits.** CRMs, Google Sheets and AI providers limit requests. Process large batches in smaller chunks with the Loop Over Items node and a short Wait.
- **Webhooks being disabled.** If n8n is down or returns errors, WooCommerce retries and can eventually disable the webhook. Check **WooCommerce → Settings → Advanced → Webhooks** if a workflow goes quiet.
- **No error workflow.** Create a workflow that starts with the **Error Trigger** node and sends you a message, then select it in each workflow's settings. Otherwise failures are silent.
- **Load on the store.** A workflow that fetches every order every five minutes adds real database load. Use triggers, filters and date ranges, and see [reducing database queries in WordPress](/blog/reduce-database-queries-wordpress/) if the admin slows down.
- **Testing on live.** Build against a staging store or use test orders, so customers do not receive half-finished emails.

## Quick checklist

1. Pick the one task that wastes the most time.
2. Create a REST API key with the smallest permissions it needs.
3. Add the WooCommerce credential and trigger in n8n.
4. Build on staging with real-looking test orders.
5. Add duplicate checks and an error workflow.
6. Go live, watch executions for a week, then add the next workflow.

For more ideas beyond the store, see [AI automation for small businesses](/blog/ai-automation-for-small-business/), and for budgeting, [how much AI automation costs](/blog/ai-automation-cost-small-business/).

## Need help?

Simple alerts and sheets are a good weekend project. It is worth bringing in help when a workflow touches payments, accounting or customer messages, when it needs AI with your live order data, or when you are not comfortable running and securing a server. I build WooCommerce and AI automations that connect your store to the tools you already use, and I write plugin code where n8n is the wrong tool. See my [AI process automation services](/hire/#ai-integration), or [book a free call](/hire/) and tell me which task you want off your plate.
