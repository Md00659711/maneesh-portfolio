---
title: "ACF Blocks vs Native Blocks: Which Should You Build in WordPress?"
description: "ACF blocks vs native blocks compared by a developer who builds both: skills, editor experience, data storage, performance, licence and when each one wins."
date: 2026-12-17
category: Development
tags: [acf blocks, acf blocks vs native blocks, acf blocks vs gutenberg blocks, gutenberg, block editor, custom blocks, advanced custom fields]
faq:
  - q: "Are ACF blocks better than native Gutenberg blocks?"
    a: "Neither is better for every project. ACF blocks are faster to build for PHP developers and work well for many simple content blocks. Native blocks give editors true inline editing and have no paid plugin dependency. Pick based on your team's skills, how rich the editing needs to be and how long the site will live."
  - q: "Do ACF blocks need ACF PRO?"
    a: "Yes. ACF Blocks are an ACF PRO feature, so the site needs ACF PRO installed and active for the blocks to work. Keep the licence active if you want updates. Check the ACF website for current plans and pricing."
  - q: "Are ACF blocks slower than native blocks?"
    a: "For visitors, usually not in any way they would notice. Both end up as HTML on the page, and a well-written PHP template is fast. Speed problems come from what the block outputs, such as large images, heavy scripts or slow queries, not from whether it was registered with ACF or written in React."
  - q: "Can ACF blocks use InnerBlocks?"
    a: "Yes. In block.json you enable it with \"supports\": { \"jsx\": true }, then place an <InnerBlocks /> tag in your PHP template. Editors can then add normal blocks inside your ACF block, such as headings, paragraphs and buttons."
  - q: "Can I convert ACF blocks to native blocks later?"
    a: "Yes, but plan it as a small migration. The new native block needs the same attributes, and existing content has to be converted, either with a block transform or a script that rewrites post content. Do it on staging and check every page that uses the block."
---

**Quick answer:** in the ACF blocks vs native blocks choice, pick **ACF blocks** when your team writes PHP, you need many simple content blocks quickly, or the site already runs on ACF. Pick **native blocks** when editors need true inline editing, the blocks are interactive or complex, you are distributing a plugin or product, or you want no paid dependency. For visitors, the speed difference is usually nothing worth worrying about.

I build both. I write native Gutenberg blocks in React on projects like the Sherpa marketing site, where every page is made from custom blocks. I also work with ACF every day on a large WordPress platform, and I have built ACF flexible content layouts for WooCommerce marketing pages. So this is not a "one is right" post. Each one has a place.

## What ACF blocks are

ACF Blocks are a feature of **ACF PRO** (Advanced Custom Fields). They let you build a custom block with a PHP template and an ACF field group, without writing any React.

In ACF 6 and later, the recommended way is to register the block with a `block.json` file, just like a core block, plus an `acf` key that tells ACF how to render it:

```json
{
  "name": "acme/testimonial",
  "title": "Testimonial",
  "category": "text",
  "icon": "format-quote",
  "acf": {
    "mode": "preview",
    "renderTemplate": "testimonial.php"
  },
  "supports": {
    "align": false
  }
}
```

Then you register it in PHP with `register_block_type( __DIR__ . '/blocks/testimonial' );`, create an ACF field group with fields like "Quote" and "Name", and set its location rule to that block. The template reads the fields with `get_field()` and outputs HTML.

Older sites use `acf_register_block_type()`, the function from before ACF 6. It still works, but new blocks are better registered with `block.json`.

In the editor, the block shows a server-rendered preview. Editors change content through ACF fields in the sidebar, or switch the block to edit mode to see the fields in place. Newer ACF versions keep improving this editing experience, so check the current ACF docs for what your version supports.

## What native blocks are

Native blocks are the blocks WordPress core itself uses. You build them with the Block API:

- **`block.json`** describes the block: name, attributes, supports and files.
- **An `edit` component in React** controls what editors see and do in the editor.
- **A `save` function**, or a **`render.php`** file for dynamic blocks, controls what visitors see.
- **Attributes** hold the block's data, such as a heading, an image ID or a colour.

The big difference is the editing. With a native block, the editor types the heading straight into the heading, using `RichText`, and sees exactly what visitors will see. Toolbar buttons, inspector controls and drag-and-drop all behave like core blocks.

If you have not built one before, I walk through it step by step in [how to build a custom Gutenberg block](/blog/build-custom-gutenberg-block/).

## ACF blocks vs native blocks: side-by-side comparison

| | ACF blocks | Native blocks |
| --- | --- | --- |
| **Skills needed** | PHP, ACF field groups, a little `block.json` | JavaScript, React, the Block API, a build step (`@wordpress/scripts`) |
| **Editor experience** | Form fields in the sidebar or edit mode, plus a server-rendered preview | True inline editing; what you type is what you see |
| **Data storage** | Field values stored in the block's comment in post content by default | Attributes stored in the block comment or parsed from the saved HTML |
| **Visitor performance** | PHP-rendered HTML, usually fast | Static saved HTML or PHP-rendered; usually fast |
| **Licence** | Needs ACF PRO | Part of WordPress core, no extra licence |
| **Speed of building** | Fast for simple blocks | Slower at first, faster once you have a toolkit |
| **InnerBlocks** | Supported with `"jsx": true` | Fully supported |
| **Complex, interactive UI** | Limited | Anything React can do |
| **Alignment with core** | Follows core through ACF updates | Uses core APIs directly |
| **Client handover** | Familiar forms; easy to understand | Feels like core blocks; easiest for editors once built |

The rows that matter most for most projects are skills, editor experience and the licence. Let me go through the ones that need more detail.

## Editor experience

This is the biggest practical difference.

With a **native block**, the editor clicks into the block and types. Headings, buttons and text are edited in place. Images are picked with the media button inside the block. It feels like the rest of the block editor.

With an **ACF block**, the editor sees a preview, then edits values in fields. For structured content, that is often fine and even easier: a "Team member" block with a photo, name, role and LinkedIn URL is very clear as a form. For anything text-heavy, editors can find it slower, because they type in one place and see the result in another.

A simple test: if the block is mostly **structured data**, ACF forms work well. If it is mostly **writing and layout**, native inline editing is nicer.

## Data storage

By default, ACF blocks store their field values as JSON inside the block's comment delimiter in `post_content`, not in the usual post meta table. That means the data travels with the content, which is good for revisions and copying blocks between pages. It also means you cannot easily query those values with `WP_Query` or a meta query.

Recent ACF versions have added an option to save a block's fields to post meta instead, which helps when you need to query or reuse the data. The details and limits depend on your ACF version, so check the ACF documentation before relying on it.

Native blocks store attributes in the block comment too, or read them back from the saved HTML. If you need a value in post meta, you register the meta and connect it yourself.

## Performance

For visitors, I would not choose between them on speed. Both produce HTML. An ACF block runs a PHP template on each page render, which is the same model as a dynamic native block with `render.php`, and page caching makes either one cheap.

What makes a block slow is what it does: a template that runs extra queries, loads a large script on every page, or outputs huge unoptimised images. That is true for both. I would not trust any benchmark claiming one is much faster without seeing exactly what the blocks did.

In the editor, ACF blocks fetch their preview from the server, so a page with many ACF blocks can feel a bit slower to load and update in the editor. That affects editors, not visitors.

## Maintenance, licence and longevity

**ACF blocks depend on ACF PRO.** If the plugin is deactivated or removed, the blocks stop rendering. That is not a reason to avoid it. ACF is mature, widely used and actively developed. But it is a paid dependency you need to keep licensed and updated, and the client should know about it at handover.

**Native blocks depend only on WordPress.** You use the same APIs core uses, so new block editor features (block supports, styles, bindings) are available directly. The trade-off is that you own a JavaScript build step and need to keep packages like `@wordpress/scripts` up to date.

For a site expected to live many years, both are reasonable. Just be honest with the client about which dependency they are taking on.

## InnerBlocks in ACF blocks

A common myth is that ACF blocks cannot hold other blocks. They can. Add `"supports": { "jsx": true }` in `block.json`, then use an `<InnerBlocks />` tag in the PHP template:

```php
<section class="cta-box">
    <h2><?php echo esc_html( get_field( 'title' ) ); ?></h2>
    <InnerBlocks />
</section>
```

ACF converts that tag so editors can add normal blocks inside it, like paragraphs and buttons. You can also pass allowed blocks and a template. This makes a hybrid of ACF fields plus native content possible inside one block.

## When ACF blocks win

- **Your team writes PHP**, not React. You can ship good blocks this week instead of learning a new stack first.
- **You need many simple content blocks**: testimonials, team grids, logo rows, feature lists. These are mostly structured data and suit forms.
- **The site already runs on ACF.** If you are moving from ACF flexible content to the block editor, ACF blocks can reuse your field thinking and templates.
- **Budget or timeline is tight**, and inline editing is a nice-to-have rather than a must.

## When native blocks win

- **Editors want true inline editing**, especially for text-heavy or layout blocks.
- **The block is interactive or complex**: tabs, filters, live previews, custom toolbars or anything that needs real state in the editor.
- **You are distributing it** as a plugin or product. Asking every user to buy ACF PRO is not realistic.
- **You want no paid dependency** on the site.
- **You want to stay closest to core** and use new block editor features as soon as they land.

This is why I usually build native blocks for marketing sites that editors use every day, and why my block library service focuses on native React blocks.

## The hybrid approach

You do not have to pick one for the whole site. A sensible mix:

- **Native blocks** for the blocks editors touch most: hero, content sections, call-to-action, anything text-heavy.
- **ACF blocks** for structured, data-driven blocks: a staff directory card, a pricing table fed by fields, a block that pulls related posts based on a few settings.
- **Core blocks and patterns** for everything else. Often a pattern made of core blocks is enough, and you do not need a custom block at all.

Agree on one folder structure and naming convention for both kinds so the codebase stays tidy.

## Where page builders fit

If you are coming from Elementor or another builder, either kind of block is a big step towards a lighter, cleaner site. I compare the two worlds in [Gutenberg vs Elementor](/blog/gutenberg-vs-elementor/), and explain the move itself in [migrating from Elementor to Gutenberg](/blog/elementor-to-gutenberg-migration/). On those migrations, ACF blocks are a fair way to rebuild quickly, and native blocks are better for the templates editors will use most.

## Quick decision list

- PHP team, many simple blocks, existing ACF site: **ACF blocks**.
- Rich inline editing, interactive UI, plugin for others: **native blocks**.
- No paid plugin allowed: **native blocks**.
- Mixed needs on one site: **hybrid**, with native blocks for the editor's daily tools.
- Unsure: build one representative block both ways and let your editors try them.

## Need help?

If you are deciding how to build blocks for a new site, or want to move ACF or page-builder layouts to native blocks, I can help. I build [custom Gutenberg blocks and block libraries](/hire/#block-library) in React, and [custom WordPress themes](/hire/#custom-theme) that use them. Send me your site or design and I will tell you honestly which approach fits. See everything I offer on the [hire page](/hire/).
