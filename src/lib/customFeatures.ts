import type { ProjectDoc } from "../io";
import { drivenPaths } from "../utils/pathTraversal";

/**
 * Warning for a project leaving this build as a file, when it uses features
 * the main Pedro Pathing Visualizer doesn't have. Null when it uses none.
 */
export function upstreamLossWarning(doc: ProjectDoc): string | null {
  const hasLocations = doc.savedLocations.length > 0;
  // drivenPaths returns the same array when nothing is disabled.
  const hasDisabled = drivenPaths(doc.lines) !== doc.lines;
  if (!hasLocations && !hasDisabled) return null;

  const where = "In the main Pedro Pathing Visualizer";
  if (hasDisabled && hasLocations) {
    return `${where}, this file's disabled paths are driven, and saving it there deletes its saved locations.`;
  }
  return hasDisabled
    ? `${where}, this file's disabled paths are driven.`
    : `${where}, saving this file deletes its saved locations.`;
}
