import { writable } from "svelte/store";

/** The saved location being edited, by id; the app-level host draws the dialog. */
export const editingLocationId = writable<string | null>(null);

/** Open the dialog that renames or deletes a saved location. */
export function editSavedLocation(id: string) {
  editingLocationId.set(id);
}

/** Whether the dialog that adds locations saved in this browser is open. */
export const libraryDialogOpen = writable(false);

/** Whether the dialog that reads Pedro Pathing tuning results is open. */
export const tuningDialogOpen = writable(false);
