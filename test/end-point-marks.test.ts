import { describe, expect, it } from "vitest";
import type { Path } from "../src/types";
import {
  endPointMarks,
  findLocationAt,
  formatPoint,
} from "../src/utils/savedLocations";

const path = (id: string, x: number, y: number, more: object = {}) =>
  ({
    kind: "atomic",
    id,
    name: "",
    color: "#fff",
    endPoint: { x, y },
    controlPoints: [],
    heading: { type: "tangential", reverse: false },
    ...more,
  }) as unknown as Path;
const startPoint = { x: 0, y: 0 };

describe("end point marks", () => {
  it("name each point after its path, or its number", () => {
    const lines = [path("a", 10, 20, { name: "Score" }), path("b", 30, 40)];
    expect(endPointMarks([{ startPoint, lines }])).toEqual([
      { x: 10, y: 20, suggestedName: "Score end", disabled: false },
      { x: 30, y: 40, suggestedName: "Path 2 end", disabled: false },
    ]);
  });

  it("list a shared end once, dimmed only if every path there is disabled", () => {
    const off = path("a", 10, 20, { disabled: true });
    const marks = (lines: Path[]) => endPointMarks([{ startPoint, lines }]);
    expect(marks([off, path("b", 10, 20)])).toMatchObject([
      { disabled: false },
    ]);
    expect(marks([off, { ...off, id: "b" } as Path])).toMatchObject([
      { disabled: true },
    ]);
  });
});

it("formatPoint drops trailing zeros", () => {
  expect(formatPoint({ x: 9.75, y: 94.5 })).toBe("(9.75, 94.5)");
  expect(formatPoint({ x: 10, y: 1 / 3 })).toBe("(10, 0.33)");
});

it("findLocationAt matches to two decimals", () => {
  const spot = { id: "s", name: "Spot", x: 10, y: 20 };
  expect(findLocationAt([spot], { x: 10.004, y: 20 })).toBe(spot);
  expect(findLocationAt([spot], { x: 10.01, y: 20 })).toBeUndefined();
});
