import type { Collision, Obstacle } from "../model/collision";
import type { Shape } from "../types";

/** What the robot hit, named as the Obstacles list names it. */
export function obstacleName(obstacle: Obstacle, shapes: Shape[]): string {
  if (obstacle.kind === "wall") return "the field wall";
  const index = shapes.findIndex((shape) => shape.id === obstacle.shapeId);
  if (index < 0) return "an obstacle";
  return shapes[index].name || `Obstacle ${index + 1}`;
}

/** "Hits Red GOAL", or "Hits Red GOAL and the field wall" for several. */
export function collisionSummary(
  collisions: Collision[],
  shapes: Shape[],
): string {
  const names = [
    ...new Set(
      collisions.map((collision) => obstacleName(collision.obstacle, shapes)),
    ),
  ];
  if (names.length === 0) return "";
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `Hits ${list}`;
}
