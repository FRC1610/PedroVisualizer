<script lang="ts">
  import { activePaths, currentFilePath } from "../../stores";
  import * as browserFileStore from "../../utils/browserFileStore";
  import { isProjectFileName } from "../../utils/filename";
  import { MAX_OVERLAYS, type Overlays } from "../../state/overlays.svelte";
  import { checkboxClass } from "../../lib/components/ui/styles";
  import { GripVertical } from "@lucide/svelte";

  interface Props {
    overlays: Overlays;
  }

  let { overlays }: Props = $props();

  let files: browserFileStore.FileInfo[] = $state([]);

  // Saving can add a file, so the list reloads whenever the open file changes.
  $effect(() => {
    void $currentFilePath;
    browserFileStore
      .listFiles()
      .then(
        (all) => (files = all.filter((file) => isProjectFileName(file.name))),
      )
      .catch((error) => console.error("Couldn't list saved files:", error));
  });

  function toggle(filePath: string, on: boolean) {
    activePaths.update((paths) =>
      on ? [...paths, filePath] : paths.filter((path) => path !== filePath),
    );
  }

  let full = $derived($activePaths.length >= MAX_OVERLAYS);

  function nameOf(filePath: string) {
    return (
      files.find((file) => file.path === filePath)?.name ??
      filePath.split("/").pop() ??
      filePath
    );
  }

  /** Overlays on the field, in their order; the rest of the saved files below. */
  let shown = $derived(overlays.items);
  let others = $derived(
    files.filter((file) => !$activePaths.includes(file.path)),
  );

  /** The overlay being dragged, and where it would land. */
  let dragging: string | null = $state(null);
  let dropTarget: string | null = $state(null);
  let dropPosition: "before" | "after" = $state("before");

  function onDragStart(event: DragEvent, filePath: string) {
    dragging = filePath;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      // Firefox requires data to be set for a drag to start at all.
      event.dataTransfer.setData("text/plain", filePath);
    }
  }

  function onDragOver(event: DragEvent, filePath: string) {
    if (!dragging || dragging === filePath) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
    dropTarget = filePath;
    dropPosition =
      event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
  }

  function onDrop(event: DragEvent, filePath: string) {
    event.preventDefault();
    const source = dragging;
    const position = dropPosition;
    resetDrag();
    if (source && source !== filePath)
      overlays.reorder(source, filePath, position);
  }

  function resetDrag() {
    dragging = null;
    dropTarget = null;
  }
</script>

<div class="flex flex-col gap-px">
  {#if overlays.active}
    <p class="px-2 pb-1 text-xs text-body">
      Showing overlays in place of the open project.
    </p>
  {/if}
  {#each shown as overlay, index (overlay.filePath)}
    <!-- Drag a row to change the order; the number matches the robot's. -->
    <div
      class={[
        "group flex h-7 cursor-grab items-center gap-1.5 rounded-md pr-2 pl-1 text-sm text-heading transition hover:bg-body/8 active:cursor-grabbing",
        dragging === overlay.filePath && "opacity-40",
        dropTarget === overlay.filePath &&
          (dropPosition === "before"
            ? "shadow-[inset_0_2px_0_0_var(--color-primary)]"
            : "shadow-[inset_0_-2px_0_0_var(--color-primary)]"),
      ]}
      draggable={shown.length > 1}
      role="listitem"
      title={shown.length > 1 ? "Drag to reorder" : undefined}
      ondragstart={(event) => onDragStart(event, overlay.filePath)}
      ondragover={(event) => onDragOver(event, overlay.filePath)}
      ondrop={(event) => onDrop(event, overlay.filePath)}
      ondragend={resetDrag}
    >
      <GripVertical
        class={[
          "size-3.5 shrink-0 text-body/60",
          shown.length < 2 && "invisible",
        ]}
      />
      <span
        class="flex size-4.5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold text-white"
        style={`background: ${overlay.color}`}
        aria-label="Overlay {index + 1}"
      >
        {index + 1}
      </span>
      <input
        type="checkbox"
        class={checkboxClass}
        checked
        aria-label="Show {nameOf(overlay.filePath)}"
        onchange={() => toggle(overlay.filePath, false)}
      />
      <span class="truncate">{nameOf(overlay.filePath)}</span>
    </div>
  {/each}
  {#each others as file (file.path)}
    <label
      class={[
        "flex h-7 items-center gap-2 rounded-md px-2 text-sm text-body transition hover:bg-body/8",
        full && "opacity-50",
      ]}
      title={full ? `Up to ${MAX_OVERLAYS} overlays at once` : undefined}
    >
      <input
        type="checkbox"
        class={checkboxClass}
        checked={false}
        disabled={full}
        onchange={(event) => toggle(file.path, event.currentTarget.checked)}
      />
      <span class="truncate">{file.name}</span>
    </label>
  {/each}
  {#if files.length === 0}
    <p class="px-2 py-1 text-xs text-body">Saved projects show up here.</p>
  {/if}
</div>
