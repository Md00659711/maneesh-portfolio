---
title: "European Accessibility Act WordPress Guide: What Your Site Needs"
description: "A European Accessibility Act WordPress guide: who is covered, what WCAG 2.1 AA means in practice, and how to run a WordPress accessibility audit."
date: 2026-12-01
category: Development
tags: [european accessibility act, eaa compliance, wordpress accessibility, wcag, accessibility audit]
faq:
  - q: "Does the European Accessibility Act apply to my WordPress site?"
    a: "It applies to certain products and services sold to consumers in the EU, including e-commerce, consumer banking and some transport and communication services. If your WordPress site sells to EU consumers, it is likely in scope, even if your business is outside the EU. Microenterprises providing services are exempt. Check your own situation with an adviser."
  - q: "When did the European Accessibility Act come into force?"
    a: "The EAA (Directive (EU) 2019/882) has applied since 28 June 2025. Each EU member state has its own national law that puts it into effect, and each one sets its own enforcement and penalties."
  - q: "What accessibility standard does the EAA require for websites?"
    a: "The technical benchmark is the European standard EN 301 549, which for web content maps to WCAG 2.1 level AA. In practice, meeting WCAG 2.1 AA is the target most teams work to."
  - q: "Will an accessibility overlay or widget make my site compliant?"
    a: "The widely held view among accessibility specialists is no. Overlays can change colours or font sizes, but they do not fix the underlying code, such as missing labels, broken keyboard navigation or inaccessible checkout steps, and they can interfere with screen readers."
  - q: "How do I run a WordPress accessibility audit?"
    a: "Start with automated tools such as axe DevTools, WAVE or Lighthouse on your key templates. Then test manually: use the whole site with only a keyboard, and with a screen reader such as NVDA or VoiceOver. Automated tools catch only part of the problems, so the manual step matters most."
---

*This is practical guidance from a developer, not legal advice. Whether and how the EAA applies to your business depends on your situation, so confirm the details with a qualified adviser.*

**Quick answer:** the European Accessibility Act (EAA) has applied since 28 June 2025, and for most **European Accessibility Act WordPress** questions the answer is the same. If your WordPress site sells products or services to consumers in the EU, such as an online shop, it is likely in scope, even if you are based outside the EU. The practical target is **WCAG 2.1 level AA**. WordPress core is a good starting point, but themes, plugins, page builders and content usually leave gaps that need an audit and real fixes.

Here is what the act means in plain terms, what WCAG 2.1 AA looks like on a WordPress site, and how I approach an accessibility audit.

## What is the European Accessibility Act?

The EAA is an EU directive (Directive (EU) 2019/882). It sets common accessibility requirements for a list of products and services, so people with disabilities can use them. Each member state turned it into its own national law.

The services it covers include:

- **E-commerce**: websites and apps that sell to consumers.
- **Consumer banking** services.
- Some **transport**, **communication** and **e-book** services.

A few points that matter for website owners:

- **It reaches outside the EU.** A US, UK or Indian business selling to EU consumers can be in scope.
- **Microenterprises providing services are exempt.** That means fewer than 10 employees **and** annual turnover or balance sheet total of no more than €2 million.
- **Enforcement is national.** Each member state sets its own authority and penalties. I will not quote fines here, because they differ by country.

**What about the UK?** The EAA does not apply in the UK. UK businesses already have duties under the Equality Act 2010 to make reasonable adjustments, and WCAG 2.1 AA is the usual benchmark there too. If you sell into both markets, one accessible site covers most of the work.

## European Accessibility Act WordPress requirements: WCAG 2.1 AA in practice

The EAA points to the European standard **EN 301 549**, which for web content maps to **WCAG 2.1 level AA**. WCAG has 50 success criteria at levels A and AA. You do not need to memorise them. On a typical WordPress site, the problems cluster in a few places.

**Colour contrast.** Normal text needs a contrast ratio of at least 4.5:1 against its background. Large text needs 3:1. Light grey text on white, and white text on brand-coloured buttons, are the usual failures.

**Keyboard navigation.** Every link, button, menu, form and popup must work with only a keyboard. Dropdown menus that open only on hover, and modals you cannot close with Escape, are common problems.

**Visible focus states.** When someone tabs through the page, they must see where they are. Many themes remove the outline with `outline: none` and never replace it:

```css
/* Never remove focus without replacing it */
a:focus-visible,
button:focus-visible,
input:focus-visible {
  outline: 3px solid #1a56db;
  outline-offset: 2px;
}
```

**Skip links.** A "Skip to content" link at the top lets keyboard and screen reader users jump past the menu. Many themes include one. Check it actually works:

```html
<a class="skip-link screen-reader-text" href="#main">Skip to content</a>
...
<main id="main">
```

**Alt text.** Meaningful images need a short description in the alt field. Decorative images should have an empty `alt=""` so screen readers skip them. The block editor gives you the field; editors just need to fill it in.

**Headings.** One `h1` per page, then a logical order (`h2`, `h3`). Headings should not be chosen for their size. Screen reader users navigate by them.

**Form labels and errors.** Every field needs a real label, not just placeholder text. Errors must be described in text, linked to the field, and announced:

```html
<label for="email">Email address</label>
<input id="email" type="email" aria-describedby="email-error" aria-invalid="true">
<p id="email-error">Enter an email address in the format name@example.com</p>
```

**Video captions.** Pre-recorded video with speech needs captions. Auto-generated captions are a start, but check them.

**Cookie banners.** The banner is often the first thing a visitor meets. It must be reachable by keyboard, readable by screen readers and must not trap focus. Many are not.

**Checkout.** For WooCommerce stores this is the most important part. Payment fields in iframes, custom quantity buttons, address lookups and error messages all need testing with a keyboard and a screen reader.

WCAG 2.2 is now the current version and adds a few criteria, such as minimum target sizes. Building to 2.2 is sensible, but 2.1 AA is the benchmark EN 301 549 maps to today.

## Where WordPress sites usually fail

WordPress core is built with accessibility in mind, and the core team tests for it. The default themes are a good example. The gaps come from everything added on top:

- **Themes.** Some look great but ship low-contrast colours, missing focus styles and hover-only menus. The "accessibility-ready" tag in the theme directory helps, but it is not a guarantee for your customised version.
- **Plugins.** Sliders, popups, chat widgets, form builders and cookie banners are frequent offenders.
- **Page builders.** They can output deeply nested markup, unlabelled icon buttons and headings picked for style. You can build accessible pages with them, but it takes care.
- **Content.** Editors add images without alt text, skip heading levels and write "click here" links. This keeps happening after launch, which is why training matters.

## Do accessibility overlays make a site compliant?

Overlays are the toolbar widgets that promise one-line compliance. The widely held view among accessibility specialists is that **they do not make a site compliant**. They may let users change contrast or font size, but they cannot reliably fix missing labels, broken keyboard flows or an inaccessible checkout. Some can get in the way of the screen readers that disabled users already rely on.

The fix has to happen in the theme, the plugins and the content.

## How to run a WordPress accessibility audit

This is the process I follow. You can do the first steps yourself.

1. **Pick the key templates.** Home page, a typical content page, a blog post, a product page, cart, checkout, contact form, search results and the cookie banner. Most issues repeat across a template, so you do not need to test every page.
2. **Run automated tools.** Use **axe DevTools**, **WAVE** and **Lighthouse** in Chrome. They find missing alt text, low contrast, missing labels and broken ARIA quickly. They only catch part of the problems, so a clean automated report does not mean the site is accessible.
3. **Test with a keyboard only.** Unplug the mouse. Tab through each template. Can you reach and use everything? Can you always see the focus? Can you open and close the menu and any popup? Can you complete checkout?
4. **Test with a screen reader.** Use **NVDA** on Windows (free) or **VoiceOver** on Mac and iPhone. Listen to the page. Do buttons announce what they do? Are form errors read out? Does the cart update get announced?
5. **Check zoom and reflow.** Zoom to 200% and test at a narrow width. Content should not be cut off or need sideways scrolling.
6. **Log every issue** with the page, the WCAG criterion, the impact and a suggested fix.

## Fix in the right order

Not everything is equally urgent. I prioritise like this:

1. **Blockers in key journeys.** Anything that stops someone buying, booking or contacting you: checkout, forms, the cookie banner, the main menu.
2. **Template-level issues.** A fix in the theme header or product template fixes hundreds of pages at once.
3. **Contrast and focus styles.** Usually quick CSS changes with a big effect.
4. **Content issues.** Alt text, headings and link text, fixed page by page, starting with the most visited.
5. **Third-party plugins.** Replace the ones that cannot be fixed, or ask the vendor for an accessible version.

While you are in the theme, it is a good time to check speed too. Many fixes touch the same templates as [Core Web Vitals work](/blog/core-web-vitals-wordpress/).

## Publish an accessibility statement

The EAA expects service providers to give information about how their service meets the accessibility requirements. An **accessibility statement** is the common way to do that. Keep it honest and simple:

- The standard you aim for (WCAG 2.1 AA).
- What has been tested and when.
- Known issues and when you plan to fix them.
- How users can report a problem or get the content another way.

Check with your adviser what your country expects the statement to contain.

## Keep it accessible after launch

Accessibility is not a one-off project. Every new plugin, page and campaign can undo the work. Three habits keep it in place:

- **Train editors** on alt text, headings, link text and video captions. Half an hour goes a long way.
- **Test new plugins** with a keyboard before they go live.
- **Re-run automated checks** as part of your routine. Add it to your [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/).

## Quick EAA checklist for WordPress

| ✓ | Item |
| --- | --- |
| ☐ | Confirmed whether the EAA applies to your business |
| ☐ | Automated scan of key templates (axe, WAVE, Lighthouse) |
| ☐ | Full keyboard test, including menu, popups and checkout |
| ☐ | Screen reader test with NVDA or VoiceOver |
| ☐ | Colour contrast and visible focus styles fixed |
| ☐ | Labels and text errors on every form |
| ☐ | Alt text, heading order and captions on content |
| ☐ | Cookie banner usable by keyboard and screen reader |
| ☐ | No reliance on an overlay widget |
| ☐ | Accessibility statement published |
| ☐ | Editors trained and checks added to maintenance |

## When expert help is worth it

You can fix contrast, alt text and headings yourself. It is worth bringing in a developer when the problems are in the code: a theme without focus styles, a menu that traps the keyboard, a custom checkout, or page-builder templates that need rebuilding. Those need someone who can change templates and test the result with a screen reader, without breaking the design.

## Need help?

I build and fix WordPress themes, plugins and WooCommerce stores for clients in the US, UK and Europe, and I write templates to be accessible from the start. I can audit your key templates, fix the theme and checkout issues, and set up blocks your editors can use without breaking accessibility. See [custom theme development](/hire/#custom-theme), [WooCommerce development](/hire/#woocommerce-custom), or [get in touch](/hire/) for a free written estimate.
