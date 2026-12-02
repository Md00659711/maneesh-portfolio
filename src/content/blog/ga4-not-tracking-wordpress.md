---
title: "GA4 Not Tracking WordPress? A Step-by-Step Fix"
description: "GA4 not tracking WordPress? Check the tag, Measurement ID, duplicate tags, caching, consent, filters and WooCommerce events, in the order I debug them."
date: 2026-12-25
category: Troubleshooting
tags: [ga4, google analytics, ga4 not tracking wordpress, google tag manager, wordpress, tracking, woocommerce]
faq:
  - q: "Why is GA4 not tracking my WordPress site?"
    a: "The most common causes are a tag that is not on the page at all, the wrong Measurement ID, a caching or JavaScript delay plugin holding the tag back, a consent banner blocking it until visitors accept, or a GA4 filter hiding the traffic. Check them in that order: first confirm the tag loads, then confirm GA4 receives the hits in Realtime."
  - q: "How do I check if Google Analytics is working on WordPress?"
    a: "Open your site in a private window, then open GA4 Realtime. Your visit should appear within a minute or so. You can also open Chrome DevTools, Network tab, filter for collect, and reload the page. A request to g/collect with your G- ID means the tag is sending data."
  - q: "How long does GA4 take to show data?"
    a: "Realtime and DebugView show events within seconds to a few minutes. Standard reports can take up to 24 to 48 hours to process, so an empty report on day one does not always mean tracking is broken. Check Realtime first."
  - q: "Why does GA4 show double the page views on WordPress?"
    a: "Usually because the Google tag is loaded twice, for example by the theme and by a plugin, or by a plugin and Google Tag Manager. View the page source and search for your G- Measurement ID and googletagmanager.com. Keep one method and remove the rest."
  - q: "Why does PayPal or Stripe show as a referral in GA4?"
    a: "When a customer leaves to pay on the gateway's site and comes back to your thank-you page, GA4 can start a new session with the gateway as the referrer. Add the gateway domains to the unwanted referrals list in your GA4 web data stream's tag settings."
---

**Quick answer:** when GA4 is not tracking WordPress, the cause is almost always one of five things: the tag is not on the page, it uses the wrong Measurement ID, a caching or "delay JavaScript" plugin is holding it back, a consent banner blocks it until visitors accept, or a GA4 filter or setting is hiding the data. Start by confirming the tag loads in the browser, then check GA4's Realtime report. If Realtime shows your visit, tracking works and the problem is in reporting, not on the site.

When Google Analytics is not working on a WordPress site, I go through the same checks in the same order each time. Here they are, from the most likely cause to the least.

## Step 1: is the tag actually on the page?

Do not start in GA4. Start in the browser, logged out of WordPress, in a private window.

1. **View the page source** (Ctrl+U) and search for `googletagmanager.com`. You should see either `gtag/js?id=G-...` (the Google tag) or `gtm.js?id=GTM-...` (Google Tag Manager).
2. **Open Chrome DevTools → Network**, type `collect` in the filter box and reload. You want a request to a URL containing `g/collect` with `tid=G-...` in it. That request is GA4 receiving a hit.
3. **Run Google Tag Assistant** at tagassistant.google.com. Enter your URL, and it opens the site in debug mode and lists every Google tag it finds and the events each one sends.
4. **Open GA4 → Reports → Realtime** in another tab. Your visit should show up within a minute or so.

You can also check from the command line. This counts how many times each Measurement ID appears in the HTML:

```bash
curl -s https://example.com/ | grep -oE "G-[A-Z0-9]{6,}" | sort | uniq -c
```

If nothing appears in the source at all, the tag is not being printed. The plugin may be deactivated, the theme option may have been lost in a theme switch, or the page cache is serving old HTML (Step 4).

## Step 2: the right Measurement ID and property

A tag can load perfectly and still send data to the wrong place.

- **Check the ID format.** GA4 uses a Measurement ID that starts with `G-`. An ID starting with `UA-` is the old Universal Analytics, which no longer processes data.
- **Match it to the right data stream.** In GA4, go to **Admin → Data streams**, open your web stream and compare the Measurement ID with the one in your page source. Agencies and previous developers often leave a tag pointing to their own test property.
- **Check you are looking at the right property.** If your account has several properties, the account picker at the top of GA4 is easy to miss.

## Step 3: duplicate tags and double counting

The opposite problem is also common: page views look roughly doubled, or bounce rates look oddly low. That usually means the Google tag is loaded twice.

On WordPress, the usual suspects are:

| Source | Where to look |
| --- | --- |
| Theme | Theme options "header scripts" or "analytics" field |
| Analytics plugin | Site Kit, MonsterInsights, GA Google Analytics and similar |
| Header/footer plugin | Plugins that insert code into `wp_head` |
| Google Tag Manager | A Google tag inside the container |
| Child theme code | `header.php` or a `wp_head` hook in `functions.php` |

Pick **one** method and remove the others. If you use GTM for anything else, put GA4 in GTM. If not, a single plugin is fine. The `curl` command above helps: you want each ID to appear in one tag, not in two separate snippets.

## Step 4: caching, minification and "delay JavaScript"

Performance plugins are one of the biggest causes of GA4 not tracking WordPress sites.

- **Delay JavaScript until interaction.** Plugins such as WP Rocket, FlyingPress, Perfmatters and others can delay scripts until the visitor scrolls, taps or moves the mouse. Visitors who leave without interacting are never counted, and timing-based events break. If your numbers dropped after a speed plugin was installed, check this first. Most of these plugins have an exclusion list. Adding `googletagmanager.com` (and `gtag` or your GTM snippet) to it is the usual fix, but check your plugin's documentation for the exact format.
- **Minify and combine JavaScript.** Combining inline scripts can move the `gtag()` setup code or break it. Exclude the Google tag from combining if you see console errors.
- **Page cache and CDN cache.** If you changed the ID or added the tag, but the HTML is cached by the plugin, the host or Cloudflare, visitors still get the old page. Purge every cache layer, then test again.

After any change here, repeat Step 1. The Network tab tells you the truth faster than any settings screen.

## Step 5: consent banner and Consent Mode

If you run a cookie banner, GA4 may be working exactly as configured.

- In **basic consent mode**, or with a banner that blocks scripts, the Google tag does not load until the visitor accepts. Visitors who decline or ignore the banner are never counted.
- In **advanced consent mode**, the tag loads but sends cookieless pings while consent is denied. GA4 can model some of that traffic, but your reported numbers will still be lower than before.

To test, open a private window, **accept** the banner and check Realtime. If your visit appears only after accepting, the setup is working and the gap is consent, not a bug. If it never appears even after accepting, the banner is not sending the consent update correctly. I explain the full setup and how to test it in [Google Consent Mode v2 on WordPress](/blog/google-consent-mode-v2-wordpress/).

## Step 6: ad blockers, privacy browsers and logged-in users

Some missing traffic is expected and cannot be fixed on your side:

- **Ad blockers and privacy extensions** often block `googletagmanager.com` and `google-analytics.com`. Some browsers block or limit trackers by default too. Those visitors never reach GA4, so expect GA4 to show fewer users than your server logs.
- **Your own testing.** If you test with an ad blocker on, you will think tracking is broken. Use a clean browser profile.
- **Logged-in users.** Site Kit has a setting to exclude logged-in users from Analytics, and other analytics plugins have similar options to exclude admins or certain roles. Check your plugin's settings. Excluding yourself is good practice, but it confuses people when they test while logged in and see nothing.

## Step 7: data delays, filters and GA4 settings

If Realtime shows your visit but reports look empty or wrong, the problem is inside GA4.

**Processing delay.** Standard reports can take up to 24 to 48 hours to process. Realtime and DebugView are near-instant. A new property with empty reports on day one is normal.

**Data filters.** In **Admin → Data collection and modification → Data filters** (Google moves these screens around, so search "data filters" in GA4 help if the path differs), check for:

- An **internal traffic** filter set to *Active*. If your office IP or a broad IP range is defined as internal, real visits may be excluded.
- A **developer traffic** filter. It removes events sent in debug mode from reports, which is why DebugView shows events that never reach normal reports.

Filters in *Testing* state do not remove data. Filters in *Active* state do, and that data cannot be recovered.

**DebugView.** Found under **Admin → DebugView** in current GA4. It shows events from browsers in debug mode, for example when Tag Assistant is connected. Use it to check that events fire with the right parameters.

## Step 8: referrals and cross-domain tracking

If traffic is recorded but sources look wrong, check these.

**Payment gateways as referrals.** A customer goes to PayPal or a card provider's 3D Secure page, pays and returns to your thank-you page. GA4 can start a new session with the gateway as the source, and your sales get credited to "paypal.com / referral". Fix it in your web data stream: **Configure tag settings → List unwanted referrals**, and add the gateway domains.

**Cross-domain.** If visitors move between two of your own domains, such as a main site and a separate booking or shop domain, add both under **Configure tag settings → Configure your domains**. Otherwise each domain starts a new session.

## Step 9: WooCommerce ecommerce events

Page views working does not mean sales are tracked. GA4 ecommerce events such as `view_item`, `add_to_cart` and `purchase` do not come from the basic Google tag. They need:

- The official **Google Analytics for WooCommerce** extension, Site Kit's WooCommerce support, or another ecommerce tracking plugin, **or**
- Custom code or a GTM setup that pushes ecommerce data to the data layer.

Common reasons the `purchase` event is missing:

- The **thank-you (order received) page is cached** or delayed, so the purchase script never runs. Make sure it is excluded from page caching and from "delay JavaScript".
- The customer **never returns** from the payment gateway to the thank-you page, so nothing fires.
- **Two integrations** both send `purchase`, which doubles revenue.

If orders themselves are failing, that is a different problem; see [WooCommerce checkout not working](/blog/woocommerce-checkout-not-working/).

## Step 10: Google Tag Manager checks

If GA4 runs through GTM, check the container too:

1. **Is the latest version published?** Changes in the workspace do nothing until you click **Submit → Publish**.
2. **Does the Google tag fire on every page?** It should use the **Initialization – All Pages** or **All Pages** trigger.
3. **Use Preview mode.** Click **Preview** in GTM, enter your URL and check in Tag Assistant that the Google tag shows under *Tags Fired*, not *Tags Not Fired*.
4. **Is the GTM snippet on the site?** Search the source for your `GTM-` ID. And make sure GA4 is not also added outside GTM (Step 3).
5. **Consent settings.** If tags require consent, they wait for the consent update. See Step 5.

## Step 11: Content Security Policy headers

If your site sends a `Content-Security-Policy` header, from a security plugin, the server or a CDN, it can block the Google tag silently. Check the DevTools **Console** for messages saying a script or connection was refused because of the content security policy.

The fix is to allow Google's domains, for example `https://www.googletagmanager.com` in `script-src` and the Google Analytics collection domains in `connect-src`. Google publishes the current list of domains for CSP in its tag documentation, and it changes, so copy it from there rather than from an old blog post.

## Quick checklist: GA4 not tracking WordPress

| ✓ | Check |
| --- | --- |
| ☐ | Tag visible in page source, logged out, private window |
| ☐ | `g/collect` request in DevTools Network with your `G-` ID |
| ☐ | Visit shows in GA4 Realtime |
| ☐ | Measurement ID matches the right property and data stream |
| ☐ | Only one GA4 tag on the page |
| ☐ | Google tag excluded from "delay JavaScript" and combining |
| ☐ | Page cache and CDN purged after changes |
| ☐ | Tracking works after accepting the consent banner |
| ☐ | No active internal traffic filter excluding real visitors |
| ☐ | Payment gateways in unwanted referrals |
| ☐ | WooCommerce `purchase` event fires once per order |
| ☐ | GTM container published, tag fires in Preview |
| ☐ | No CSP errors in the console |

## When analytics is fine but traffic is low

Sometimes GA4 is tracking correctly and the site simply gets few visitors. If Realtime works and the numbers are still close to zero, the problem may be search visibility, not tracking. Start with [why your website is not showing on Google](/blog/website-not-showing-on-google/).

## Need help?

I set up and debug analytics, Tag Manager, consent and WooCommerce tracking on WordPress sites for clients in the US, UK and Europe. I can find duplicate or blocked tags, fix the caching and consent conflicts, and show you the events arriving in GA4. See [WordPress bug fixing and support](/hire/#wp-support), or [get in touch](/hire/) for a free written estimate.
