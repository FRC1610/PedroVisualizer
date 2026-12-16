<script lang="ts">
  import { untrack } from "svelte";
  import { Trash2 } from "@lucide/svelte";
  import { setSavedLocations } from "../../model/commands";
  import { useProject } from "../../state/project.svelte";
  import {
    mergeLocations,
    readLibrary,
    writeLibrary,
    type LibraryLocation,
  } from "../../utils/locationLibrary";
  import { sortLocationsByName } from "../../utils/savedLocations";
  import { libraryDialogOpen } from "../savedLocationDialog";
  import { showToast } from "../toast";
  import Button from "./ui/Button.svelte";
  import IconButton from "./ui/IconButton.svelte";
  import Modal from "./ui/Modal.svelte";

  const project = useProject();

  let library = $state<LibraryLocation[]>([]);
  /** Ticked rows, by name; names are unique in the library. */
  let picked = $state<Record<string, boolean>>({});

  /** Already in the project under this name at this place. */
  const inProject = (location: LibraryLocation) =>
    project.doc.savedLocations.some(
      (entry) =>
        entry.name === location.name &&
        Math.abs(entry.x - location.x) < 0.005 &&
        Math.abs(entry.y - location.y) < 0.005,
    );

  // Read the library each time the dialog opens; tick what the project lacks.
  $effect(() => {
    if (!$libraryDialogOpen) return;
    const stored = sortLocationsByName(readLibrary());
    // Only opening is tracked; later edits to the project don't reset the ticks.
    picked = untrack(() =>
      Object.fromEntries(
        stored.map((location) => [location.name, !inProject(location)]),
      ),
    );
    library = stored;
  });

  let chosen = $derived(
    library.filter((location) => picked[location.name] && !inProject(location)),
  );

  function close() {
    libraryDialogOpen.set(false);
  }

  function add() {
    const result = mergeLocations(project.doc.savedLocations, chosen);
    if (result.added.length) {
      project.apply(setSavedLocations(result.locations));
    }
    const n = result.added.length;
    showToast(`Added ${n} location${n === 1 ? "" : "s"}`, "success");
    close();
  }

  function forget(name: string) {
    library = library.filter((location) => location.name !== name);
    writeLibrary(library);
  }
</script>

<Modal
  isOpen={$libraryDialogOpen}
  titleId="location-library-title"
  panelClass="w-full max-w-md mx-4 p-5"
  onClose={close}
>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-1">
      <h2
        id="location-library-title"
        class="text-base font-semibold text-heading"
      >
        Add saved locations from this browser
      </h2>
      <p class="text-sm text-body">
        Locations saved here with "Save all in this browser", from any project.
        Other browsers and computers have their own; use a file to move them.
      </p>
    </div>

    {#if library.length === 0}
      <p class="rounded-lg bg-body/8 px-3 py-2 text-sm text-body">
        Nothing saved in this browser yet. Open a project with saved locations
        and pick "Save all in this browser" from the saved locations menu.
      </p>
    {:else}
      <ul
        class="flex max-h-72 flex-col gap-px overflow-y-auto"
        aria-label="Locations in this browser"
      >
        {#each library as location (location.name)}
          {@const already = inProject(location)}
          <li
            class="group flex h-8 items-center gap-2 rounded-md px-2 text-sm hover:bg-body/8"
          >
            <label
              class={[
                "flex min-w-0 flex-1 items-center gap-2",
                already ? "opacity-50" : "cursor-pointer",
              ]}
            >
              <input
                type="checkbox"
                class="size-4 shrink-0 accent-primary"
                checked={already || picked[location.name]}
                disabled={already}
                onchange={(event) =>
                  (picked[location.name] = event.currentTarget.checked)}
              />
              <span class="min-w-0 flex-1 truncate text-heading"
                >{location.name}</span
              >
              <span class="font-mono text-xs text-body tabular-nums">
                {already
                  ? "in project"
                  : `${location.x.toFixed(1)}, ${location.y.toFixed(1)}`}
              </span>
            </label>
            <IconButton
              label={`Remove "${location.name}" from this browser`}
              size="sm"
              class="hover:text-danger!"
              onclick={() => forget(location.name)}
            >
              <Trash2 />
            </IconButton>
          </li>
        {/each}
      </ul>
    {/if}

    <div class="flex items-center justify-end gap-2">
      <Button variant="ghost" onclick={close}>Cancel</Button>
      <Button variant="primary" disabled={chosen.length === 0} onclick={add}>
        Add {chosen.length || ""} to project
      </Button>
    </div>
  </div>
</Modal>
