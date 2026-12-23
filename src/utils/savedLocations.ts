import type { BasePoint, Path, SavedLocation } from "../types";
import { flattenToAtomicSegments } from "./pathTraversal";

/**
 * Saved locations by name, ignoring case and with numbers in order ("Spot 2"
 * before "Spot 10"), for listing them. The project keeps its saved order.
 */
export function sortLocationsByName<T extends Pick<SavedLocation, "name">>(
  locations: T[],
): T[] {
  return locations.toSorted((a, b) =>
    a.name.localeCompare(b.name, undefined, {
      numeric: true,
      sensitivity: "base",
    }),
  );
}

/** Inputs show two decimals, so closer than that reads as the same place. */
const samePlace = (a: BasePoint, b: BasePoint) =>
  Math.abs(a.x - b.x) < 0.005 && Math.abs(a.y - b.y) < 0.005;

/** The saved location at `point`, if any. */
export const findLocationAt = (locations: SavedLocation[], point: BasePoint) =>
  locations.find((location) => samePlace(location, point));

/** The name offered when saving a path's end point. */
export const endLocationName = (name: string | undefined, number: number) =>
  `${name || `Path ${number}`} end`;

export interface EndPointMark {
  x: number;
  y: number;
  /** Offered as the name when the point is saved. */
  suggestedName: string;
  /** Every path that ends here is disabled. */
  disabled: boolean;
}

/** Where the paths end, listing a place once when several paths end there. */
export function endPointMarks(
  routes: { startPoint: BasePoint; lines: Path[] }[],
): EndPointMark[] {
  const marks: EndPointMark[] = [];
  for (const { startPoint, lines } of routes) {
    const segments = flattenToAtomicSegments(startPoint, lines, {
      includeDisabled: true,
    });
    segments.forEach(({ line, disabled }, index) => {
      const { x, y } = line.endPoint;
      const existing = marks.find((mark) => samePlace(mark, line.endPoint));
      if (existing) existing.disabled &&= disabled;
      else
        marks.push({
          x,
          y,
          suggestedName: endLocationName(line.name, index + 1),
          disabled,
        });
    });
  }
  return marks;
}

/** A point as "(9.75, 94.75)": two decimals at most, without trailing zeros. */
export const formatPoint = ({ x, y }: BasePoint) =>
  `(${Number(x.toFixed(2))}, ${Number(y.toFixed(2))})`;
