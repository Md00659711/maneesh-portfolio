---
title: "How to Fix INP in WordPress (Interaction to Next Paint)"
description: "How to fix INP in WordPress: find the slow interaction, understand the three phases, and cut the plugin, builder and third-party JavaScript that causes it."
date: 2026-12-03
category: Performance
tags: [inp, interaction to next paint, fix inp wordpress, core web vitals, javascript, pagespeed]
faq:
  - q: "What does 'INP issue: longer than 200ms' mean in Search Console?"
    a: "It means that, for a group of similar URLs, real Chrome visitors over the last 28 days had an Interaction to Next Paint worse than 200 milliseconds at the 75th percentile. In other words, at least a quarter of visits saw a slow response to a tap, click or key press. Search Console shows it as 'needs improvement' (200 to 500 ms) or 'poor' (over 500 ms)."
  - q: "What is a good INP score?"
    a: "200 milliseconds or less is good. Between 200 and 500 milliseconds needs improvement, and over 500 milliseconds is poor. Google judges it at the 75th percentile of real visits, so most of your visitors need a fast response, not just the ones on fast phones."
  - q: "Will better hosting fix INP in WordPress?"
    a: "Usually not. INP is about what happens in the visitor's browser after the page has loaded, mostly JavaScript running on the main thread. Faster hosting helps loading metrics such as LCP, but it does not make a heavy chat widget or page builder script run faster on a phone."
  - q: "Why does PageSpeed Insights show no INP in the lab results?"
    a: "INP needs a real person to interact with the page, so a lab test that only loads the page cannot measure it. PageSpeed Insights shows INP only in the field data section. In the lab results, Total Blocking Time (TBT) is the closest proxy, because long blocking tasks are a common cause of poor INP."
  - q: "How long does it take for INP fixes to show in Search Console?"
    a: "Field data covers a rolling 28-day window, so improvements appear gradually and can take up to four weeks to show fully. Use lab tests and DevTools to confirm the fix straight away, then use 'Validate fix' in Search Console and wait for the field data to catch up."
---

To fix INP in WordPress, find the interaction that is slow (usually a menu, button, filter or form on mobile), see which JavaScript runs when it happens, and then remove, delay or break up that JavaScript. In most WordPress sites the cause is too many scripts on the main thread: plugins, a page builder, chat widgets, tag managers and consent banners. Hosting rarely helps, because INP happens in the visitor's browser.

Interaction to Next Paint (INP) became a Core Web Vital in March 2024, replacing First Input Delay (FID). It is often the hardest of the three to pass, because a caching plugin alone cannot fix it. Here is how I approach it.

## What INP measures

INP measures how long it takes from a user's interaction (a click, tap or key press) until the browser paints the next frame showing a response. It looks at interactions across the whole visit and reports one of the slowest ones.

| INP | Rating |
| --- | --- |
| 200 ms or less | Good |
| 200 to 500 ms | Needs improvement |
| Over 500 ms | Poor |

Google judges it at the **75th percentile of real visits**, using Chrome User Experience Report (CrUX) data over a **rolling 28-day window**. So it is field data from real phones, not a lab score.

In Search Console, the **Core Web Vitals** report groups similar URLs together. If you see **"INP issue: longer than 200ms (mobile)"**, it means a group of pages fails on mobile. Fixing the template behind that group usually fixes all of them.

For the bigger picture of LCP, INP and CLS together, see my guide to [Core Web Vitals for WordPress](/blog/core-web-vitals-wordpress/).

## The three phases of a slow interaction

Every interaction has three parts. Knowing which one is slow tells you what to fix.

1. **Input delay.** The time before your event handler even starts. It is long when the main thread is busy with other work, such as a script still running after page load or a third-party tag doing its thing.
2. **Processing time.** The time your event handlers take to run. It is long when the click handler itself does too much: rebuilding a big menu, recalculating a filter, sending analytics events.
3. **Presentation delay.** The time from the handler finishing to the next frame being painted. It is long when the browser has a lot of layout and rendering to do, usually because of a huge DOM or a change that affects the whole page.

On WordPress sites, input delay caused by other scripts is very common. The handler you are looking at may be fine; it is simply waiting in a queue behind a chat widget.

## How to find the slow interaction

**1. Check the field data.** Run the page in PageSpeed Insights and look at the top section with real user data. If INP is orange or red there, you have a real problem. Then open the Core Web Vitals report in Search Console to see which URL groups are affected. You can also run a quick check with my [free WordPress speed test](/free-wordpress-speed-test/).

**2. Reproduce it in Chrome DevTools.** Open the **Performance** panel. Recent Chrome versions show live Core Web Vitals, including INP, and list each interaction as you click around. Turn on CPU throttling to act like a mid-range phone, then tap the menu, open the filters, add to cart and submit forms. The slowest interaction is your target.

**3. Record a trace.** Start recording, do the slow interaction, then stop. Look at the interaction in the timeline. You will see the three phases and the long tasks around it, with the scripts responsible. The file names usually make it obvious: a plugin folder, a builder's frontend script or a third-party domain.

**4. Collect attribution from real users (optional).** Google's `web-vitals` JavaScript library has an attribution build that reports which element was interacted with and how long each phase took. The Web Vitals Chrome extension showed similar details, though Google has been moving those features into DevTools, so check what is current. For busy sites, sending this to your analytics tells you which interactions are slow for real visitors, not just on your laptop.

## Common causes on WordPress sites

The usual suspects on WordPress sites are:

- **Too many plugins loading JavaScript on every page.** Sliders, popups, animation libraries, social share buttons, form plugins loading on pages with no form.
- **Page builders with a heavy DOM.** Deeply nested sections, columns and widgets mean every change costs more layout work, which hurts presentation delay.
- **Sliders and mega menus.** Large menus built and measured with JavaScript on each open, and sliders running timers in the background.
- **Chat widgets and third-party tags.** Live chat, Google Tag Manager containers with many tags, ad scripts, heatmaps and session recorders all compete for the main thread.
- **jQuery-heavy themes.** Many small handlers on scroll, resize and click, often doing layout reads and writes in loops.
- **WooCommerce cart fragments.** The script that refreshes the mini-cart with an AJAX request. Recent WooCommerce versions load it only where the mini-cart needs it, but some themes and plugins still load it everywhere.
- **Consent banners.** A banner script that runs a lot of work when the visitor clicks "Accept", then fires every tag at once. I cover the setup in [Google Consent Mode v2 on WordPress](/blog/google-consent-mode-v2-wordpress/).

## How to fix INP in WordPress

### Remove or replace plugins

Start by cutting. List every script on the slow page (the DevTools Network panel filtered to JS works well) and ask what each one is for. A chat widget nobody answers, a second analytics tool and an old popup plugin can go today. If a plugin does one small thing with a lot of JavaScript, replace it with a few lines of code or a lighter plugin.

### Delay non-critical third-party JavaScript

Chat, heatmaps, social embeds and many marketing tags do not need to run the moment the page loads. Tools such as WP Rocket, Perfmatters and Flying Scripts can delay chosen scripts until the first user interaction or a short timeout. Feature names and options change between versions, so check the plugin's documentation, and test carefully: delaying the wrong script can break a menu or a form.

### Load scripts only where they are needed

A contact form script does not need to load on blog posts. A slider library does not need to load on the checkout. Use a script manager (Perfmatters and Asset CleanUp offer this) or dequeue scripts in code on pages that do not use them:

```php
add_action( 'wp_enqueue_scripts', function () {
    if ( ! is_page( 'contact' ) ) {
        wp_dequeue_script( 'example-form-script' );
    }
}, 100 );
```

The handle name depends on the plugin, so look it up in the page source or with Query Monitor.

### Reduce DOM size

Fewer elements means less work after every interaction. Remove unused sections, flatten nested builder containers, avoid hidden mobile and desktop copies of the same content, and paginate very long lists. Lighthouse warns about an excessive DOM size, which is a good place to start.

### Break up long tasks

If your own code does a lot of work in one go, split it and give the browser a chance to respond between chunks. `scheduler.yield()` is the modern way to do this where the browser supports it, with `setTimeout` as a fallback:

```js
function yieldToMain() {
  if (globalThis.scheduler && typeof scheduler.yield === 'function') {
    return scheduler.yield();
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function processItems(items) {
  for (const item of items) {
    renderItem(item);
    await yieldToMain();
  }
}
```

A good pattern for click handlers is to do the visible part first (open the menu, show a spinner), yield, and then do the rest, such as analytics or saving state.

### Avoid layout thrashing

Reading a layout value (like `offsetHeight`) and then writing a style, again and again in a loop, forces the browser to recalculate layout every time. Read everything first, then write everything. Prefer CSS transitions and classes over JavaScript that sets many inline styles.

### Debounce input handlers

Live search, filters and anything on `input`, `scroll` or `resize` should not run heavy work on every key press or pixel. Debounce or throttle them so the work runs once the user pauses.

### Use content-visibility on long pages

For long pages with many sections below the fold, CSS `content-visibility: auto` (with `contain-intrinsic-size` to reserve space) lets the browser skip rendering off-screen sections until they are needed. Browser support and side effects vary, so test it, especially with anchors and in-page search.

### Consider a lighter theme

If the theme and builder together load a lot of JavaScript on every page, there is only so much tuning can do. Moving key templates to a lighter block theme or a custom theme is sometimes the real fix.

## Hosting will not fix INP

Better hosting and caching fix slow server responses and help LCP. They do not change how much JavaScript runs on the visitor's phone. If your INP is poor and your server is fast, upgrading hosting will not move it. If the whole site is slow, start with [why your WordPress site is slow](/blog/why-is-my-wordpress-site-slow/) instead.

## How to verify the fix

1. **Retest the interaction in DevTools** with CPU throttling. The INP shown for that interaction should drop.
2. **Check Total Blocking Time (TBT)** in Lighthouse or PageSpeed lab results. It is not INP, but it is a useful lab proxy: fewer long tasks usually means better INP.
3. **Click "Validate fix"** in the Search Console Core Web Vitals report.
4. **Wait for field data.** It covers 28 days, so expect the improvement to appear gradually over a few weeks.

## Quick checklist

- Field data checked in PageSpeed Insights and Search Console.
- Slowest interaction found in DevTools with CPU throttling on.
- Phase identified: input delay, processing time or presentation delay.
- Unused plugins and scripts removed.
- Chat, heatmaps and marketing tags delayed until interaction.
- Scripts loaded only on pages that use them.
- DOM size reduced on builder pages.
- Long tasks broken up; input handlers debounced.
- Fix confirmed in the lab, then in field data after 28 days.

## Need help?

INP problems are often a handful of scripts doing too much at the wrong time. Once you know which ones, the fix is usually clear. Run my [free WordPress speed test](/free-wordpress-speed-test/) to see where your page stands. If you want me to find the slow interaction and fix it properly, [hire me for a speed audit](/hire/#performance-audit), or see all my services on the [hire page](/hire/).
