<script lang="ts">
  import { gridSize, showGrid } from "../../../stores";
  import { FIELD_SIZE } from "../../../config";
  import type { Axis } from "../../../view/viewport";
  import { formatCoordinate, labelPositions, labelSpacing } from "./gridLines";

  interface Props {
    x: Axis;
    y: Axis;
  }

  let { x, y }: Props = $props();

  /** Room a label like "130.75" needs, so neighbours don't run together. */
  const MIN_LABEL_GAP_PX = 38;
  const TICK = 5;

  let pixelsPerInch = $derived((x(FIELD_SIZE) - x(0)) / FIELD_SIZE);
  // Labels sit on grid lines while the grid shows, thinned out as it gets dense.
  let spacing = $derived(
    labelSpacing(
      $showGrid ? Math.max(1, $gridSize || 12) : 1,
      pixelsPerInch,
      MIN_LABEL_GAP_PX,
    ),
  );
  let positions = $derived(labelPositions(spacing));
</script>

<svg
  class="pointer-events-none absolute top-0 left-0 z-20 h-full w-full"
  aria-hidden="true"
>
  <!-- x along the bottom wall -->
  {#each positions as position (position)}
    <line
      x1={x(position)}
      y1={y(0)}
      x2={x(position)}
      y2={y(0) - TICK}
      class="coordinate-tick"
    />
    <text
      x={x(position)}
      y={y(0) - TICK - 3}
      class="field-label text-[10px] tabular-nums"
      text-anchor="middle">{formatCoordinate(position)}</text
    >
  {/each}

  <!-- y along the left wall -->
  {#each positions as position (position)}
    <line
      x1={x(0)}
      y1={y(position)}
      x2={x(0) + TICK}
      y2={y(position)}
      class="coordinate-tick"
    />
    <text
      x={x(0) + TICK + 3}
      y={y(position) + 3.5}
      class="field-label text-[10px] tabular-nums"
      text-anchor="start">{formatCoordinate(position)}</text
    >
  {/each}
  <!-- Axis names at the far ends, clear of the numbers. -->
  <text
    x={x(FIELD_SIZE) - 6}
    y={y(0) - TICK - 3}
    class="field-label text-[12px] font-bold"
    text-anchor="end">X</text
  >
  <text
    x={x(0) + TICK + 3}
    y={y(FIELD_SIZE) + 14}
    class="field-label text-[12px] font-bold"
    text-anchor="start">Y</text
  >
</svg>

<style>
  .coordinate-tick {
    stroke: white;
    stroke-width: 1.5;
  }
</style>
