---
title: "WooCommerce HPOS Migration: How to Enable HPOS Safely (and Fix Problems)"
seoTitle: "WooCommerce HPOS Migration: Enable HPOS Safely"
description: "A step-by-step WooCommerce HPOS migration guide: check plugin compatibility, sync orders, verify with WP-CLI, fix custom code and roll back if something breaks."
date: 2026-12-01
category: WooCommerce
tags: [woocommerce hpos, hpos migration, high-performance order storage, woocommerce orders, wp-cli, woocommerce speed]
faq:
  - q: "What is HPOS in WooCommerce?"
    a: "HPOS stands for High-Performance Order Storage. It stores orders in their own database tables (such as wc_orders and wc_orders_meta) instead of the shared wp_posts and wp_postmeta tables. Those tables are built for orders, so order searches, admin screens and checkout writes have less work to do."
  - q: "How do I enable HPOS in WooCommerce?"
    a: "Go to WooCommerce → Settings → Advanced → Features. First turn on compatibility mode so orders sync between the old and new tables. When the sync has finished and you have tested on staging, choose High-performance order storage as the order data storage and save."
  - q: "Why can't I select HPOS in WooCommerce settings?"
    a: "WooCommerce greys out the option while active plugins have not declared that they support HPOS, or while orders are still waiting to sync. The Features screen lists the incompatible plugins. Update, replace or remove them, let the sync finish, then try again."
  - q: "How long does an HPOS migration take?"
    a: "For a small store, minutes to a few hours. It grows with the number of orders and the speed of the server. WooCommerce's own guide for large stores describes a test store with around 9 million orders where the migration took about a week."
  - q: "Can I switch back from HPOS to posts storage?"
    a: "Yes, as long as both stores of order data are in sync. With compatibility mode on, WooCommerce keeps the posts tables updated, so you can switch the setting back to WordPress posts storage. If sync was off, run a sync first, then switch."
---

A **WooCommerce HPOS migration** moves your orders out of the WordPress posts tables and into dedicated order tables. To do it safely: check that every plugin supports HPOS, back up, turn on compatibility mode so orders sync, check the data with WP-CLI, then switch the order storage on a staging copy before you do it live. Most problems come from old extensions or custom code that reads orders as if they were posts.

I have spent years customising WooCommerce checkouts, order flows and payment gateways, so I see a lot of stores that are still on the old storage. Here is how I approach the switch, and what usually goes wrong.

## What HPOS is and why it is faster

For most of WooCommerce's life, an order was a WordPress post. Its details lived in `wp_posts` (as the `shop_order` post type) and `wp_postmeta`, next to your blog posts, pages, products and every other kind of content. Every order field, such as billing email or total, was a separate row in `wp_postmeta`.

**High-Performance Order Storage (HPOS)** gives orders their own tables:

- `wp_wc_orders` for the main order record
- `wp_wc_order_addresses` for billing and shipping addresses
- `wp_wc_order_operational_data` for internal fields
- `wp_wc_orders_meta` for any extra meta

(The `wp_` prefix will match your own database prefix.)

Because the common fields are real columns with proper indexes, searching orders, filtering the orders screen and writing new orders at checkout do less work. The posts tables also stop growing with every sale, which helps the rest of the site.

HPOS has been the **default for new stores since WooCommerce 8.2**. Older stores do not switch automatically. If your store is a few years old, it is probably still on posts storage. You can check in **WooCommerce → Settings → Advanced → Features**.

## Before you start: check compatibility

Open **WooCommerce → Settings → Advanced → Features**. If any active plugin has not declared HPOS support, WooCommerce shows a warning and lists those plugins. It will not let you select HPOS until they are dealt with.

For each plugin on that list:

1. **Update it.** Most major extensions added HPOS support long ago.
2. **Check the developer's changelog or support pages** if it is still listed after updating.
3. **Replace or remove it** if it is abandoned.

Be careful with one shortcut. Some people hide the warning by adding the compatibility declaration to a plugin themselves. That only removes the warning. It does not make the plugin's code work with the new tables.

If you maintain your own plugin and it is genuinely compatible, this is how you declare it:

```php
add_action( 'before_woocommerce_init', function () {
	if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility(
			'custom_order_tables',
			__FILE__,
			true
		);
	}
} );
```

Your theme and any snippets in `functions.php` or a code snippets plugin are **not** checked by this screen. You have to review them yourself (see "Fix custom code" below).

## How to enable HPOS in WooCommerce, step by step

Do all of this on a **staging copy** first, with a fresh copy of your live database.

1. **Take a full backup** of files and database. Make sure you know how to restore it.
2. **Update WooCommerce** and every extension to the latest versions.
3. In **WooCommerce → Settings → Advanced → Features**, turn on **compatibility mode** (the option to synchronise orders between High-performance order storage and WordPress posts storage). Leave the storage itself on posts for now.
4. **Let the sync run.** WooCommerce copies orders across in batches in the background, using scheduled actions. You can watch progress on the same screen.
5. When everything is synced, select **High-performance order storage** and save.
6. **Test the store properly**: place orders with each payment method, refund one, edit an order in the admin, run a subscription renewal if you use them, and check emails, invoices, stock and any exports to your accounting or shipping tools.
7. When staging passes, repeat the same steps on live, ideally at a quiet time of day.

Keep compatibility mode **on** for a while after you switch. While it is on, WooCommerce keeps the old posts tables updated too, so you have a clean way back. It does add some extra writes, so turn it off once you are confident, usually after a few weeks of normal trading.

## WP-CLI commands for the migration

On bigger stores, the admin screen is slow and the background sync can take a long time. WP-CLI is more reliable and lets you see what is happening. WooCommerce provides these commands under `wp wc hpos`:

```bash
# How many orders still need to be copied to the HPOS tables
wp wc hpos count_unmigrated

# Copy orders across now, in batches, instead of waiting for the background sync
wp wc hpos sync

# Compare the old and new tables and report orders that do not match
wp wc hpos verify_cot_data --verbose

# Show the current HPOS state
wp wc hpos status

# Switch the order storage to HPOS, or back to posts
wp wc hpos enable
wp wc hpos disable
```

There are also `wp wc hpos diff` (compare one order between the two storages), `wp wc hpos backfill` (copy one order from one storage to the other) and `wp wc hpos cleanup` (remove old order data from the posts tables). Leave `cleanup` until much later, after you have turned compatibility mode off and you are sure you will not roll back. Run `wp help wc hpos` to see the options for your WooCommerce version.

A sensible order on a large store is `count_unmigrated`, then `sync`, then `verify_cot_data --verbose`, then `enable`. Run long commands inside `screen` or `tmux` so a dropped SSH connection does not stop them.

## WooCommerce HPOS migration on large stores

The time a migration takes depends on the number of orders, the amount of order meta and the speed of the database. WooCommerce's guide for large stores describes a test store with around **9 million orders where the migration took about a week**.

If you have hundreds of thousands of orders or more:

- Run the sync on staging first to see how long it takes on similar hardware.
- Run `wp wc hpos sync` from the command line rather than relying on the background queue.
- Watch database load, disk space (the data exists twice while syncing) and the Action Scheduler queue.
- Plan the switch for a quiet period, not the week before a big sale.

This is the point where many store owners bring in help. A stalled sync on a large live store is stressful to debug, and mistakes touch real customer orders.

## Common HPOS migration problems

### Incompatible extensions

The most common blocker. See the compatibility section above. If an important extension has no HPOS support and no plan to add it, you need to decide between waiting, replacing it, or having it fixed.

### Custom code that treats orders as posts

This is the problem that does not show up in the settings screen. Any code that reads orders with post functions will quietly stop seeing new data once HPOS is the main storage. Search your theme and custom plugins for `get_post_meta`, `update_post_meta`, `WP_Query` or `get_posts` used with `shop_order`, and direct SQL on `wp_posts` or `wp_postmeta` for orders.

**Before (breaks with HPOS):**

```php
$tracking = get_post_meta( $order_id, '_tracking_number', true );
update_post_meta( $order_id, '_exported', 'yes' );

$orders = get_posts( array(
	'post_type'   => 'shop_order',
	'post_status' => 'wc-processing',
	'numberposts' => 50,
) );
```

**After (works with both storages):**

```php
$order = wc_get_order( $order_id );

if ( $order ) {
	$tracking = $order->get_meta( '_tracking_number' );

	$order->update_meta_data( '_exported', 'yes' );
	$order->save();
}

$orders = wc_get_orders( array(
	'status' => 'processing',
	'limit'  => 50,
) );
```

The rule is simple: always go through `wc_get_order()`, the order object's getters and setters, and `wc_get_orders()`. WooCommerce then reads from whichever storage is active. Remember to call `$order->save()` after changing meta.

### Admin screen customisations disappear

With HPOS on, the orders list moves from `edit.php?post_type=shop_order` to `admin.php?page=wc-orders`. Hooks for custom columns change too. For example, `manage_edit-shop_order_columns` becomes `manage_woocommerce_page_wc-orders_columns`. Custom columns, filters and bulk actions written for the old screen need updating.

### Sync never finishes or verify reports differences

Usually caused by a stuck Action Scheduler queue, a plugin writing order data directly to `wp_postmeta`, or orders that were already broken. Use `verify_cot_data --verbose` to find the order IDs, `wp wc hpos diff` to see what differs, and fix the code that is writing behind WooCommerce's back. My post on [reducing database queries](/blog/reduce-database-queries-wordpress/) shows how I use Query Monitor to find that kind of code.

## How to roll back

If something breaks after switching:

1. Go to **WooCommerce → Settings → Advanced → Features**.
2. Select **WordPress posts storage** and save (or run `wp wc hpos disable`).

This works cleanly only if the two storages are in sync, which is why compatibility mode should stay on for a while after the switch. If you had turned it off, WooCommerce will ask you to sync first. As a last resort, restore the backup from step 1, but then you lose any orders placed since, so treat it as exactly that.

## Quick checklist

1. Check **WooCommerce → Settings → Advanced → Features** for incompatible plugins.
2. Update everything and take a full backup.
3. Review your theme and custom code for `get_post_meta` and `WP_Query` on orders.
4. Turn on compatibility mode and let the sync finish.
5. Run `count_unmigrated` and `verify_cot_data --verbose`.
6. Switch to HPOS on staging and test real order flows.
7. Repeat on live at a quiet time.
8. Keep sync on for a few weeks, then turn it off.
9. Run `cleanup` only when you are sure you will not go back.

HPOS is one part of a faster store. For the rest, read my guide to [speeding up WooCommerce](/blog/speed-up-woocommerce/), and if the admin is slow for other reasons, see [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/).

## Need help?

An HPOS migration is routine on a small store with well-maintained plugins. It gets risky when you have years of orders, custom order code, subscriptions or extensions that have not been updated. I review WooCommerce code for HPOS problems, fix or replace what is incompatible, and run the sync and switch with a rollback plan. See my [WooCommerce development services](/hire/#woocommerce-custom), or [book a free call](/hire/) and tell me about your store.
