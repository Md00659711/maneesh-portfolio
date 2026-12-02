---
title: "WooCommerce Subscription Renewal Failed? How to Find the Cause and Fix It"
seoTitle: "WooCommerce Subscription Renewal Failed? How to Fix It"
description: "WooCommerce subscription renewal failed? Check order notes and scheduled actions, then fix declined cards, missing tokens, WP-Cron and staging mode."
date: 2026-12-27
category: WooCommerce
tags: [woocommerce subscription renewal failed, woocommerce subscriptions not renewing, renewal order pending payment, woocommerce subscriptions, action scheduler, payment gateway]
faq:
  - q: "Why did my WooCommerce subscription renewal fail?"
    a: "The usual causes are a declined or expired card, a payment that needs the customer to authenticate (3D Secure), a missing or invalid saved payment token, WP-Cron not running, the site being in staging or duplicate-site mode after a move, or a gateway that does not support automatic renewals. The subscription's order notes and the gateway log normally name the exact reason."
  - q: "Why are my WooCommerce subscriptions not renewing at all?"
    a: "If no renewal order is created, the scheduled action never ran. Check WooCommerce → Status → Scheduled Actions for woocommerce_scheduled_subscription_payment actions stuck in Past-due, which points at WP-Cron. Also check for a notice that the site has moved or is a duplicate, because WooCommerce Subscriptions then stops automatic payments on purpose."
  - q: "Why is my subscription renewal order stuck on pending payment?"
    a: "A renewal order stays pending payment when it was created but the gateway never confirmed a charge. That can mean the subscription is on manual renewal, the site is in staging mode, the gateway is waiting for a webhook, or the charge needs customer authentication. Read the renewal order notes and the gateway log to see which."
  - q: "How does a customer update their card for a WooCommerce subscription?"
    a: "They log in, go to My Account → Subscriptions, open the subscription and use the Change payment button, if the gateway supports it. If a renewal has already failed, paying the failed renewal order from My Account → Orders also lets them enter a new card, and many gateways then save it for future renewals."
  - q: "Can I retry a failed WooCommerce subscription payment?"
    a: "Yes. WooCommerce Subscriptions has an optional automatic retry system for failed recurring payments that you can turn on in its settings. You can also trigger a renewal from the subscription's actions menu in the admin, but check first that the previous renewal order was not already paid, so you do not charge the customer twice."
---

When a **WooCommerce subscription renewal failed**, open the subscription in **WooCommerce → Subscriptions** and read its **order notes**, then open the renewal order and read its notes too. Between them they almost always say why: a declined or expired card, a payment that needs 3D Secure authentication, a missing payment token, or no attempt at all because WP-Cron did not run or the site is in staging mode. Then check **WooCommerce → Status → Scheduled Actions** and your gateway log to confirm it.

Failed renewals are quiet. Nothing breaks on the front end, and you often find out when revenue drops or a customer emails about lost access. This guide covers how renewals work, how to find the cause, and how to fix it without charging anyone twice. It assumes the official WooCommerce Subscriptions extension. Other subscription plugins work differently.

## How a WooCommerce subscription renewal works

It helps to know the moving parts, because each one can fail.

1. When a subscription is created, WooCommerce Subscriptions schedules a future action called `woocommerce_scheduled_subscription_payment` in **Action Scheduler**, the background job queue WooCommerce uses.
2. When the date arrives, Action Scheduler runs that action. Action Scheduler is triggered by WP-Cron by default, so it needs site traffic or a real cron job.
3. The action creates a **renewal order** for the subscription.
4. If the subscription is set to automatic payment, Subscriptions asks the payment gateway to charge the **saved payment token** (for example a saved card or customer ID at Stripe). The gateway does this through its own hook, `woocommerce_scheduled_subscription_payment_{gateway_id}`.
5. If the charge succeeds, the renewal order is marked paid and the subscription stays active. If it fails, the order is marked failed and the subscription usually goes **on-hold**.

So the question is: which step stopped? No renewal order means steps 1 to 3 failed. A failed or pending renewal order means step 4 failed.

## Diagnose: where to look

### 1. The subscription's notes

Go to **WooCommerce → Subscriptions**, open the subscription and read the notes in the sidebar. Look for lines about a status change, a failed payment or a renewal order being created. Gateways often add the reason here, such as "card declined" or "authentication required".

### 2. The renewal order and its status

The subscription screen lists its **related orders**. Open the latest renewal order and check its status:

- **Failed.** The gateway tried to charge and the charge was refused. The notes usually include the gateway's error.
- **Pending payment.** The order exists but no charge was confirmed. The subscription may be on manual renewal, the site may be in staging mode, or the gateway is waiting for a webhook or for the customer to authenticate. My post on [WooCommerce orders stuck on pending payment](/blog/woocommerce-orders-pending-payment/) covers the webhook side in more detail.
- **On-hold.** Often used by gateways for payments that need review or a manual step.

If there is **no renewal order at all** for the due date, skip to the scheduled actions check below.

### 3. Scheduled Actions

Go to **WooCommerce → Status → Scheduled Actions** and search for `woocommerce_scheduled_subscription_payment`. Then look at the tabs:

- **Past-due.** Actions whose time has passed but have not run. A long list here means the queue is not being processed, which nearly always points at WP-Cron.
- **Failed.** Actions that ran and threw an error. Click one to read its log. The error often names a plugin or a PHP problem.
- **Pending.** Future renewals. Check the subscription you are looking at has one, with the right date.

Also look for **duplicate actions** for the same subscription ID. Duplicates can create two renewal orders or charge twice, and are often left behind by a failed migration or custom code.

### 4. Gateway logs

Go to **WooCommerce → Status → Logs** and open your gateway's log for the renewal date. Some gateways only log when a debug option is turned on in their settings, so turn it on if there is nothing there. Also check the payment provider's own dashboard. It shows whether a charge was even attempted, and the exact decline reason.

## Common causes

### Card declined, expired or authentication required

The most common cause is the simplest: the card was declined, has expired, or the bank wanted the customer to approve the payment.

In Europe and the UK, Strong Customer Authentication (SCA) means some recurring charges need 3D Secure approval from the customer. Most major gateways handle this by failing the automatic charge and asking the customer to come back and authenticate, usually through an email with a payment link. How this works differs between gateways, so check your gateway's documentation for how it handles renewals that need authentication.

There is nothing to fix on the site here. The customer needs to pay or update their card (see the fixes below).

### Missing or invalid payment token

Automatic renewals only work if the subscription has a valid saved token for the gateway that is meant to charge it. Tokens go missing or stop working when:

- The store **moved to a different gateway** or a different gateway plugin, and the old tokens were not migrated.
- The store was **migrated from another platform** and subscriptions were imported without the gateway's customer and card IDs.
- The gateway account changed, for example a new Stripe account, so old tokens belong to the wrong account.
- Test mode and live mode were mixed up, so the subscription has a test token.

The renewal then fails with an error like "no payment method" or "customer not found". Fixing this means either asking customers to add a new payment method or migrating the tokens properly with the provider's help. If you are building or changing a gateway, my guide to a [custom WooCommerce payment gateway](/blog/custom-woocommerce-payment-gateway/) explains how gateways save and charge tokens.

### WP-Cron not running

If renewal actions sit in Past-due and no renewal orders are created, Action Scheduler is not being run. Common reasons are `DISABLE_WP_CRON` set to true with no real cron job to replace it, a site with very little traffic, or a security or caching layer that blocks `wp-cron.php`. My guide to the [WordPress missed schedule error](/blog/wordpress-missed-schedule/) shows how to check WP-Cron and set up a real server cron job. The fix is the same for subscriptions.

### Staging mode after a move or a copy

This one catches a lot of stores after a migration. WooCommerce Subscriptions remembers the site URL. If the site's URL changes, it assumes the site might be a **staging or duplicate copy** and stops processing automatic payments, so a test site does not charge real customers. Renewals still create orders, but they are treated as manual and stay pending payment.

You should see an admin notice saying the site looks like it has moved or is a duplicate, with options to keep automatic payments off or turn them back on. The exact wording varies by version. If this is your real live site, choose the option to enable automatic payments. If it is a staging copy, leave them off. If you recently changed domain or host, check this first. My guide to [moving WordPress to a new host](/blog/move-wordpress-to-new-host/) covers the other things to check after a move.

### A gateway that does not support automatic renewals

Not every gateway can charge a saved card without the customer. If the subscription's payment method does not support automatic recurring payments, Subscriptions falls back to **manual renewal**. The customer gets an invoice email and must pay it themselves. Check the gateway's listing or documentation for subscription support before relying on it.

### Plugin conflicts and custom code

If scheduled actions are in the Failed tab with PHP errors, or renewals broke right after an update, look for a conflict. Custom code on renewal hooks, plugins that change order statuses, and outdated gateway plugins are the usual suspects. Test on a staging copy with automatic payments off, so no one is charged.

## How to fix a failed renewal

### Ask the customer to update their payment method

For declines, expired cards and authentication, the customer has to act. Send them to **My Account → Subscriptions**, where they can open the subscription and use **Change payment** if the gateway supports it. If the renewal order has already failed, they can also pay it from **My Account → Orders**. With many gateways that saves the new card for future renewals too.

### Process the renewal again

On the subscription edit screen there is an actions dropdown. In current versions it includes an option to process a renewal, which creates a new renewal order and tries to charge the saved method. The exact label can differ between versions. Before you use it, check that the last renewal order was **not** paid at the provider. Otherwise you may charge twice.

### Use the retry system

WooCommerce Subscriptions has an optional automatic retry system for failed recurring payments. When it is on, a failed renewal is retried on a set schedule and the customer gets emails asking them to update their card. Look for the retry setting in **WooCommerce → Settings → Subscriptions**, and check the current documentation for the default schedule and how to change it.

### Cancel the unpaid renewal order, not the subscription

If a renewal order is stuck and you want to start again, cancel that **renewal order**, not the subscription. Cancelling the subscription ends it for the customer. Cancelling one renewal order just clears that attempt.

### Clear stuck actions carefully

If Past-due actions pile up because cron was broken, fixing cron usually lets them run on their own. Be careful: a backlog of renewals will all run at once, and every one may charge a customer. Check the list first. Delete only real **duplicates** for the same subscription and date, and keep a backup of the database before you change anything.

## Prevention

- **Use a real server cron job** instead of relying on visitors to trigger WP-Cron.
- **Check Scheduled Actions regularly** for Past-due and Failed renewal actions. A growing Past-due count is an early warning.
- **Turn on the retry system** and make sure its customer emails arrive.
- **Check for the staging notice** after every migration, domain change or restore.
- **Keep gateway plugins updated** and read their changelog for subscription changes.
- **Plan gateway changes properly.** Never switch gateways on a live subscription store without a token migration plan.

## Quick checklist

- Read the subscription notes and the renewal order notes.
- Check the renewal order status: failed, pending payment or on-hold.
- Search Scheduled Actions for `woocommerce_scheduled_subscription_payment`.
- Check Past-due, Failed and duplicate actions.
- Read the gateway log and the provider's dashboard.
- Look for the moved or duplicate site notice.
- Confirm the subscription has a valid token for the right gateway.
- Ask the customer to update their card or pay the failed order.
- Never retry a renewal before confirming it was not already paid.

## Need help?

Every failed renewal is income you have already earned and are not collecting. If renewals keep failing, a migration broke your payment tokens, or a backlog of actions needs clearing safely, I can help. I trace the failing step, fix the cron, gateway or staging problem, and test renewals before turning automatic payments back on. See my [WooCommerce development and subscriptions work](/hire/#woocommerce-custom), or [get in touch](/hire/) and tell me what your renewal orders show.
