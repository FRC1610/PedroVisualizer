# Pedro Pathing Visualizer

A browser-based editor for drawing, simulating and exporting autonomous paths for FTC robots that use
[Pedro Pathing](https://pedropathing.com/). Lay out Bézier paths on a to-scale field, watch a robot
drive them with a realistic motion profile, check for collisions, then export ready-to-paste Java or
Kotlin code.

The app is a static Svelte 5 + Vite site. It runs entirely in the browser, works offline once loaded
(service worker), and stores projects in browser storage or as files on your computer.

> Desktop only: the editor needs a mouse, keyboard and a large screen, and shows a notice on phones.

**Use it at <https://visualizer.blackwaterrobotics.org>.** Nothing to install: open it in a desktop
browser. It updates automatically whenever `main` changes.

## How this fork differs from Pedro-Pathing/Visualizer

This repository is a fork of [Pedro-Pathing/Visualizer](https://github.com/Pedro-Pathing/Visualizer).
It branched from upstream `main` at commit `4115cae` (27 November 2026, "Merge pull request #55"), so
everything up to that point is shared. This fork adds:

**Features**

- **Saved locations**: name a path's end point and end other paths at exactly the same spot. See
  [Features](#features).
- **Disabling paths and groups**: keep paths in the file without driving them, for parking work in
  progress or holding alternative endings in one file. See [Features](#features).
- **Explanatory tooltips** on the disable/enable, delete path, end point lock and save location
  buttons.

**Version numbers**

- This build is versioned `27248.<year>.<release>`, currently **27248.2026.1** (the `version` in
  `package.json`). The top bar, Settings and a small panel under Layers name it as the
  "27248 Custom Build".
- The project file format version stays **2.0.0**, the same as upstream, and Settings shows it
  next to the upstream repository.

**Project file format**

- Files are written as format **2.0.0**, like upstream, with two extra fields: `savedLocations`
  and the `disabled` flag.
- Files from the upstream app open here unchanged.
- Files saved here open in the upstream app without a warning, but it ignores the extra fields.
  Saving them there drops the saved locations and the `disabled` flags, so disabled paths are
  driven again.

**Fixes and tooling**

- Regenerated the golden test files that went stale when the drivetrain offset settings were added
  upstream, so `pnpm test` passes.
- The Playwright tests find the Undo and Redo buttons by the start of their tooltip, so tooltips that
  mention undoing don't confuse them.
- Deployed with Cloudflare Workers Builds instead of upstream's Vercel workflow, and CI also runs on
  pushes to `main` (see [CI and deployment](#ci-and-deployment)).
- This README was rewritten.

### Keeping up with upstream

The `upstream` remote points at Pedro-Pathing/Visualizer. To bring in its later changes:

```sh
git remote add upstream https://github.com/Pedro-Pathing/Visualizer.git   # once
git fetch upstream
git switch -c sync-upstream origin/main
git merge upstream/main
```

Resolve any conflicts (the path model in `src/types.ts` and file loading in `src/io/` are the
likeliest), run `pnpm check`, `pnpm test` and `pnpm test:e2e`, then open a pull
request into `main`.

## Features

- **Path editing** – add paths and Bézier control points, drag them on the field, use the pen tool to
  sketch a curve freehand and fit it to Bézier segments, and group paths into chains.
- **Saved locations** – save a path's end point under a name with the bookmark beside its lock,
  then end any other path there from the dropdown under its points (listed alphabetically). The
  pencil beside each location renames or deletes it; deleting one never moves the paths that end
  there. They are saved with the project.
- **Disabling paths** – switch a path or group off with the power button on its row in the Layers
  panel, beside Delete in the path inspector, or "Drive this group" in the group inspector. Disabled paths stay in the file and can still be edited,
  but playback, collision checks and code export skip them, and the next enabled path starts
  where the last enabled one ended. Use it to park paths you may want later, or to keep two
  alternative endings in one file and switch between them.
- **Heading interpolation** – constant, linear, tangential (optionally reversed), and piecewise
  headings that combine those with facing-a-point segments.
- **Simulation** – play back the route with a trapezoidal motion profile driven by your robot's
  velocity and acceleration/deceleration limits; scrub the timeline, show onion-skin robot
  traces and ghost paths.
- **Robot model** – length, width, drivetrain center offset, safety margin and a custom robot image.
- **Fields** – BIOBUZZ (2026–27, light and dark), DECODE, INTO THE DEEP, CENTERSTAGE, or upload your
  own field image.
- **Math tools** – grid with snap, ruler, protractor and a coordinate picker.
- **Mirroring** – duplicate a project mirrored across the field centerline (matches Pedro's
  `PoseFactory.mirrorX`), or mirror on export.
- **Code export** – Java or Kotlin, as a full OpMode, a path class, or coordinates only; also a raw
  points array.
- **Other exports** – the project as `.pp.json`, the field as an image, or the animation as a GIF.
- **Experimental** (toggle in Settings):
  - _Obstacles & collision checks_ – draw polygon obstacles; the robot's swept footprint is checked
    against them and the field walls.
  - _Optimizer_ – sends paths to the hosted optimizer at `fpa.pedropathing.com` to shorten them while
    avoiding obstacles. Disabled when a drivetrain offset is set.
  - _Through-curves_ – replace a chain of paths with a single curve through the points.

### Keyboard shortcuts

`Mod` is ⌘ on macOS and Ctrl elsewhere. `Mod+K` opens the command palette, which lists every action.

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

Projects are JSON saved as `.pp.json` (older builds wrote `.pp`, which still open). A file holds the
start pose, paths, sequence/groups, obstacles and field points, plus:

- since format 2.0.0, the robot settings that affect how the path drives;
- in this build, the saved locations (`savedLocations`) and which paths are disabled (`disabled`
  on a path or group). These are optional, so the format version is still 2.0.0.

Older files are migrated on load (`src/io/migrations.ts`) and open with no saved locations. Builds
that write an older format warn when opening a newer file, since saving it there can drop data
they don't know about.

Files can live in the browser's local storage or on disk. In Chromium-based browsers the File System
Access API lets you save back to the same file; elsewhere saving downloads a copy.

## Development

Requires Node 24 and [pnpm](https://pnpm.io/) (the version is pinned in `package.json`). Without a
global pnpm, prefix each command with `corepack` (bundled with Node), e.g. `corepack pnpm install`.

```sh
pnpm install
pnpm dev          # start the dev server
pnpm build        # production build in dist/
pnpm preview      # serve the production build
```

| Script             | Does                                                            |
| ------------------ | --------------------------------------------------------------- |
| `pnpm check`       | Type-check Svelte, app, node config and tests                   |
| `pnpm lint`        | ESLint (`lint:fix` to fix)                                      |
| `pnpm format`      | Prettier (`format:check` to verify)                             |
| `pnpm test`        | Vitest unit and golden-file tests                               |
| `pnpm test:update` | Regenerate golden files after an intended output change         |
| `pnpm test:e2e`    | Playwright tests against a production build (uses local Chrome) |

### Tests

Most unit tests are golden-file tests: each project in `test/fixtures/projects/` is normalized,
exported in every code format and simulated, and the results are compared with `test/golden/`.
When a change is meant to alter output, run `pnpm test:update` and review the golden diff. See
[test/README.md](test/README.md).

### Project layout

```
src/
  App.svelte, main.ts   app shell and service-worker registration
  view/                 top bar, tool rail, field, layers panel, inspector, playback, command palette
  state/                Svelte 5 rune stores: project, editor, playback, prefs, layout, theme
  model/                curves, collision and swept-footprint checks, mirroring, editing commands
  sim/                  motion profile and robot pose over time
  io/                   project load/save, robot config, format migrations
  lib/codegen/          Java/Kotlin code generation for the Pedro Pathing API
  lib/optimizer/        client for the hosted path optimizer
  lib/pen/              freehand stroke → Bézier fitting
  lib/export/, utils/   GIF and image export, geometry and math helpers
  config/               defaults: field size, field maps, robot and motion settings
public/                 field images, robot images, service worker, GIF worker
test/, e2e/             Vitest and Playwright suites
```

### CI and deployment

GitHub Actions (`.github/workflows/ci.yml`) runs check, lint, unit tests, build and e2e tests on every
pull request and push. Cloudflare Workers Builds deploys `main` as static assets to
<https://visualizer.blackwaterrobotics.org>, using the settings in `wrangler.jsonc`. Other branches
can get preview links.

## Credits and license

Forked from [Pedro-Pathing/Visualizer](https://github.com/Pedro-Pathing/Visualizer). That project
includes significant portions of an earlier fork by Matthew Allen (see [NOTICE](NOTICE)).

Licensed under the [Apache License 2.0](LICENSE).
