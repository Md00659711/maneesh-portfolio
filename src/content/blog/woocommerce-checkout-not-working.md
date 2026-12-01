---
title: "WooCommerce Checkout Not Working? How to Find and Fix the Cause"
description: "WooCommerce checkout not working? Fix a stuck spinner, a dead Place Order button or failed payments: logs, the wc-ajax request, caching, conflicts and gateways."
date: 2026-12-01
category: WooCommerce
tags: [woocommerce checkout not working, place order button not working, checkout stuck loading, woocommerce troubleshooting, payment gateway, caching]
faq:
  - q: "Why is my WooCommerce checkout not working?"
    a: "The most common causes are a PHP fatal error during order processing, a cached checkout page with an expired security nonce, a plugin or theme conflict, outdated checkout template overrides, a payment gateway with wrong API keys or webhooks, and a firewall blocking the checkout request. Check WooCommerce → Status → Logs and the browser's Network tab first. Together they usually point straight at the cause."
  - q: "Why does the WooCommerce Place Order button do nothing?"
    a: "Usually a JavaScript error stops the checkout script from running. Open the browser console, click Place Order and look for red errors. They often name the plugin or theme file that broke. If there is no error, check the Network tab for the ?wc-ajax=checkout request (classic checkout) or the /wc/store/v1/checkout request (block checkout) and read its response."
  - q: "Why is my WooCommerce checkout stuck loading?"
    a: "A spinner that never stops means the checkout request failed or returned something the page could not read. Often the server hit a fatal error, ran out of memory or timed out, or a security plugin or CDN returned an HTML block page instead of JSON. The response of the checkout request in the Network tab shows which."
  - q: "Should the WooCommerce checkout page be cached?"
    a: "No. The cart, checkout and my account pages must be excluded from page caching and from CDN caching. A cached checkout serves an old security nonce and someone else's session data, which causes errors like 'We were unable to process your order, please try again' and carts that empty themselves."
  - q: "Why does WooCommerce checkout redirect back to the cart?"
    a: "WooCommerce sends shoppers back to the cart when it thinks the cart is empty. That usually means the session cookie is being lost: a caching layer or CDN strips cookies, the site loads on both http and https or www and non-www, or the session expired. Fix the Site URL and cache rules first."
---

When your **WooCommerce checkout is not working**, start with two places: **WooCommerce → Status → Logs** (look for a `fatal-errors` log) and your browser's **Network tab**, where the `?wc-ajax=checkout` request shows exactly what the server answered. Most checkout failures come from one of a short list: a PHP error, a cached checkout page, a plugin or theme conflict, an outdated template, a payment gateway problem or a firewall blocking the request. Work through them in order and you will usually find it within an hour.

This is one of the most urgent problems a store can have. Every order that fails is money you do not see, and most customers do not email to tell you. I have spent years customising WooCommerce checkouts and payment gateways, and this is the order I check things in.

## First, describe exactly what happens

"Checkout is broken" can mean very different things. Place a test order yourself, in a private browser window, and note which of these you see:

- **The Place Order button does nothing.** Usually a JavaScript error.
- **A spinner that never stops.** The checkout request failed or returned something the page could not read.
- **An error message** such as "We were unable to process your order, please try again." Often a cached page or an expired session.
- **You are sent back to the cart.** WooCommerce thinks the cart is empty, which usually means the session was lost.
- **The payment fails** or the payment form never loads. Usually a gateway problem.
- **Payment is taken but no order appears**, or the order stays "Pending payment". Usually webhooks.

Also check whether it fails for everyone or only some people, on every payment method or only one, and whether anything changed recently: an update, a new plugin, a host or CDN change. That one answer often saves hours.

## Check WooCommerce → Status → Logs

Go to **WooCommerce → Status → Logs**. If PHP crashed while processing an order, WooCommerce records it in a log with the source `fatal-errors`. Open the most recent one. It names the file and line that failed, which tells you which plugin or theme is to blame.

Also look for logs from your payment gateway. Most gateways write their own log here, but some only do it when you turn on a "debug log" option in the gateway's settings.

If there is nothing useful, turn on WordPress debug logging in `wp-config.php` and place another test order:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

Errors then go to `wp-content/debug.log` instead of the screen. Turn this off again when you are done.

## Read the checkout request in the browser

This is the step most people skip, and it is the most useful one.

1. Open the checkout page and press **F12** to open developer tools.
2. Open the **Console** tab. Red errors here usually explain a Place Order button that does nothing.
3. Open the **Network** tab, then click **Place Order**.
4. On the classic checkout, find the request ending in `?wc-ajax=checkout`. On the block checkout, find the request to `/wp-json/wc/store/v1/checkout`.
5. Click it and look at the **status code** and the **Response**.

What you are looking for:

- **A JSON response with `"result":"failure"`** and a message. WooCommerce or the gateway rejected the order, and the message says why.
- **A 500 error** or a broken response. PHP crashed. Go back to the logs.
- **A 403 or 429**, or an HTML page in the response. A firewall, security plugin or CDN blocked the request (see below).
- **Stray text or PHP notices before the JSON.** Some code printed output that broke the response. Fix the code, or at least turn off `WP_DEBUG_DISPLAY` on live.

## Site URL, https and mixed content

Go to **Settings → General** and check that **WordPress Address** and **Site Address** both use `https://` and the same domain (they only differ if WordPress lives in a subfolder). If the site loads on both `http` and `https`, or both `www` and non-`www`, the session cookie can be set on one and missing on the other. The cart then looks empty and checkout sends shoppers back to it.

Look in the console for **mixed content** warnings too. A payment script loaded over `http` on an `https` page is blocked by the browser, and the payment form never appears. If the site moved recently, my guide on [too many redirects](/blog/wordpress-too-many-redirects/) covers fixing URL and SSL settings.

## Caching: never cache cart, checkout or my account

This is the cause I find most often. The **cart, checkout and my account pages must not be page cached**, by your caching plugin, your host's cache or your CDN.

A cached checkout page carries an old security nonce and sometimes another visitor's session data. Shoppers then see "We were unable to process your order", their cart empties, or the wrong totals appear.

Check each layer:

1. **Your caching plugin.** Most good ones exclude WooCommerce pages automatically, but confirm the cart, checkout and account URLs are on the exclusion list.
2. **Your host's server cache.** Managed hosts usually handle WooCommerce, but check their documentation or ask support.
3. **Your CDN.** If you use a "cache everything" rule on Cloudflare or similar, add a bypass for those pages and for visitors with WooCommerce cookies, such as `woocommerce_items_in_cart` and `wp_woocommerce_session_`.

Purge all caches after changing the rules, then test again in a fresh private window. If you also want the store faster without breaking checkout, my guide to [speeding up WooCommerce](/blog/speed-up-woocommerce/) shows what is safe to cache.

## Plugin and theme conflicts

If the logs and network request point at a plugin, or say nothing at all, test for a conflict.

The safest way on a live store is the **Health Check & Troubleshooting** plugin. Its troubleshooting mode turns off plugins and switches to a default theme **only for your logged-in session**. Customers keep seeing the normal site.

1. Turn on troubleshooting mode.
2. Enable only WooCommerce and your payment gateway, and switch to a default theme such as **Storefront**.
3. Place a test order. If it works, the cause is something you disabled.
4. Turn plugins back on one by one, testing each time, until checkout breaks again.

Common suspects are checkout field editors, cart and upsell plugins, currency switchers, optimisation plugins that combine or delay JavaScript, and anything updated in the last few days. If it is a JavaScript optimisation plugin, exclude WooCommerce and gateway scripts from deferring or combining, rather than removing the plugin.

## Outdated template overrides

Themes can override WooCommerce templates, including the checkout ones. When WooCommerce changes its templates and the theme does not, checkout can break in odd ways, such as missing fields or a payment section that never loads.

Go to **WooCommerce → Status → System Status** and scroll to the **Templates** section. It lists every template your theme overrides and flags the ones that are outdated. Update the theme first. If it is a custom or child theme, the outdated files need updating by hand against the current WooCommerce versions.

## Payment gateway problems

If checkout only fails at the payment step, or only for one payment method, look at the gateway:

- **API keys.** Are they the right keys for the right mode? Live keys in test mode, or test keys in live mode, fail in confusing ways.
- **Test mode left on.** Real cards fail when the gateway is still in sandbox mode.
- **Webhooks.** If payments are taken but orders stay "Pending payment", the provider probably cannot reach your webhook URL, or the signing secret is wrong. Check the webhook delivery log in the provider's dashboard.
- **Gateway logs.** Turn on the gateway's debug log and read it in **WooCommerce → Status → Logs**.
- **Currency and country.** Some gateways hide themselves for currencies or countries they do not support.

If you use a custom or less common gateway, my post on [building a custom WooCommerce payment gateway](/blog/custom-woocommerce-payment-gateway/) explains how webhooks and order status should work.

## Classic checkout vs Cart & Checkout Blocks

WooCommerce now has two checkouts: the older **classic** shortcode checkout (`[woocommerce_checkout]`) and the newer **Cart & Checkout Blocks**. New stores get the block checkout by default.

Some plugins, especially older payment gateways and checkout field editors, only support one of them. A gateway that only supports the classic checkout simply does not appear on the block checkout. Edit your Checkout page to see which one you use, and check each extension's listing for block checkout support. Switching back to the classic checkout can be a quick fix while you wait for an update, but test it fully on staging first.

## Firewalls, security plugins and rate limits

Security tools sometimes treat the checkout request as an attack. A web application firewall, a security plugin or your CDN's bot protection can block `?wc-ajax=` requests, `admin-ajax.php` or the Store API, or rate-limit shoppers who retry a few times.

Signs of this are a 403, 406 or 429 status, or an HTML block page in the Network tab response. Check your firewall's activity log for blocked requests at the time of your test order, and allow the checkout endpoints rather than turning protection off completely.

## PHP memory, timeouts and slow emails

Placing an order does a lot of work at once: saving the order, reducing stock, talking to the payment provider and sending emails. On a weak server, that can hit the PHP memory limit or the maximum execution time.

- **Memory.** Look for "Allowed memory size exhausted" in the logs. My guide to the [WordPress memory exhausted error](/blog/wordpress-memory-exhausted-error/) shows how to raise the limit safely.
- **Timeouts.** A request that takes 30 seconds or more and then fails points at a slow external call or a slow server. Ask your host for the PHP and web server timeout values.
- **Emails.** WooCommerce sends order emails during the checkout request by default. A slow SMTP server can delay or break the response. Use a reliable SMTP or email sending service. WooCommerce also has a `woocommerce_defer_transactional_emails` filter that sends them in the background, but test it on staging before using it on live.

## Test checklist after fixing

Do not stop at one successful order. Test properly:

1. Place an order with **every payment method**, in a private window, as a guest and as a logged-in customer.
2. Test on **mobile** as well as desktop.
3. Check the order appears in the admin with the right status.
4. Check the **customer and admin emails** arrive.
5. Check stock reduced and any coupons applied correctly.
6. Check the payment appears in the gateway's dashboard and webhooks show as delivered.
7. Refund a test order if your gateway supports refunds.
8. Purge all caches and test once more.

## Quick checklist

- Read **WooCommerce → Status → Logs**, especially `fatal-errors`.
- Read the `?wc-ajax=checkout` or Store API response in the Network tab.
- Confirm Site URL and https settings match.
- Exclude cart, checkout and my account from every cache.
- Test for conflicts with Health Check troubleshooting mode.
- Check outdated templates in System Status.
- Check gateway keys, mode and webhooks.
- Check block vs classic checkout support.
- Look for firewall blocks, memory errors and timeouts.

## Need help?

Every hour your checkout is down costs you sales, and customers who hit a broken checkout often do not come back. If you have worked through this list and orders still fail, or you would rather not debug a live store yourself, I can help. I trace the failing request, fix the plugin, theme, cache or gateway problem, and test every payment method before I hand it back. See my [WooCommerce development and checkout fixes](/hire/#woocommerce-custom), or [get in touch now](/hire/) and tell me what happens when you place an order.
