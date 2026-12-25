# MetaEdit docs site

The documentation site for [MetaEdit](https://github.com/chhoumann/MetaEdit), served at
[metaedit.obsidian.guide](https://metaedit.obsidian.guide). Built with
[Astro Starlight](https://starlight.astro.build), deployed to Cloudflare Workers
(static assets, no Worker script) with `metaedit.obsidian.guide` as a custom domain.

This package is standalone on purpose: it has its own lockfile and does not
participate in the plugin's build, lint, or test pipeline.

## Commands

```bash
pnpm install        # install dependencies
pnpm run dev        # local dev server at localhost:4321
pnpm run check      # astro check: 0 errors, 0 warnings, 0 hints
pnpm run build      # production build into dist/
pnpm run deploy     # build + wrangler deploy (needs a Cloudflare-authenticated wrangler)
```

## Layout

- `astro.config.mjs` - the whole site config, built with `createObsidianDocsConfig` from
  the shared theme. It holds the sidebar, which also orders `llms.txt` and
  `llms-full.txt`. Every page must appear in it or the build fails.
- `src/content/docs/` - all docs pages. The sidebar decides their order and grouping, so a
  page's folder doesn't have to match its section.
- `src/pages/index.astro` and `src/landing/` - the landing page. `garden.ts` draws the
  glasshouse and its plants, and `garden.css` colors them for each theme. `demo-view.ts`
  describes the working model in the hero as plain data: `View.astro` renders its first frame
  and `demo.ts` builds the rest with DOM APIs and holds its behavior. Obsidian's directory
  review scans this folder too and fails a release on any `innerHTML` write. `home.md` is the
  landing page as Markdown, served at `/index.md`.
- `public/icon.svg` - the MetaEdit icon, a copy of `public/assets/icons/metaedit.svg` in the
  obsidian.guide repo. The header, landing page, and favicon all use this file.
- `public/_headers` - response headers Cloudflare applies: the hashed files in `/_astro/` are cached
  for a year.
- `src/styles/site.css` - MetaEdit's palette and type, layered over the shared theme.
- `src/scripts/nav.ts` - keeps the current page in view in the sidebar.
- `src/obsidian-guide-theme/` - the shared obsidian.guide Starlight theme. It is a synced
  copy; don't edit it here. Update it from the theme's source repo with its
  `scripts/sync-theme.mjs`, and check for drift with `--check`.
- `src/assets/media/` - screenshots and GIFs, in light and dark pairs named
  `<name>-light.<ext>` and `<name>-dark.<ext>`. Embed both on consecutive lines; the site
  shows the one that matches the reader's theme. They are captured from a live,
  headless Obsidian with `obsidian-e2e capture` on a sample vault whose accent color is
  `#377b17` in light mode and `#73c455` in dark mode (Settings -> Appearance).
- `wrangler.jsonc` - Cloudflare Workers config (assets-only + custom domain route).

Before opening a PR, run `pnpm install --frozen-lockfile`, `pnpm run check` (0 errors,
0 warnings, 0 hints), and `pnpm run build`.

## Deploying

Deploys are automatic via [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/):
the `metaedit-docs` Worker is connected to this repository (root directory `/website`,
build watch paths scoped to `website/*`), so pushes to `master` that touch `website/`
build with `pnpm run build` and deploy with `npx wrangler deploy`. Non-production
branches upload preview versions (`npx wrangler versions upload`) without touching the
custom domain. Build history lives in the Cloudflare dashboard under
Workers & Pages → metaedit-docs → Deployments.

For a manual deploy (or if Workers Builds is ever disconnected), `pnpm run deploy`
builds and pushes in one step with a locally authenticated wrangler.
