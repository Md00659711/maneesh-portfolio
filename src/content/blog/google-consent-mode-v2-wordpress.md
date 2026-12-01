---
title: "Google Consent Mode v2 WordPress Setup: Plugin, GTM or gtag"
description: "A Google Consent Mode v2 WordPress setup guide: CMP plugin, Tag Manager or gtag, and how to test that no Google cookies load before consent."
date: 2026-12-11
category: Development
tags: [google consent mode v2, wordpress, cookie consent, google tag manager, ga4, google ads]
faq:
  - q: "What is Google Consent Mode v2?"
    a: "It is the way your site tells Google tags whether a visitor has consented. Version 2 added two parameters, ad_user_data and ad_personalization, alongside ad_storage and analytics_storage. Google tags then adjust what they store and send based on those signals."
  - q: "Do I need Google Consent Mode v2?"
    a: "Google has required it since March 2024 for advertisers who use EEA user data in its ads features, and the requirement also covers the UK. If you run Google Ads or use GA4 audiences for visitors from those regions, you very likely need it."
  - q: "What is the difference between basic and advanced consent mode?"
    a: "In basic mode, Google tags do not load at all until the visitor consents. In advanced mode, tags load straight away but send cookieless pings while consent is denied, which Google uses for conversion modelling. Advanced recovers more data; basic is more conservative."
  - q: "How do I check if Consent Mode v2 is working on my WordPress site?"
    a: "Use Google Tag Assistant to see the default and update consent states, check the consent status shown in GA4 and Google Ads, and open Chrome DevTools, Application, Cookies in a private window to confirm no Google cookies such as _ga appear before you accept."
  - q: "Does Consent Mode v2 make my site GDPR compliant?"
    a: "No. Consent mode only passes consent signals to Google tags. You still need a proper consent banner, a privacy and cookie policy, and consent handling for non-Google tools such as Meta Pixel. Check your overall setup with a privacy adviser."
---

*This is practical technical guidance, not legal advice. Consent rules differ by country, so check your setup with your privacy adviser.*

**Quick answer:** for a working **Google Consent Mode v2 WordPress** setup, you need a cookie banner that sends four consent signals to Google: `ad_storage`, `analytics_storage`, `ad_user_data` and `ad_personalization`. The default must be "denied" and must be set **before** any Google tag loads. The easiest route is a consent plugin that is a Google-certified CMP. You can also use Google Tag Manager, or add the code by hand with gtag.

Below I cover what changed in v2, the three ways to set it up on WordPress, how to test it, and the mistakes I see most often.

## What is Google Consent Mode v2?

Consent mode is how your site tells Google tags (GA4, Google Ads, Floodlight) what a visitor has agreed to. The tags then change their behaviour: no cookies when consent is denied, normal behaviour when it is granted.

Version 2 added two new parameters to the original two:

| Parameter | Controls |
| --- | --- |
| `ad_storage` | Cookies used for advertising |
| `analytics_storage` | Cookies used for analytics, such as GA4's `_ga` |
| `ad_user_data` | Whether user data can be sent to Google for advertising (new in v2) |
| `ad_personalization` | Whether data can be used for personalised ads and remarketing (new in v2) |

Since March 2024, Google has required consent mode v2 for advertisers who use EEA user data in its ads features, and the requirement extends to the UK. Without it, features such as remarketing audiences and conversion measurement for those visitors can stop working properly.

## Basic vs advanced consent mode

There are two ways to run it:

- **Basic mode:** Google tags are blocked completely until the visitor accepts. If they decline, Google receives nothing.
- **Advanced mode:** Google tags load straight away with consent set to denied. They send cookieless pings without storing cookies, and Google uses those to model conversions it cannot measure directly.

Advanced mode recovers more data for Google Ads and GA4. Basic mode is the more conservative choice. Some privacy professionals have questioned whether sending pings before consent is acceptable everywhere, so if you choose advanced mode, discuss it with your adviser.

## Option 1: a consent plugin (CMP)

For most WordPress sites this is the simplest and safest route. Several consent plugins support consent mode v2, including **Complianz**, **CookieYes** and **Cookiebot**. **Site Kit by Google** also has a consent mode setting, which works together with a consent plugin that supports the WP Consent API.

Google keeps a list of certified CMP partners, and the list changes, so **check Google's CMP partner list** before you choose. Using a certified CMP matters if you serve ads in the EEA or UK.

Typical setup:

1. Install the consent plugin and run its setup wizard.
2. Turn on **Google Consent Mode v2** in its settings.
3. Choose basic or advanced mode, if the plugin offers the choice.
4. Let the plugin load your GA4 and Google Ads tags, **or** make sure your existing tags load after its default consent call.
5. Test (see below).

The main risk here is a second copy of the Google tag added elsewhere, outside the plugin's control. More on that in the mistakes section.

## Option 2: Google Tag Manager

If your tags already live in Google Tag Manager, set consent there:

1. Add a **consent mode template** from the Community Template Gallery, usually your CMP's own template, or use the CMP's built-in GTM integration.
2. Fire it on the **Consent Initialization – All Pages** trigger, which runs before other tags.
3. Set all four parameters to `denied` by default.
4. Turn on the consent overview in **Admin → Container Settings → Enable consent overview**, and check each tag's consent settings. Google tags have built-in consent checks; non-Google tags need **additional consent** settings so they wait for the right signal.
5. Publish, then test in Preview mode with Tag Assistant.

## Option 3: manual gtag code

If you add GA4 or Google Ads with gtag directly in your theme, set the default **before** the Google tag. In a WordPress theme, a high-priority `wp_head` hook works:

```php
add_action( 'wp_head', function () {
    ?>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
        wait_for_update: 500
      });
    </script>
    <?php
}, 1 ); // Priority 1: before the Google tag is printed.
```

`wait_for_update` gives your banner up to 500 milliseconds to load a stored choice before tags fire.

Then, when the visitor accepts, your banner calls an update:

```js
gtag('consent', 'update', {
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
  analytics_storage: 'granted'
});
```

If the visitor accepts only analytics, grant only `analytics_storage`. On later page views, the banner must read the stored choice and call the update again on every page.

You can also set **region-specific defaults** with a `region` parameter, for example denied for EEA and UK visitors and different defaults elsewhere. It works, but it adds complexity and depends on Google's location detection. If you are unsure, denying by default everywhere is the simpler option. Check with your adviser what your other markets require.

## How to test your Google Consent Mode v2 WordPress setup

Do not trust the settings screen. Test what the browser actually does.

1. **Open a private window** so no earlier consent is stored. Log out of WordPress, or test from a different browser.
2. **Open Chrome DevTools → Application → Cookies** before clicking anything. You should see **no** `_ga`, `_ga_*`, `_gcl_au` or other Google cookies.
3. **Run Google Tag Assistant** (tagassistant.google.com) on the site. On the first event, the **Consent** tab should show all four parameters as **denied** by default.
4. **Accept the banner.** Tag Assistant should show an **update** to granted, and the Google cookies should now appear.
5. **Reload and navigate.** The granted state should be applied on every page without the banner showing again.
6. **Decline in a fresh window** and confirm cookies stay absent.
7. **Check GA4 and Google Ads.** Both show consent mode status in their admin and diagnostics areas. Google moves these screens around, so search their help pages for "consent mode status" if you cannot find them.

## Common mistakes I see on WordPress sites

**The banner loads after the tags.** If GA4 fires before the default consent call, it may set cookies first. The default must come first in the page, or through the Consent Initialization trigger in GTM.

**Caching serves the wrong consent state.** Page caching plugins and CDNs can cache HTML that already includes one visitor's consent state, or skip the banner for everyone. Use a CMP that handles consent in JavaScript, or exclude its consent cookie from the cache, and test with caching turned on.

**Duplicate Google tags.** The theme adds GA4, a plugin adds it again, and GTM adds a third copy. Only one of them respects consent. Search the page source for `gtag/js` and `googletagmanager.com` and remove the extras.

**Forgetting other tracking.** Consent mode only controls **Google** tags. Meta Pixel, LinkedIn, TikTok, Hotjar and others need to be blocked by your consent tool until the visitor agrees.

**Banners that hurt performance.** A heavy banner script can slow the page, and a banner that pushes content down causes layout shift. Make it an overlay and keep the script light. See [Core Web Vitals for WordPress](/blog/core-web-vitals-wordpress/).

## Consent mode is not full compliance

Consent mode passes signals to Google. It does not decide what needs consent, write your cookie policy or cover non-Google tools. If you also collect personal data through forms, chat or AI tools, the same principles of clear notices and minimal data apply. I cover that in [the GDPR checklist for AI receptionists](/blog/gdpr-compliant-ai-receptionist-clinics/).

## Quick checklist

| ✓ | Item |
| --- | --- |
| ☐ | All four parameters set, denied by default |
| ☐ | Default consent set before any Google tag |
| ☐ | Certified CMP checked against Google's partner list |
| ☐ | Basic or advanced mode chosen on purpose |
| ☐ | Only one GA4 and one Google Ads tag on the page |
| ☐ | No Google cookies before consent (DevTools check) |
| ☐ | Tag Assistant shows default and update correctly |
| ☐ | Tested with page caching and CDN on |
| ☐ | Meta and other pixels blocked until consent |
| ☐ | Banner works on mobile and by keyboard |

## When to get help

A plugin-only site with one GA4 tag is usually a short job you can do yourself. It is worth bringing in a developer when tags are spread across the theme, plugins and GTM, when Google Ads shows consent warnings you cannot trace, or when caching and a custom theme make the banner behave differently for different visitors.

## Need help?

I set up and debug tracking, consent and caching on WordPress sites for clients in the US, UK and Europe. I can find duplicate tags, wire your consent plugin or GTM correctly, and test it in the browser so you can see it working. See [WordPress bug fixing and support](/hire/#wp-support), or [get in touch](/hire/) for a free written estimate.
