# Development

## Setup

Requires Node 24 and [pnpm](https://pnpm.io/). Without a global pnpm, use `corepack pnpm`.

```sh
pnpm install
pnpm dev          # dev server
pnpm build        # production build in dist/
pnpm preview      # serve the production build
```

| Script                  | Does                                                    |
| ----------------------- | ------------------------------------------------------- |
| `pnpm check`            | Type-check                                              |
| `pnpm lint`             | ESLint (`lint:fix` to fix)                              |
| `pnpm format`           | Prettier (`format:check` to verify)                     |
| `pnpm test`             | Vitest unit and golden-file tests                       |
| `pnpm test:update`      | Regenerate golden files after an intended output change |
| `pnpm test:e2e`         | Playwright tests (uses local Chrome)                    |
| `pnpm docs:screenshots` | Retake the screenshots in `docs/images`                 |

See [test/README.md](../test/README.md) for how the golden-file tests work.

## Docs screenshots

[how-to-build-paths.md](how-to-build-paths.md) uses screenshots from
`docs/screenshots/how-to.spec.ts`, which follows the guide's steps in Chrome and saves each picture
to `docs/images`. After any change to a screen the guide shows, run `pnpm docs:screenshots`, check
the images, and update the guide's text to match. Add a step to the script when the guide gets a new
section.

The same run saves `public/og-image.png`, the 1200×630 picture shown when someone shares a link to
the app, and `docs/images/primary-auto.gif`, made with Export > Export animation as GIF and shown in
the README and the guide.

## Project files

Projects are saved as `.pp.json` (older `.pp` files still open). A file holds the start pose, paths,
groups, obstacles, field points, robot settings, saved locations, and per-path flags such as
`disabled` and `ignoreObstacles`. Older files are migrated on load (`src/io/migrations.ts`).

The file format version stays equal to upstream's (`PROJECT_VERSION` in `src/io/project.ts`) so files
move between the two apps. The app's own version is `version` in `package.json`.

Saved locations shared between projects use `.locations.json`:

```json
{
  "format": "pedro-saved-locations",
  "version": 1,
  "locations": [{ "name": "Launch spot", "x": 99.1, "y": 36 }]
}
```

The browser copy is the same JSON, under the `savedLocationLibrary` key in local storage.

## Project layout

```
src/
  App.svelte, main.ts   app shell and service-worker registration
  view/                 top bar, tool rail, field, layers panel, inspector, playback, command palette
  state/                Svelte 5 rune stores: project, editor, playback, prefs, layout, theme
  model/                curves, collision checks, mirroring, editing commands
  sim/                  motion profile and robot pose over time
  io/                   project load/save, robot config, format migrations
  lib/codegen/          Java/Kotlin code generation
  lib/optimizer/        client for the hosted path optimizer
  lib/pen/              freehand stroke → Bézier fitting
  lib/export/, utils/   GIF and image export, geometry helpers, saved location library
  config/               defaults: field size, field maps, robot and motion settings
  version.ts            build name, version and repo links
public/                 field images, robot images, service worker, GIF worker
test/, e2e/             Vitest and Playwright suites
docs/                   user guide, changes, this file, and the screenshot script
scripts/                version bump used by the workflow
```

## Branches and pull requests

Work goes on one branch at a time and into `main` on FRC1610/PedroVisualizer by pull request. Start a
new branch from `main` after the last one merges.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the checklist, and [AGENTS.md](../AGENTS.md) for the
rules AI agents follow.

### Syncing with upstream

```sh
git remote add upstream https://github.com/Pedro-Pathing/Visualizer.git   # once
git fetch upstream
git switch -c sync-upstream origin/main
git merge upstream/main
```

Fix any conflicts, run the checks and tests, and open a pull request into `main`.

## Versions

The app's version is `version` in `package.json`, shown in Settings and the Layers panel. It looks
like `27248.2026.3`: team, year and release. Each pull request into `main` raises the release
number by one.

A minor update, such as a docs-only change, adds a fourth number instead: `27248.2026.3.1`, then
`27248.2026.3.2`. Mark a pull request as minor by setting its version in `package.json` to main's
version with `.1` on the end. The next release drops the fourth number (`27248.2026.4`).

`.github/workflows/version-bump.yml` does this. When a pull request is opened or pushed to, it sets
the branch's version one past `main`'s, if it isn't already ahead, and commits that as "Bump version
to …". When `main` changes, it checks every open pull request again, so two open at once don't merge
with the same number. After the bot bumps your branch, pull before pushing more work.

Add an entry for the new version at the top of [CHANGELOG.md](../CHANGELOG.md). The first-run window lists it
under "What's new".

To start a new year's numbers, change the version by hand in a pull request (for example to
`27248.2027.0`); the workflow leaves a version that is already ahead alone.

The file format version is separate and stays equal to upstream's.

## Search engines

`index.html` carries what search engines and link previews read:

- the title, meta description and canonical URL (`https://visualizer.blackwaterrobotics.org/`);
- Open Graph and Twitter tags, with `public/og-image.png` as the preview picture;
- a schema.org `WebApplication` block (JSON-LD);
- a short summary of the app in `<main id="page-summary">`, for crawlers that don't run JavaScript.
  `src/main.ts` removes it before the app mounts.

On any host other than the production domain, a script adds `<meta name="robots" content="noindex">`,
so Workers preview links stay out of search results.

`public/robots.txt` allows everything and points to `public/sitemap.xml`. Cloudflare's managed
robots.txt setting, if on, adds its own content-signal lines above ours.

After a change of domain, update the URLs in `index.html`, `robots.txt` and `sitemap.xml`, and
resubmit the sitemap in Google Search Console and Bing Webmaster Tools.

## CI and deployment

GitHub Actions (`.github/workflows/ci.yml`) runs checks and tests on every push and pull request.
Cloudflare Workers Builds deploys `main` to <https://visualizer.blackwaterrobotics.org> using
`wrangler.jsonc`; other branches get preview links on the pull request. When a deploy of `main`
succeeds, `record-deployment.yml` lists it under Deployments on the repo home page.
