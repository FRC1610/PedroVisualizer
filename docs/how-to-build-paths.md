# How to build paths

This guide walks through building an autonomous route in the
[Blackwater Build](https://visualizer.blackwaterrobotics.org), from the start pose to exported
code.

The screenshots come from `pnpm docs:screenshots`, which runs these steps in a browser. The
overview, curve, collision, grid and playback pictures use team 27248's primary auto
(`docs/screenshots/Primary-Auto-Path.pp.json`), and the overlay picture adds the secondary auto; the steps in between start from a new project. Retake them
whenever the app changes (see [development.md](development.md#docs-screenshots)).

## The first visit

The first time you open the app, a window lists what each version added and warns that the main
Pedro Pathing Visualizer drops some of this build's data. Click **I Understand** to start. It shows
again after each new version, so you see what changed.

![The first-run window, with the changelog and the warning](images/00-welcome.png)

Then a short Introduction opens over the right side of the field. It points out the default path,
the start point, the end point, control points, how to add a path, and the Export menu, outlining
each on the screen. Drag its header to move it out of the way. Click **Next** to step through it, or **Skip** or **X** to close it. It opens
once; **Help** › **Show introduction** brings it back.

![The Introduction's first step, outlining the default path](images/00-introduction.png)

## The screen

![The visualizer with a seven-path route open](images/01-screen.png)

- **Layers** (left) lists paths, obstacles, saved locations and overlays.
- **The field** (middle) is where you drag points. The toolbar on its left has the Select, Pen,
  Coordinate and Add path tools. The toolbar on its right has the grid, coordinates, ruler and
  protractor.
- **The inspector** (right) edits whatever is selected: a path, a group, an obstacle, or the
  project.
- **The playback bar** (bottom) plays the route and shows its time and length.
- **The top bar** has the File and Export menus, undo and redo, Help and Settings. **Help** (**?**)
  reopens the Introduction and links to Pedro Pathing's guide to its pathing code and to this
  guide.

![The Help menu](images/01b-help-menu.png)

A new project has one path. Each path starts where the one before it ends.

## 1. Set the start pose

A new project starts an 18" × 18" robot at X 58.75, Y 9, facing 90°, with one curved path to
X 9.75, Y 94.75. It clears the walls and the safety margin. Outlines of the robot every 12" along
the path (onion layers) and an arrow for its heading are on; turn them off in Settings.

Click an empty part of the field to show the project in the inspector. Type the start X and Y, or
drag the robot on the field. Hover over an X or Y box for up and down arrows, or press the arrow keys
in it, to move the point a quarter inch. Open **Robot** to set its size and safety margin, and **Motion** to
set its speeds.

![The project inspector with the start pose](images/02-start.png)

To match your robot's real speed, use your Pedro Pathing tuning results. In **Motion**, click
**Import tuning results…** (also in the File menu). Paste the code the tuner gives you, or click
**Open file…** and pick your `Constants.java` or `.kt` file. It reads the Foresight tuner and
Pedro Pathing 1 and 2, shows each value it found next to the current one, and applies the ticked
ones. Undo puts them back.

- **Forward** and **strafe velocity** come straight from the tuner.
- **Max decel** comes from the Foresight braking coefficients: the average rate of braking from top
  speed to a stop. Older versions only measure coasting with no power, which is slower than the
  robot really stops, so that one starts unticked.
- The tuner doesn't measure acceleration or turn rate. Set those yourself.

![Importing tuning results](images/02b-tuning.png)

## 2. Add a path

Click **+** in the toolbar, press `W`, or double-click the field. Drag the new end point, or type
its X and Y in the inspector. Each point (control points, then the end) has its own X and Y boxes,
with a lock and, for the end, a bookmark.

![A second path added after the first](images/03-add-path.png)

## 3. Line points up

Hold `Shift` while dragging a point to keep it level with the point before it, or straight above or
below it. A dashed line shows what it's lined up with. The grid's magnet button snaps points to the
grid.

![Shift-dragging an end point level with the path's start](images/04-shift-drag.png)

## 4. Curve the path

Click **+ Control point** in the inspector, press `A`, or right-click the path. Drag control points
to bend the path. `S` removes the last control point.

In team 27248's primary auto, a straight path from Flower 1 Staging to Flower 2 runs into the Blue
HIVE (with obstacles on, the red stretch shows where):

![A straight path clipping the Blue HIVE](images/05-straight.png)

One control point to the right bends it around the HIVE:

![The same path curved with one control point, clear of the HIVE](images/05-control-point.png)

## 5. Set the heading

Under **Heading**, pick how the robot turns along the path:

- **Constant** holds one heading.
- **Linear** turns from one heading to another.
- **Tangential** faces along the path. **Reverse** drives it backward.
- **Piecewise** sets different headings for different parts of the path.

![The path inspector with points and heading](images/06-heading.png)

**Wait after the path** adds a pause before the next path starts.

## 6. Save locations you use again

Click the bookmark beside the end point to save it under a name. Other paths can then end there
from the **End at a saved location** dropdown.

![Naming a saved location](images/07-save-location.png)

The ⋮ menu beside **Saved locations** shares them between projects:

- **Save all in this browser**, then **Add from this browser…** in another project.
- **Export saved locations** and **Import saved locations…** to pass them around the team.
  Importing a project file adds its saved locations. **File > Import saved locations…** does the
  same.

![The saved locations menu](images/08-location-menu.png)

## 7. Check for collisions

Click the eye beside **Obstacles** to turn obstacles on. Red marks on the field and the timeline
show where the robot, plus its safety margin, hits an obstacle or the wall. A red number beside a
path counts its collisions. Hover the number or a red mark to see what it hits. Below is the straight path from step 4.

![The straight path hitting the Blue HIVE, marked in red](images/09-collision.png)

If a path is meant to touch something, such as parking against a wall, turn off **Check for
collisions** for that path or group. The safety margin still applies to every other path.

![The Check for collisions switch](images/10-check-collisions.png)

**+** beside Obstacles adds an obstacle. Drag its corners to shape it.

## 8. Use the grid and coordinates

The field starts with a 6" grid and coordinate labels. The grid button (`G`) steps to 12", then
off, then 1", 3" and 6" again. Snapping starts off; the magnet button below the grid button snaps
dragged points to the grid. The **#** button labels the X axis along the bottom wall and the Y
axis along the left wall, in inches from the bottom-left corner. Labels follow the grid lines and skip some when the grid is too fine to read.
The ruler (`R`) and protractor measure on the field.

![The 6 inch grid with coordinate labels](images/11-grid.png)

## 9. Play it back

Press **Play** or `Space`. Drag along the timeline to scrub, and press `Home` to go back to the
start. The robot moves at the speeds set under **Motion**.

![Playback partway through the route](images/12-playback.png)

To share the run, use **Export > Export animation as GIF**. It plays the whole route once and
downloads it as a GIF, like this one of team 27248's primary auto:

![Team 27248's primary auto, exported as a GIF](images/primary-auto.gif)

## 10. Group and disable paths

- Select several paths in Layers (`Ctrl`-click or `Shift`-click) and press `Ctrl+G` to group them.
  `Ctrl+Shift+G` ungroups.
- Drag paths in Layers to reorder them.
- The power button beside a path turns it off without deleting it. Playback, collision checks and
  export skip it, and the next path starts where the last enabled one ends.

## 11. Save and export

**File** saves the project as a `.pp.json` file, in the browser or on your computer.
**Duplicate mirrored…** makes the other alliance's version. **Import saved locations…** adds the
saved locations from a `.locations.json` or project file.

![The File menu](images/13-file-menu.png)

**Export** writes Java or Kotlin code for Pedro Pathing, a points array, the project file, an image
of the field, or a GIF of the route.

![The Export menu](images/14-export.png)

**Export field as image…** saves a PNG of the field with your paths. On fields that come in
light and dark versions, such as BioBuzz, pick the background first. Fields with only one image,
such as DECODE, don't show the choice.

![Exporting the field as an image, with a light background](images/15-export-image.png)

Files from this build open in the main Pedro Pathing Visualizer, but it drops the features in
[changes.md](changes.md) when it saves them.

## 12. Compare autos with overlays

**Overlays** in Layers lists the projects saved in this browser. Tick up to four to show them on the
field together, each with its own robot, in place of the open project. Playback runs them all at
once, so you can check that your auto and your partner's stay out of each other's way.

Each overlay gets a number and a color. The same number is drawn on its robot, on the field and in
an exported GIF. Drag the overlays in the list to change the order.

![The primary and secondary autos as overlays 1 and 2](images/16-overlays.png)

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
