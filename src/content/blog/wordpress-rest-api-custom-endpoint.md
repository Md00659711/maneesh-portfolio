---
title: "How to Create a WordPress REST API Custom Endpoint (register_rest_route Example)"
seoTitle: "WordPress REST API Custom Endpoint: register_rest_route"
description: "How to create a WordPress REST API custom endpoint with register_rest_route: a working example, permission callbacks, nonces, Application Passwords and caching."
date: 2026-12-29
category: Development
tags: [wordpress rest api custom endpoint, register_rest_route, rest api, application passwords, headless wordpress, plugin development]
faq:
  - q: "How do I create a custom REST API endpoint in WordPress?"
    a: "Hook a function to rest_api_init and call register_rest_route() inside it with a namespace such as myplugin/v1, a route, the HTTP methods, a callback that returns data and a permission_callback that decides who may call it. The endpoint is then available at /wp-json/myplugin/v1/your-route."
  - q: "Is permission_callback required in register_rest_route?"
    a: "Yes. Since WordPress 5.5, leaving it out triggers a _doing_it_wrong notice. For a public, read-only endpoint use '__return_true'. For anything that creates, changes or deletes data, check a capability with current_user_can()."
  - q: "How do I authenticate requests to the WordPress REST API?"
    a: "For JavaScript running on the same site for logged-in users, use cookie authentication with a nonce from wp_create_nonce('wp_rest') sent in the X-WP-Nonce header. For server-to-server calls, use Application Passwords, built into WordPress since 5.6, sent as Basic auth over HTTPS."
  - q: "What is the difference between register_rest_route and register_rest_field?"
    a: "register_rest_route creates a new endpoint with its own URL and callback. register_rest_field adds an extra field to an endpoint that already exists, such as adding a reading_time value to the core posts endpoint, without building a new one."
  - q: "Why does my custom REST API endpoint return 404 or rest_no_route?"
    a: "Usually the route was never registered: the code is not loaded, it runs outside rest_api_init, or the namespace or URL pattern does not match what you are calling. Check /wp-json/ to see registered routes, and save Settings → Permalinks if /wp-json/ itself returns 404."
---

**Quick answer:** to create a **WordPress REST API custom endpoint**, hook into `rest_api_init` and call `register_rest_route()` with a versioned namespace (such as `myplugin/v1`), a route, the allowed methods, a callback that returns data, a `permission_callback` that decides who may call it, and `args` that validate and sanitize input. The endpoint then lives at `/wp-json/myplugin/v1/...`. Public reads can use `'__return_true'`. Anything that writes data must check a capability.

The core REST API already covers posts, pages, users and terms. A custom endpoint is for everything else: your own data, a combined response, or an action that does not map to a single post. Below is a full **register_rest_route example** you can copy, then authentication, testing, caching and security.

## When a custom endpoint makes sense

- **Headless front ends.** A Next.js or React front end often needs one tailored response instead of five core requests. See my guide to [headless WordPress with Next.js](/blog/headless-wordpress-nextjs/).
- **Mobile apps** that read and write site data.
- **Integrations.** A CRM, ERP or automation tool sending data to WordPress, or pulling it out.
- **Replacing admin-ajax.php.** For new JavaScript features, the REST API gives you routing, validation and proper status codes that `admin-ajax.php` does not.

If your project is mostly an API with little content, ask whether WordPress is the right base at all. I compare the two in [Laravel vs WordPress](/blog/laravel-vs-wordpress/).

## A minimal register_rest_route example

Put this in a custom plugin, not in a theme's `functions.php`, so the API survives a theme change.

```php
<?php
/**
 * Plugin Name: My Plugin API
 */

add_action( 'rest_api_init', 'myplugin_register_routes' );

function myplugin_register_routes() {
	register_rest_route(
		'myplugin/v1',
		'/items/(?P<id>\d+)',
		array(
			'methods'             => WP_REST_Server::READABLE, // GET
			'callback'            => 'myplugin_get_item',
			'permission_callback' => '__return_true',           // public read
			'args'                => array(
				'id' => array(
					'validate_callback' => function ( $value ) {
						return is_numeric( $value ) && (int) $value > 0;
					},
					'sanitize_callback' => 'absint',
				),
			),
		)
	);
}

function myplugin_get_item( WP_REST_Request $request ) {
	$post = get_post( $request['id'] );

	if ( ! $post || 'post' !== $post->post_type || 'publish' !== $post->post_status ) {
		return new WP_Error(
			'myplugin_not_found',
			__( 'Item not found.', 'myplugin' ),
			array( 'status' => 404 )
		);
	}

	return rest_ensure_response(
		array(
			'id'    => $post->ID,
			'title' => get_the_title( $post ),
			'link'  => get_permalink( $post ),
		)
	);
}
```

What each part does:

1. **`rest_api_init`** runs only when a REST request is being served, so routes are not registered on normal page loads.
2. **The namespace** `myplugin/v1` keeps your routes apart from core and other plugins. The `v1` lets you release a `v2` later without breaking old clients.
3. **The route** `/items/(?P<id>\d+)` is a regular expression. The named group `id` becomes a request parameter.
4. **`args`** run before your callback. `validate_callback` rejects bad input with a 400 error. `sanitize_callback` cleans what passes.
5. **The callback** returns data. `rest_ensure_response()` wraps an array in a `WP_REST_Response`. A `WP_Error` with a `status` becomes a proper error response with that HTTP code.

Note the status check in the callback. `get_post()` happily returns drafts and private posts, so a public endpoint must check what it is allowed to show.

## Returning status codes with WP_REST_Response

When you need a specific status or headers, build the response yourself:

```php
$response = new WP_REST_Response( $data );
$response->set_status( 201 );
$response->header( 'Cache-Control', 'no-store' );
return $response;
```

Use 200 for reads, 201 when something was created, 400 for bad input (validation does this for you), 401 or 403 for permission problems (the permission callback does this), and 404 when the thing does not exist.

## A POST endpoint with a real permission check

Writes need a capability check. Here logged-in users who can edit posts may create a draft:

```php
register_rest_route(
	'myplugin/v1',
	'/items',
	array(
		'methods'             => WP_REST_Server::CREATABLE, // POST
		'callback'            => 'myplugin_create_item',
		'permission_callback' => function () {
			return current_user_can( 'edit_posts' );
		},
		'args'                => array(
			'title' => array(
				'type'              => 'string',
				'required'          => true,
				'minLength'         => 1,
				'maxLength'         => 200,
				'validate_callback' => 'rest_validate_request_arg',
				'sanitize_callback' => 'sanitize_text_field',
			),
		),
	)
);

function myplugin_create_item( WP_REST_Request $request ) {
	$post_id = wp_insert_post(
		array(
			'post_title'  => $request['title'],
			'post_type'   => 'post',
			'post_status' => 'draft',
		),
		true
	);

	if ( is_wp_error( $post_id ) ) {
		return new WP_Error( 'myplugin_create_failed', $post_id->get_error_message(), array( 'status' => 500 ) );
	}

	$response = new WP_REST_Response( array( 'id' => $post_id ) );
	$response->set_status( 201 );
	return $response;
}
```

This route registers on the same `rest_api_init` hook as the first one. `rest_validate_request_arg` checks the input against the `type`, `minLength` and `maxLength` rules. I set it explicitly because a custom `sanitize_callback` on its own skips the automatic type check. `required` makes WordPress reject requests without a title before your code runs.

**Never use `'__return_true'` for an endpoint that creates, changes or deletes data.** If you leave `permission_callback` out entirely, WordPress (since 5.5) shows a `_doing_it_wrong` notice. That notice is there to make you decide on purpose.

## Authentication options

The permission callback can only check a user if WordPress knows who is calling. There are two common ways.

### Cookie auth with a nonce, for JavaScript on your site

Logged-in users already have a cookie. For REST requests, WordPress also needs a nonce, or it treats the request as logged out. Pass the nonce and the API root to your script:

```php
add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_script( 'myplugin-app', plugins_url( 'app.js', __FILE__ ), array(), '1.0', true );
	wp_localize_script( 'myplugin-app', 'myPluginApi', array(
		'root'  => esc_url_raw( rest_url( 'myplugin/v1/' ) ),
		'nonce' => wp_create_nonce( 'wp_rest' ),
	) );
} );
```

Then send it in the `X-WP-Nonce` header:

```js
const res = await fetch( `${ myPluginApi.root }items`, {
	method: 'POST',
	credentials: 'same-origin',
	headers: {
		'Content-Type': 'application/json',
		'X-WP-Nonce': myPluginApi.nonce,
	},
	body: JSON.stringify( { title: 'Hello' } ),
} );
const data = await res.json();
```

In the block editor and other scripts that depend on `wp-api-fetch`, the `@wordpress/api-fetch` package usually adds the nonce and root URL for you:

```js
import apiFetch from '@wordpress/api-fetch';

const item = await apiFetch( {
	path: '/myplugin/v1/items',
	method: 'POST',
	data: { title: 'Hello' },
} );
```

### Application Passwords, for server-to-server

For another server, a mobile app or an automation tool, use **Application Passwords**, built into WordPress since 5.6. Create one under **Users → Profile**, give it a name, and send it as Basic auth. It requires HTTPS by default. Some security plugins and hosts turn it off, and some server setups strip the `Authorization` header, so check that first if requests come back as logged out.

Create a separate user with only the role the integration needs, and revoke the password when the integration ends.

## Testing with curl

Every registered route is listed at `/wp-json/`. Test a public read:

```bash
curl -i https://example.com/wp-json/myplugin/v1/items/42
```

And an authenticated write with an Application Password:

```bash
curl -i -X POST https://example.com/wp-json/myplugin/v1/items \
  --user "api-user:abcd efgh ijkl mnop qrst uvwx" \
  -H "Content-Type: application/json" \
  -d '{"title":"Created from curl"}'
```

The `-i` flag shows the status code and headers, which is what you want to check. If the site has plain permalinks, use `?rest_route=/myplugin/v1/items/42` instead of `/wp-json/`.

## Common errors and what they mean

- **`rest_no_route` (404).** The route is not registered. Check that the plugin is active, that `register_rest_route()` runs on `rest_api_init`, and that the namespace and URL pattern match exactly. Open `/wp-json/` to see what is registered.
- **`rest_forbidden` or `rest_cannot_*` (401 or 403).** Your permission callback returned false. Usually WordPress does not know who is calling: the nonce is missing, or the Application Password is not reaching the server.
- **`rest_cookie_invalid_nonce` (403).** The nonce is wrong or expired, or it belongs to a different user session. Nonces expire within about a day, so a page left open or served from a long cache can send a stale one.
- **`rest_invalid_param` (400).** Validation in `args` rejected the input. The response body says which parameter failed.
- **`/wp-json/` itself returns 404.** Save **Settings → Permalinks** once to rebuild the rewrite rules, and check that a security plugin is not blocking the REST API.

## Performance

An endpoint is called often, sometimes on every page view of a headless site. Treat it like a hot code path.

- **Cache expensive results** in a transient, or in the object cache if the site has Redis or Memcached. Clear the cache on `save_post` when the data changes.
- **Avoid heavy queries.** Skip `found_rows` with `'no_found_rows' => true` when you do not paginate, and load only the fields you need. My write-up on how I [reduced database queries in WordPress](/blog/reduce-database-queries-wordpress/) shows the N+1 pattern that often hides in API callbacks.
- **Paginate.** Accept `page` and `per_page` args with a sensible `maximum`, so nobody can request ten thousand items in one call.

```php
function myplugin_get_items_cached() {
	$items = get_transient( 'myplugin_items' );
	if ( false === $items ) {
		$items = myplugin_build_items(); // your expensive query
		set_transient( 'myplugin_items', $items, 5 * MINUTE_IN_SECONDS );
	}
	return $items;
}

add_action( 'save_post', function () {
	delete_transient( 'myplugin_items' );
} );
```

## Security checklist for custom endpoints

- **Permission callback on every route.** Capability checks for writes, not just "is logged in".
- **Validate and sanitize all input** through `args`. Do not read `$_GET` or `$_POST` directly.
- **Use `$wpdb->prepare()`** for any custom SQL.
- **Return only what the caller needs.** No emails, internal IDs, private meta or draft content on public routes.
- **Escape on output.** JSON encoding is safe for transport, but the front end that displays the data must still escape it, and should not insert API values with `innerHTML`.
- **Rate limit at the edge.** WordPress has no built-in rate limiting for custom endpoints, so use your WAF, CDN or server rules for routes that could be abused, such as forms or search.

## Versioning your namespace

Once a client depends on your endpoint, its response shape is a contract. Add new fields freely, since clients ignore what they do not use. If you need to rename or remove fields, register the new shape under `myplugin/v2` and keep `v1` running until every client has moved.

## Extending existing endpoints with register_rest_field

Sometimes you do not need a new endpoint, just one more value on a core one. `register_rest_field()` adds a field to an existing response:

```php
add_action( 'rest_api_init', function () {
	register_rest_field( 'post', 'reading_time', array(
		'get_callback' => function ( $post ) {
			$content = get_post_field( 'post_content', $post['id'] );
			$words   = str_word_count( wp_strip_all_tags( $content ) );
			return (int) ceil( $words / 200 );
		},
		'schema'       => array(
			'type'     => 'integer',
			'context'  => array( 'view', 'edit' ),
			'readonly' => true,
		),
	) );
} );
```

`/wp-json/wp/v2/posts` now includes `reading_time`. For a simple custom field, `register_post_meta()` with `show_in_rest` set to true is even simpler.

## Quick checklist

- [ ] Routes registered on `rest_api_init`, inside a plugin
- [ ] Versioned namespace such as `myplugin/v1`
- [ ] `permission_callback` on every route, with capability checks for writes
- [ ] `args` with types, validation and sanitization
- [ ] `WP_Error` with a proper `status` for failures
- [ ] Nonce for logged-in JavaScript, Application Passwords for servers
- [ ] Caching and pagination for anything expensive
- [ ] No private data in public responses

## Need help?

A single read-only endpoint is a good first plugin project. Larger APIs need more care: authentication for several clients, caching that stays correct, and a response shape you can keep stable for years. I build custom WordPress plugins and REST APIs for headless front ends and integrations. See my [plugin development service](/hire/#custom-plugin), my [React and Next.js service](/hire/#frontend-apps) if you need the front end too, or [tell me what you need to connect](/hire/) and I will suggest the simplest approach.
