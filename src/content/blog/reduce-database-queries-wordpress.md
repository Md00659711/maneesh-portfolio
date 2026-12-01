---
title: "How One Query Fix Made WordPress Pages 65% Faster (the N+1 Problem)"
seoTitle: "How One Query Fix Made WordPress 65% Faster (N+1)"
description: How I found repeated database lookups with Query Monitor on a high-traffic WordPress site and batched them into one cached query, cutting load time by ~65%.
date: 2026-09-03
updated: 2026-11-30
category: Development
tags: [database queries, query monitor, wpdb, object cache, php, performance]
faq:
  - q: "What is the N+1 query problem in WordPress?"
    a: "It is when code runs one query to get a list of items and then one more query for each item in that list. With 50 items that is 51 queries instead of 2. Each is fast, but together they slow the page down a lot."
  - q: "How do I find slow or duplicate queries in WordPress?"
    a: "Install the free Query Monitor plugin on a staging site. Its Queries panel lists every query, how long it took and which plugin or theme function ran it, and the Duplicate Queries panel shows queries that ran more than once."
  - q: "Is it safe to write custom SQL with $wpdb?"
    a: "Yes, as long as every value that comes from a variable goes through $wpdb->prepare() with placeholders. Never put variables straight into the SQL string, or you risk SQL injection."
  - q: "Should I use WP_Query or $wpdb?"
    a: "Use WP_Query and the core functions first, because they handle caching and filters for you. Reach for $wpdb when you need one small, specific query that WP_Query would make much heavier."
---

**Quick answer:** to reduce database queries in WordPress, measure first with Query Monitor, then fix the biggest offenders: batch repeated lookups into one query (the N+1 problem below), add a persistent object cache such as Redis, cache expensive results in transients, and clean up autoloaded options. On one high-traffic site, fixing a single N+1 pattern cut page load time by about 65%.

One of my favourite fixes was also one of the smallest. On a large multilingual WordPress platform I work on, one that handles around 3 million visits on its busiest Mondays, a single change to how we looked up data cut real-world page load time by around 65%.

No new server. No new caching layer. Just fewer, better queries. Here is how we found it and how the pattern works, so you can look for it on your own site.

## The symptom

Some listing pages were noticeably slower than others, even with page caching in place. The slow pages had something in common: they showed lists of related items, and for each item the code needed to know a few things about another post, such as whether it was published.

When page caching missed (logged-in editors, cache clears after publishing, new URLs), those pages took far longer to build than they should have.

## Measure first: Query Monitor

The first step was not guessing. On staging, I loaded one of the slow pages with **Query Monitor** active. It showed two things straight away:

- The page ran a lot of queries, many of them almost identical.
- The **Duplicate Queries** panel showed the same query running again and again with only the ID changing, all coming from the same function.

That pattern has a name: the **N+1 query problem**.

## What the N+1 problem looks like

You fetch a list of N items with one query, then loop over them and run one more query for each. The code usually looks harmless:

```php
// One query per item, inside the loop.
foreach ( $items as $item ) {
	$status = $wpdb->get_var(
		$wpdb->prepare(
			"SELECT post_status FROM {$wpdb->posts} WHERE ID = %d",
			$item->related_id
		)
	);

	if ( 'publish' === $status ) {
		// ...render the item
	}
}
```

Each query is quick, maybe a millisecond or two. But with 50 items on the page, and the same pattern in several places, it becomes hundreds of round trips to the database. On a busy server, those milliseconds add up fast.

## The fix: one query, then look up locally

Instead of asking the database 50 separate questions, collect all the IDs first, ask once, and keep the answers in a simple array:

```php
/**
 * Get the post status for many posts with one query.
 *
 * @param int[] $ids Post IDs.
 * @return array<int, string> Map of post ID => post status.
 */
function mn_get_post_statuses( array $ids ): array {
	global $wpdb;

	$ids = array_values( array_unique( array_filter( array_map( 'absint', $ids ) ) ) );
	if ( ! $ids ) {
		return [];
	}

	$cache_key = 'statuses_' . md5( implode( ',', $ids ) );
	$cached    = wp_cache_get( $cache_key, 'mn_statuses' );
	if ( false !== $cached ) {
		return $cached;
	}

	$placeholders = implode( ',', array_fill( 0, count( $ids ), '%d' ) );
	$rows         = $wpdb->get_results(
		$wpdb->prepare(
			"SELECT ID, post_status FROM {$wpdb->posts} WHERE ID IN ($placeholders)",
			$ids
		)
	);

	$statuses = wp_list_pluck( $rows, 'post_status', 'ID' );
	wp_cache_set( $cache_key, $statuses, 'mn_statuses', 5 * MINUTE_IN_SECONDS );

	return $statuses;
}
```

And the loop becomes:

```php
$statuses = mn_get_post_statuses( wp_list_pluck( $items, 'related_id' ) );

foreach ( $items as $item ) {
	if ( 'publish' === ( $statuses[ $item->related_id ] ?? '' ) ) {
		// ...render the item
	}
}
```

Three things make this fast:

1. **One round trip** instead of N.
2. **An indexed lookup.** `ID` is the primary key of `wp_posts`, so `WHERE ID IN (...)` is about as cheap as a query gets. If you batch on a column that is *not* indexed, you have just moved the problem.
3. **Caching.** `wp_cache_set` stores the result in the object cache. With Redis or Memcached, other requests reuse it. Without a persistent object cache, it still avoids repeat queries within the same request.

Note that every ID goes through `absint()` and `$wpdb->prepare()` placeholders. Custom SQL is fine. Unescaped custom SQL is not.

## Use core helpers when they fit

Often you do not need custom SQL at all. WordPress has ways to load data in bulk:

- `WP_Query` with `'post__in' => $ids` loads many posts at once and primes the post cache, so later `get_post()` calls are free.
- `update_meta_cache( 'post', $ids )` loads the meta for many posts in one query, so `get_post_meta()` inside a loop does not query again.
- `'fields' => 'ids'` returns only IDs when you do not need full post objects.
- `'no_found_rows' => true` skips counting total rows when you are not paginating.
- `'update_post_meta_cache' => false` and `'update_post_term_cache' => false` skip loading data you are not going to use.

Here, a small custom query was the cleanest fit because we only needed one column for a known set of IDs. Use whichever is simplest for your case.

## Do not forget invalidation

Cached data can go stale. A short expiry (five minutes here) was acceptable because a post status changing a few minutes late on a listing did not matter. If it matters for you, clear the cache when posts are saved, for example on the `save_post` or `transition_post_status` hooks.

## The result

After the change, Query Monitor showed far fewer queries on the affected pages, the duplicate-query warnings were gone, and real-world page load time on those pages dropped by about **65%**. Editors noticed straight away, and so did the servers on busy Mondays.

The lesson I keep coming back to: **measure first**. I could have spent days tuning the server or adding another caching layer. Ten minutes with Query Monitor pointed straight at the real bottleneck.

## Other ways to reduce database queries in WordPress

| Fix | When it helps |
| --- | --- |
| Persistent object cache (Redis or Memcached) | Same data loaded on every request |
| Transients for expensive results | Slow reports, API data, complex queries |
| `no_found_rows => true` in `WP_Query` | Lists that do not need pagination totals |
| `update_post_meta_cache` / `update_post_term_cache` set to false | Loops that never read meta or terms |
| Fewer, smaller autoloaded options | Every page loads all autoloaded options |
| Avoid heavy `meta_query` on large sites | Filtering thousands of posts by custom fields |
| Remove unused plugins | Each plugin can add its own queries |

## Check your own site

You can do the same check on most WordPress sites:

1. Copy the site to staging.
2. Install Query Monitor.
3. Open your slowest pages and sort queries by time and by duplicates.
4. Look for the same query repeating with only an ID changing.

If you want the bigger picture first, start with [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/). And if you find something but are not sure how to fix it safely, book a free call. Tracking down slow queries is one of my favourite parts of the job.
