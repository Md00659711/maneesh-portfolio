---
title: "WPML vs Polylang: Which Multilingual Plugin Should You Choose?"
description: "WPML vs Polylang compared by a developer on a large multilingual WordPress site: licensing, WooCommerce, translation workflow, SEO, speed and switching."
date: 2026-12-01
category: Development
tags: [wpml, polylang, wpml vs polylang, multilingual wordpress, translation, woocommerce multilingual]
faq:
  - q: "Is Polylang better than WPML?"
    a: "Neither is better for every site. Polylang has a free version and a lighter approach that suits smaller sites and budgets. WPML is paid only but includes more in one package: string translation, translation management for teams, and WooCommerce Multilingual. Larger sites with translators and complex content often find WPML easier to run."
  - q: "Is Polylang really free?"
    a: "The core Polylang plugin is free on WordPress.org and handles translating posts, pages, categories, menus and strings. Polylang Pro is a paid upgrade with extra features, and Polylang for WooCommerce is a separate paid add-on. Check the current plans on the Polylang website."
  - q: "Is Polylang faster than WPML?"
    a: "Polylang is often lighter because it uses WordPress taxonomies instead of its own tables for language data. But real-world speed depends more on setup, caching, other plugins and the size of your string tables. A well-tuned WPML site can be fast, and a badly set-up Polylang site can be slow."
  - q: "Can I switch from WPML to Polylang?"
    a: "Yes, but treat it as a migration project, not a plugin swap. Language assignments, translation links, strings, URLs, menus and WooCommerce data all have to move correctly. Test on a staging copy, keep the same URLs where possible and check hreflang and redirects after launch."
  - q: "Do WPML and Polylang add hreflang tags?"
    a: "Yes. Both output hreflang tags for translated content and work with the main SEO plugins. Check that every page has its translations linked, because hreflang only lists pages that are connected as translations of each other."
---

**Quick answer:** in the WPML vs Polylang choice, pick **Polylang** if you want a free or low-cost start, a smaller site and a lighter setup, and you are happy to add paid add-ons later if you need them. Pick **WPML** if you run a larger site, have translators or a team managing translations, need translated WooCommerce with multi-currency in one package, or rely on many themes and plugins that list WPML compatibility. Both handle the basics well: translated posts, language URLs and hreflang.

I work on a large multilingual WordPress platform where WPML is part of the stack, and I have also built a multi-language network on WordPress Multisite instead. So I will be honest about where each approach shines and where it hurts.

## How both plugins work (the part that is the same)

WPML and Polylang share the same basic idea: **each translation is a separate post**. Your English "About" page and your German "Über uns" page are two pages in the database, linked together as translations. The same goes for categories, tags and menu items.

That has good consequences for both:

- Each language has its own URL, title, slug and SEO fields.
- Search engines see real, separate pages.
- Your content stays in normal WordPress posts, not in a hidden translation file.

The differences are in licensing, how the links are stored, the extra tools around translation, and WooCommerce.

## Licensing and cost

**WPML** is paid only. There is no free version on WordPress.org. It comes in plans that bundle different add-ons, such as String Translation, Media Translation and WooCommerce Multilingual, and translation features differ by plan. Prices and what each plan includes change, so check current pricing on wpml.org.

**Polylang** has a **free core plugin** on WordPress.org that covers translating posts, pages, custom post types, taxonomies, menus and theme or plugin strings. **Polylang Pro** is a paid upgrade with extra features. Check the Polylang website for the current list and price.

**WooCommerce** needs an extra piece with either one:

- With WPML: **WooCommerce Multilingual**, which is part of certain WPML plans.
- With Polylang: **Polylang for WooCommerce**, a separate paid add-on.

So "Polylang is free and WPML is paid" is only fully true for a simple content site. For a multilingual store, both cost money.

## How each stores translations

**WPML** adds its own database tables with the `icl_` prefix. The main one, `icl_translations`, records which language every post and term is in and which items are translations of each other. String Translation uses more tables, such as `icl_strings` and `icl_string_translations`. WordPress has to consult these tables on many requests to filter content by language.

**Polylang** uses WordPress's own **taxonomies**. A post's language is stored like a category assignment, and the group of translations that belong together is stored as another taxonomy term. Because it reuses built-in WordPress structures, the plugin is generally considered lighter.

Neither approach is wrong. WPML's tables give it room for features like translation jobs and status tracking. Polylang's approach keeps the database closer to plain WordPress.

## String translation

Not everything is a post. Theme text ("Read more"), widget titles, plugin labels, form fields and site options also need translating. Both plugins handle this:

- **WPML String Translation** scans themes and plugins for translatable text and lets you translate it in the admin. It can also track where strings appear. That is useful during setup, but on big sites the string tables can grow large and slow things down. I explain the cleanup in [WPML slowing down your site](/blog/wpml-slowing-down-site/).
- **Polylang** has a string translations screen (under **Languages**) for theme and plugin strings that are registered with it, plus site title, tagline and widget titles. Some plugins register their strings automatically; others need a small bit of code or a compatibility add-on.

In both cases, theme and plugin developers need to write translation-ready code. Badly coded themes are a problem with either plugin.

## Translation workflow, translators and machine translation

This is where they differ most for teams.

**WPML** is built with translation teams in mind. It includes translation management: you can send content to translators, track what needs updating, use its own Advanced Translation Editor, and connect professional translation services. It also offers automatic machine translation, which works on a credit system depending on your plan.

**Polylang** (free) is more hands-on: you create the translation and edit it in the normal editor. **Polylang Pro** adds tools such as duplicating content into a new language to translate from, export and import for translation agencies, and machine translation integration. Check Polylang's site for exactly which services and limits are included today.

Because these features change often, compare current plans directly before deciding. If you have **several translators or an agency**, WPML's built-in workflow is usually the stronger fit. If one or two people translate in the editor, Polylang is often enough.

## URL formats and multilingual SEO

Both plugins support language folders, subdomains and separate domains:

| Format | Example | Notes |
| --- | --- | --- |
| Folders | `example.com/de/` | The most common choice. Simple to host and cache. |
| Subdomains | `de.example.com` | Needs DNS and SSL for each subdomain. |
| Separate domains | `example.de` | Strong local signal, more domains to manage. |
| Query parameter | `example.com/?lang=de` | Offered as a fallback. Avoid if you can: caches and SEO handle it worse. |

For SEO, both plugins:

- Output **hreflang** tags linking each page to its translations.
- Let each translation have its own slug, title and meta description.
- Work with the main SEO plugins such as Yoast SEO and Rank Math for translated meta and sitemaps.

The most common SEO problem I see is not the plugin. It is **unlinked translations**: pages that exist in two languages but are not connected as translations, so hreflang does not list them. Check this on your key pages.

## Performance

Any multilingual plugin adds work, because every query needs to know which language to show. You will find vendor comparisons with query counts on both sides. I would not trust any single benchmark, because results depend on the theme, other plugins, the amount of content and the hosting.

What I see in practice:

- Polylang's taxonomy approach is often **lighter on a fresh, simple site**.
- WPML can be **fast on large sites** when set up well: clean string tables, string tracking off, a persistent object cache like Redis, and page caching per language.
- The biggest slowdowns come from **overgrown string tables, missing object cache and plugin conflicts**, not from the choice of plugin alone.

If you already run WPML and it feels slow, fix the setup before you think about switching. My guide on [WPML slowing down your site](/blog/wpml-slowing-down-site/) walks through it step by step.

## Theme and page builder compatibility

**WPML** runs a compatibility programme with many themes, page builders and plugins, and lots of commercial themes list "WPML ready" as a feature. Page builders such as Elementor can be translated through WPML's editor, so translators work on the text instead of rebuilding layouts.

**Polylang** works with most well-coded themes and plugins. Page builders usually work by creating a copy of the page in the new language and editing it, which keeps full control but means more manual work when the layout changes. Some builders and plugins also have Polylang integrations.

If your site depends on a specific theme, page builder or form plugin, check that plugin's documentation for the multilingual plugin you plan to use. That check saves a lot of pain later.

## Switching between them is a migration

People often ask whether they can "just switch" from WPML to Polylang, or the other way. You can, but plan it like a migration:

1. Audit languages, post types, taxonomies, menus, strings and WooCommerce data.
2. Test any migration tool or script on a **staging copy**, never on live.
3. Check every translation is still linked to its original.
4. Keep the same URL format and slugs, or add 301 redirects for anything that changes.
5. Re-translate strings that did not carry over.
6. Check hreflang, sitemaps and Search Console after launch.

If the only reason to switch is speed, fixing the current setup is usually cheaper and safer.

## A third option: Multisite per language

Instead of a plugin managing languages in one site, you can run **WordPress Multisite** with one site per language or country, sharing one theme and plugin codebase. I worked this way on [CasinoBee](/projects/casinobee/), a network of country and language sites.

It suits sites where each market has **different content**, not just translated content: different products, offers or legal rules. Each site stays simpler, and editors in one market cannot break another. The trade-off is that linking equivalent pages across sites needs extra work. My guide on [merging WordPress sites into Multisite](/blog/merge-wordpress-sites-into-multisite/) covers when it fits.

## What about TranslatePress and Weglot?

Two other popular tools take a different approach:

- **TranslatePress** lets you translate visually on the front end of the page, and stores translations in its own tables instead of separate posts.
- **Weglot** is a hosted service: translations are stored on Weglot's side, and it is billed as a subscription. Check its current plans.

Both can be quicker to set up for small sites. For large or complex sites, I prefer the "separate post per language" model of WPML and Polylang, because each translation is a real WordPress page you fully control.

## Comparison table

| | WPML | Polylang |
| --- | --- | --- |
| Free version | No | Yes (core plugin) |
| Paid options | Plans with different add-ons | Polylang Pro, Polylang for WooCommerce |
| Language data | Own `icl_` tables | WordPress taxonomies |
| String translation | String Translation add-on | Built in for registered strings |
| Translator workflow | Built-in translation management | More manual; Pro adds tools |
| Machine translation | Yes, depends on plan | In Pro, check current details |
| WooCommerce | WooCommerce Multilingual | Polylang for WooCommerce (paid) |
| URL formats | Folders, subdomains, domains | Folders, subdomains, domains |
| hreflang | Yes | Yes |
| Best fit | Larger sites, teams, stores | Smaller sites, tighter budgets, lean setups |

## Quick decision

- **Small business site, two or three languages, one person translating?** Polylang (free), upgrade to Pro if you need its extras.
- **Multilingual WooCommerce store with multiple currencies?** WPML with WooCommerce Multilingual is the more common path, but compare it with Polylang for WooCommerce.
- **Translation agency or several translators?** WPML.
- **Heavy page builder use and a "WPML ready" theme?** WPML.
- **Different content per country, not just translations?** Consider Multisite per language.
- **Already on one of them and it works?** Stay. Switching rarely pays for itself.

## Need help?

Multilingual WordPress is a big part of my day job: WPML setup and cleanup, language URLs and hreflang, translated menus and WooCommerce, and multi-language Multisite networks. I can review your site and tell you honestly which approach fits, or fix the setup you already have.

See my [multilingual WordPress service](/hire/#multilingual) or [Multisite development](/hire/#multisite-network), [get a free estimate](/hire/), or look at [my recent work](/projects/) first.
