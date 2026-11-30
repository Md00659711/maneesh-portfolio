---
title: "Core Web Vitals for WordPress: How to Pass LCP, INP and CLS"
description: What Google's Core Web Vitals mean, how to read your scores, and the specific WordPress fixes for slow LCP, poor INP and layout shift (CLS).
date: 2026-10-01
updated: 2026-11-30
category: Performance
tags: [core web vitals, lcp, inp, cls, pagespeed, seo]
faq:
  - q: "What does 'Core Web Vitals assessment: Failed' mean in WordPress?"
    a: "It means that, for real Chrome visitors over the last 28 days, at least one of LCP, INP or CLS was worse than Google's 'good' threshold for more than 25% of visits. It is based on field data, so a perfect lab score can still show 'Failed'."
  - q: "Is there a WordPress plugin that fixes Core Web Vitals?"
    a: "Caching and optimisation plugins help with LCP and some INP problems by caching pages, compressing files and delaying scripts. They cannot fix a slow server, an oversized hero image, layout shift from your theme or heavy page builder output on their own."
  - q: "What are good Core Web Vitals scores?"
    a: "Largest Contentful Paint (LCP) of 2.5 seconds or less, Interaction to Next Paint (INP) of 200 milliseconds or less, and Cumulative Layout Shift (CLS) of 0.1 or less, measured for at least 75% of real visits."
  - q: "Why does my PageSpeed score change every time I test?"
    a: "The score at the top comes from a single simulated lab test, which varies with network and server conditions. The field data section, based on real Chrome users over the last 28 days, is much more stable and is what Google uses."
  - q: "How long after fixing does Search Console show the improvement?"
    a: "Field data covers a rolling 28-day window, so it takes up to four weeks for improvements to show fully. You can use the 'Validate fix' button in Search Console to start tracking."
  - q: "Do Core Web Vitals affect Google rankings?"
    a: "They are part of Google's page experience signals. Great content still beats a fast page with poor content, but when pages are otherwise similar, a better experience helps, and faster pages almost always convert better."
---

Core Web Vitals are Google's way of measuring whether a page *feels* fast and stable to real people. There are three of them, and they each catch a different kind of bad experience.

This guide explains them in plain English and lists the WordPress-specific fixes I use for each one.

## The three metrics in one minute

| Metric | What it measures | Good | Poor |
| --- | --- | --- | --- |
| **LCP** (Largest Contentful Paint) | How long until the main content (usually the hero image or headline) appears | ≤ 2.5 s | > 4 s |
| **INP** (Interaction to Next Paint) | How quickly the page responds when someone taps or clicks | ≤ 200 ms | > 500 ms |
| **CLS** (Cumulative Layout Shift) | How much the layout jumps around while loading | ≤ 0.1 | > 0.25 |

To pass, at least 75% of real visits must be "good" for each one. INP replaced the older FID metric in March 2024, so if you read old guides that talk about FID, that advice is out of date.

## Field data vs lab data

When you run PageSpeed Insights you see two things:

- **Field data** at the top ("Discover what your real users are experiencing"): real Chrome users over the last 28 days. This is what Google uses.
- **Lab data** (the score out of 100): one simulated test on a mid-range phone. Useful for debugging, but it changes from run to run.

A small site may not have enough traffic for field data. Then the lab data is all you have, which is fine for finding problems. Just do not chase a perfect 100. Chase passing field data.

You can run a quick check with my [free WordPress speed test](/free-wordpress-speed-test/), and see your whole site in Google Search Console under **Core Web Vitals**.

## Fixing slow LCP in WordPress

LCP is usually the hero image, a big headline or a background image. To make it appear faster:

**Fix the server first.** If the server takes 1.5 seconds to respond, LCP cannot be under 2.5 seconds on a phone. Page caching and good hosting come first. See [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/).

**Do not lazy load the hero image.** Lazy loading delays images until they are about to scroll into view, which is great for images further down but bad for the first one. WordPress core tries to skip lazy loading for the first content image, but sliders, page builders and optimisation plugins often add it back.

**Give the hero image high priority.** Since WordPress 6.3, core adds `fetchpriority="high"` to the image it thinks is the LCP image. If your theme outputs the hero itself (for example as a CSS background), it misses out. Use a real `<img>` where you can:

```html
<img src="hero-1600.webp" width="1600" height="900"
     fetchpriority="high" alt="Team working on a WordPress site">
```

**Avoid sliders above the fold.** A slider loads several large images and a script before showing anything. A single, well-compressed image almost always wins.

**Serve properly sized WebP or AVIF images.** A 300 KB hero loads much faster than a 3 MB one.

**Load fonts sensibly.** Self-host, preload the one font used in the headline, and use `font-display: swap` so text shows straight away.

## Fixing poor INP in WordPress

INP measures responsiveness. If someone taps the menu and nothing happens for half a second, that is poor INP. The cause is almost always **too much JavaScript running on the main thread**.

- **Remove scripts nobody uses.** Old tracking pixels, a chat widget nobody answers, a second analytics tool.
- **Delay third-party scripts** (chat, heatmaps, social embeds) until after the page loads or until the user interacts. Many optimisation plugins offer "delay JavaScript execution".
- **Check heavy page-builder pages.** Builders that load large scripts and big DOM trees make every interaction slower.
- **Watch out for plugins that hook into every click or scroll**, such as some popup, analytics and animation plugins.
- **Keep the DOM smaller.** Pages with thousands of elements are slower to update after every interaction.

In Chrome DevTools, the Performance panel shows "long tasks" over 50 ms. Those are what you are hunting.

## Fixing layout shift (CLS) in WordPress

CLS is the annoying jump when you are about to tap a button and the page moves. Usual causes:

- **Images without width and height.** WordPress adds them for images in the editor, but theme templates, sliders and custom HTML often leave them out. The browser needs them to reserve space.
- **Ads, embeds and iframes** that load without a reserved space. Wrap them in a container with a fixed `min-height` or `aspect-ratio`.
- **Cookie banners and promo bars** that push content down instead of overlaying it.
- **Web fonts swapping in** with very different sizes from the fallback font. Choosing a similar fallback, or using `size-adjust`, reduces the jump.
- **Content injected by JavaScript** above existing content, like "related posts" or a notice bar added after load.

## "Core Web Vitals assessment: Failed" in WordPress

At the top of PageSpeed Insights you may see **Core Web Vitals Assessment: Failed**. It means that over the last 28 days, real Chrome users had a "poor" or "needs improvement" experience on **at least one** metric for more than 25% of visits.

- Look at which metric is red or orange. That is the one to fix first.
- The assessment uses **field data**, so it does not change the moment you fix something. Expect up to 28 days.
- A lab score of 95 with a failed assessment usually means real visitors are on slower phones and networks than the lab test, or a script misbehaves only for some users.

## Elementor and Core Web Vitals

Page builders such as Elementor add extra HTML, CSS and JavaScript, which mainly hurts **LCP** and **INP**. You can still pass:

- Turn on Elementor's **performance features** (optimised DOM output, improved asset loading, inline font icons).
- Avoid sliders, animations and background videos above the fold.
- Use fewer widgets per page and fewer third-party add-on packs.
- Set the hero image as a normal image, not a CSS background, so it can load early.

If a builder site still cannot pass on mobile, rebuilding key templates with the block editor is often faster. See [Gutenberg vs Elementor](/blog/gutenberg-vs-elementor/).

## Do Core Web Vitals plugins fix it?

Caching and optimisation plugins (page caching, CSS/JS optimisation, delaying scripts, image compression) **help a lot** with LCP and some INP issues. They **do not** fix a slow server, an oversized hero image, layout shift built into the theme, or heavy builder markup. Use a plugin for the easy wins, then fix the causes it cannot reach.

## A sensible order of work

1. Fix server response time and caching (helps LCP everywhere).
2. Fix the hero image: size, format, no lazy loading, high priority.
3. Add width and height to every image and reserve space for embeds (fixes most CLS).
4. Remove and delay third-party scripts (helps INP and LCP).
5. Then look at the theme and plugins for heavy JavaScript.

## Want a second pair of eyes?

Core Web Vitals problems are often easy to fix once you know exactly which element and which script is responsible. Run the [free speed test](/free-wordpress-speed-test/), then book a free call. I will look at your real scores and tell you what would make the biggest difference.
