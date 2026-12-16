/**
 * The releases listed in CHANGELOG.md, shown in the first-run window. Vite
 * bundles the file as text, so an edit to it shows on the next build.
 */
import changelogText from "../CHANGELOG.md?raw";

export interface Release {
  version: string;
  date: string;
  changes: string[];
}

const HEADING = /^##\s+(\S+)\s+\((\d{4}-\d{2}-\d{2})\)\s*$/;
const BULLET = /^[-*]\s+(.*)$/;

/**
 * Reads `## version (YYYY-MM-DD)` headings and the `-` bullets under them.
 * A bullet's indented lines join onto it. Anything else is ignored.
 */
export function parseChangelog(text: string): Release[] {
  const releases: Release[] = [];
  let current: Release | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      const match = HEADING.exec(line);
      current = match
        ? { version: match[1], date: match[2], changes: [] }
        : null;
      if (current) releases.push(current);
      continue;
    }
    if (!current || line === "") continue;
    const bullet = BULLET.exec(line);
    if (bullet) current.changes.push(bullet[1]);
    else if (/^\s/.test(raw) && current.changes.length > 0)
      current.changes[current.changes.length - 1] += ` ${line}`;
  }
  return releases;
}

/** `##` headings that aren't in the `## version (YYYY-MM-DD)` form. */
export function malformedHeadings(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("## ") && !HEADING.test(line));
}

export const CHANGELOG: Release[] = parseChangelog(changelogText);
