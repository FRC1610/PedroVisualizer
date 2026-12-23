<script lang="ts">
  import {
    Angle,
    Grid3x3,
    Hash,
    Lock,
    LockOpen,
    Magnet,
    MapPin,
    Ruler,
  } from "@lucide/svelte";
  import IconButton from "../lib/components/ui/IconButton.svelte";
  import { surfaceClass } from "../lib/components/ui/styles";
  import {
    gridSize,
    protractorLockToRobot,
    showCoordinates,
    showEndPoints,
    showGrid,
    showProtractor,
    showRuler,
    snapToGrid,
  } from "../stores";
  import {
    cycleGrid,
    toggleCoordinates,
    toggleEndPoints,
    toggleProtractor,
    toggleProtractorLock,
    toggleRuler,
    toggleSnap,
  } from "./viewOptions";
</script>

<div
  class={[surfaceClass, "flex flex-col items-center gap-0.5 bg-surface/90 p-1"]}
  role="toolbar"
  aria-label="Field view"
  aria-orientation="vertical"
>
  <IconButton
    label={$showGrid ? `Grid: ${$gridSize}" (G for the next size)` : "Grid (G)"}
    active={$showGrid}
    onclick={cycleGrid}
    class="relative"
  >
    <Grid3x3 />
    {#if $showGrid}
      <span
        class="absolute -right-0.5 -bottom-0.5 rounded bg-surface px-0.5 font-mono text-[9px] leading-none tabular-nums"
        >{$gridSize}</span
      >
    {/if}
  </IconButton>
  {#if $showGrid}
    <IconButton
      label={$snapToGrid ? "Snapping to the grid" : "Snap to the grid"}
      active={$snapToGrid}
      onclick={toggleSnap}
    >
      <Magnet />
    </IconButton>
  {/if}
  <IconButton
    label={$showCoordinates ? "Hide coordinates" : "Show coordinates"}
    tooltip={`${$showCoordinates ? "Hide" : "Show"} coordinates\nLabels the walls in inches from the bottom-left corner (0,0). Labels sit on the grid lines and thin out when the grid is too fine to read.`}
    active={$showCoordinates}
    onclick={toggleCoordinates}
  >
    <Hash />
  </IconButton>
  <IconButton
    label={$showEndPoints
      ? "Hide end point coordinates"
      : "Show end point coordinates"}
    tooltip={`${$showEndPoints ? "Hide" : "Show"} end point coordinates\nLabels where each path ends. Hover a label to save, rename or unsave that location.`}
    active={$showEndPoints}
    onclick={toggleEndPoints}
  >
    <MapPin />
  </IconButton>
  <IconButton label="Ruler (R)" active={$showRuler} onclick={toggleRuler}>
    <Ruler />
  </IconButton>
  <IconButton
    label="Protractor"
    active={$showProtractor}
    onclick={toggleProtractor}
  >
    <Angle />
  </IconButton>
  {#if $showProtractor}
    <IconButton
      label={$protractorLockToRobot
        ? "Protractor follows the robot"
        : "Protractor stays put"}
      active={$protractorLockToRobot}
      onclick={toggleProtractorLock}
    >
      {#if $protractorLockToRobot}<Lock />{:else}<LockOpen />{/if}
    </IconButton>
  {/if}
</div>
