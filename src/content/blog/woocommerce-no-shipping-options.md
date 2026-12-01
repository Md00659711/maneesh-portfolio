---
title: "WooCommerce No Shipping Options Were Found? How to Fix It"
description: "WooCommerce no shipping options were found? Check zones, enabled methods, free shipping rules, product data, ship-to countries, the rate cache and carrier plugins."
date: 2026-12-22
category: WooCommerce
tags: [woocommerce no shipping options were found, no shipping methods available woocommerce, woocommerce shipping zones, woocommerce shipping, woocommerce troubleshooting]
faq:
  - q: "Why does WooCommerce say no shipping options were found?"
    a: "It means no enabled shipping method matched the customer's address and cart. Usually the address falls into a zone with no enabled methods, or into no zone at all, or the only method has a condition the cart does not meet, such as a free shipping minimum. A live-rate carrier plugin that fails to get a rate from its API causes the same message."
  - q: "How do I fix 'There are no shipping options available' in WooCommerce?"
    a: "Go to WooCommerce → Settings → Shipping and check that a zone covers the customer's country and postcode, and that the zone has at least one enabled method. Then check the method's conditions, the product weights and shipping classes, and your Shipping location(s) setting under Settings → General. Turn on shipping debug mode to see which zone matched."
  - q: "How does WooCommerce choose a shipping zone?"
    a: "WooCommerce checks zones from top to bottom in the order shown on the Shipping zones screen and uses the first zone that matches the customer's address. Only that zone's methods are offered. If no zone matches, it uses the methods in 'Locations not covered by your other zones'."
  - q: "Why is free shipping not showing in WooCommerce?"
    a: "Free shipping only appears when its requirement is met. Check the 'Free shipping requires' setting: a minimum order amount, a free shipping coupon, either one, or both. Also check whether the minimum is counted before or after coupon discounts, and that the method is in the zone that actually matches the address."
  - q: "Does WooCommerce cache shipping rates?"
    a: "Yes. WooCommerce stores calculated rates in the customer's session so it does not recalculate them on every page load. After changing shipping settings, change the cart or address, use a new private window, or turn on shipping debug mode, which bypasses the shipping rate cache while it is on."
---

When WooCommerce shows **no shipping options were found** at the cart or checkout, it means no enabled shipping method matched the customer's address and cart. In most stores, the cause is in **WooCommerce → Settings → Shipping**: the address falls into a zone with no enabled methods, into no zone at all, or the only method has a rule the cart does not meet, such as a free shipping minimum. Less often, product data, your ship-to countries, a cached rate or a carrier plugin is to blame.

On the block checkout the wording is slightly different, usually "There are no shipping options available", but it means the same thing. Customers who see it cannot place an order, so it is worth fixing quickly. This is the order I check things in, from the most likely cause to the least.

## What "WooCommerce no shipping options were found" means

WooCommerce splits the cart into one or more "packages" and asks: which shipping zone does this address belong to, and which methods in that zone can ship this package? If the answer is "none", it shows the message instead of a list of rates.

So the question is never "is shipping broken?" It is "why did nothing match?" That makes it a matching problem, and you can solve it by checking each step of the match in order.

Before you start, place a test order yourself in a private window with the **exact address** a customer reported. Note the country, state and postcode. Many shipping problems only happen for one region or postcode.

## 1. Check your shipping zones

Go to **WooCommerce → Settings → Shipping → Shipping zones**. Three rules matter here.

**Zones are matched top-down.** WooCommerce checks the zones in the order shown and uses the **first zone that matches** the address. It does not combine zones. If you have a "United Kingdom" zone above a "London" zone, every London address matches the UK zone first, and the London methods are never offered. Drag the more specific zone above the broader one.

**Postcode limits must be right.** A zone can be limited to specific postcodes. You can use wildcards and ranges, for example:

```text
SW1*
CB23*
90210...99000
```

A small typo, a missing wildcard or a range in the wrong format means real addresses fall outside the zone. Check the postcodes against the address you tested with.

**"Locations not covered by your other zones"** is the fallback at the bottom. If an address matches no zone, WooCommerce uses this one. If it has no methods, customers outside your zones see the error. That may be what you want if you do not ship there, but then it is better to stop selling to those countries (see step 4) so customers do not fill in a whole form first.

## 2. Make sure each zone has an enabled method

Open the zone that matched and look at its shipping methods. Each one has an **Enabled** toggle. A zone with only disabled methods behaves exactly like a zone with no methods.

This happens more than you would think. Someone turns off a method during a test, or a plugin update resets a setting, and nobody notices until customers complain.

## 3. Check the method's own conditions

A method can be enabled and still not appear because its conditions are not met.

**Free shipping.** Open the method and check **Free shipping requires**. The options are a valid free shipping coupon, a minimum order amount, either of those, or both. If it needs a minimum of 50 and the cart is 45, it hides itself. Also check whether the minimum is counted before or after coupon discounts. If free shipping is the **only** method in a zone, any cart under the minimum gets "no shipping options".

**Flat rate and shipping classes.** Flat rate can charge different costs per shipping class, plus a **No shipping class cost** for products without a class. Check that the costs make sense for every class you use. On their own they usually change the price rather than hide the method, but some table rate and conditional shipping plugins can hide or disable a method for certain classes, weights or totals. Read each rule in those plugins carefully.

**Local pickup.** On the block checkout, local pickup is set up separately from the zone methods. Check it is enabled if you rely on it.

## 4. Check selling and shipping locations

Go to **WooCommerce → Settings → General** and look at **Selling location(s)** and **Shipping location(s)**.

If shipping is set to **Ship to specific countries only** and the customer's country is not on the list, there is nothing to match. The same applies if you sell to all countries but ship to fewer. Make the two lists agree with your zones. If you really do not ship somewhere, remove it from selling locations as well, so customers cannot choose it.

## 5. Check the product data

Edit the products in the test cart and open the **Shipping** tab.

- **Virtual and downloadable products** do not need shipping. If a physical product was ticked as virtual by mistake, or the other way round, shipping behaves oddly.
- **Weight and dimensions.** Weight-based rates and live carrier rates need them. A product with no weight can make a carrier plugin return no rate at all. Some plugins treat it as zero, others as an error.
- **Shipping class.** Check the product has the class you expect. A product without a class falls back to "No shipping class cost" or to a rule you did not plan for.
- **Variations.** Variations can have their own weight, dimensions and class. Check the variation in the cart, not just the parent product.

## 6. Turn on shipping debug mode

In **WooCommerce → Settings → Shipping**, open the shipping settings section (labelled "Shipping options" in older versions) and tick **Enable debug mode**. The setting says it shows the matching shipping zone and bypasses the shipping rate cache.

With it on, add a product to the cart and enter the test address. As an administrator you should see a notice naming the zone that matched. If it is not the zone you expected, you have found the problem. The exact notices vary between WooCommerce versions and between the classic and block cart, so treat this as a guide, not a full report.

Turn debug mode off again when you are done. It affects performance because it skips the cache.

## 7. Clear the shipping rate cache

WooCommerce caches calculated rates in the customer's session so it does not recalculate them on every page load. That is good for speed, but it means you can fix a setting and still see the old result.

After any change, do one of these before you test again:

1. Open a **new private window** and start a new cart.
2. Change the cart (add or remove a product, or change the quantity) or change the address.
3. Leave debug mode on while you test, since it bypasses the rate cache.

If you use page caching, make sure the cart and checkout pages are excluded. A cached cart can show stale shipping data to everyone. My guide on [speeding up WooCommerce](/blog/speed-up-woocommerce/) explains what is safe to cache in a store.

## 8. Live-rate carrier plugins

If you use a plugin that fetches live rates from a carrier, such as UPS, FedEx, USPS, DHL or Royal Mail, the method only appears when the carrier's API sends a rate back. When the call fails, the method disappears and you see "no shipping options".

Check these in order:

- **API keys and account details.** Expired or wrong credentials, or live keys in test mode, are common after an account change.
- **Units.** WooCommerce weight and dimension units are set under **Settings → Products**. If the plugin expects kilograms and gets grams, the parcel can look too heavy for any service.
- **Origin address.** Most carrier plugins need a full store address and postcode.
- **Services and package limits.** A parcel above a service's size or weight limit gets no rate.
- **Timeouts.** A slow carrier API can time out, so rates appear on some loads and not others.
- **Logs.** Most carrier plugins have a debug or log option. Turn it on and read **WooCommerce → Status → Logs**. The carrier's error message usually says exactly what is wrong.

Many carrier plugins also have a fallback rate setting. A fallback means customers can still check out if the API is down. Check the current documentation for your plugin, since options differ.

## 9. Block checkout vs classic checkout

WooCommerce has two checkouts: the **Cart & Checkout Blocks**, which new stores get by default, and the older classic shortcode checkout. Shipping can behave differently between them.

- **Address fields.** If a checkout field plugin removes or renames the postcode or state field, WooCommerce cannot match postcode-limited zones. Some field editors only support one checkout type.
- **The shipping calculator.** On the cart page, rates often show only after an address is entered. If **Hide shipping costs until an address is entered** is ticked, that is expected, not a bug.
- **Shipping plugins.** Some older shipping plugins were written for the classic checkout and may not work fully on the block checkout. Check each plugin's listing for block support.

Edit your Checkout page to see which one you use. If checkout itself fails beyond shipping, my guide to a [WooCommerce checkout not working](/blog/woocommerce-checkout-not-working/) covers the wider checks.

## 10. Plugin and theme conflicts

If every setting looks right and rates still do not appear, test for a conflict. The **Health Check & Troubleshooting** plugin lets you turn off plugins and switch theme only for your own logged-in session, so customers are not affected.

1. Turn on troubleshooting mode.
2. Enable only WooCommerce and your shipping plugins, with a default theme such as Storefront.
3. Test the same cart and address.
4. Turn other plugins back on one at a time until the error returns.

Common suspects are checkout field editors, conditional shipping and payment plugins, cart and upsell plugins, and custom code using the `woocommerce_package_rates` filter, which can remove rates. Search your theme and custom plugins for that filter.

## 11. Multi-currency and multilingual stores

Currency switchers and multilingual plugins add another layer. Watch for:

- **Free shipping minimums in other currencies.** If the minimum is not converted, a customer paying in another currency may never reach it, or reach it too easily.
- **Translated or duplicated settings.** Some multilingual setups store shipping settings or method titles per language. A method may be set up in one language and missing in another.
- **Carrier rates in a different currency** to the cart.

Test the cart in each currency and language you sell in.

## Quick checklist

- Reproduce with the exact customer address in a private window.
- Check zone order: the first matching zone wins.
- Check postcode limits, wildcards and ranges.
- Make sure the matched zone has at least one **enabled** method.
- Check free shipping requirements and other method conditions.
- Check Selling and Shipping location(s) under Settings → General.
- Check product weight, dimensions, virtual setting and shipping class.
- Turn on shipping debug mode to see the matched zone.
- Clear the rate cache before retesting.
- Read carrier plugin logs and check API keys and units.
- Test for plugin conflicts and the `woocommerce_package_rates` filter.

## Need help?

A shipping error at checkout stops orders completely, and most customers just leave. If you have worked through this list and the message still appears, or your rules have grown too complex to untangle, I can help. I trace which zone and rule is failing, fix the setup or the plugin, and test real addresses before I hand it back. See my [WooCommerce development and fixes](/hire/#woocommerce-custom), or [get in touch](/hire/) with the address and cart that fail.
