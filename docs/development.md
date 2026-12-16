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
```

## Branches and pull requests

Work goes on one branch at a time and into `main` on FRC1610/PedroVisualizer by pull request. Start a
new branch from `main` after the last one merges.

### Syncing with upstream

```sh
git remote add upstream https://github.com/Pedro-Pathing/Visualizer.git   # once
git fetch upstream
git switch -c sync-upstream origin/main
git merge upstream/main
```

Fix any conflicts, run the checks and tests, and open a pull request into `main`.

## CI and deployment

GitHub Actions (`.github/workflows/ci.yml`) runs checks and tests on every push and pull request.
Cloudflare Workers Builds deploys `main` to <https://visualizer.blackwaterrobotics.org> using
`wrangler.jsonc`; other branches get preview links on the pull request. When a deploy of `main`
succeeds, `record-deployment.yml` lists it under Deployments on the repo home page.
