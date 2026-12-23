import { addSavedLocation, removeSavedLocation } from "../model/commands";
import type { ProjectStore } from "../state/project.svelte";
import type { BasePoint, SavedLocation } from "../types";
import { makeLocationId } from "../utils/ids";
import { promptDialog } from "./dialog";
import { showToast } from "./toast";

/** Ask for a name, then save `point` as a location in the project. */
export async function saveLocationAs(
  project: ProjectStore,
  point: BasePoint,
  suggestedName: string,
) {
  const { x, y } = point;
  const names = new Set(
    project.doc.savedLocations.map((location) => location.name),
  );
  const name = await promptDialog({
    title: "Save location",
    message: `Save (${x.toFixed(2)}, ${y.toFixed(2)}) to reuse as the end of other paths.`,
    value: suggestedName,
    confirmLabel: "Save",
    validate: (value) =>
      !value.trim()
        ? "Enter a name."
        : names.has(value.trim())
          ? "A saved location already has this name."
          : null,
  });
  if (!name) return;
  project.apply(addSavedLocation({ id: makeLocationId(), name, x, y }));
  showToast(`Saved "${name}"`, "success");
}

/** Forget a saved location. Paths that end there stay where they are. */
export function unsaveLocation(project: ProjectStore, location: SavedLocation) {
  project.apply(removeSavedLocation(location.id));
  showToast(`Deleted "${location.name}"`);
}
