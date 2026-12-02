---
title: "WooCommerce Orders Stuck on Pending Payment: How to Fix It"
description: "WooCommerce orders stuck on pending payment? Why Stripe and PayPal confirmations fail to reach your site, how to test it, and when to cancel or mark as paid."
date: 2026-12-13
category: WooCommerce
tags: [woocommerce, pending payment, stripe, paypal, webhooks]
faq:
  - q: "What does pending payment mean in WooCommerce?"
    a: "It means the order was created at checkout but WooCommerce has not received confirmation that it was paid. Either the customer never finished paying, or they paid and the payment gateway's confirmation never reached your site."
  - q: "Why are my WooCommerce orders stuck on pending payment when customers have paid?"
    a: "Usually the payment gateway's webhook or callback is not getting through. Common causes are a wrong webhook URL or signing secret, a firewall or security plugin blocking the request, a redirect on the webhook URL, or test and live keys being mixed up."
  - q: "Does WooCommerce send a new order email for pending payment orders?"
    a: "No. By default the admin 'New order' email is sent when an order moves to processing, on-hold or completed, not while it is pending. That is why paid orders stuck on pending can go unnoticed."
  - q: "Is it safe to cancel pending payment orders?"
    a: "Yes, once you have checked your Stripe, PayPal or other gateway account and confirmed no successful payment exists for that order. Many pending orders are simply abandoned checkouts."
  - q: "Should I manually change a pending order to processing?"
    a: "Only after you have confirmed in the gateway account that the money was taken. Changing the status triggers the customer emails and stock reduction, so add an order note with the gateway transaction ID for your records."
---

**Quick answer:** WooCommerce orders stuck on pending payment are orders where WooCommerce never heard back from the payment gateway. Some are customers who left at the payment step. If customers have actually paid, the gateway's webhook is not reaching your site, often because of a firewall, a redirect, a wrong signing secret or a caching rule.

Here is how to tell the two apart, find the cause and decide what to do with the orders already stuck.

## What "pending payment" actually means

When a customer clicks the order button, WooCommerce creates the order straight away with the status **Pending payment**. It then waits for the payment gateway to confirm the result.

| Status | What it means |
| --- | --- |
| Pending payment | Order created, no payment confirmation received |
| Failed | Payment was attempted and declined or errored |
| On hold | Awaiting manual payment, such as a bank transfer |
| Processing | Payment received, ready to fulfil |

So a pending order is not an error by itself. Customers who reach the payment page and close the tab leave pending orders behind. That is normal on every shop.

It becomes a problem when the customer **has paid** and the order still says pending. The admin "New order" email is not sent for pending orders, so you may only find out when a customer asks where their order is.

## First check: did the customer actually pay?

Before changing anything, open your payment provider's account and search for the order:

- **Stripe:** search payments by customer email or amount. WooCommerce Stripe payments usually include the order number in the description or metadata.
- **PayPal:** search your activity by email, name or amount.

If there is **no successful payment**, the order is an abandoned checkout and you can leave or cancel it. If there **is** a successful payment, the confirmation did not reach WooCommerce. Read on.

## How payment confirmation reaches WooCommerce

Most gateways confirm payments in two ways:

1. **The return redirect.** The customer is sent back to your thank-you page and the plugin checks the payment.
2. **Webhooks.** The gateway sends a separate request from its servers to your site saying "this payment succeeded".

If the customer closes the browser before the redirect finishes, or pays with a method that confirms later, the webhook is the only thing that updates the order. When webhooks fail, orders stay pending.

## Common causes of stuck pending orders

### Stripe webhooks not set up or failing

The WooCommerce Stripe plugin shows the webhook URL it expects in its settings. Check that:

- a webhook endpoint for that exact URL exists in your Stripe Dashboard,
- it is in the **same mode** (test or live) as the keys in WooCommerce,
- the **webhook signing secret** in the plugin matches the endpoint in Stripe,
- the endpoint's delivery log shows successful responses, not errors or timeouts.

Stripe's webhook log is the most useful clue you have. A 403 points to a firewall. A 404 points to the wrong URL. A 500 points to a PHP error on your site.

### PayPal notifications not arriving

The current WooCommerce PayPal Payments plugin uses webhooks. Older PayPal Standard set-ups relied on IPN (Instant Payment Notification). Either way, PayPal must be able to send a request to your site and get a success response back. Reconnecting the account in the plugin settings often re-registers the webhooks.

### Firewalls and security plugins blocking callbacks

Webhooks come from the gateway's servers, not a browser. Security plugins, server firewalls and CDN bot protection can treat them as suspicious and block them. Look in your firewall or security plugin logs for blocked requests to the gateway URL around the time of the order, and allow them.

### Redirects on the webhook URL

If your site redirects HTTP to HTTPS, `www` to non-`www`, or the other way round, a webhook URL in the wrong form gets a redirect instead of a success. Stripe treats a redirect as a failed delivery. Make sure the webhook URL matches your live site address exactly. If redirects are a wider mess, see [WordPress too many redirects](/blog/wordpress-too-many-redirects/).

### Caching and maintenance plugins

Page caching should never apply to the cart, checkout, my account pages or gateway callback URLs. Exclude them in your caching plugin and at any CDN. "Coming soon" and maintenance mode plugins, or password protection on the whole site, will also block gateway requests.

### PHP errors and plugin conflicts

If the webhook reaches your site but a plugin throws a fatal error while the order updates, the gateway sees a 500 response. Check **WooCommerce → Status → Logs** for fatal errors and gateway logs. Turn on logging in the gateway's settings if it has the option.

### WP-Cron and scheduled actions not running

WooCommerce uses WP-Cron and its Scheduled Actions queue for background jobs, including cancelling unpaid orders. WP-Cron only runs when someone visits the site, and some hosts disable it. If `DISABLE_WP_CRON` is set in `wp-config.php` without a real server cron job, background jobs stop. Check **WooCommerce → Status → Scheduled Actions** for a long list of past-due actions.

## How to test the payment flow

1. Switch the gateway to **test or sandbox mode** with test keys and a test webhook endpoint.
2. Place an order with a test card or sandbox account.
3. Watch the order notes. A working set-up adds a note when payment is confirmed.
4. Check the gateway's webhook log for the delivery and the response code.
5. Repeat, but **close the tab** on the payment page instead of returning to the shop. The order should still update via webhook.
6. Switch back to live mode and confirm the live webhook settings match.

If checkout itself breaks during testing, see [WooCommerce checkout not working](/blog/woocommerce-checkout-not-working/).

## When to cancel or mark pending orders as paid

| Situation | What to do |
| --- | --- |
| No payment in the gateway account | Safe to cancel, or leave for automatic cancellation |
| Customer paid on a second, newer order | Cancel the older pending duplicate |
| Successful payment in the gateway | Change to **Processing** and add the transaction ID as an order note |
| Payment shows as pending in the gateway | Wait. Do not ship until it clears |

Changing an order to Processing sends the customer email and reduces stock, so only do it once you have seen the money in the gateway.

WooCommerce can cancel unpaid orders automatically. With stock management turned on, the **Hold stock (minutes)** setting under **WooCommerce → Settings → Products → Inventory** controls how long unpaid checkout orders wait before cancellation. This relies on WP-Cron working.

## Stop it happening again

Once fixed, check the gateway's webhook log after plugin updates, security rule changes and host moves. A regular [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) that includes a test order each month catches this before customers do.

## Need your orders fixed today?

Paid orders stuck on pending mean missed shipments and unhappy customers. I trace the webhook failure, fix the cause and help you sort out the orders already stuck. Help is available 24/7 for UK, US and European shops, with a fixed price agreed before work starts and **no fix, no fee**. [Get WordPress and WooCommerce repair](/hacked-wordpress-repair/).
