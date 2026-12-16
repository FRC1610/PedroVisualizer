import type { SavedLocation } from "../types";
import { normalizeSavedLocations } from "./normalize";
import { makeLocationId } from "./ids";

/**
 * Saved locations kept outside any one project: in this browser, or in a file
 * to pass around the team, so a new project can start from them.
 */

export type LibraryLocation = Omit<SavedLocation, "id">;

export const LIBRARY_STORAGE_KEY = "savedLocationLibrary";
/** Marks a locations file, so importing can tell it from other JSON. */
export const LOCATIONS_FILE_FORMAT = "pedro-saved-locations";
export const LOCATIONS_FILE_EXTENSION = ".locations.json";

/** Coordinates closer than this (in) are the same place, as the inspector rounds them. */
const SAME_PLACE = 0.005;

const samePlace = (a: LibraryLocation, b: LibraryLocation) =>
  Math.abs(a.x - b.x) < SAME_PLACE && Math.abs(a.y - b.y) < SAME_PLACE;

const withoutIds = (locations: SavedLocation[]): LibraryLocation[] =>
  locations.map(({ name, x, y }) => ({ name, x, y }));

/**
 * The locations in a file's text. Takes a locations file, a project file
 * (its `savedLocations`), or a bare list. Null when there are none to read.
 */
export function parseLocations(text: string): LibraryLocation[] | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const list = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as Record<string, unknown>).locations ??
        (data as Record<string, unknown>).savedLocations)
      : undefined;
  if (!Array.isArray(list)) return null;
  const locations = withoutIds(normalizeSavedLocations(list));
  return locations.length ? locations : null;
}

/** A locations file's text. */
export function serializeLocations(locations: SavedLocation[]): string {
  return JSON.stringify(
    {
      format: LOCATIONS_FILE_FORMAT,
      version: 1,
      locations: withoutIds(locations),
    },
    null,
    2,
  );
}

export interface MergeResult {
  locations: SavedLocation[];
  /** Names as added, after any renaming. */
  added: string[];
  /** Already there under the same name and place. */
  skipped: number;
}

/**
 * `incoming` added to `existing`. One already saved with the same name and
 * place is skipped; a name taken by another place gets a number, so neither
 * location is lost.
 */
export function mergeLocations(
  existing: SavedLocation[],
  incoming: LibraryLocation[],
): MergeResult {
  const locations = [...existing];
  const added: string[] = [];
  let skipped = 0;
  for (const location of incoming) {
    const named = locations.find((entry) => entry.name === location.name);
    if (named && samePlace(named, location)) {
      skipped++;
      continue;
    }
    const name = named ? freeName(location.name, locations) : location.name;
    locations.push({
      id: makeLocationId(),
      name,
      x: location.x,
      y: location.y,
    });
    added.push(name);
  }
  return { locations, added, skipped };
}

/** "Name (2)", or the next number free. */
function freeName(name: string, taken: LibraryLocation[]): string {
  const names = new Set(taken.map((entry) => entry.name));
  let n = 2;
  while (names.has(`${name} (${n})`)) n++;
  return `${name} (${n})`;
}

/** The locations saved in this browser. */
export function readLibrary(
  storage: Pick<Storage, "getItem"> = localStorage,
): LibraryLocation[] {
  try {
    const raw = storage.getItem(LIBRARY_STORAGE_KEY);
    return (raw && parseLocations(raw)) || [];
  } catch {
    return [];
  }
}

export function writeLibrary(
  locations: LibraryLocation[],
  storage: Pick<Storage, "setItem"> = localStorage,
): void {
  storage.setItem(
    LIBRARY_STORAGE_KEY,
    JSON.stringify({ format: LOCATIONS_FILE_FORMAT, version: 1, locations }),
  );
}

/**
 * The browser library with `locations` saved into it. A name already in the
 * library takes the new place, so saving again updates it.
 */
export function saveToLibrary(
  library: LibraryLocation[],
  locations: SavedLocation[],
): { library: LibraryLocation[]; added: number; updated: number } {
  const next = [...library];
  let added = 0;
  let updated = 0;
  for (const { name, x, y } of locations) {
    const index = next.findIndex((entry) => entry.name === name);
    if (index < 0) {
      next.push({ name, x, y });
      added++;
    } else if (!samePlace(next[index], { name, x, y })) {
      next[index] = { name, x, y };
      updated++;
    }
  }
  return { library: next, added, updated };
}
