# Pedro Pathing Visualizer - Blackwater Build

**App: <https://visualizer.blackwaterrobotics.org>**

Team 27248's build of the [Pedro Pathing](https://pedropathing.com/) Visualizer, a browser editor for
drawing, simulating and exporting FTC autonomous paths. Desktop browsers only.

![Team 27248's primary auto, played back and exported as a GIF from the app](docs/images/primary-auto.gif)

## Docs

- [How to build paths](docs/how-to-build-paths.md): a step-by-step guide with screenshots
- [Changes from Pedro-Pathing/Visualizer](docs/changes.md): what this build adds, and file
  compatibility
- [Development](docs/development.md): setup, scripts, project layout, syncing and deployment
- [Contributing](CONTRIBUTING.md): how to propose a change, and the rules for AI tools

## Keyboard shortcuts

`Mod` is ⌘ on macOS and Ctrl elsewhere.

| Action                         | Keys                              |
| ------------------------------ | --------------------------------- |
| Command palette                | `Mod+K`                           |
| Open / Save / Save as file     | `Mod+O` / `Mod+S` / `Mod+Shift+S` |
| Undo / Redo                    | `Mod+Z` / `Mod+Shift+Z`, `Ctrl+Y` |
| Add path                       | `W`                               |
| Add / remove control point     | `A` / `S`                         |
| Delete selected point          | `Delete`, `Backspace`             |
| Group / ungroup paths          | `Mod+G` / `Mod+Shift+G`           |
| Pen tool / coordinate picker   | `P` / `C`                         |
| Play / pause                   | `Space`, `K`                      |
| Back to start                  | `Home`                            |
| Cycle grid size / ruler        | `G` / `R`                         |
| Line a point up while dragging | `Shift`                           |
| Toggle layers / inspector      | `Mod+[` / `Mod+]`                 |
| Settings                       | `Mod+,`                           |

## Credits and license

Forked from [Pedro-Pathing/Visualizer](https://github.com/Pedro-Pathing/Visualizer), which includes
significant portions of an earlier fork by Matthew Allen (see [NOTICE](NOTICE)).

Licensed under the [Apache License 2.0](LICENSE).
