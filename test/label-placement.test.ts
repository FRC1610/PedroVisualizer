import { describe, expect, it } from "vitest";
import { placeLabels } from "../src/view/labelPlacement";

const place = (points: { x: number; y: number }[]) =>
  placeLabels(
    points.map((point) => ({ point, width: 90 })),
    20,
    points,
    600,
  );

describe("placeLabels", () => {
  it("puts a label beside its point, toward the middle", () => {
    expect(place([{ x: 100, y: 300 }])[0]).toMatchObject({
      left: 112,
      top: 290,
    });
    expect(place([{ x: 500, y: 300 }])[0]).toMatchObject({
      left: 398,
      top: 290,
    });
  });

  it("keeps close labels off each other and off every point", () => {
    // Like the primary auto's Flower 1 staging and intake points.
    const points = [
      { x: 490, y: 200 },
      { x: 535, y: 200 },
      { x: 490, y: 245 },
    ];
    const boxes = place(points);
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1)) {
        const apart =
          a.left + a.width <= b.left ||
          b.left + b.width <= a.left ||
          a.top + a.height <= b.top ||
          b.top + b.height <= a.top;
        expect(apart).toBe(true);
      }
      for (const { x, y } of points) {
        const inside =
          x > a.left &&
          x < a.left + a.width &&
          y > a.top &&
          y < a.top + a.height;
        expect(inside).toBe(false);
      }
    });
  });

  it("stays on the field in the corners", () => {
    for (const x of [0, 600])
      for (const y of [0, 600]) {
        const [box] = place([{ x, y }]);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.left + box.width).toBeLessThanOrEqual(600);
        expect(box.top + box.height).toBeLessThanOrEqual(600);
      }
  });
});
