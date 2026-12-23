/**
 * Keeps a pull request's version one step ahead of main's.
 *
 *   node scripts/bump-version.ts <main's version>
 *
 * Versions look like 27248.2026.3: team, year, release. A minor update, such
 * as a docs-only change, adds a fourth number: 27248.2026.3.1. Mark a pull
 * request as minor by setting a four-part version in package.json by hand.
 *
 * When package.json's version isn't already past main's, it is moved one step
 * past main's and written to package.json:
 *   - a release steps the third number and drops any fourth
 *     (27248.2026.3 or 27248.2026.3.1 -> 27248.2026.4);
 *   - a minor update steps the fourth number, or starts it at 1
 *     (27248.2026.3 -> 27248.2026.3.1, 27248.2026.3.1 -> 27248.2026.3.2).
 * Prints the new version, or nothing when no change is due.
 * Run by .github/workflows/version-bump.yml.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Team, year and release; a fourth number marks a minor update. */
const RELEASE_PARTS = 3;

const parts = (version: string): number[] => {
  const numbers = version.trim().split(".").map(Number);
  if (
    numbers.length < RELEASE_PARTS ||
    numbers.length > RELEASE_PARTS + 1 ||
    numbers.some((n) => !Number.isInteger(n) || n < 0)
  )
    throw new Error(`Not a version: "${version}"`);
  return numbers;
};

/** Negative when `a` comes before `b`, positive after, 0 when equal. */
export function compareVersions(a: string, b: string): number {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const difference = (x[i] ?? 0) - (y[i] ?? 0);
    if (difference) return difference;
  }
  return 0;
}

/** The version a pull request should have, or null when `current` is already ahead of `base`. */
export function nextVersion(current: string, base: string): string | null {
  if (compareVersions(current, base) > 0) return null;
  const minor = parts(current).length > RELEASE_PARTS;
  const baseParts = parts(base);
  const release = baseParts.slice(0, RELEASE_PARTS);
  if (minor) return [...release, (baseParts[RELEASE_PARTS] ?? 0) + 1].join(".");
  release[RELEASE_PARTS - 1]++;
  return release.join(".");
}

/** package.json's text with its version set, everything else as it was. */
export function withVersion(packageJson: string, version: string): string {
  const updated = packageJson.replace(
    /("version"\s*:\s*")[^"]*(")/,
    `$1${version}$2`,
  );
  if (updated === packageJson && !packageJson.includes(`"${version}"`))
    throw new Error("No version field in package.json");
  return updated;
}

function main(base: string | undefined) {
  if (!base) {
    console.error("Usage: node scripts/bump-version.ts <main's version>");
    process.exit(2);
  }
  const path = new URL("../package.json", import.meta.url);
  const text = readFileSync(path, "utf8");
  const current = JSON.parse(text).version as string;
  const next = nextVersion(current, base);
  if (next) {
    writeFileSync(path, withVersion(text, next));
    console.log(next);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv[2]);
