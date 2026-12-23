# Contributing

Thanks for helping with team 27248's build of the Pedro Pathing Visualizer. Team members and other
FTC teams are welcome.

## Where changes go

Open pull requests against `main` on
[FRC1610/PedroVisualizer](https://github.com/FRC1610/PedroVisualizer). Don't send this build's
changes to [Pedro-Pathing/Visualizer](https://github.com/Pedro-Pathing/Visualizer): its maintainers
don't accept AI-generated contributions, and much of this build was written with AI help.

For anything bigger than a fix, open an issue first so we can agree on the idea before you build it.

## AI tools

You may use AI coding tools here. If you do:

- Say so. Keep the tool's `Co-Authored-By:` line in commits, and note it in the pull request.
- Read and understand every line before you open the pull request. You answer for it, not the tool.
- Don't paste secrets, team passwords or other people's private data into a tool.

Agents read [AGENTS.md](AGENTS.md) for this repo's rules.

## Setup

Node 24 and pnpm. See [docs/development.md](docs/development.md) for the commands, the project
layout and how deployment works.

## Making a change

1. Branch from `main`. Keep working on that branch until its pull request merges; don't open a new
   branch for each fix.
2. Keep a pull request to one topic where you can. Several small commits are fine.
3. Run the checks:

   ```sh
   pnpm check
   pnpm lint
   pnpm test
   pnpm test:e2e
   ```

4. Format only the files you changed: `pnpm exec prettier --write <files>`. Running `pnpm format`
   on the whole repo rewrites line endings in files you didn't touch.
5. Try the change in the app (`pnpm dev`).

### If you change what the user sees

- Update [docs/how-to-build-paths.md](docs/how-to-build-paths.md), run `pnpm docs:screenshots`, and
  look at the new images before committing them.
- Add a line to [docs/changes.md](docs/changes.md) for anything upstream doesn't have.
- Add what your pull request adds to [CHANGELOG.md](CHANGELOG.md), under the next version. The first-run
  window shows it.

### If you change project files

- Don't change `PROJECT_VERSION`. It stays equal to upstream's so files still open there.
- Make new fields optional, and keep them in `src/utils/normalize.ts`.
- Add a fixture to `test/fixtures/projects/` and run `pnpm test:update`. Review the golden diff;
  see [test/README.md](test/README.md).

## Commits and pull requests

- Commit messages: a short summary line ("Add …", "Fix …"), then what changed and why.
- Pull request description: what changed, why, how you tested it, and screenshots for anything
  visible.
- Each pull request gets the next version number automatically (`27248.<year>.<n>`). For a minor
  update, such as docs only, set it to main's version plus `.1` (`27248.<year>.<n>.1`); see
  [development.md](docs/development.md#versions). After the bot commits "Bump version to …" to your
  branch, pull before you push again.
- CI must pass. Cloudflare posts a preview link on the pull request; check it before merging.

## License

By contributing you agree that your work is licensed under the [Apache License 2.0](LICENSE), like
the rest of the project.
