import { get } from "svelte/store";
import { setSavedLocations } from "../model/commands";
import type { ProjectStore } from "../state/project.svelte";
import { currentFilePath } from "../stores";
import type { SavedLocation } from "../types";
import { downloadJson } from "../utils/download";
import { basename, stripProjectExtension } from "../utils/filename";
import {
  LOCATIONS_FILE_EXTENSION,
  mergeLocations,
  parseLocations,
  readLibrary,
  saveToLibrary,
  serializeLocations,
  writeLibrary,
} from "../utils/locationLibrary";
import { showToast } from "./toast";

/** Moving saved locations between this project, the browser and files. */

const plural = (n: number) => `${n} location${n === 1 ? "" : "s"}`;

/** Ask for a locations file, or a project file, and add its saved locations. */
export function importLocationsFromDisk(project: ProjectStore) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,.pp";
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) void importLocationsFile(project, file);
  };
  input.click();
}

export async function importLocationsFile(project: ProjectStore, file: File) {
  const incoming = parseLocations(await file.text());
  if (!incoming) {
    showToast(`No saved locations found in ${file.name}`, "error");
    return;
  }
  const result = mergeLocations(project.doc.savedLocations, incoming);
  if (result.added.length) {
    project.apply(setSavedLocations(result.locations));
  }
  showToast(
    result.added.length
      ? `Added ${plural(result.added.length)} from ${file.name}`
      : `This project already has every location in ${file.name}`,
    "success",
  );
}

/** Download the project's saved locations, named after the open file. */
export function exportLocations(locations: SavedLocation[]) {
  const stem = stripProjectExtension(basename(get(currentFilePath)));
  downloadJson(
    serializeLocations(locations),
    `${stem || "saved"}${LOCATIONS_FILE_EXTENSION}`,
  );
}

export function saveLocationsInBrowser(locations: SavedLocation[]) {
  const result = saveToLibrary(readLibrary(), locations);
  try {
    writeLibrary(result.library);
  } catch {
    showToast(
      "This browser wouldn't save them. Export a file instead.",
      "error",
    );
    return;
  }
  const changed = result.added + result.updated;
  showToast(
    changed
      ? `Saved ${plural(changed)} in this browser`
      : "This browser already has all of them",
    "success",
  );
}
