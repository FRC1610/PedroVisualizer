import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHANGELOG, malformedHeadings, parseChangelog } from "../src/changelog";
import packageJson from "../package.json";

describe("parseChangelog", () => {
  it("reads releases and their bullets", () => {
    const text = [
      "# Changelog",
      "Intro text.",
      "## 1.2 (2026-01-02)",
      "- First",
      "  continued",
      "* Second",
      "## 1.1 (2026-01-01)",
      "- Old",
    ].join("\n");
    expect(parseChangelog(text)).toEqual([
      {
        version: "1.2",
        date: "2026-01-02",
        changes: ["First continued", "Second"],
      },
      { version: "1.1", date: "2026-01-01", changes: ["Old"] },
    ]);
  });

  it("handles Windows line endings", () => {
    expect(parseChangelog("## 1 (2026-01-01)\r\n- A\r\n")[0].changes).toEqual([
      "A",
    ]);
  });

  it("lists headings it can't read", () => {
    expect(malformedHeadings("## 1.0 2026-01-01\n## 1.1 (2026-01-02)")).toEqual(
      ["## 1.0 2026-01-01"],
    );
  });
});

describe("CHANGELOG.md", () => {
  const text = readFileSync(
    new URL("../CHANGELOG.md", import.meta.url),
    "utf8",
  );

  it("has no misspelled release headings", () => {
    expect(malformedHeadings(text)).toEqual([]);
  });

  it("gives every release at least one change", () => {
    for (const release of CHANGELOG)
      expect(release.changes, release.version).not.toHaveLength(0);
  });

  it("lists the version in package.json first", () => {
    expect(CHANGELOG[0]?.version).toBe(packageJson.version);
  });
});
