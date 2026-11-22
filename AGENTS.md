# WordPress ACF to Gutenberg Migration Rules

1. **Scan first:** Run `node skills/wp-acf-to-blocks/scripts/scan-acf.mjs <theme-dir> --json` (if installed as a skill, resolve the script path from `SKILL.md`). Resolve field types, storage owners, and dynamic selectors against ACF definitions and representative DB records.
2. **Map cleanly:** Bind public scalar `post_meta` to core block attributes (Block Bindings). Use dynamic blocks (`render.php`) for complex values, locked `InnerBlocks` templates for repeaters, and ordered native child blocks for Flexible Content. See [mapping guide](skills/wp-acf-to-blocks/references/acf-to-block-mapping.md).
3. **Block API v3:** Register namespaced `block.json` (apiVersion 3) on the server, declare post context and editor dependencies, save children with `InnerBlocks.Content`, and merge design tokens into `theme.json` v3.
4. **WP Security:** Escape every output by context (`esc_html`, `esc_url`, `wp_kses_post`). Guard all ACF calls (`function_exists('get_field')`), prefix all identifiers, never use `query_posts()`, allowlist public REST meta, and enforce edit capabilities.
5. **Zero data loss:** Preserve original `post_meta` and hidden ACF field-key references (`_field_name`). Keep one editing surface per value. Provide a read-through fallback or a dry-run-first WP-CLI migration, and test published output, editor reload, idempotency (second run), and rollback. See [data migration guide](skills/wp-acf-to-blocks/references/safe-data-migration.md).

## Non-negotiable constraints
- Never delete or overwrite existing ACF `post_meta` keys during migration.
- Never ship unescaped template output or unguarded `get_field()` / `the_field()` calls.

Full workflow: [SKILL.md](skills/wp-acf-to-blocks/SKILL.md).
