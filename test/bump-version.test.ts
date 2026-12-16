import { describe, expect, it } from "vitest";
import {
  compareVersions,
  nextVersion,
  withVersion,
} from "../scripts/bump-version";

describe("nextVersion", () => {
  it("steps the last number past main's", () => {
    expect(nextVersion("27248.2026.2", "27248.2026.2")).toBe("27248.2026.3");
  });

  it("leaves a version that is already ahead", () => {
    expect(nextVersion("27248.2026.3", "27248.2026.2")).toBeNull();
    expect(nextVersion("27248.2027.1", "27248.2026.9")).toBeNull();
  });

  it("catches up when main has moved past the pull request", () => {
    // Another PR merged as .3 while this one also had .3.
    expect(nextVersion("27248.2026.3", "27248.2026.3")).toBe("27248.2026.4");
    expect(nextVersion("27248.2026.3", "27248.2026.5")).toBe("27248.2026.6");
  });

  it("compares numbers, not text", () => {
    expect(compareVersions("27248.2026.10", "27248.2026.9")).toBeGreaterThan(0);
    expect(nextVersion("27248.2026.9", "27248.2026.10")).toBe("27248.2026.11");
  });

  it("refuses something that isn't a version", () => {
    expect(() => nextVersion("abc", "27248.2026.2")).toThrow();
  });
});

describe("withVersion", () => {
  it("changes only the version line", () => {
    const text =
      '{\n  "name": "x",\n  "version": "27248.2026.2",\n  "private": true\n}\n';
    expect(withVersion(text, "27248.2026.3")).toBe(
      text.replace("27248.2026.2", "27248.2026.3"),
    );
  });
});
