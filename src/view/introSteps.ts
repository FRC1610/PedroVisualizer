import type { EditorState } from "../state/editor.svelte";
import type { ProjectStore } from "../state/project.svelte";
import { atomicSegments } from "../utils/pathTraversal";

/** Elements outlined together by one ring. */
export type TargetGroup = () => Element[];

export interface IntroStep {
  title: string;
  body: string;
  /** Selects what the step talks about, so the inspector shows it. */
  prepare?: (editor: EditorState, project: ProjectStore) => void;
  /** Each group gets one ring around all of its elements. */
  targets: TargetGroup[];
}

const all =
  (...selectors: string[]): TargetGroup =>
  () =>
    selectors.flatMap((selector) => [...document.querySelectorAll(selector)]);

/** The labelled X/Y boxes for an input's accessible name, e.g. "End". */
const coordinateBoxes =
  (name: string): TargetGroup =>
  () =>
    ["X", "Y"]
      .map((axis) =>
        document
          .querySelector(`input[aria-label="${name} ${axis}"]`)
          ?.closest("label"),
      )
      .filter((box): box is HTMLLabelElement => Boolean(box));

const buttonNamed =
  (name: string | RegExp): TargetGroup =>
  () =>
    [...document.querySelectorAll("button")].filter((button) => {
      const text =
        button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "";
      return typeof name === "string" ? text === name : name.test(text);
    });

const firstPathId = (project: ProjectStore) =>
  atomicSegments(project.doc.lines)[0]?.id;

/** The Introduction's steps, in order. */
export const INTRO_STEPS: IntroStep[] = [
  {
    title: "Your first path",
    body: "Every new project starts with one path, from the robot's starting spot to an end point on the left side of the field. Each path you add starts where the last one ends.",
    prepare: (editor, project) => {
      const id = firstPathId(project);
      if (id) editor.select([id]);
    },
    targets: [all("#line-1", "#point-0-0", "#point-1-0")],
  },
  {
    title: "Change the starting point",
    body: "Drag the robot on the field, or type its X and Y under Start in the Project inspector. Click an empty part of the field to come back to these boxes.",
    prepare: (editor) => editor.clearSelection(),
    targets: [all('img[alt="Robot"]'), coordinateBoxes("Start")],
  },
  {
    title: "Set the end point",
    body: "Drag the end point, or type its X and Y. Hover over a box for arrows that move it a quarter inch.",
    prepare: (editor, project) => {
      const id = firstPathId(project);
      if (id) editor.selectPoint(id, 0);
    },
    targets: [all("#point-1-0"), coordinateBoxes("End")],
  },
  {
    title: "Bend it with a control point",
    body: "A control point pulls the path into a curve. Drag it, or type its X and Y. Click + Control point to add another; a path without one is straight.",
    prepare: (editor, project) => {
      const id = firstPathId(project);
      if (id) editor.selectPoint(id, 1);
    },
    targets: [
      all("#point-1-1"),
      coordinateBoxes("CP1"),
      buttonNamed(/Control point$/),
    ],
  },
  {
    title: "Add another path",
    body: "Click + in the toolbar or in Layers, press W, or double-click the field. The new path starts at the last end point.",
    targets: [buttonNamed("Add path (W)"), buttonNamed("Add path")],
  },
  {
    title: "Export your auto",
    body: "Export writes Java or Kotlin code for Pedro Pathing, the project file, an image of the field, or a GIF of the route. Find this tour again in the Help menu.",
    targets: [buttonNamed("Export")],
  },
];
