import type { BasePoint } from "../types";

export interface LabelBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Clear of the point's own marker, so it can still be dragged. */
const GAP = 12;
/** Room kept around the other points on the field. */
const POINT_RADIUS = 8;

const overlaps = (a: LabelBox, b: LabelBox) =>
  a.left < b.left + b.width &&
  b.left < a.left + a.width &&
  a.top < b.top + b.height &&
  b.top < a.top + a.height;

/**
 * Where to draw each point's label, in pixels. Each goes beside its point,
 * toward the middle of the field if it can, or else above, below or at a
 * corner: the first spot that covers no point or earlier label and stays on
 * the field. With no clear spot, the one that covers the least things wins.
 */
export function placeLabels(
  labels: { point: BasePoint; width: number }[],
  height: number,
  avoid: BasePoint[],
  fieldSize: number,
): LabelBox[] {
  const points = avoid.map((point) => ({
    left: point.x - POINT_RADIUS,
    top: point.y - POINT_RADIUS,
    width: POINT_RADIUS * 2,
    height: POINT_RADIUS * 2,
  }));
  const placed: LabelBox[] = [];
  for (const { point, width } of labels) {
    const right = point.x + GAP;
    const left = point.x - GAP - width;
    const sides = point.x > fieldSize / 2 ? [left, right] : [right, left];
    const level = point.y - height / 2;
    const above = point.y - GAP - height;
    const below = point.y + GAP;
    const spots = [
      [sides[0], level],
      [sides[1], level],
      [point.x - width / 2, above],
      [point.x - width / 2, below],
      [sides[0], above],
      [sides[0], below],
      [sides[1], above],
      [sides[1], below],
    ].map(([x, y]) => ({ left: x, top: y, width, height }));

    let best = spots[0];
    let fewest = Infinity;
    for (const spot of spots) {
      const offField =
        spot.left < 0 ||
        spot.top < 0 ||
        spot.left + width > fieldSize ||
        spot.top + height > fieldSize;
      const covered =
        [...points, ...placed].filter((box) => overlaps(spot, box)).length +
        // Worse than covering something: part of it can't be read at all.
        (offField ? 1000 : 0);
      if (covered < fewest) {
        fewest = covered;
        best = spot;
      }
      if (covered === 0) break;
    }
    placed.push(best);
  }
  return placed;
}
