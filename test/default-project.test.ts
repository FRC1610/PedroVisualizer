import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../src/config/defaults";
import { createDefaultProject } from "../src/io/project";
import { findCollisions } from "../src/model/collision";
import { calculatePathTime } from "../src/utils/timeCalculator";
import { DEFAULT_ROBOT } from "./support/fixtures";

describe("the default project", () => {
  const doc = createDefaultProject(DEFAULT_ROBOT, DEFAULT_SETTINGS.fieldMap);

  it("starts an 18 in robot at (58.75, 9), curving to (9.75, 94.75)", () => {
    expect(DEFAULT_ROBOT.rLength).toBe(18);
    expect(DEFAULT_ROBOT.rWidth).toBe(18);
    expect(doc.startPoint).toMatchObject({ x: 58.75, y: 9 });
    expect(doc.lines[0]).toMatchObject({
      endPoint: { x: 9.75, y: 94.75 },
      controlPoints: [{ x: 10, y: 46.75 }],
    });
  });

  it("doesn't hit the wall or a field element, safety margin included", () => {
    const { timeline } = calculatePathTime(
      doc.startPoint,
      doc.lines,
      { ...DEFAULT_SETTINGS, ...doc.robot },
      doc.sequence,
    );
    expect(findCollisions(doc, timeline)).toEqual([]);
  });
});
