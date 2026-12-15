import { describe, expect, it } from "vitest";
import { createDefaultProject } from "../src/io";
import { upstreamLossWarning } from "../src/lib/customFeatures";
import { DEFAULT_ROBOT } from "./support/fixtures";

const plain = createDefaultProject(DEFAULT_ROBOT, "decode.webp");
const location = { id: "loc", name: "Basket", x: 10, y: 20 };
const withDisabled = {
  ...plain,
  lines: plain.lines.map((line, i) =>
    i === 0 ? { ...line, disabled: true } : line,
  ),
};

describe("warning before a file goes to the main visualizer", () => {
  it("says nothing for a project without custom features", () => {
    expect(upstreamLossWarning(plain)).toBeNull();
  });

  it("names saved locations", () => {
    expect(upstreamLossWarning({ ...plain, savedLocations: [location] })).toBe(
      "In the main Pedro Pathing Visualizer, saving this file deletes its saved locations.",
    );
  });

  it("names disabled paths", () => {
    expect(upstreamLossWarning(withDisabled)).toBe(
      "In the main Pedro Pathing Visualizer, this file's disabled paths are driven.",
    );
  });

  it("names both", () => {
    expect(
      upstreamLossWarning({ ...withDisabled, savedLocations: [location] }),
    ).toBe(
      "In the main Pedro Pathing Visualizer, this file's disabled paths are driven, and saving it there deletes its saved locations.",
    );
  });
});
