<script lang="ts">
  import { EllipsisVertical } from "@lucide/svelte";
  import { useProject } from "../../state/project.svelte";
  import { libraryDialogOpen } from "../../lib/savedLocationDialog";
  import {
    exportLocations,
    importLocationsFromDisk,
    saveLocationsInBrowser,
  } from "../../lib/locationTransfer";
  import IconButton from "../../lib/components/ui/IconButton.svelte";
  import ContextMenu from "../../lib/components/ui/ContextMenu.svelte";
  import { portal } from "../../lib/actions/portal";
  import type { MenuEntry } from "../../lib/components/ui/menu";

  const project = useProject();

  /** Where the open menu sits, in window coordinates; null while closed. */
  let menuAt = $state<{ x: number; y: number } | null>(null);

  let locations = $derived(project.doc.savedLocations);
  const MENU_TOOLTIP =
    "Share saved locations\nKeep them in this browser or in a file, to use them in other projects.";

  let entries = $derived<MenuEntry[]>([
    {
      label: "Add from this browser…",
      run: () => libraryDialogOpen.set(true),
    },
    {
      label: "Save all in this browser",
      disabled: locations.length === 0,
      run: () => saveLocationsInBrowser(locations),
    },
    "separator",
    {
      label: "Import saved locations…",
      run: () => importLocationsFromDisk(project),
    },
    {
      label: "Export saved locations",
      disabled: locations.length === 0,
      run: () => exportLocations(locations),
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
</div>
