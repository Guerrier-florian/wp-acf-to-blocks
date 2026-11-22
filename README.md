# wp-acf-to-blocks

[![MIT License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![WordPress Block API v3](https://img.shields.io/badge/WordPress-Block%20API%20v3-3858e9)](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-api-versions/)
[![Zero-Dependency Scanner](https://img.shields.io/badge/scanner-zero%20dependencies-238636)](skills/wp-acf-to-blocks/scripts/scan-acf.mjs)

An Agent Skill for moving classic WordPress templates from Advanced Custom Fields Pro to native Gutenberg blocks while keeping existing post meta. Start with one published page, inventory its fields, then choose which values should stay in meta and which components need editable child blocks.

## Install

```sh
npx skills add florianguerrier/wp-acf-to-blocks
```

Example prompt for your coding agent:

> Migrate the hero and FAQ in my page template. Scan the theme, identify the existing meta keys and build a native replacement that renders already-published pages. Show how I can roll back.

The scanner runs on Node.js 18+ with no npm packages. The examples target WordPress 6.6+ for Block API v3, Block Bindings and `theme.json` v3. WP-CLI is optional.

## Before and after

This classic page template displays an ACF text field:

```php
<?php if ( function_exists( 'get_field' ) ) : ?>
    <p><?php echo esc_html( (string) get_field( 'hero_title' ) ); ?></p>
<?php endif; ?>
```

Register the existing public `hero_title` key for pages with the [meta registration snippet](skills/wp-acf-to-blocks/references/safe-data-migration.md#bind-a-public-scalar-without-rewriting-posts). Place this native Paragraph block at the same position in the FSE page template:

```html
<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"core/post-meta","args":{"key":"hero_title"}}}}} -->
<p></p>
<!-- /wp:paragraph -->
```

Each published page supplies its own title. This template change requires zero content updates. For components with conditional markup, see the [complete dynamic block with block.json, render.php and edit.js](skills/wp-acf-to-blocks/references/acf-to-block-mapping.md#after-native-dynamic-block).

## Scan a theme

Run from a repository checkout. For an installed skill, use the scanner under its own `scripts/` directory.

```sh
node skills/wp-acf-to-blocks/scripts/scan-acf.mjs /path/to/theme
node skills/wp-acf-to-blocks/scripts/scan-acf.mjs /path/to/theme --json
```

The default path is the current directory. You can also pass a single PHP file. Example terminal output for a template with two title reads and one FAQ loop:

```text
PHP files: 1 | Matched: 1 | ACF calls: 5
┌─────────┬────────────┬───────────────────────┬───────┬──────────────────────────────────────┐
│ (index) │ File       │ Complexity            │ Calls │ Fields                               │
├─────────┼────────────┼───────────────────────┼───────┼──────────────────────────────────────┤
│ 0       │ 'page.php' │ 'Moderate (Repeater)' │ 5     │ 'hero_title ×2, faq ×2, question ×1' │
└─────────┴────────────┴───────────────────────┴───────┴──────────────────────────────────────┘
```

JSON includes totals and one entry per matching file with its relative path, complexity, field frequencies and call sites (function, literal selector and one-based line number). Dynamic selectors and functions without a selector have `field: null`. Counts describe source locations.

| Classification | Evidence in the file |
| --- | --- |
| Simple | Direct ACF calls without a row indicator |
| Moderate (Repeater) | `have_rows()` or `get_sub_field()` |
| Complex (Flexible Content) | `get_row_layout()`, including inside a repeater |

The scanner inventories direct calls in standard PHP tags. It skips `node_modules`, `vendor`, `.git` and nested symlinks. Confirm field types from ACF definitions. Wrapper functions, aliases, runtime-generated selectors and layouts dispatched in another file need manual review. A simple classification can still include an image, relationship or legacy block registration.

## Migration guides

- [Four-step agent workflow](skills/wp-acf-to-blocks/SKILL.md)
- [Field mapping and dynamic block implementation](skills/wp-acf-to-blocks/references/acf-to-block-mapping.md)
- [REST registration, WP-CLI dry run and rollback](skills/wp-acf-to-blocks/references/safe-data-migration.md)
- [Condensed IDE instructions](AGENTS.md)

[MIT License](LICENSE) · Copyright 2026 Florian Guerrier
