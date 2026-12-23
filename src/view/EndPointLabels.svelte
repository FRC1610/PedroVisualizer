<script lang="ts">
  import { BookmarkPlus, BookmarkX, Pencil } from "@lucide/svelte";
  import type { BasePoint, Path } from "../types";
  import Button from "../lib/components/ui/Button.svelte";
  import IconButton from "../lib/components/ui/IconButton.svelte";
  import { saveLocationAs, unsaveLocation } from "../lib/saveLocation";
  import { editSavedLocation } from "../lib/savedLocationDialog";
  import { useProject } from "../state/project.svelte";
  import {
    endPointMarks,
    findLocationAt,
    formatPoint,
  } from "../utils/savedLocations";
  import { atomicSegments } from "../utils/pathTraversal";
  import { placeLabels } from "./labelPlacement";

  /**
   * The coordinates beside each path's end point. Hovering one shows its saved
   * location's name and buttons to save, rename or unsave it.
   */
  interface Props {
    /** The project, or every overlay while overlays are on. */
    routes: { startPoint: BasePoint; lines: Path[] }[];
    x: (inches: number) => number;
    y: (inches: number) => number;
    /** The field's size on screen. */
    pixels: number;
    /** Off while a point is dragged or another tool is in use. */
    interactive: boolean;
  }

  let { routes, x, y, pixels, interactive }: Props = $props();

  const project = useProject();

  const HEIGHT = 20;
  /** The label's monospaced text is 6.6px a character, plus its padding. */
  const widthOf = (text: string) => Math.ceil(text.length * 6.6) + 12;

  const screen = (point: BasePoint) => ({ x: x(point.x), y: y(point.y) });

  let marks = $derived.by(() => {
    const found = endPointMarks(routes);
    // Labels stay off every point, so all of them can still be dragged.
    const points = routes.flatMap(({ startPoint, lines }) => [
      startPoint,
      ...atomicSegments(lines).flatMap((line) => [
        line.endPoint,
        ...(line.throughPoints ?? line.controlPoints),
      ]),
    ]);
    const boxes = placeLabels(
      found.map((mark) => ({
        point: screen(mark),
        width: widthOf(formatPoint(mark)),
      })),
      HEIGHT,
      points.map(screen),
      pixels,
    );
    return found.map((mark, index) => {
      const { left, top, width } = boxes[index];
      // The buttons open toward the middle, so the field's edge doesn't cut them off.
      const alignRight = left + width / 2 > pixels / 2;
      const openDown = top < pixels / 4;
      return {
        ...mark,
        saved: findLocationAt(project.doc.savedLocations, mark),
        width,
        alignRight,
        openDown,
        style: [
          alignRight ? `right: ${pixels - left - width}px` : `left: ${left}px`,
          openDown ? `top: ${top}px` : `bottom: ${pixels - top - HEIGHT}px`,
        ].join("; "),
      };
    });
  });
</script>

<div class="pointer-events-none absolute inset-0 z-40">
  {#each marks as mark, index (index)}
    <div
      class={[
        "group absolute flex hover:z-10 has-focus-visible:z-10",
        mark.openDown ? "flex-col" : "flex-col-reverse",
        mark.alignRight ? "items-end" : "items-start",
        interactive && "pointer-events-auto",
      ]}
      style={mark.style}
      role="group"
      aria-label={`End point ${formatPoint(mark)}`}
    >
      <button
        type="button"
        class={[
          "cursor-default rounded bg-black/75 text-center font-mono text-[11px] leading-5 whitespace-nowrap text-white tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primary",
          mark.disabled && "opacity-60",
        ]}
        style={`width: ${mark.width}px; height: ${HEIGHT}px;`}
      >
        {formatPoint(mark)}
      </button>
      <!-- Padding, not a margin, keeps the pointer inside on its way here. -->
      <div
        class={[
          "hidden group-has-focus-visible:block",
          interactive && "group-hover:block",
          mark.openDown ? "pt-1" : "pb-1",
        ]}
      >
        <div
          class="flex items-center gap-1 rounded-lg border border-border bg-surface p-1 text-sm text-heading shadow-lg"
        >
          {#if mark.saved}
            {@const saved = mark.saved}
            <span class="max-w-40 truncate px-1.5" title={saved.name}
              >{saved.name}</span
            >
            <IconButton
              label={`Rename "${saved.name}"`}
              size="sm"
              onclick={() => editSavedLocation(saved.id)}
            >
              <Pencil />
            </IconButton>
            <IconButton
              label={`Unsave "${saved.name}"`}
              tooltip={`Unsave "${saved.name}"\nRemoves the saved location. Paths that end here don't move.`}
              size="sm"
              class="hover:text-danger!"
              onclick={() => unsaveLocation(project, saved)}
            >
              <BookmarkX />
            </IconButton>
          {:else}
            <Button
              size="sm"
              variant="ghost"
              onclick={() => saveLocationAs(project, mark, mark.suggestedName)}
            >
              <BookmarkPlus class="size-3.5" /> Save location
            </Button>
          {/if}
        </div>
      </div>
    </div>
  {/each}
</div>
