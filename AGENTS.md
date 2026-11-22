# ACF to Gutenberg migration rules

1. Run `node skills/wp-acf-to-blocks/scripts/scan-acf.mjs <theme-dir> --json`. Resolve field types, storage owners and dynamic selectors against ACF definitions and representative records.
2. Bind public scalar post meta to supported core attributes. Use dynamic blocks for complex values, locked row templates for repeaters, and ordered native children for Flexible Content.
3. Register namespaced Block API v3 metadata on the server. Declare post context and editor dependencies. Save children with `InnerBlocks.Content`. Merge design tokens into `theme.json` v3.
4. Escape each output by context. Guard every ACF function, prefix identifiers and avoid `query_posts()`. Allowlist public REST meta and enforce edit capabilities.
5. Preserve original meta and hidden field-key references. Use one editing surface per value. Deliver a read-through fallback or a dry-run-first migration. Test published output, editor reload, a second migration run and rollback.

Follow [the four-step workflow](skills/wp-acf-to-blocks/SKILL.md) for each component.
