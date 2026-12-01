---
title: "WooCommerce Wholesale Pricing: How to Set Up a B2B Store"
description: "WooCommerce wholesale pricing is not built in. Plan roles, price rules, minimums, tax and payment terms, then choose a plugin or custom code and keep caching safe."
date: 2026-12-07
category: WooCommerce
tags: [woocommerce wholesale pricing, woocommerce b2b, woocommerce wholesale setup, role based pricing, woocommerce development, caching]
faq:
  - q: "Does WooCommerce have wholesale pricing built in?"
    a: "No. WooCommerce has one regular price and one sale price per product, for everyone. Different prices for trade customers need an extension, a third-party plugin or custom code that changes the price for a user role or customer group."
  - q: "How do I show different prices to wholesale customers in WooCommerce?"
    a: "Give approved trade buyers their own user role, such as wholesale_customer, and store a wholesale price or discount for each product. A plugin or a small custom filter on woocommerce_product_get_price and woocommerce_product_variation_get_price then returns the wholesale price when that role is logged in."
  - q: "Can I hide prices from guests in WooCommerce?"
    a: "Yes, with a plugin or custom code. The usual approach is to replace the price and Add to cart button with a 'Log in to see prices' message for guests, and to block purchases server-side as well, not just hide the button with CSS."
  - q: "Should I run a separate wholesale store or use the same WooCommerce store?"
    a: "Most businesses are better off with one store, because stock, products and orders stay in one place. A separate store makes sense when the wholesale catalogue, branding, currency or checkout rules are very different, or when trade buyers should never see the retail site."
  - q: "Will caching show wholesale prices to normal customers?"
    a: "It can if the page cache is set up wrongly. Wholesale prices are only shown to logged-in users, so the page cache and any CDN cache must bypass logged-in users. Most WordPress caching plugins do that by default, but check the setting and test it as a guest after every change."
---

**WooCommerce wholesale pricing** is not built in. Out of the box, every product has one regular price and one optional sale price, and every customer sees the same numbers. To sell to trade customers at different prices, you need three things: a way to mark someone as wholesale (usually a user role), a price rule for that role, and checks so guests never see or pay those prices. You can get that from an official extension, a third-party plugin or a small amount of custom code.

I have built WooCommerce stores, custom checkout flows and discount rules for years. This guide covers what a WooCommerce B2B setup actually needs, the options for building it, and the caching mistake that leaks trade prices to the public.

## Start with the requirements, not the plugin

Most wholesale projects go wrong because someone installs a plugin first and discovers the gaps later. Write down answers to these questions before you choose anything.

1. **Who is wholesale?** One trade group, or several tiers (for example trade, distributor, VIP)? Does each tier get different prices?
2. **How do people become wholesale?** An application form with manual approval is the most common. You may need company name, VAT or tax number and a trade reference.
3. **What is the price rule?** The usual options are:
   - a **fixed wholesale price** per product or variation,
   - a **percentage discount** off the retail price for a role,
   - **tiered quantity breaks**, such as 10+ units at one price and 50+ at a lower one.
4. **Are there minimums?** Minimum quantity per product, minimum order value, or packs that must be bought in multiples of 6 or 12.
5. **Can guests see prices?** Some trade businesses show the catalogue but replace prices with "Log in to see prices".
6. **Tax.** Do some trade customers buy without VAT or sales tax? Do you need to validate VAT numbers? Rules differ by country, so get advice from your accountant before you build this.
7. **Payment.** Card at checkout, or payment on account, invoice and net terms (for example net 30)? Is there a credit limit?
8. **Quotes.** Do large buyers want a "Request a quote" flow instead of a fixed price?
9. **Ordering.** Trade buyers often reorder the same 40 SKUs. A quick order form or CSV upload saves them a lot of clicks.
10. **Shipping.** Pallet or freight rates, free delivery over a value, or collection only for trade?
11. **Catalogue visibility.** Are some products or categories trade-only, or retail-only?

The answers decide whether a single plugin covers you, or whether you need custom work on top.

## WooCommerce B2B options: extensions, plugins or custom code

There are three routes. None is right for everyone.

### Official WooCommerce extensions

The WooCommerce.com marketplace has extensions for parts of this, such as role-based pricing, minimum and maximum quantities, catalogue visibility and B2B features. Names, features and prices change often, so check the current WooCommerce marketplace listing and its compatibility notes. Official extensions are usually well maintained, but you may need several of them to cover a full wholesale setup.

### Third-party wholesale plugins

Popular all-in-one options include **B2BKing**, **Wholesale Suite** and **WholesaleX**. Between them they cover things like wholesale roles, registration forms, tiered pricing, hidden prices, quotes and quick order forms. Exactly which features sit in the free or paid version varies, so check each plugin's current listing and changelog before you decide.

What I check before recommending one:

- Does it support **High-Performance Order Storage** and the **block-based Cart and Checkout**?
- How does it handle **caching**? Does its documentation explain it?
- Does it work with your **tax, currency and multilingual** plugins?
- How many database queries does it add on shop and category pages?
- How active are updates and support replies?

### Custom code

Custom code makes sense when your rules are simple but specific, or when plugins add a lot of features you will never use. A store with one wholesale role and one price field per product does not need a large B2B suite. A store with ten tiers, quotes, credit limits and ERP sync probably needs a plugin plus custom work, or a fully custom build.

## A simple custom wholesale price, step by step

Here is a small, real example: one `wholesale_customer` role and a wholesale price stored on each product or variation. Put it in a small custom plugin, not your theme.

First, create the role when the plugin is activated. `add_role()` saves the role to the database, so it only needs to run once.

```php
<?php
/**
 * Plugin Name: Acme Wholesale Prices
 */

register_activation_hook( __FILE__, function () {
	add_role( 'wholesale_customer', 'Wholesale Customer', array( 'read' => true ) );
} );
```

Next, return the wholesale price for that role. The two filters below cover simple products and variations.

```php
function acme_is_wholesale_user() {
	if ( ! is_user_logged_in() ) {
		return false;
	}
	$user = wp_get_current_user();
	return in_array( 'wholesale_customer', (array) $user->roles, true );
}

function acme_wholesale_price( $price, $product ) {
	// Leave prices alone in the admin product editor.
	if ( is_admin() && ! wp_doing_ajax() ) {
		return $price;
	}
	if ( ! acme_is_wholesale_user() ) {
		return $price;
	}
	$wholesale = $product->get_meta( '_wholesale_price', true );
	return ( '' !== $wholesale ) ? $wholesale : $price;
}
add_filter( 'woocommerce_product_get_price', 'acme_wholesale_price', 10, 2 );
add_filter( 'woocommerce_product_variation_get_price', 'acme_wholesale_price', 10, 2 );
```

Variable products have one more catch. WooCommerce caches the price range of a variable product ("£10 – £25"). Without telling it that prices depend on the role, a wholesale buyer can see the retail range, or a retail buyer can see the trade range. Add the role to the cache key:

```php
add_filter( 'woocommerce_get_variation_prices_hash', function ( $hash ) {
	$hash[] = acme_is_wholesale_user() ? 'wholesale' : 'retail';
	return $hash;
} );
```

You still need a field to enter the wholesale price. Add it to the product's General tab with `woocommerce_product_options_pricing`, and save it with `woocommerce_admin_process_product_object`. Variations use `woocommerce_variation_options_pricing` and `woocommerce_save_product_variation`.

A few things this simple version does not do, and you should decide on:

- If a product also has a **sale price**, WooCommerce may show the retail price crossed out next to the wholesale price. Decide if trade buyers should see that.
- It does not handle **tiered quantity breaks**, minimum orders or tax.
- It does not stop guests buying. It only changes the price for logged-in wholesale users.

## Minimums, hidden prices, tax and payment terms

These are the pieces people forget until launch week.

**Minimum order rules.** Check the cart on the server, not just in the browser. The `woocommerce_check_cart_items` action with `wc_add_notice( '...', 'error' )` is a common way to block checkout until a minimum is met. Test it on the block checkout as well as the classic one.

**Hide prices for guests.** Replacing the price HTML is not enough on its own. Make sure products cannot be added to the cart by guests through a direct link or the Store API, otherwise the hidden price is only cosmetic.

**Tax exemption.** WooCommerce can mark a customer as VAT exempt for a session (`WC()->customer->set_is_vat_exempt( true )`), and plugins build VAT number checks on top of that. Which customers qualify is a legal question for your accountant, not your developer.

**Payment on account.** Use the `woocommerce_available_payment_gateways` filter to show bank transfer or an "invoice" method only to approved trade roles, and hide card payments if you want. Net terms, credit limits and invoice reminders usually need a plugin or custom code. If you need a payment method WooCommerce does not support, see my guide to building a [custom WooCommerce payment gateway](/blog/custom-woocommerce-payment-gateway/).

**Follow-up work.** Approving accounts, sending invoices to your accounting tool and reminding buyers about overdue payments are good jobs to automate. My guide to [automating WooCommerce with n8n](/blog/automate-woocommerce-with-n8n/) shows how.

## Performance and caching

This is where wholesale stores leak prices or slow down.

1. **Page cache must not serve logged-in users.** Trade prices only appear for logged-in wholesale buyers. If your page cache stores the shop page while a wholesale user is browsing, guests can be served that page. Most caching plugins skip logged-in users by default. Check the setting is still on, and never enable "cache for logged-in users" on a wholesale store unless it caches each role separately.
2. **Check the CDN too.** If Cloudflare or another CDN caches HTML, it needs a rule to bypass the cache when the `wordpress_logged_in_` cookie is present.
3. **Mind the price HTML cache.** Variable product price ranges are cached, as shown above. Plugins that cache price HTML need the role in their cache key.
4. **Logged-in users are slower.** Every wholesale page view hits PHP and the database. An object cache such as Redis and lean pricing code matter more on B2B stores than on retail ones. My guide to [speeding up WooCommerce](/blog/speed-up-woocommerce/) covers this in detail.
5. **Avoid heavy rules on every product.** Tiered rules that run several queries per product can make a category page with 48 products very slow. Load the rules once per request.

## Testing as a wholesale user

Create test accounts for each role and test on staging first.

1. Log in as a wholesale user. Check prices on shop, category, product, cart, checkout, order emails and the order in the admin.
2. Log out in a private window. Confirm you see retail prices or the "log in" message, never trade prices.
3. Test variable products, sale products and products with no wholesale price.
4. Try to break the minimum order rule, and try adding to cart by URL as a guest.
5. Check tax totals and available payment methods for each role.
6. Clear every cache layer, then repeat the guest test.

## Separate wholesale store or the same store?

For most businesses, one store is better. Stock, products, customers and reports stay in one place, and you maintain one site.

A separate store (or a separate site in a multisite network) is worth considering when:

- the trade catalogue is very different from retail,
- trade buyers use a different currency, language or brand,
- the checkout, tax or payment rules have almost nothing in common, or
- you do not want trade buyers to see the retail site at all.

The cost is syncing stock and products between two stores, which is a project of its own.

## WooCommerce wholesale setup checklist

- [ ] Requirements written down: roles, tiers, price rules, minimums, tax, payment
- [ ] Approval process for new wholesale accounts
- [ ] Price rule tested on simple and variable products
- [ ] Guests cannot see or buy at trade prices
- [ ] Minimum order rules checked on the server and on the block checkout
- [ ] Tax treatment confirmed with your accountant
- [ ] Payment methods limited by role
- [ ] Page cache and CDN bypass logged-in users
- [ ] Every role tested on staging before going live

## Need help?

I build WooCommerce stores and custom features for them, including role-based pricing, minimum order rules, payment methods by role and checkout changes that work with caching. See my [WooCommerce development services](/hire/#woocommerce-custom), or [get in touch](/hire/) with your wholesale requirements and I will tell you whether a plugin covers them or what custom work is needed.
