---
title: "Headless WordPress with Next.js: When It Is Worth It and How to Migrate"
seoTitle: "Headless WordPress with Next.js: Is It Worth It?"
description: "Headless WordPress with Next.js: when it pays off and when not, REST vs WPGraphQL, ISR, previews, SEO, and how to migrate without losing URLs."
date: 2026-12-01
category: Development
tags: [headless wordpress, next.js, wpgraphql, rest api, react, migration]
faq:
  - q: "What is headless WordPress with Next.js?"
    a: "WordPress stays as the CMS where editors write and manage content, but it no longer renders the pages. A separate Next.js app fetches the content through the REST API or GraphQL and builds the front end in React."
  - q: "Is headless WordPress faster than normal WordPress?"
    a: "It can be, because Next.js can serve pre-rendered pages from a CDN and only rebuild them when content changes. But a well-cached normal WordPress site is also fast. Headless is not a shortcut to speed if the real problem is heavy images or slow queries."
  - q: "Do WordPress plugins work with a headless front end?"
    a: "Back-end plugins still work: custom fields, SEO data, multilingual content, user roles. Plugins that output HTML on the front end, such as page builders, form plugins, sliders and the WooCommerce shop pages, do not. Their features have to be rebuilt in Next.js or connected through an API."
  - q: "Should I use the REST API or WPGraphQL for headless WordPress?"
    a: "The REST API is built into WordPress and is fine for simple sites. WPGraphQL is a free plugin that lets you ask for exactly the fields you need in one request, which helps on sites with many related content types. Both work well with Next.js."
  - q: "Can I migrate WordPress to Next.js without losing SEO?"
    a: "Yes, if you keep the same URLs, carry over titles, meta descriptions and canonicals from your SEO plugin, rebuild the sitemap, and add 301 redirects for any URL that does change. Check Search Console closely for a few weeks after launch."
---

**Quick answer:** headless WordPress with Next.js means WordPress stays as your CMS, but a separate Next.js app renders the website. Next.js fetches content through the WordPress REST API or WPGraphQL and serves fast, pre-rendered pages. It is worth it for large, high-traffic or app-like sites with a React team. For a small brochure site, or a site that depends on page builders, form plugins or the WooCommerce front end, it usually adds cost without enough benefit.

I get asked about this a lot, usually by teams who want to **migrate WordPress to Next.js** because they have heard it is faster. Sometimes it is the right move. Often it is not. I build React and Next.js front ends as well as WordPress (including [custom Gutenberg blocks in React](/projects/sherpa/)), so here is the honest version.

## What "headless" actually means

A normal WordPress site does two jobs. It stores and manages content, and it turns that content into HTML pages with a PHP theme.

Headless splits those jobs:

- **WordPress** keeps the admin, the editor, users, media, custom fields and plugins that work with data. Editors log in the same way they always did.
- **Next.js** is a separate React app. It asks WordPress for content over an API and renders the pages your visitors see.

The WordPress theme no longer matters to visitors. Anything that used to print HTML on the front end now has to be built in Next.js.

## When headless WordPress with Next.js is worth it

Headless pays off when at least one of these is true:

- **Performance at scale.** Next.js can pre-render pages and serve them from a CDN, then rebuild only the pages that change. For large, busy content sites, that is a strong model.
- **More than one front end.** The same WordPress content feeds a website, a mobile app, a kiosk or a partner site. WordPress becomes one content source for all of them.
- **You already have a React team.** If your developers think in React components, Next.js lets them work in tools they know, while editors keep WordPress.
- **App-like experience.** Logged-in dashboards, search-as-you-type, filters that update without page reloads, or a site that mixes CMS content with data from other systems.

## When it is not worth it

Be careful here. These are the cases where I usually advise against it:

- **A small brochure site or blog.** Ten pages and a contact form do not need two systems. A well-built WordPress theme with good caching will be just as fast. My guide to [Core Web Vitals on WordPress](/blog/core-web-vitals-wordpress/) covers how to get there.
- **The site depends on front-end plugins.** Page builders like Elementor, form plugins, sliders, popups and the WooCommerce shop, cart and checkout all output HTML. In a headless setup that output is gone. Each feature has to be rebuilt in React or wired up through an API. If your site is mostly Elementor layouts, read [Gutenberg vs Elementor](/blog/gutenberg-vs-elementor/) first, because the content has to be moved out of the builder anyway.
- **Editors build their own layouts.** Visual editing, live preview and "what you see is what you get" are harder to keep in a headless setup.
- **Limited budget for maintenance.** You now run two systems, on two hosts, with two sets of updates and two places where things can break.

A simple test: if you cannot name a clear problem that headless solves for you, a faster normal WordPress site is the better project.

## Getting content out of WordPress: REST API vs WPGraphQL

You have two main options.

**The WordPress REST API** is built into core. Posts live at `/wp-json/wp/v2/posts`, pages at `/wp-json/wp/v2/pages`, and you can filter by slug:

```
https://cms.example.com/wp-json/wp/v2/posts?slug=my-post&_embed
```

The `_embed` parameter includes related data such as the featured image and author in the same response. Custom post types appear here too when they are registered with `show_in_rest => true`.

**WPGraphQL** is a free plugin that adds a GraphQL endpoint (by default at `/graphql`). You ask for exactly the fields you need, including related posts and terms, in one request. Many headless teams prefer it on bigger sites with lots of relationships. ACF fields can be exposed with its add-on.

For a simple blog, the REST API is enough. For a complex content model, WPGraphQL usually means fewer requests and cleaner code.

## Fetching posts in the Next.js App Router

Here is a minimal post page using the App Router, with Incremental Static Regeneration (ISR). The page is cached and rebuilt in the background at most once every 60 seconds:

```tsx
// app/blog/[slug]/page.tsx
import { notFound } from 'next/navigation';

const WP_URL = process.env.WP_URL; // e.g. https://cms.example.com

async function getPost(slug: string) {
  const res = await fetch(
    `${WP_URL}/wp-json/wp/v2/posts?slug=${encodeURIComponent(slug)}&_embed`,
    { next: { revalidate: 60 } }
  );
  if (!res.ok) throw new Error('Failed to load post');
  const posts = await res.json();
  return posts[0] ?? null;
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <article>
      <h1 dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
      <div dangerouslySetInnerHTML={{ __html: post.content.rendered }} />
    </article>
  );
}
```

`content.rendered` is HTML from your own CMS, so you are trusting your editors. Keep editor accounts tight, and style the core block classes in your Next.js CSS.

## Instant updates with on-demand revalidation

Waiting up to 60 seconds after hitting "Update" annoys editors. The fix is to let WordPress tell Next.js when something changes.

First, a route handler in Next.js that clears the cache for one post and the blog index:

```ts
// app/api/revalidate/route.ts
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  const secret = request.headers.get('x-revalidate-secret');
  if (secret !== process.env.REVALIDATE_SECRET) {
    return Response.json({ message: 'Invalid secret' }, { status: 401 });
  }

  const { slug } = await request.json();
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath('/blog');

  return Response.json({ revalidated: true });
}
```

Then a small plugin or mu-plugin in WordPress that calls it when a post is saved:

```php
add_action( 'save_post_post', function ( $post_id, $post ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}

	wp_remote_post( 'https://www.example.com/api/revalidate', [
		'headers'  => [
			'Content-Type'        => 'application/json',
			'x-revalidate-secret' => NEXT_REVALIDATE_SECRET, // defined in wp-config.php
		],
		'body'     => wp_json_encode( [ 'slug' => $post->post_name ] ),
		'timeout'  => 5,
		'blocking' => false,
	] );
}, 10, 2 );
```

`'blocking' => false` means the editor is not kept waiting for Next.js to answer. If you tag your fetches with `next: { tags: [...] }`, you can use `revalidateTag` instead, but check the exact signature for your Next.js version, because it has changed between major releases.

## Previews, SEO, images, forms and login

These are the parts that decide whether a headless project goes smoothly.

**Draft previews.** The WordPress "Preview" button points at the old theme. You need to point it at a Next.js route that turns on Next.js Draft Mode and fetches the draft with authentication. Application Passwords (built into WordPress since 5.6) work well for this server-to-server call. Never expose those credentials to the browser.

**SEO data.** Do not rebuild your SEO by hand. Yoast adds `yoast_head` and `yoast_head_json` fields to REST API responses, with the title, description, canonical and Open Graph data. Rank Math has a headless support option that exposes its head tags through its own REST endpoint. For WPGraphQL there are add-on plugins for both. In Next.js, map that data into `generateMetadata`.

**Sitemaps and redirects.** Build the sitemap in Next.js (an `app/sitemap.ts` file) from the list of published posts. Redirects stored in WordPress plugins will not run on the new front end, so move them into `next.config` redirects or middleware.

**Canonicals.** Make sure canonicals point to the Next.js domain, not the CMS domain. This is a common mistake.

**Images.** Use `next/image` and allow your WordPress media domain in `images.remotePatterns`. Or serve media from a CDN in front of WordPress.

**Forms.** Form plugins no longer render. Either build the form in React and post to the plugin's REST endpoint (Contact Form 7 and Gravity Forms both have one), or use a Next.js route handler that sends the email or stores the lead.

**Login and members.** If users log in, decide early where accounts live. Keeping WordPress as the user store and handling sessions in Next.js is possible, but it is real work, not a plugin toggle.

## Hosting and locking down WordPress

- **Next.js** runs on Vercel, or on any Node.js host with `next build` and `next start`. A static export works only if you do not need ISR or route handlers.
- **WordPress** moves to its own host, ideally on a subdomain like `cms.example.com`.
- **Lock down the WordPress front end.** Redirect public theme pages to the Next.js site, keep `/wp-admin` and `/wp-json` working, set the CMS to "discourage search engines", and protect the admin with strong passwords and two-factor login. You do not want Google indexing two copies of your site.

## How to migrate WordPress to Next.js and keep your URLs

1. **Audit the site.** List every template, plugin and feature that outputs front-end HTML. Each one is a piece of work in React.
2. **Export your URL list.** Crawl the live site and download the sitemap. This is your checklist.
3. **Copy the permalink structure.** If posts live at `/blog/my-post/`, build the Next.js route at `app/blog/[slug]`. Match trailing slashes (`trailingSlash: true` in `next.config` if your WordPress URLs end in `/`).
4. **Build templates in Next.js**, starting with the most visited pages.
5. **Connect SEO data, sitemap and redirects** as above.
6. **Set up previews and on-demand revalidation**, then test them with real editors.
7. **Move WordPress to its CMS subdomain** and point the main domain at Next.js.
8. **Crawl again after launch.** Every old URL should return 200 or a single 301, never a 404 or a chain.
9. **Watch Search Console** for coverage errors and Core Web Vitals for a few weeks.

## Quick checklist before you decide

- Can you name the problem headless solves for you?
- Do you have budget to maintain two systems?
- Which front-end plugins will need rebuilding?
- Do editors depend on visual layout tools?
- Who handles previews, SEO data and redirects?
- Is the URL list exported and mapped?

If most answers are clear, headless can be a great fit. If they are not, invest in the WordPress site you have first.

## Need help?

I work on large WordPress platforms every day and build front ends in React and Next.js, so I can look at your site and tell you honestly whether headless is worth it, or whether a faster normal WordPress build gets you there for less. If it is the right move, I can plan and carry out the migration without losing your URLs or rankings.

[Hire me for your project](/hire/), or see [my recent work](/projects/) first.
