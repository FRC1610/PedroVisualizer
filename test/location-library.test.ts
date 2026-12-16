import { describe, expect, it } from "vitest";
import type { SavedLocation } from "../src/types";
import {
  LIBRARY_STORAGE_KEY,
  mergeLocations,
  parseLocations,
  readLibrary,
  saveToLibrary,
  serializeLocations,
  writeLibrary,
} from "../src/utils/locationLibrary";

const saved = (name: string, x: number, y: number): SavedLocation => ({
  id: `id-${name}`,
  name,
  x,
  y,
});

describe("parseLocations", () => {
  it("reads back a file it wrote, without ids", () => {
    const text = serializeLocations([saved("Basket", 10, 20)]);
    expect(parseLocations(text)).toEqual([{ name: "Basket", x: 10, y: 20 }]);
  });

  it("reads the saved locations out of a project file", () => {
    const project = JSON.stringify({
      version: "2.0.0",
      lines: [],
      savedLocations: [{ id: "a", name: "Park", x: 5, y: 6 }],
    });
    expect(parseLocations(project)).toEqual([{ name: "Park", x: 5, y: 6 }]);
  });

  it("reads a bare list and drops entries without coordinates", () => {
    const text = JSON.stringify([
      { name: "Good", x: 1, y: 2 },
      { name: "No y", x: 1 },
    ]);
    expect(parseLocations(text)).toEqual([{ name: "Good", x: 1, y: 2 }]);
  });

  it("returns null for text with no locations", () => {
    expect(parseLocations("not json")).toBeNull();
    expect(parseLocations(JSON.stringify({ lines: [] }))).toBeNull();
    expect(parseLocations(JSON.stringify({ savedLocations: [] }))).toBeNull();
  });
});

describe("mergeLocations", () => {
  it("adds new names and skips ones already saved at the same place", () => {
    const result = mergeLocations(
      [saved("Basket", 10, 20)],
      [
        { name: "Basket", x: 10, y: 20 },
        { name: "Park", x: 5, y: 6 },
      ],
    );
    expect(result.added).toEqual(["Park"]);
    expect(result.skipped).toBe(1);
    expect(result.locations.map((l) => l.name)).toEqual(["Basket", "Park"]);
  });

  it("numbers a name that is taken by another place", () => {
    const result = mergeLocations(
      [saved("Basket", 10, 20), saved("Basket (2)", 0, 0)],
      [{ name: "Basket", x: 30, y: 40 }],
    );
    expect(result.added).toEqual(["Basket (3)"]);
    expect(result.locations.at(-1)).toMatchObject({ x: 30, y: 40 });
  });

  it("gives every added location its own id", () => {
    const { locations } = mergeLocations(
      [],
      [
        { name: "A", x: 1, y: 1 },
        { name: "B", x: 2, y: 2 },
      ],
    );
    expect(new Set(locations.map((l) => l.id)).size).toBe(2);
  });
});

describe("browser library", () => {
  const memory = () => {
    const items = new Map<string, string>();
    return {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      items,
    };
  };

  it("saves, updates by name, and reads back", () => {
    const storage = memory();
    const first = saveToLibrary([], [saved("Basket", 10, 20)]);
    expect(first).toMatchObject({ added: 1, updated: 0 });
    writeLibrary(first.library, storage);

    const second = saveToLibrary(readLibrary(storage), [
      saved("Basket", 11, 20),
      saved("Park", 5, 6),
    ]);
    expect(second).toMatchObject({ added: 1, updated: 1 });
    writeLibrary(second.library, storage);

    expect(readLibrary(storage)).toEqual([
      { name: "Basket", x: 11, y: 20 },
      { name: "Park", x: 5, y: 6 },
    ]);
    expect(storage.items.has(LIBRARY_STORAGE_KEY)).toBe(true);
  });

  it("reads an empty or broken library as empty", () => {
    const storage = memory();
    expect(readLibrary(storage)).toEqual([]);
    storage.setItem(LIBRARY_STORAGE_KEY, "{broken");
    expect(readLibrary(storage)).toEqual([]);
  });
});
