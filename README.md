<div align="center">
  <img src="assets/banner.jpg" alt="wp-acf-to-blocks Agent Skill" width="100%" />

  <p>
    <img src="https://img.shields.io/badge/Agent_Skill-agentskills.io-EE5B46?style=flat-square&labelColor=14110E" alt="Agent Skills Standard" />
    <img src="https://img.shields.io/badge/WordPress-6.6%2B_(Block_API_v3)-14110E?style=flat-square&labelColor=14110E" alt="WordPress 6.6+" />
    <img src="https://img.shields.io/badge/License-MIT-14110E?style=flat-square&labelColor=14110E" alt="MIT License" />
  </p>

  <p>
    <strong>Migrate legacy ACF Pro PHP themes to native Gutenberg blocks without losing a single <code>post_meta</code> row.</strong><br />
    Maps <code>get_field()</code>, Repeaters, and Flexible Content to Block Bindings, <code>block.json</code> v3, and <code>theme.json</code> v3.
  </p>
</div>

---

### Quick Install

```bash
npx skills add Guerrier-florian/wp-acf-to-blocks
```

Compatible with Antigravity, Cursor, Windsurf, Claude Code, Zed, and GitHub Copilot (`SKILL.md` + root `AGENTS.md`).

---

### Migration Strategy Matrix

| Legacy ACF Pattern | Native Gutenberg Target | Data Safety |
| :--- | :--- | :--- |
| **Scalar fields** (`text`, `url`, `image`) | Core blocks + Block Bindings API (`core/post-meta`) | Reads existing meta directly |
| **Repeaters** (`have_rows`) | Dynamic block (`render.php`) + locked `InnerBlocks` template | Preserves indexed meta rows |
| **Flexible Content** | Ordered native child blocks | Legacy fallback for unmapped layouts |
| **Security & Escaping** | `esc_html()`, `esc_url()`, `wp_kses_post()`, `function_exists()` guards | Zero unescaped output or `query_posts()` |

---

### Built-in ACF Theme Scanner

Inventory any WordPress theme in seconds with zero npm dependencies:

```bash
node skills/wp-acf-to-blocks/scripts/scan-acf.mjs ./wp-content/themes/my-theme --json
```

1. **Inventory:** Run `scan-acf.mjs` to map all `get_field`, `the_field`, `have_rows`, and `get_row_layout` calls by complexity (Simple, Moderate, Complex).
2. **Map:** Match each component to its native Gutenberg equivalent using `references/acf-to-block-mapping.md`.
3. **Generate:** Create namespaced `block.json` (apiVersion: 3), `edit.js`, and escaped `render.php` using `get_block_wrapper_attributes()`.
4. **Cutover & Verify:** Deliver a read-through fallback or dry-run WP-CLI script (`references/safe-data-migration.md`) preserving original `post_meta` and hidden `_field_name` keys.

---

### License

MIT © 2026 [Florian Guerrier](https://florianguerrier.com/)
