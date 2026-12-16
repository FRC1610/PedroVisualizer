import { FIELD_IMAGE_OVERHANG, FIELD_SIZE } from "../../../config/defaults";

/**
 * Where grid lines `spacing` inches apart cross the field, from 0 to the far
 * wall. Lines are spaced from the tile corner, which sits under the wall, so
 * they land on the seams painted in the field image.
 */
export function gridPositions(spacing: number): number[] {
  const positions = [0];
  const first = Math.ceil(FIELD_IMAGE_OVERHANG / spacing);
  for (let k = first; ; k++) {
    const pos = Number((k * spacing - FIELD_IMAGE_OVERHANG).toFixed(6));
    if (pos >= FIELD_SIZE) break;
    if (pos > 0) positions.push(pos);
  }
  positions.push(FIELD_SIZE);
  return positions;
}

/** Label spacings to try, in inches. Each lands on tile seams. */
const LABEL_SPACINGS = [1, 2, 3, 6, 12, 24, 48];

/**
 * The tightest label spacing, in inches, that is a multiple of the grid and
 * leaves at least `minPixels` between labels.
 */
export function labelSpacing(
  gridSpacing: number,
  pixelsPerInch: number,
  minPixels: number,
): number {
  const fits = LABEL_SPACINGS.filter(
    (spacing) =>
      spacing >= gridSpacing &&
      Number.isInteger(spacing / gridSpacing) &&
      spacing * pixelsPerInch >= minPixels,
  );
  return fits[0] ?? LABEL_SPACINGS[LABEL_SPACINGS.length - 1];
}

/** Labeled positions inside the field, leaving out the walls themselves. */
export function labelPositions(spacing: number): number[] {
  return gridPositions(spacing).filter(
    (position) => position > 0 && position < FIELD_SIZE,
  );
}

/** A coordinate as a label: at most two decimals, no trailing zeros. */
export const formatCoordinate = (inches: number) =>
  String(Number(inches.toFixed(2)));
