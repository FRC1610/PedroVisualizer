<script lang="ts">
  import { EllipsisVertical } from "@lucide/svelte";
  import { get } from "svelte/store";
  import { setSavedLocations } from "../../model/commands";
  import { useProject } from "../../state/project.svelte";
  import { currentFilePath } from "../../stores";
  import { libraryDialogOpen } from "../../lib/savedLocationDialog";
  import { showToast } from "../../lib/toast";
  import IconButton from "../../lib/components/ui/IconButton.svelte";
  import ContextMenu from "../../lib/components/ui/ContextMenu.svelte";
  import { portal } from "../../lib/actions/portal";
  import type { MenuEntry } from "../../lib/components/ui/menu";
  import { downloadJson } from "../../utils/download";
  import { basename, stripProjectExtension } from "../../utils/filename";
  import {
    LOCATIONS_FILE_EXTENSION,
    mergeLocations,
    parseLocations,
    readLibrary,
    saveToLibrary,
    serializeLocations,
    writeLibrary,
  } from "../../utils/locationLibrary";

  const project = useProject();

  /** Where the open menu sits, in window coordinates; null while closed. */
  let menuAt = $state<{ x: number; y: number } | null>(null);
  let fileInput = $state<HTMLInputElement>();

  let locations = $derived(project.doc.savedLocations);
  const MENU_TOOLTIP =
    "Share saved locations\nKeep them in this browser or in a file, to use them in other projects.";
  const plural = (n: number) => `${n} location${n === 1 ? "" : "s"}`;

  function saveAllToBrowser() {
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

  function exportFile() {
    const project = stripProjectExtension(basename(get(currentFilePath)));
    const name = `${project || "saved"}${LOCATIONS_FILE_EXTENSION}`;
    downloadJson(serializeLocations(locations), name);
  }

  async function importFile(file: File) {
    const incoming = parseLocations(await file.text());
    if (!incoming) {
      showToast(`No saved locations found in ${file.name}`, "error");
      return;
    }
    const result = mergeLocations(locations, incoming);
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

  let entries = $derived<MenuEntry[]>([
    {
      label: "Add from this browser…",
      run: () => libraryDialogOpen.set(true),
    },
    {
      label: "Save all in this browser",
      disabled: locations.length === 0,
      run: saveAllToBrowser,
    },
    "separator",
    { label: "Import from a file…", run: () => fileInput?.click() },
    {
      label: "Export to a file",
      disabled: locations.length === 0,
      run: exportFile,
    },
  ]);

  // The menu is placed in the window, not the panel, so the panel's scrolling
  // doesn't clip it.
  function toggle(event: MouseEvent) {
    if (menuAt) {
      menuAt = null;
      return;
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    menuAt = { x: rect.left, y: rect.bottom + 4 };
  }
</script>

<div>
  <IconButton
    label="Saved location options"
    tooltip={MENU_TOOLTIP}
    size="sm"
    aria-haspopup="menu"
    aria-expanded={menuAt !== null}
    onpointerdown={(event) => event.stopPropagation()}
    onclick={toggle}
  >
    <EllipsisVertical />
  </IconButton>
  {#if menuAt}
    <div use:portal>
      <ContextMenu
        x={menuAt.x}
        y={menuAt.y}
        {entries}
        onClose={() => (menuAt = null)}
      />
    </div>
  {/if}
  <!-- Takes a locations file or a whole project file, whose locations are read. -->
  <input
    bind:this={fileInput}
    type="file"
    accept=".json,.pp"
    class="hidden"
    onchange={(event) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (file) void importFile(file);
    }}
  />
</div>
