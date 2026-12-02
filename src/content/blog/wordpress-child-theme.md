---
title: "WordPress Child Theme: How to Create One (Classic and Block Themes)"
seoTitle: "WordPress Child Theme: How to Create One the Right Way"
description: "How to create a WordPress child theme for classic and block themes: style.css, functions.php, theme.json, template overrides, and when you don't need one."
date: 2027-01-07
category: Development
tags: [wordpress child theme, child theme, block theme, theme.json, classic theme, woocommerce templates, wordpress development]
faq:
  - q: "How do I create a child theme in WordPress?"
    a: "Create a new folder in wp-content/themes, add a style.css file with a Theme Name and a Template line set to the parent theme's exact folder name, and add a functions.php that loads the parent stylesheet if needed. Then activate the child theme in Appearance → Themes. The parent theme must stay installed."
  - q: "Do I need a child theme for a block theme?"
    a: "Often not. Changes made in the Site Editor, including templates and global styles, are saved in the database, so a theme update does not overwrite them. You need a block child theme when you want your changes as files: custom theme.json settings, template files in version control, or code you deploy."
  - q: "Will I lose my customisations when I switch to a child theme?"
    a: "Some, yes. Customizer settings, menu locations and Additional CSS are stored per theme, so the child theme starts without them. Block theme Site Editor changes are also tied to the theme. Export or note your settings first, switch on a staging site, and re-apply what is missing."
  - q: "What is the difference between get_template_directory and get_stylesheet_directory?"
    a: "get_template_directory() returns the parent theme's folder. get_stylesheet_directory() returns the active theme's folder, which is the child theme when one is active. Use the stylesheet version for files in your child theme and the template version for files in the parent."
  - q: "Should I put custom functions in a child theme or a plugin?"
    a: "If the feature should keep working when you change themes, such as a custom post type, a form handler or an integration, put it in a small plugin. Keep only design-related code, such as template tweaks and styles, in the child theme."
---

**Quick answer:** a **WordPress child theme** is a small theme that inherits everything from a parent theme and holds only your changes, so updating the parent does not wipe them out. To create one for a classic theme, make a folder in `wp-content/themes`, add a `style.css` with `Theme Name:` and `Template: parent-folder-name`, add a `functions.php` that loads the parent stylesheet if needed, and activate it. For a block theme, add a `style.css` plus a `theme.json` and any `templates` or `parts` you want to override. But many sites do not need a child theme at all.

I build custom themes, including block themes driven by `theme.json` like the [Sherpa marketing site](/projects/sherpa/), and I often inherit sites where someone edited the parent theme directly. This guide covers when a child theme is the right tool, **how to create a child theme in WordPress** for classic and block themes, and how to switch a live site over safely.

## Why use a WordPress child theme

When a theme updates, WordPress replaces the whole theme folder. Any edit you made inside it, a changed template, a line in `functions.php`, some CSS in `style.css`, is gone.

A child theme sits in its own folder. WordPress loads the parent, then applies the child's files on top. The parent can update freely and your changes stay.

## When you do not need a child theme

A child theme is not always the answer:

- **Block themes and the Site Editor.** Changes made in **Appearance → Editor** (templates, template parts, global styles, custom CSS in Styles) are saved in the database, not in the theme files. A theme update does not overwrite them.
- **A few lines of CSS.** On a classic theme, **Appearance → Customize → Additional CSS** is enough. On a block theme, use the custom CSS option in Styles.
- **New functionality.** Custom post types, shortcodes, integrations and form handlers belong in a small plugin. If they live in a theme, they disappear the day you change theme.

Use a child theme when you need to change template files, add theme-level PHP, or keep design changes as files in version control.

## How to create a child theme for a classic theme

### Step 1: Create the folder

In `wp-content/themes`, create a folder such as `astra-child` or `mytheme-child`. Any name works, but a `-child` suffix keeps it clear.

### Step 2: Add style.css

```css
/*
Theme Name:   My Theme Child
Template:     mytheme
Description:  Child theme for My Theme.
Version:      1.0.0
Text Domain:  mytheme-child
*/
```

`Theme Name` and `Template` are the required lines. `Template` must be the parent theme's **exact folder name**, not its display name. If the parent lives in `wp-content/themes/twentytwentyone`, write `twentytwentyone`. Get this wrong and WordPress reports the theme as broken, with the parent missing.

### Step 3: Add functions.php and load the stylesheets

```php
<?php
add_action( 'wp_enqueue_scripts', 'mytheme_child_enqueue_styles' );

function mytheme_child_enqueue_styles() {
    wp_enqueue_style(
        'parent-style',
        get_template_directory_uri() . '/style.css',
        array(),
        wp_get_theme( get_template() )->get( 'Version' )
    );

    wp_enqueue_style(
        'child-style',
        get_stylesheet_uri(),
        array( 'parent-style' ),
        wp_get_theme()->get( 'Version' )
    );
}
```

The child stylesheet depends on `parent-style`, so it loads after it and its rules win.

One caution: themes load their styles in different ways. Some parents already enqueue the child's `style.css` through `get_stylesheet_uri()`, and some keep their main CSS in a different file. Check the page source after activating. If a stylesheet appears twice or the parent CSS is missing, adjust the code to match how your parent theme works.

Unlike templates, the child's `functions.php` does not replace the parent's. Both run, and the child's runs first.

### Step 4: Activate it

Go to **Appearance → Themes** and activate the child. The parent must stay installed, but it does not need to be active.

## Overriding template files

To change a template, copy it from the parent into the same path in the child, then edit the copy. WordPress checks the child theme first.

```text
mytheme/template-parts/content.php
mytheme-child/template-parts/content.php   ← this one wins
```

Copy only the files you change. Every copied file stops receiving the parent's fixes, so the fewer the better.

When you write paths in PHP, the function names matter:

- `get_template_directory()` and `get_template_directory_uri()` point to the **parent**.
- `get_stylesheet_directory()` and `get_stylesheet_directory_uri()` point to the **child** (the active theme).
- `get_theme_file_path( 'file.php' )` checks the child first, then falls back to the parent. Good for files a child might override.

## How to create a block theme child theme

A block theme child theme follows the same idea with different files:

```text
mytheme-child/
  style.css          # header with Theme Name and Template
  theme.json         # your settings and styles
  templates/         # full templates, such as single.html
  parts/             # template parts, such as header.html
  functions.php      # optional
```

- **style.css** needs the same header with `Template:`. Block themes do not load `style.css` on the front end automatically, so if you put CSS in it, enqueue it from `functions.php`, or put styles in `theme.json` instead.
- **theme.json** in the child is merged with the parent's. You only write the parts you change, such as a colour palette or font sizes:

```json
{
  "$schema": "https://schemas.wp.org/trunk/theme.json",
  "version": 3,
  "settings": {
    "color": {
      "palette": [
        { "slug": "primary", "color": "#0b5fff", "name": "Primary" }
      ]
    }
  }
}
```

Use the `version` that matches your WordPress and your parent theme. Version 3 needs a recent WordPress; check the theme.json documentation if you support older sites.

- **templates and parts** with the same file name as the parent's replace them, like classic template overrides.

### The Create Block Theme plugin

The official **Create Block Theme** plugin can generate a child theme of the active block theme for you, and save the changes you made in the Site Editor into the theme's files. Older versions put it under **Appearance → Create Block Theme**; newer versions moved the tools into the Site Editor. Check the plugin's current documentation. Saving Site Editor changes to files is a good way to get them into version control.

## Switching a live site to a child theme

This is where people get caught out. Several settings are stored **per theme**, so a new child theme starts without them:

- **Customizer settings** (colours, layout, logo options) are stored in a `theme_mods_{theme}` option for each theme.
- **Menu locations** are a theme mod, so menus need reassigning to their locations.
- **Additional CSS** from the Customizer is saved per theme.
- **Widgets** may move to inactive if the sidebar IDs do not match.
- **Site Editor changes** on block themes are tied to the theme they were made in and may not carry over.

A safe process:

1. Do it on a [staging site](/blog/wordpress-staging-site/) first.
2. Note or export Customizer settings. Some themes and plugins offer a Customizer export.
3. Copy your Additional CSS somewhere safe.
4. Activate the child theme and use the Live Preview to compare before saving, where available.
5. Re-assign menu locations, check widgets and re-apply missing settings.
6. Test the key pages, then repeat on live.

## WooCommerce template overrides in a child theme

WooCommerce templates follow the same pattern with a `woocommerce` folder. To override `wp-content/plugins/woocommerce/templates/cart/cart.php`, copy it to:

```text
mytheme-child/woocommerce/cart/cart.php
```

WooCommerce updates its templates over time. Your copy does not update with it, and an old checkout or cart template can cause hard-to-trace bugs. Go to **WooCommerce → Status → System Status** and check the **Templates** section, which lists overridden files and flags outdated ones. Compare your copy with the new version and merge the changes. If checkout misbehaves after an update, an outdated override is one of the first things I check, as covered in [WooCommerce checkout not working](/blog/woocommerce-checkout-not-working/).

Where possible, use WooCommerce hooks and filters instead of copying templates. Fewer copies means fewer files to keep updated.

## Keep your child theme in version control

A child theme is code, so treat it that way. Put it in Git, deploy it the same way you deploy plugins, and never edit it live through **Appearance → Theme File Editor**. If you add custom blocks to a site, build them as a plugin rather than in the theme; my guide to [building a custom Gutenberg block](/blog/build-custom-gutenberg-block/) shows how.

## Child theme checklist

- Decide first: child theme, Additional CSS, Site Editor or a plugin?
- `style.css` with `Theme Name` and `Template` set to the parent's exact folder name.
- Stylesheets load once each, parent before child.
- Only the templates you change are copied.
- `get_stylesheet_directory()` for child files, `get_template_directory()` for parent files.
- Customizer settings, menus, widgets and Additional CSS re-checked after switching.
- WooCommerce overrides checked in System Status after updates.
- The child theme in Git, not edited live.

## Need help?

Child themes are simple when you start with one, and fiddly when you add one to a site that has years of edits in the parent theme. I can move those edits into a clean child theme or plugin, set up block theme overrides with `theme.json`, and update outdated WooCommerce templates. See my [theme development service](/hire/#custom-theme), [WordPress support](/hire/#wp-support), or [tell me about your site](/hire/) for a free estimate.
