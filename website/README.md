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
- `src/content/docs/` - all pages, one directory per sidebar section
  (`getting-started/`, `concepts/`, `guides/`, `api/`, `cookbook/`, `reference/`, `help/`).
- `src/obsidian-guide-theme/` - the shared obsidian.guide Starlight theme. It is a synced
  copy; don't edit it here. Update it from the theme's source repo with its
  `scripts/sync-theme.mjs`, and check for drift with `--check`.
- `src/assets/media/` - screenshots and GIFs, in light and dark pairs named
  `<name>-light.<ext>` and `<name>-dark.<ext>`. Embed both on consecutive lines; the site
  shows the one that matches the reader's theme. They are captured from a live,
  headless Obsidian with `obsidian-e2e capture` on a sample vault.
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
