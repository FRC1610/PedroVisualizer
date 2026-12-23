# Changes from Pedro-Pathing/Visualizer

What this build does that [Pedro-Pathing/Visualizer](https://github.com/Pedro-Pathing/Visualizer)
doesn't. [how-to-build-paths.md](how-to-build-paths.md) shows how to use each one.

| Feature                    | What it does                                                                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Saved locations            | Save a path's end point under a name, then end other paths there from a dropdown.                                                                                         |
| Sharing saved locations    | Keep saved locations in the browser or a `.locations.json` file and add them to other projects (**File > Import saved locations…**). Importing also reads a project file. |
| Disabling paths and groups | Turn a path or group off without deleting it. Playback, collision checks and export skip it.                                                                              |
| Per-path collision checks  | Turn off collision checks for one path or group that is meant to touch something, instead of lowering the safety margin for the whole project.                            |
| Named collisions           | Collision warnings say which obstacle, or the wall, the robot hits.                                                                                                       |
| Shift-drag                 | Hold Shift while dragging a point to line it up with the point before it.                                                                                                 |
| Coordinate labels          | A toggle labels the X and Y axes along the walls, in inches, on the grid lines.                                                                                           |
| End point coordinates      | A toggle shows (x, y) beside each path's end point. Hover one to save, rename or unsave that location.                                                                    |
| Labeled point fields       | Each point's X and Y boxes are labeled, styled like the Robot readouts.                                                                                                   |
| Tuning import              | Read forward and strafe velocity and braking from Pedro Pathing tuning output or a `Constants` file into Motion.                                                          |
| Help menu                  | A **?** menu beside Settings links to Pedro Pathing's pathing docs and this build's guide.                                                                                |
| Image background           | Export field as image can use the light or dark field image, whatever the app's theme.                                                                                    |
| Introduction               | A six-step tour for first-time users, over the right side of the field. Help › Show introduction reopens it.                                                              |
| First-run window           | Shows the changelog beside the warning about data the main visualizer drops, and again after each new version.                                                            |
| Overlay order              | Drag overlays into an order. Each one's number shows in the list and on its robot, on the field and in GIFs.                                                              |
| Quarter-inch arrows        | Up/down arrows on every X and Y box, and the arrow keys, move a point 0.25 in.                                                                                            |
| Tooltips                   | The disable, delete, lock and save location buttons explain what they do.                                                                                                 |

## Files

Files from Pedro-Pathing's app open here unchanged. Files from this build open there too, but when
it saves them it drops:

- saved locations,
- the `disabled` flag, so disabled paths are driven again,
- the per-path collision setting, so every path is checked again.

Both apps write file format 2.0.0. This build's own version, shown in Settings and the Layers panel,
is separate from the file format.
