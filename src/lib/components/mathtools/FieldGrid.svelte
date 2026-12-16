<script lang="ts">
  import { gridSize } from "../../../stores";
  import {
    FIELD_IMAGE_OVERHANG,
    FIELD_SEAM_COLOR,
    FIELD_SIZE,
  } from "../../../config";
  import type { Axis } from "../../../view/viewport";
  import { gridPositions } from "./gridLines";

  interface Props {
    x: Axis;
    y: Axis;
  }

  let { x, y }: Props = $props();

  let spacing = $derived(Math.max(1, $gridSize || 12));
  let positions = $derived(gridPositions(spacing));

  // Index of a line counted from the tile corner, so styling follows the
  // seams rather than the array order.
  const lineIndex = (position: number) =>
    Math.round((position + FIELD_IMAGE_OVERHANG) / spacing);
</script>

<!-- Coordinates are labeled by CoordinateLabels, a toggle of its own. -->
<svg class="absolute top-0 left-0 w-full h-full pointer-events-none z-20">
  {#each positions as position (position)}
    {@const major = lineIndex(position) % 2 === 0}
    <line
      x1={x(position)}
      y1={y(0)}
      x2={x(position)}
      y2={y(FIELD_SIZE)}
      stroke={major ? FIELD_SEAM_COLOR : "#9ca3af"}
      stroke-width={major ? "1.5" : "0.5"}
      opacity="0.3"
    />
    <line
      x1={x(0)}
      y1={y(position)}
      x2={x(FIELD_SIZE)}
      y2={y(position)}
      stroke={major ? FIELD_SEAM_COLOR : "#9ca3af"}
      stroke-width={major ? "1.5" : "0.5"}
      opacity="0.3"
    />
  {/each}
</svg>
