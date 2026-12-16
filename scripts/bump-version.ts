/**
 * Keeps a pull request's version one step ahead of main's.
 *
 *   node scripts/bump-version.ts <main's version>
 *
 * Versions look like 27248.2026.3. When package.json's version isn't already
 * past main's, the last number of main's version goes up by one and is written
 * to package.json. Prints the new version, or nothing when no change is due.
 * Run by .github/workflows/version-bump.yml.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const parts = (version: string): number[] => {
  const numbers = version.trim().split(".").map(Number);
  if (numbers.length < 2 || numbers.some((n) => !Number.isInteger(n) || n < 0))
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
  const next = parts(base);
  next[next.length - 1]++;
  return next.join(".");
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
