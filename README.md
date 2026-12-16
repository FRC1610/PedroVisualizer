# Pedro Pathing Visualizer - 27248 Custom Build

**App: <https://visualizer.blackwaterrobotics.org>**

A browser editor for drawing, simulating and exporting autonomous paths for FTC robots that use
[Pedro Pathing](https://pedropathing.com/). Desktop browsers only.

This is team 27248's build of [Pedro-Pathing/Visualizer](https://github.com/Pedro-Pathing/Visualizer).

## Changes from Pedro-Pathing/Visualizer

- Saved locations, which can be kept in the browser or a file and added to other projects
- Disabling paths and groups
- Turning off collision checks for one path or group
- Collision warnings that name the obstacle or wall
- Shift-drag to line a point up with the one before it
- Coordinate labels on the field
- Tooltips on the disable, delete path, lock and save location buttons

Files from Pedro-Pathing's app open here. Files from this build open there too, but it drops saved
locations, `disabled` flags and per-path collision settings when it saves.

### Syncing with upstream

```sh
git remote add upstream https://github.com/Pedro-Pathing/Visualizer.git   # once
git fetch upstream
git switch -c sync-upstream origin/main
git merge upstream/main
```

Fix any conflicts, run the checks and tests, and open a pull request into `main`.

## Features

- **Path editing** – add paths and Bézier control points, drag them on the field, sketch curves with
  the pen tool, and group paths into chains.
- **Saved locations** – save a path's end point with the bookmark beside its lock, then pick it from
  the dropdown under another path's points. The pencil renames or deletes a location; deleting one
  doesn't move any paths. The ⋮ menu beside Saved locations keeps them in this browser or a
  `.locations.json` file, and adds them to another project. Importing also reads a project file's
  locations.
- **Disabling paths** – turn a path or group off with its power button in the Layers panel or the
  inspector. Disabled paths stay in the file but are skipped by playback, collision checks and code
  export; the next enabled path starts where the last enabled one ends.
- **Collision checks** – with obstacles on, red marks show where the robot hits an obstacle or the
  wall; hover a mark or a path's red count to see what it hits. Turn off "Check for collisions" on
  a path or group that is meant to touch something; the safety margin still applies everywhere else.
- **Heading interpolation** – constant, linear, tangential (optionally reversed), and piecewise.
- **Simulation** – playback with a trapezoidal motion profile from your robot's velocity and
  acceleration limits, a scrubbable timeline, onion-skin traces and ghost paths.
- **Robot model** – length, width, drivetrain center offset, safety margin and a custom image.
- **Fields** – BIOBUZZ (light and dark), DECODE, INTO THE DEEP, CENTERSTAGE, or your own image.
- **Tools** – grid with snap, coordinate labels, ruler, protractor and coordinate picker. Hold Shift
  while dragging a point to keep it level with, or straight above or below, the point before it.
- **Mirroring** – mirror a project across the field centerline, or mirror on export.
- **Code export** – Java or Kotlin, as an OpMode, a path class or coordinates; also a points array.
- **Other exports** – `.pp.json` project, field image, GIF.
- **Experimental** (enable in Settings) – obstacles and collision checks, the path optimizer, and
  through-curves.

### Keyboard shortcuts

`Mod` is ⌘ on macOS and Ctrl elsewhere. `Mod+K` opens the command palette.

| Action                       | Keys                              |
| ---------------------------- | --------------------------------- |
| Command palette              | `Mod+K`                           |
| Open / Save / Save as file   | `Mod+O` / `Mod+S` / `Mod+Shift+S` |
| Undo / Redo                  | `Mod+Z` / `Mod+Shift+Z`, `Ctrl+Y` |
| Add path                     | `W`                               |
| Add / remove control point   | `A` / `S`                         |
| Delete selected point        | `Delete`, `Backspace`             |
| Group / ungroup paths        | `Mod+G` / `Mod+Shift+G`           |
| Pen tool / coordinate picker | `P` / `C`                         |
| Play / pause                 | `Space`, `K`                      |
| Back to start                | `Home`                            |
| Cycle grid size / ruler      | `G` / `R`                         |
| Toggle layers / inspector    | `Mod+[` / `Mod+]`                 |
| Settings                     | `Mod+,`                           |

## Project files

Projects are saved as `.pp.json` (older `.pp` files still open). A file holds the start pose, paths,
groups, obstacles, field points, robot settings, saved locations and disabled flags. Older files are
migrated on load (`src/io/migrations.ts`).

## Development

Requires Node 24 and [pnpm](https://pnpm.io/). Without a global pnpm, use `corepack pnpm`.

```sh
pnpm install
pnpm dev          # dev server
pnpm build        # production build in dist/
pnpm preview      # serve the production build
```

| Script             | Does                                                    |
| ------------------ | ------------------------------------------------------- |
| `pnpm check`       | Type-check                                              |
| `pnpm lint`        | ESLint (`lint:fix` to fix)                              |
| `pnpm format`      | Prettier (`format:check` to verify)                     |
| `pnpm test`        | Vitest unit and golden-file tests                       |
| `pnpm test:update` | Regenerate golden files after an intended output change |
| `pnpm test:e2e`    | Playwright tests (uses local Chrome)                    |

See [test/README.md](test/README.md) for how the golden-file tests work.

### Project layout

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
  lib/export/, utils/   GIF and image export, geometry helpers
  config/               defaults: field size, field maps, robot and motion settings
  version.ts            build name, version and repo links
public/                 field images, robot images, service worker, GIF worker
test/, e2e/             Vitest and Playwright suites
```

### CI and deployment

GitHub Actions (`.github/workflows/ci.yml`) runs checks and tests on every push and pull request.
Cloudflare Workers Builds deploys `main` to <https://visualizer.blackwaterrobotics.org> using
`wrangler.jsonc`; other branches get preview links on the pull request. When a deploy of `main`
succeeds, `record-deployment.yml` lists it under Deployments on the repo home page.

## Credits and license

Forked from [Pedro-Pathing/Visualizer](https://github.com/Pedro-Pathing/Visualizer), which includes
significant portions of an earlier fork by Matthew Allen (see [NOTICE](NOTICE)).

Licensed under the [Apache License 2.0](LICENSE).
