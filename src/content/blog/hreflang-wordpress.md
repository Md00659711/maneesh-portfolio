---
title: "Hreflang in WordPress: How to Set Up Hreflang Tags for a Multilingual Site"
seoTitle: "Hreflang WordPress: Set Up Hreflang Tags the Right Way"
description: "Hreflang in WordPress explained: the correct tag format, language codes, x-default, return links, plugins vs Multisite, common mistakes and how to test."
date: 2027-01-05
category: Development
tags: [hreflang wordpress, hreflang tags, multilingual wordpress, multilingual seo, wpml, polylang, multisite]
faq:
  - q: "How do I add hreflang tags in WordPress?"
    a: "On a single multilingual site, use a multilingual plugin such as WPML, Polylang or TranslatePress. They add hreflang tags for every page that has linked translations. If each language is a separate site in a Multisite network, you need a plugin that connects the sites, or custom code that prints the alternate URLs in wp_head."
  - q: "Does Yoast SEO or Rank Math add hreflang tags?"
    a: "Not on their own, as far as I know. They do not decide which pages are translations of each other. That comes from the multilingual plugin, and Yoast and Rank Math work alongside WPML and Polylang. Check each plugin's current documentation, because integrations change."
  - q: "Is hreflang a ranking factor?"
    a: "No. Hreflang does not make a page rank higher. It tells Google which language or regional version of a page to show to which users, so a German searcher sees your German page instead of the English one. Google treats it as a hint, not a strict rule."
  - q: "Should I use en-GB or en-UK in hreflang?"
    a: "Use en-GB. The region part is an ISO 3166-1 alpha-2 country code, and the code for the United Kingdom is GB. UK is not a valid country code, so en-UK is wrong. The language part is an ISO 639-1 code, such as en, de or es."
  - q: "What is x-default in hreflang?"
    a: "x-default tells Google which URL to show users whose language or region does not match any of your listed versions. It is usually your language picker page or your main international version, such as the English site. It is optional but useful."
---

**Quick answer:** **hreflang in WordPress** is a set of `<link rel="alternate" hreflang="...">` tags that tell Google which language or regional version of a page to show to which users. It does not boost rankings and it is not a canonical. On a single multilingual site, WPML, Polylang and TranslatePress add the tags for you, as long as each page's translations are linked. On a Multisite network with one site per language, you need a plugin or custom code to connect the sites. Either way, every version must list all the others and itself, with absolute URLs, and the links must go both ways.

I work on multilingual WordPress every day: WPML on a large multi-network platform, and a [Multisite network of 12 country and language sites](/projects/casinobee/) where equivalent pages are linked between sites. Hreflang is one of the things I check first when a multilingual site has search problems, because small mistakes make Google ignore it.

## What hreflang tags do in WordPress (and what they do not)

Say you have the same page in English for the UK, English for the US and German. Without hreflang, Google may show the UK page to a US searcher, or the English page to a German searcher. Hreflang tells Google these pages are versions of each other, and which audience each one is for.

What hreflang is not:

- **Not a ranking boost.** It swaps which version appears. It does not make any version rank higher.
- **Not a canonical.** Each language version should still have a canonical tag pointing to itself.
- **Not a command.** Google treats hreflang as a hint. Bad or conflicting signals get ignored.

## The correct hreflang format

The tag goes in the `<head>` of each page:

```html
<link rel="alternate" hreflang="en-gb" href="https://example.com/uk/" />
<link rel="alternate" hreflang="en-us" href="https://example.com/us/" />
<link rel="alternate" hreflang="de" href="https://example.com/de/" />
<link rel="alternate" hreflang="x-default" href="https://example.com/" />
```

The `hreflang` value has two parts:

- **Language (required):** an ISO 639-1 code, such as `en`, `de`, `es` or `pt`.
- **Region (optional):** an ISO 3166-1 alpha-2 country code, such as `gb`, `us` or `br`.

A region on its own is not valid. `de` means German for anyone. `de-at` means German for Austria. `gb` alone means nothing.

The classic mistake is `en-uk`. The country code for the United Kingdom is `GB`, so use `en-gb`. Case does not matter to Google, so `en-GB` and `en-gb` both work.

**x-default** is a special value for users who do not match any listed version. Point it at your language picker or your main international version.

## The rules Google expects

Most broken hreflang setups break one of these rules:

1. **Self-reference.** Each page lists itself as well as its alternates.
2. **Return links.** If page A points to page B, page B must point back to page A. Google's documentation says that if two pages do not both point to each other, the tags may be ignored.
3. **Absolute URLs.** Use the full `https://` URL, not `/de/page/`.
4. **Every page lists the full set.** The UK, US and German pages should all print the same group of tags.
5. **Canonical points to itself.** The German page's canonical must be the German page. If it points to the English page, you are telling Google the German page is a duplicate, and the hreflang is cancelled out.
6. **Only indexable pages with a 200 status.** No redirects, no 404s, no `noindex` pages, no pages blocked in `robots.txt`.

## Three ways to add hreflang

Google accepts hreflang in three places. Pick one. Using several adds no benefit and makes it easier for them to disagree.

**1. HTML `<head>` tags.** The most common, and what WordPress plugins usually do.

**2. XML sitemap.** Useful on very large sites, because it keeps the `<head>` small:

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://example.com/uk/</loc>
    <xhtml:link rel="alternate" hreflang="en-gb" href="https://example.com/uk/" />
    <xhtml:link rel="alternate" hreflang="de" href="https://example.com/de/" />
  </url>
</urlset>
```

Each `<url>` entry needs the full set, including itself.

**3. HTTP headers.** For files with no HTML head, such as PDFs:

```text
Link: <https://example.com/guide.pdf>; rel="alternate"; hreflang="en",
      <https://example.com/de/guide.pdf>; rel="alternate"; hreflang="de"
```

## Hreflang in WordPress with a multilingual plugin

If all languages live in one WordPress install, your multilingual plugin is the source of hreflang:

- **WPML** prints hreflang tags for pages that have linked translations. There is an SEO option in its language settings that controls this; check it is on.
- **Polylang** prints hreflang for translated posts, pages and archives. How it handles `x-default` depends on your URL settings.
- **TranslatePress** also prints hreflang, with options for which language codes to use.

Settings and labels change between versions, so check each plugin's current documentation.

**Yoast SEO and Rank Math** do not, as far as I know, add hreflang on their own. They handle titles, canonicals and sitemaps, and they work alongside WPML and Polylang. The multilingual plugin decides which pages are translations of each other.

The biggest real-world problem is **unlinked translations**. If someone created the German page as a new page instead of a translation of the English one, the plugin does not know they belong together, and neither page lists the other. If you are still choosing a plugin, see my comparison of [WPML vs Polylang](/blog/wpml-vs-polylang/).

## Hreflang on WordPress Multisite (one site per language)

On a [Multisite network](/blog/wordpress-multisite-vs-multiple-installs/), each language is a separate site with its own posts. WordPress has no built-in idea that post 42 on the German site is the translation of post 17 on the UK site. You need to store that link somewhere.

Options:

- A plugin built for this, such as **MultilingualPress**, which connects content across sites in a network. Check its current features and pricing.
- Custom code, which is what I prefer when the network already has custom plugins.

Here is a short example. It assumes each post stores a mapping of `blog_id => post_id` for its whole translation group (including itself) in post meta:

```php
<?php
// Map each site in the network to its hreflang code.
const MD_HREFLANG_SITES = [
    1 => 'en-gb',
    2 => 'en-us',
    3 => 'de',
];
const MD_HREFLANG_DEFAULT_SITE = 1;

add_action( 'wp_head', 'md_print_hreflang', 2 );

function md_print_hreflang() {
    if ( ! is_singular() ) {
        return;
    }

    // Example: [ 1 => 17, 2 => 23, 3 => 42 ]
    $group = get_post_meta( get_queried_object_id(), '_md_translations', true );
    if ( empty( $group ) || ! is_array( $group ) ) {
        return;
    }

    $links = [];
    foreach ( $group as $blog_id => $post_id ) {
        if ( ! isset( MD_HREFLANG_SITES[ $blog_id ] ) ) {
            continue;
        }
        switch_to_blog( (int) $blog_id );
        if ( 'publish' === get_post_status( (int) $post_id ) ) {
            $links[ $blog_id ] = get_permalink( (int) $post_id );
        }
        restore_current_blog();
    }

    // Hreflang needs at least two versions.
    if ( count( $links ) < 2 ) {
        return;
    }

    foreach ( $links as $blog_id => $url ) {
        printf(
            '<link rel="alternate" hreflang="%s" href="%s" />' . "\n",
            esc_attr( MD_HREFLANG_SITES[ $blog_id ] ),
            esc_url( $url )
        );
    }

    if ( isset( $links[ MD_HREFLANG_DEFAULT_SITE ] ) ) {
        printf(
            '<link rel="alternate" hreflang="x-default" href="%s" />' . "\n",
            esc_url( $links[ MD_HREFLANG_DEFAULT_SITE ] )
        );
    }
}
```

Put it in a network-activated plugin or an mu-plugin, not a theme. The hard part is not printing the tags; it is keeping the mapping identical on every post in the group. Build an admin screen or a sync step for that, and handle the home page and archives separately. If you are planning a network like this, my guide on [merging WordPress sites into Multisite](/blog/merge-wordpress-sites-into-multisite/) covers the setup side.

## Choose a sensible URL structure

Hreflang works with any of these, but the structure affects everything else:

- **Subfolders** (`example.com/de/`): the simplest to host, cache and maintain. My usual choice.
- **Subdomains** (`de.example.com`): fine, with more DNS and SSL setup.
- **Country domains** (`example.de`): a strong local signal, but more domains to manage.
- **Query parameters** (`example.com/?lang=de`): avoid if you can. Caches and search engines handle them worse.

## Common hreflang mistakes

- **Wrong codes:** `en-uk`, `eng`, `de-DE-formal`, or a region without a language.
- **Missing return tags:** the English page lists the German page, but the German page does not list it back.
- **Pointing to redirects:** an old slug or `http://` URL that 301s somewhere else.
- **Geo-redirects that block Googlebot:** if you force visitors to a language by IP, Googlebot (which mostly crawls from the US) may never see your other versions. Show a suggestion banner instead of forcing a redirect.
- **Translated slugs not mapped:** `/en/about/` and `/de/ueber-uns/` are not linked, so neither lists the other.
- **Untranslated pages pointing to the home page:** if a page has no German version, leave German out of its group. Do not point it at the German home page.
- **Canonical to another language:** cancels the hreflang, as above.

On WPML sites, also watch speed: big string tables slow every page, including the ones Google crawls. See [WPML slowing down your site](/blog/wpml-slowing-down-site/).

## How to test hreflang

1. **View source** on a few key pages in each language. Check the full set is there, with the same URLs on every version.
2. **Open each hreflang URL** and confirm it returns 200, is indexable and has a self-referencing canonical.
3. **Crawl the site** with a crawler that reports hreflang, such as Screaming Frog. It flags missing return links, non-200 targets and bad codes across the whole site.
4. **Watch Search Console.** Google removed the old International Targeting report, which used to show hreflang errors, so a crawler is now the main way to audit. Use the URL Inspection tool to see which canonical Google picked for a page.

## Hreflang checklist

- Valid codes: ISO 639-1 language, optional ISO 3166-1 alpha-2 region (`en-gb`, not `en-uk`).
- Every page lists itself and all its alternates.
- Every link has a return link.
- Absolute `https://` URLs that return 200 and are indexable.
- Canonical on each version points to itself.
- `x-default` set to a picker or main version.
- Translations linked in the plugin, or mapped on Multisite.
- No forced geo-redirects for bots.
- Crawled and checked after every big content or URL change.

## Need help?

Hreflang problems are rarely about the tags themselves. They come from unlinked translations, mismatched canonicals, redirects and Multisite networks with no mapping between sites. I set up and fix hreflang on WPML, Polylang and Multisite networks as part of my multilingual work. See my [multilingual WordPress service](/hire/#multilingual) or [Multisite development](/hire/#multisite-network), or [tell me about your site](/hire/) and I will check your setup.
