# AGENTS.md

Instructions for AI coding agents working in this repo. People should read
[CONTRIBUTING.md](CONTRIBUTING.md) first; this file adds what an agent needs.

## The project

Team 27248's build of the Pedro Pathing Visualizer: a browser app for drawing, simulating and
exporting FTC autonomous paths. Svelte 5 (runes), TypeScript, Vite, Tailwind CSS 4. Deployed to
<https://visualizer.blackwaterrobotics.org> by Cloudflare Workers Builds from `main`.

[docs/development.md](docs/development.md) has the layout of `src/`. Read it before a large change.

## Commands

Node 24. Use `corepack pnpm` if `pnpm` isn't on the PATH.

| Command                 | Use                                         |
| ----------------------- | ------------------------------------------- |
| `pnpm dev`              | Dev server on port 5173                     |
| `pnpm check`            | Type-check (svelte-check and tsc)           |
| `pnpm lint`             | ESLint                                      |
| `pnpm test`             | Vitest; only `test/**/*.test.ts` runs       |
| `pnpm test:update`      | Regenerate golden files; review the diff    |
| `pnpm test:e2e`         | Playwright, in local Chrome                 |
| `pnpm docs:screenshots` | Retake `docs/images` from the guide's steps |

Before saying a change is done: `pnpm check`, `pnpm lint` and `pnpm test` pass, plus
`pnpm test:e2e` for UI changes. Then open the app and use the change.

Format only the files you touched: `pnpm exec prettier --write --end-of-line auto <files>`. Don't
run `pnpm format` or act on `pnpm format:check`; the repo has mixed line endings and both touch
hundreds of unrelated files.

## Git and pull requests

- Commit and push only when the user asks.
- One branch per pull request. Keep committing to the current branch until its pull request merges;
  start the next branch from `main` after that.
- Pull requests go to `main` on FRC1610/PedroVisualizer. Never open one against
  Pedro-Pathing/Visualizer or any other upstream repo.
- Keep `.claude/` and other local tool folders out of commits.
- Keep your tool's `Co-Authored-By:` line on commits and its footer on pull requests.
- The version-bump workflow commits to pull request branches. Pull before pushing.
- Never force-push or rewrite pushed history.

## Code

- State lives in Svelte 5 rune stores in `src/state/`. An `$effect` that writes state it also
  reads loops; read through `untrack` there.
- Change the project through commands in `src/model/commands.ts` and `project.apply(...)`, so each
  edit is one undo step. Don't mutate `project.doc` directly.
- Project files must keep opening in upstream's visualizer. Don't change `PROJECT_VERSION`. New
  fields are optional, kept in `src/utils/normalize.ts`, and listed in
  [docs/changes.md](docs/changes.md).
- Menus and popovers inside a `backdrop-blur` panel get clipped; render them with the portal action
  (`src/lib/actions/portal.ts`).
- ESLint's `svelte/no-useless-mustaches` rejects `{"..."}` strings in markup; put a string with
  `\n` in a script constant.
- Tests are in `test/`. Add a unit test for new logic. Golden files change only when output is
  meant to change.

## Docs

After any change a user can see:

1. Update [docs/how-to-build-paths.md](docs/how-to-build-paths.md). Add a step to
   `docs/screenshots/how-to.spec.ts` for a new section.
2. Run `pnpm docs:screenshots` and look at every image that changed. Fix bad crops, stray toasts or
   half-open dialogs before committing.
3. Add a line to [docs/changes.md](docs/changes.md) for features upstream doesn't have.
4. Add the change to [CHANGELOG.md](CHANGELOG.md), under the version this pull request will get (one past
   `main`'s). The first-run window shows it.

The route screenshots use team 27248's real auto, `docs/screenshots/Primary-Auto-Path.pp.json`.

## Writing

Plain and short, in code comments, docs, commit messages and pull requests alike. Say what changed
and why. No filler or marketing tone, and no claims you didn't check.
