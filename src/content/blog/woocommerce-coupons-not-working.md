---
title: "WooCommerce Coupon Not Working? How to Fix It Step by Step"
description: "WooCommerce coupon not working or not applying? Check coupon settings, expiry, usage limits, restrictions, the missing coupon field, caching and plugins."
date: 2027-01-03
category: WooCommerce
tags: [woocommerce coupon not working, coupon code not applying woocommerce, coupon field missing at checkout, woocommerce coupons, woocommerce troubleshooting]
faq:
  - q: "Why is my WooCommerce coupon not working?"
    a: "Usually because a coupon rule is not met: the coupon is expired, a draft, over its usage limit, below the minimum spend, restricted to other products or emails, or set to exclude sale items. Read the exact error message, then check the coupon's General, Usage restriction and Usage limits tabs. If the settings are right, look at caching, a firewall or a discount plugin."
  - q: "Why is the coupon field missing at WooCommerce checkout?"
    a: "Check that 'Enable the use of coupon codes' is ticked under WooCommerce → Settings → General. On the block checkout the field is hidden behind an 'Add a coupon' link. If it is still missing, a theme, a checkout plugin or custom CSS may be hiding it."
  - q: "Why does my coupon say it is invalid for the products in the cart?"
    a: "The coupon's Usage restriction tab limits it to certain products or categories, or excludes some. It may also be set to exclude sale items. Check those fields against the exact products and variations in the cart."
  - q: "Why does my WooCommerce coupon expire a day early?"
    a: "WooCommerce treats the expiry date as the start of that day in your store's timezone, so a coupon set to expire on 31 March stops working as 31 March begins. Check the timezone under Settings → General and set the expiry to the day after the last valid day."
  - q: "Why is my free shipping coupon not giving free shipping?"
    a: "The coupon only unlocks free shipping. The customer's shipping zone must also have a Free shipping method set to require 'A valid free shipping coupon', or one of the options that accepts a coupon. Without that method, the coupon applies but shipping is still charged."
---

**Quick answer:** when a **WooCommerce coupon is not working**, the cause is almost always one of the coupon's own rules. It is expired, not published, over its usage limit, below the minimum spend, or restricted to other products or customers. Start by reading the exact error the customer sees, then check the coupon's settings. If they are all right, look at caching, a firewall, or a discount plugin overriding coupons.

This is the order I check things in, from the most common cause to the least.

## WooCommerce coupon not working? Start with the error

WooCommerce usually tells you why a coupon failed. Messages like "This coupon has expired", "The minimum spend for this coupon is…" or "Sorry, this coupon is not applicable to selected products" point straight at the setting to check.

Test it yourself in a **private window**, with the same products and, if you can, the same email address the customer used. Many coupon rules depend on the cart and the customer, so a test with a different cart can pass while theirs fails.

If nothing happens at all when you click Apply, with no message, skip ahead to the caching and firewall section.

## 1. Check coupons are enabled

Go to **WooCommerce → Settings → General** and find **Enable the use of coupon codes**. If it is unticked, the coupon field disappears from the cart and checkout, and no coupon can be applied.

On the same screen is **Calculate coupon discounts sequentially**. It changes how multiple coupons stack. If two coupons give a different total than you expected, check this setting.

## 2. Check the coupon is published

Coupons live under **Marketing → Coupons**. Open the coupon and look at its status. A coupon saved as a **draft**, **pending** or **scheduled** for a future date is not active yet.

Also check the code itself. WooCommerce does not care about upper or lower case, but a stray space, a copied hyphen or a similar-looking character will fail. Retype the code rather than pasting it.

## 3. Check the expiry date and timezone

In the coupon's **General** tab, look at **Coupon expiry date**. WooCommerce treats this as the start of that day, so a coupon set to expire on 31 March stops working as 31 March begins, not at the end of it.

The time is based on your store's timezone under **Settings → General**. If that is wrong, or set to a UTC offset that ignores daylight saving, the coupon can expire hours earlier or later than you expect. For a coupon valid "until 31 March", set the expiry to 1 April.

## 4. Check usage limits and the usage count

Open the **Usage limits** tab:

- **Usage limit per coupon**: the total number of times anyone can use it.
- **Limit usage to X items**: for product discounts, how many items the discount applies to.
- **Usage limit per user**: how many times one customer can use it. WooCommerce checks this by account and by billing email.

The coupon list shows **Usage / Limit** for each coupon. If the count has reached the limit, the coupon is used up. Unpaid or failed orders can also hold a use for a while in recent versions, so a busy launch can hit the limit sooner than the number of paid orders suggests.

## 5. Check usage restrictions

The **Usage restriction** tab is where most "not applying" problems are.

**Minimum and maximum spend.** These are compared with the cart subtotal. Whether that subtotal includes tax depends on your tax settings and how you display prices, so a cart can look like it meets the minimum when WooCommerce does not count it that way. Test right at the boundary.

**Individual use only.** If ticked, this coupon cannot be combined with any other. Applying it removes other coupons, and other coupons cannot be added after it. This is a common cause of "my second coupon disappeared".

**Exclude sale items.** For a product discount, sale items are skipped. For a cart discount, the coupon only works if the cart has at least one item that is not on sale. A cart full of sale items will reject it.

**Products and categories.** The include and exclude lists must match what is actually in the cart. For variable products, check whether you added the parent product or specific variations.

**Allowed emails.** WooCommerce checks this against the customer's **billing email** at checkout, and their account email if logged in. A guest may be able to apply the coupon in the cart, then see it removed at checkout because their billing email is not on the list. Wildcards like `*@example.com` work.

## 6. Check the discount type

The coupon's **Discount type** changes the result a lot:

| Type | What it does |
| --- | --- |
| Percentage discount | A percentage off the eligible items |
| Fixed cart discount | A fixed amount off the whole cart, split across items |
| Fixed product discount | A fixed amount off **each** eligible item, per quantity |

A "£10 off" coupon set as a fixed product discount gives £30 off three items. Set as a fixed cart discount, it gives £10 in total. If the discount "works but is wrong", this is often why.

## 7. Free shipping coupons

Ticking **Allow free shipping** on a coupon does not create free shipping. It only unlocks it.

The customer's shipping zone also needs a **Free shipping** method, set under **Free shipping requires** to **A valid free shipping coupon**, or one of the options that accepts a coupon. Without that method, the coupon applies and shipping is still charged. If shipping disappears completely instead, see my guide to [WooCommerce no shipping options](/blog/woocommerce-no-shipping-options/).

## 8. Coupon field missing at checkout

If customers cannot find where to enter a code:

1. **Check coupons are enabled** (step 1).
2. **Check which checkout you use.** On the block checkout, the field is collapsed behind a link such as "Add a coupon". On the classic checkout, it sits behind a "Have a coupon?" notice at the top. Customers miss both.
3. **Check your theme and plugins.** Some themes and checkout plugins move or remove the coupon form. Some have a setting to hide it.
4. **Check custom CSS.** A `display: none` rule added for design reasons can hide it. Use your browser's inspector to see if the field is on the page but hidden.

## 9. Caching and firewalls

If clicking Apply does nothing, or shows an error for a valid coupon, the request may be failing.

- **Page caching.** Cart, checkout and my account pages must be excluded from page caching, including any CDN or host-level cache. A cached cart can show stale totals or old coupons.
- **The apply request.** The classic cart sends an AJAX request to `?wc-ajax=apply_coupon`. The block checkout uses the Store API. Open your browser's Network tab, apply the coupon and look at that request. A 403, 406 or 429 status, or an HTML block page, usually means a firewall, security plugin or bot protection blocked it.

Allow those endpoints in your firewall rather than turning protection off. My guide to a [WooCommerce checkout not working](/blog/woocommerce-checkout-not-working/) covers caching and firewall checks in more detail.

## 10. Discount and pricing plugin conflicts

Dynamic pricing, bulk discount, BOGO and wholesale plugins change prices and totals too. Some disable coupons when one of their rules applies. Others apply coupons to the original price, or the discounted price, in a way you did not expect.

If you sell to trade customers with role-based prices, check whether coupons should apply to them at all. My post on [WooCommerce wholesale and B2B](/blog/woocommerce-wholesale-b2b/) covers how these rules fit together.

To find a conflict safely, use the **Health Check & Troubleshooting** plugin. It lets you disable plugins and switch theme only for your own session. Test with only WooCommerce active, then turn plugins back on one at a time.

## 11. Multi-currency stores

Fixed coupon amounts and minimum spends are usually set in your base currency. A currency switcher may convert them, round them, or ignore them, depending on the plugin. A customer paying in another currency can fall just below a converted minimum, or get a rounded discount. Test the coupon in every currency you sell in.

## 12. URL coupons and auto-applied coupons

Links that apply a coupon automatically, such as `?coupon=SAVE10`, are not a core WooCommerce feature. They come from plugins or custom code, so the behaviour depends on what you use. If a link stops working, check that plugin's settings and whether it supports your checkout type.

## 13. Guest vs logged-in, and the logs

Test as a **guest** and as a **logged-in customer**. Per-user limits, allowed emails and role-based plugins all behave differently for each.

Then read **WooCommerce → Status → Logs**, especially any `fatal-errors` log. A PHP error during the apply request can make a coupon fail silently.

## Quick checklist

- Read the exact error message.
- Coupons enabled under Settings → General.
- Coupon published, code typed correctly.
- Expiry date and store timezone correct.
- Usage limits not reached.
- Minimum spend, individual use, sale items, products and emails all match.
- Discount type gives the result you expect.
- Free shipping method set to accept a coupon.
- Coupon field visible on the checkout you use.
- Cart and checkout excluded from cache, apply request not blocked.
- Test without discount plugins, in each currency, as guest and logged-in.
- Check WooCommerce → Status → Logs.

## Need help?

A coupon that fails during a sale or a launch costs you orders and customer trust. If you have worked through this list and the coupon still will not apply, or your discount rules have become hard to follow, I can help. I trace which rule or plugin blocks the coupon, fix it and test real carts before I hand it back. See my [WooCommerce development and fixes](/hire/#woocommerce-custom), or [get in touch](/hire/) with the coupon code and the cart that fails.
