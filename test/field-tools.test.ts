import { describe, expect, it } from "vitest";
import { DEFAULT_ROBOT } from "./support/fixtures";
import type { ProjectDoc } from "../src/io";
import { alignWith, previousPointOf } from "../src/model/commands";
import {
  labelPositions,
  labelSpacing,
} from "../src/lib/components/mathtools/gridLines";
import { collisionSummary } from "../src/view/collisionLabels";
import type { Collision } from "../src/model/collision";
import type { AtomicPath, Shape } from "../src/types";

const path = (
  id: string,
  end: { x: number; y: number },
  controlPoints: { x: number; y: number }[] = [],
  disabled = false,
): AtomicPath => ({
  kind: "atomic",
  id,
  color: "#000",
  endPoint: end,
  controlPoints,
  heading: { type: "tangential", reverse: false },
  ...(disabled ? { disabled: true } : {}),
});

const doc = (lines: AtomicPath[], shapes: Shape[] = []): ProjectDoc => ({
  startPoint: { x: 10, y: 10, headingDeg: 0 },
  lines,
  shapes,
  sequence: [],
  fieldPoints: [],
  savedLocations: [],
  robot: DEFAULT_ROBOT,
  activePaths: [],
});

describe("previousPointOf", () => {
  const project = doc([
    path("a", { x: 40, y: 10 }),
    path("b", { x: 80, y: 50 }, [
      { x: 50, y: 20 },
      { x: 70, y: 30 },
    ]),
  ]);

  it("is where the path starts for the end of a path without control points", () => {
    expect(
      previousPointOf(project, { kind: "path", lineId: "a", index: 0 }),
    ).toEqual({ x: 10, y: 10, headingDeg: 0 });
  });

  it("is the last control point for an end point", () => {
    expect(
      previousPointOf(project, { kind: "path", lineId: "b", index: 0 }),
    ).toEqual({ x: 70, y: 30 });
  });

  it("is the control point before, or the path's start for the first", () => {
    expect(
      previousPointOf(project, { kind: "path", lineId: "b", index: 2 }),
    ).toEqual({ x: 50, y: 20 });
    expect(
      previousPointOf(project, { kind: "path", lineId: "b", index: 1 }),
    ).toEqual({ x: 40, y: 10 });
  });

  it("skips a disabled path when finding where the next one starts", () => {
    const withDisabled = doc([
      path("a", { x: 40, y: 10 }, [], true),
      path("b", { x: 80, y: 50 }),
    ]);
    expect(
      previousPointOf(withDisabled, { kind: "path", lineId: "b", index: 0 }),
    ).toMatchObject({ x: 10, y: 10 });
  });

  it("is the vertex before for obstacles, wrapping round", () => {
    const shape: Shape = {
      id: "s",
      color: "#000",
      fillColor: "#000",
      vertices: [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 5 },
      ],
    };
    const withShape = doc([path("a", { x: 1, y: 1 })], [shape]);
    expect(
      previousPointOf(withShape, { kind: "vertex", shapeId: "s", index: 0 }),
    ).toEqual({ x: 5, y: 5 });
  });

  it("has none for the start pose", () => {
    expect(previousPointOf(project, { kind: "start" })).toBeNull();
  });
});

describe("alignWith", () => {
  const anchor = { x: 10, y: 10 };
  it("levels a point that moved mostly sideways", () => {
    expect(alignWith({ x: 40, y: 13 }, anchor)).toEqual({ x: 40, y: 10 });
  });
  it("puts a point that moved mostly up or down straight above or below", () => {
    expect(alignWith({ x: 12, y: 50 }, anchor)).toEqual({ x: 10, y: 50 });
  });
});

describe("coordinate labels", () => {
  it("label a coarse grid on every line", () => {
    expect(labelSpacing(12, 5, 38)).toBe(12);
  });

  it("thin a 1 in grid out to readable, seam-aligned steps", () => {
    // 3.5 px per inch: 12 in is the first step 38 px apart.
    expect(labelSpacing(1, 3.5, 38)).toBe(12);
    // A large field fits labels every 6 in.
    expect(labelSpacing(1, 7, 38)).toBe(6);
  });

  it("stay on the grid's own lines", () => {
    // A 6 in grid never gets labels 2 or 3 in apart.
    expect(labelSpacing(6, 50, 38)).toBe(6);
  });

  it("leave out the walls", () => {
    const positions = labelPositions(24);
    expect(positions[0]).toBeGreaterThan(0);
    expect(positions.at(-1)).toBeLessThan(141.5);
  });
});

describe("collisionSummary", () => {
  const shapes: Shape[] = [
    { id: "goal", name: "Red GOAL", vertices: [], color: "", fillColor: "" },
    { id: "plain", vertices: [], color: "", fillColor: "" },
  ];
  const hit = (obstacle: Collision["obstacle"]): Collision => ({
    lineId: "a",
    obstacle,
    start: 0,
    end: 1,
    firstContact: { x: 0, y: 0, heading: 0 },
  });

  it("names obstacles as the Obstacles list does", () => {
    expect(
      collisionSummary(
        [
          hit({ kind: "shape", shapeId: "goal" }),
          hit({ kind: "shape", shapeId: "plain" }),
          hit({ kind: "wall" }),
          hit({ kind: "shape", shapeId: "goal" }),
        ],
        shapes,
      ),
    ).toBe("Hits Red GOAL, Obstacle 2 and the field wall");
  });
});
