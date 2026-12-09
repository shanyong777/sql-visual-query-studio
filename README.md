# SQL Visual Query Studio

**Live Demo:** https://shanyong777.github.io/sql-visual-query-studio/

A real, browser-native SQLite database workbench powered by **React 19, TypeScript, Tailwind CSS v4, and `sql.js` (SQLite compiled to WebAssembly)**. Execute genuine SQL queries—including multi-table `JOIN`s, CTEs, window functions, and DDL/DML mutations—100% locally in the browser with zero backend required.

## Interactive Features

- **Real In-Browser SQLite 3 Engine (`sql.js` WASM):** Pre-seeded with a realistic relational E-Commerce & IT Inventory database (`users`, `products`, `orders`, `assets`), plus a one-click **Reset DB** button.
- **Syntax-Highlighted SQL Editor:** Synchronized SQL keyword/function/string/number syntax highlighting, line numbers, `Tab` indentation, and `Ctrl+Enter` / `Cmd+Enter` execution.
- **One-Click Sample Query Presets:** Instantly test `JOIN + GROUP BY` revenue & margin analysis, `SUM() OVER()` window functions, customer leaderboards, IT hardware warranty audits, and live `CREATE TABLE` / `INSERT` statements.
- **Sortable & Paginated Results Grid:** Click any column header to sort ascending/descending, switch page sizes (`10`/`25`/`50`), view exact millisecond execution time, and export any query result to **CSV**.
- **Automatic Quick Chart Visualizer:** Toggle seamlessly between **Result Table** and **Quick Chart** to transform query results into interactive **Bar** or **Line** charts with dynamic X/Y column selectors and hover tooltips.
- **Live Schema Explorer & Query History:** Inspect tables, primary keys, column types, and live row counts (auto-updates when you create or mutate tables). Click `▶` on any table to preview rows or click a column to insert it into the editor.

## Architecture Notes

- **Self-Contained WASM Asset Bundling:** `npm run copy-wasm` copies `sql-wasm.wasm` from `node_modules/sql.js/dist/` into `public/sql-wasm.wasm` on install/build so Vite bundles it into `dist/` for zero-CDN-dependency GitHub Pages hosting.
- **Automated CI/CD:** `.github/workflows/deploy.yml` builds and publishes static assets to GitHub Pages on every push to `main`.

## Local Development

```bash
git clone https://github.com/shanyong777/sql-visual-query-studio.git
cd sql-visual-query-studio
npm install
npm run dev
```

### Typecheck & Production Build
```bash
npm run typecheck
npm run build
npm run preview
```

## License

MIT — see [LICENSE](./LICENSE).
