---
title: "WordPress Image Optimization: WebP, AVIF and Faster LCP"
description: "A practical guide to WordPress image optimization: resize before upload, compress, serve WebP or AVIF, set dimensions and load the hero image fast for LCP."
date: 2026-12-12
category: Performance
tags: [wordpress image optimization, webp wordpress, avif wordpress, lcp, core web vitals, lazy loading, woocommerce images, performance]
faq:
  - q: "Does WordPress support WebP and AVIF?"
    a: "Yes. WordPress has supported uploading WebP images since version 5.8 and AVIF since version 6.5. AVIF also needs your server's image library (Imagick or GD) to support it. You can check under Tools → Site Health → Info → Media Handling."
  - q: "Should I use WebP or AVIF on my WordPress site?"
    a: "WebP is the safe default because every modern browser supports it and almost every server can create it. AVIF files are often smaller, but they take longer to encode and need server support. Many optimisation plugins and CDNs can serve AVIF where supported and fall back to WebP or JPEG."
  - q: "What is the best image size to upload to WordPress?"
    a: "Upload images close to the largest size they will actually be shown at, for most sites somewhere between 1600 and 2560 pixels wide for full-width images and smaller for content images. Do not upload 6000-pixel photos straight from a camera or phone."
  - q: "Should I lazy load all images in WordPress?"
    a: "No. WordPress lazy loads images by default, but you should never lazy load the main image at the top of the page, because that slows down Largest Contentful Paint. Recent WordPress versions try to skip lazy loading for that image automatically, but page builders and plugins can undo this."
  - q: "Do I need a plugin for image optimization in WordPress?"
    a: "Not always, but it helps. WordPress creates resized copies and srcset on its own. A plugin or image CDN adds compression and automatic WebP or AVIF conversion with fallbacks, which is hard to do by hand on an existing media library."
---

**Quick answer:** good WordPress image optimization comes down to five things. Resize images before you upload them, compress them, serve modern formats like **WebP** or **AVIF** with a fallback, always set width and height, and make sure the main image at the top of the page is **not** lazy loaded. WordPress handles responsive sizes and lazy loading on its own. A plugin or image CDN handles conversion and compression.

Images are usually the heaviest part of a WordPress page. They are also, very often, the element Google uses for **Largest Contentful Paint (LCP)**. So when a site is slow, images are one of the first places I look, right after hosting and caching.

Here is the workflow I use, what WordPress already does for you and where it needs help.

## Why images matter so much for speed

Two reasons.

**Page weight.** A single photo straight from a phone can be several megabytes. A page with ten of those is slow on any mobile connection, no matter how fast your server is.

**LCP.** On most pages the largest visible element is a hero image, a featured image or a product photo. LCP measures how long it takes to show it. If that image is too big, in an old format or lazy loaded, LCP suffers. I cover the full picture in [Core Web Vitals for WordPress](/blog/core-web-vitals-wordpress/).

Images also cause **layout shift (CLS)** when they load without reserved space and push the text down.

## What WordPress already does for you

WordPress core does more than many people realise:

- **Responsive sizes.** When you upload an image, WordPress creates several smaller copies (thumbnail, medium, large and a few more) and adds `srcset` and `sizes` to images in your content. The browser picks the smallest one that fits the screen.
- **Big image scaling.** Since WordPress 5.3, very large uploads (over 2560 pixels by default) are scaled down, and the scaled copy is used on the site. The original is still kept on disk.
- **Native lazy loading.** WordPress adds `loading="lazy"` to images so off-screen images wait until the visitor scrolls near them.
- **LCP image hints.** Recent versions try to avoid lazy loading the first large image in the content and, since around WordPress 6.3, can add `fetchpriority="high"` to the image most likely to be the LCP element. This works best with standard themes and the block editor. Builders and custom templates do not always benefit.
- **Width and height attributes** on images inserted through the editor, which helps prevent layout shift.
- **WebP and AVIF uploads.** WordPress can accept WebP files since 5.8 and AVIF since 6.5.

AVIF has a catch. WordPress can only create resized AVIF copies if your server's image library supports it. Check **Tools → Site Health → Info → Media Handling**. It shows whether Imagick or GD is in use and which formats it supports. If AVIF is not listed, ask your host, or stick with WebP.

## The WordPress image optimization workflow

This is the order that makes the most difference for the least effort.

### 1. Resize before you upload

This is the cheapest fix and the one most often skipped. Do not upload a 6000-pixel camera photo for a space that is 800 pixels wide.

- Full-width hero images: usually no wider than about 1920–2560 pixels.
- Images inside blog content: usually much smaller, matched to your content width (often around 1200–1600 pixels to cover high-density screens).
- Logos and icons: use SVG where you can (with a plugin that sanitises SVG uploads), or a small PNG.

WordPress's big image scaling helps, but it still stores the full original, and it does not help images added outside the media library.

### 2. Compress

Even a well-sized JPEG can often be made much smaller with little visible change. You can compress before upload with a desktop tool, or let a plugin do it on upload and in bulk for older images.

### 3. Serve WebP or AVIF, with a fallback

**WebP** is the safe default. Every modern browser supports it, and it is usually noticeably smaller than an equivalent JPEG. **AVIF** often goes smaller again but is slower to create and needs server support.

You have three main ways to do this:

- **An optimisation plugin.** Popular options include Imagify, ShortPixel, EWWW Image Optimizer and Converter for Media. Most can compress, convert to WebP and, in some cases, AVIF, then serve the new format to browsers that support it. Free tiers, quotas and features change, so check the current listing before you pick one.
- **An image CDN.** Services such as Cloudflare (Polish or Cloudflare Images) or Bunny's optimiser can convert and resize images at the edge, without storing extra files on your server. Again, check which features are on which plan.
- **WordPress settings on upload.** Developers can use the `image_editor_output_format` filter to make WordPress save resized copies as WebP. This only affects new uploads and needs testing, so it is not a one-click fix.

```php
// Save resized JPEG copies as WebP (new uploads only). Test on staging first.
add_filter( 'image_editor_output_format', function ( $formats ) {
	$formats['image/jpeg'] = 'image/webp';
	return $formats;
} );
```

Whichever you choose, make sure older browsers and tools that do not support the new format still get a working image.

### 4. Set width and height

Every image should have `width` and `height` attributes (or a CSS `aspect-ratio`), so the browser can reserve space before it loads. Images added through the block editor usually get these automatically. Images in custom theme code, sliders and page builders often do not. In your own templates, prefer `wp_get_attachment_image()` over hand-written `<img>` tags. It outputs dimensions, `srcset`, `sizes` and lazy loading for you.

### 5. Treat the hero image differently

The main image at the top of the page needs the opposite of everything else:

- **No lazy loading.** If it has `loading="lazy"`, the browser waits before it even starts downloading it.
- **High priority.** `fetchpriority="high"` tells the browser to fetch it first.
- **Preload only if needed.** If the image is hidden behind CSS or JavaScript and the browser cannot find it early, a `<link rel="preload">` can help. If it is a normal `<img>` in the HTML, you usually do not need one. Preloading the wrong image wastes bandwidth.
- **Right-sized.** The hero image still needs `srcset`, so phones do not download a desktop-sized file.

Check the result in PageSpeed Insights. Under the LCP diagnostics it tells you which element is the LCP and whether it was lazy loaded.

## Background images in CSS

Images set with `background-image` in CSS do not get `srcset`, lazy loading or WordPress's LCP hints. Many page builders use them for hero sections. If that background is your LCP element, the browser only finds it after the CSS loads, which is slow.

Where you can, use a normal image element positioned as a background instead. If you must keep the CSS background, at least make sure the file is small and consider preloading it.

## WooCommerce product images

WooCommerce has its own image sizes for the main product image, gallery thumbnails and catalogue grids. On many classic themes you can change them under **Appearance → Customize → WooCommerce → Product Images**. Block themes and some themes set them differently, so check your theme's docs.

When you change sizes, existing images are not resized automatically. You can regenerate them with WP-CLI:

```bash
# Back up first, and run on staging if you can.
wp media regenerate --yes

# Or only create sizes that are missing
wp media regenerate --only-missing --yes
```

On a large catalogue this can take a while and use a lot of CPU, so run it at a quiet time. Product galleries, zoom and lightbox scripts can also add weight. See [how to speed up WooCommerce](/blog/speed-up-woocommerce/) for the rest of the store side.

## Measure before and after

Do not guess.

1. Run the page through **PageSpeed Insights**, or my [free WordPress speed test](/free-wordpress-speed-test/).
2. Note LCP, total page weight and any warnings about image sizes, formats or lazy loading.
3. Fix the hero image first, then the rest of the page.
4. Test again on mobile.

Remember that the Core Web Vitals assessment uses real visitor data, so it takes time to update. Lab results change straight away.

If images are fine and the site is still slow, the cause is elsewhere. Start with [why your WordPress site is slow](/blog/why-is-my-wordpress-site-slow/).

## Quick checklist

- Images resized to roughly the size they are shown at before upload.
- Compression on upload, plus a bulk pass for old images.
- WebP (or AVIF where supported) served with a fallback.
- Width and height on every image, including theme and builder images.
- Hero image not lazy loaded, with `fetchpriority="high"`.
- CSS background images checked if they are above the fold.
- WooCommerce sizes set and thumbnails regenerated after changes.
- LCP measured before and after.

## Need help?

Image fixes are often the quickest speed win on a WordPress site, but builder layouts, CSS backgrounds and plugin conflicts can make them fiddly. Run my [free WordPress speed test](/free-wordpress-speed-test/) to see where your page stands. If you want me to fix images and the rest of your Core Web Vitals properly, [hire me for a speed audit](/hire/#performance-audit) or see all my services on the [hire page](/hire/).
