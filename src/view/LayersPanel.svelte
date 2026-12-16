<script lang="ts">
  import { Eye, EyeOff, PanelLeft, Plus, RotateCcw } from "@lucide/svelte";
  import type { Settings } from "../types";
  import { getDefaultShapes } from "../config/defaults";
  import { createTriangle } from "../utils";
  import {
    atomicSegments,
    flattenToAtomicSegments,
  } from "../utils/pathTraversal";
  import { optimizeBlocker } from "../lib/optimizer/optimizer";
  import { setShapes } from "../model/commands";
  import { useEditor } from "../state/editor.svelte";
  import { useProject } from "../state/project.svelte";
  import type { Overlays } from "../state/overlays.svelte";
  import IconButton from "../lib/components/ui/IconButton.svelte";
  import PanelSection from "../lib/components/ui/PanelSection.svelte";
  import OptimizeButton from "../lib/components/OptimizeButton.svelte";
  import { surfaceClass } from "../lib/components/ui/styles";
  import PathTree from "./layers/PathTree.svelte";
  import ObstacleList from "./layers/ObstacleList.svelte";
  import OverlayList from "./layers/OverlayList.svelte";
  import SavedLocationList from "./layers/SavedLocationList.svelte";
  import SavedLocationMenu from "./layers/SavedLocationMenu.svelte";

  interface Props {
    settings: Settings;
    overlays: Overlays;
    hidden?: boolean;
    onHide: () => void;
    onToggleObstacles: () => void;
  }

  let {
    settings,
    overlays,
    hidden = false,
    onHide,
    onToggleObstacles,
  }: Props = $props();

  const project = useProject();
  const editor = useEditor();

  let overlaysOpen = $state(false);
  let obstaclesOn = $derived(Boolean(settings.experimentalFeatures?.obstacles));
  let canOptimize = $derived(
    flattenToAtomicSegments(project.doc.startPoint, project.doc.lines).some(
      (segment) => !optimizeBlocker(segment, settings),
    ),
  );

  function addObstacle() {
    const shape = createTriangle();
    project.apply(setShapes([...project.doc.shapes, shape]));
    editor.selectShape(shape.id);
  }

  function resetObstacles() {
    project.apply(setShapes(getDefaultShapes(settings.fieldMap)));
  }
</script>

<aside
  class={[
    surfaceClass,
    "flex min-h-0 flex-1 flex-col gap-1 overflow-hidden p-2",
    hidden && "pointer-events-none invisible",
  ]}
  aria-label="Layers"
>
  <div class="flex items-center justify-between px-1 pb-1">
    <h2 class="text-sm font-semibold text-heading">Layers</h2>
    <IconButton label="Hide layers" size="sm" onclick={onHide}>
      <PanelLeft />
    </IconButton>
  </div>

  <div class="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
    <PanelSection
      title="Paths"
      count={atomicSegments(project.doc.lines).length}
    >
      {#snippet actions()}
        <OptimizeButton
          label={canOptimize
            ? "Optimize all paths"
            : "No path the optimizer can take"}
          size="sm"
          disabled={!canOptimize}
          onclick={() => editor.optimizeAll(settings)}
        />
        <IconButton label="Add path" size="sm" onclick={() => editor.addPath()}>
          <Plus />
        </IconButton>
      {/snippet}
      <PathTree />
    </PanelSection>

    <PanelSection
      title="Obstacles"
      count={obstaclesOn ? project.doc.shapes.length : undefined}
    >
      {#snippet actions()}
        {#if obstaclesOn}
          <IconButton label="Add obstacle" size="sm" onclick={addObstacle}>
            <Plus />
          </IconButton>
        {/if}
        <!-- Last, so it stays put when the buttons beside it appear. -->
        <IconButton
          label={obstaclesOn ? "Turn obstacles off" : "Turn obstacles on"}
          size="sm"
          active={obstaclesOn}
          onclick={onToggleObstacles}
        >
          {#if obstaclesOn}<Eye />{:else}<EyeOff />{/if}
        </IconButton>
      {/snippet}
      {#if obstaclesOn}
        <ObstacleList />
        <button
          type="button"
          class="mt-1 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-body transition hover:bg-body/10 hover:text-heading [&_svg]:size-3.5"
          onclick={resetObstacles}
        >
          <RotateCcw />
          Reset to field default
        </button>
      {/if}
    </PanelSection>

    <PanelSection
      title="Saved locations"
      count={project.doc.savedLocations.length || undefined}
    >
      {#snippet actions()}
        <SavedLocationMenu />
      {/snippet}
      <SavedLocationList />
    </PanelSection>

    <PanelSection
      title="Overlays"
      count={overlays.items.length || undefined}
      bind:open={overlaysOpen}
    >
      <OverlayList {overlays} />
    </PanelSection>
  </div>
</aside>
