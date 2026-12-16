<script lang="ts">
  import { X } from "@lucide/svelte";
  import { untrack } from "svelte";
  import Button from "../lib/components/ui/Button.svelte";
  import IconButton from "../lib/components/ui/IconButton.svelte";
  import { surfaceClass } from "../lib/components/ui/styles";
  import { useEditor } from "../state/editor.svelte";
  import type { PanelLayout } from "../state/layout.svelte";
  import { useProject } from "../state/project.svelte";
  import { markIntroductionSeen } from "../utils/introduction";
  import { INTRO_STEPS } from "./introSteps";

  /**
   * A short tour for first-time users: a card over the right side of the
   * field, with rings around what each step points out. It doesn't block the
   * app, so the user can try each thing as they read.
   */
  interface Props {
    open: boolean;
    fieldElement: HTMLElement | undefined;
    layout: PanelLayout;
  }

  let { open = $bindable(), fieldElement, layout }: Props = $props();

  const editor = useEditor();
  const project = useProject();

  /** Room left for the field's view toolbar, at its top-right corner. */
  const TOOLBAR_ROOM = 60;
  const CARD_WIDTH = 320;
  const RING_PADDING = 6;
  /** Small targets, like a point on the field, get at least this ring. */
  const MIN_RING = 28;

  let index = $state(0);
  let step = $derived(INTRO_STEPS[index]);
  let last = $derived(index === INTRO_STEPS.length - 1);

  type Box = { left: number; top: number; width: number; height: number };
  let rings = $state<Box[]>([]);
  let card = $state<{ left: number; top: number } | null>(null);
  /** How far the user has dragged the card from its spot over the field. */
  let offset = $state({ x: 0, y: 0 });
  let cardElement = $state<HTMLDivElement>();
  let drag: { pointerId: number; x: number; y: number } | null = null;

  // Each time it opens, start over with both panels showing.
  $effect(() => {
    if (!open) return;
    index = 0;
    offset = { x: 0, y: 0 };
    layout.show("left");
    layout.show("right");
  });

  // Select what the step is about, so the inspector shows its boxes. Only
  // when the step changes: editing the project mustn't select it again.
  $effect(() => {
    if (!open) return;
    const prepare = step.prepare;
    untrack(() => prepare?.(editor, project));
  });

  function ringAround(elements: Element[]): Box | null {
    const boxes = elements
      .map((element) => element.getBoundingClientRect())
      .filter((box) => box.width > 0 || box.height > 0);
    if (boxes.length === 0) return null;
    let left = Math.min(...boxes.map((box) => box.left)) - RING_PADDING;
    let top = Math.min(...boxes.map((box) => box.top)) - RING_PADDING;
    let right = Math.max(...boxes.map((box) => box.right)) + RING_PADDING;
    let bottom = Math.max(...boxes.map((box) => box.bottom)) + RING_PADDING;
    const growX = Math.max(0, MIN_RING - (right - left)) / 2;
    const growY = Math.max(0, MIN_RING - (bottom - top)) / 2;
    left -= growX;
    right += growX;
    top -= growY;
    bottom += growY;
    return { left, top, width: right - left, height: bottom - top };
  }

  // Follow the targets and the field every frame: panels slide, the
  // inspector changes with the selection, and the window can resize.
  $effect(() => {
    if (!open) return;
    let frame = 0;
    const update = () => {
      const nextRings = step.targets
        .map((group) => ringAround(group()))
        .filter((ring): ring is Box => ring !== null);
      const field = fieldElement?.getBoundingClientRect();
      const nextCard = field
        ? {
            left: Math.max(
              field.left + 12,
              field.right - CARD_WIDTH - TOOLBAR_ROOM,
            ),
            top: field.top + 12,
          }
        : null;
      // Only touch state when something moved, so idle frames don't re-render.
      if (JSON.stringify(nextRings) !== JSON.stringify(untrack(() => rings)))
        rings = nextRings;
      if (JSON.stringify(nextCard) !== JSON.stringify(untrack(() => card)))
        card = nextCard;
      frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  });

  /** Where the card is drawn: its spot over the field, plus the drag, kept in the window. */
  let shown = $derived.by(() => {
    if (!card) return null;
    const height = cardElement?.offsetHeight ?? 0;
    return {
      left: Math.min(
        Math.max(0, card.left + offset.x),
        window.innerWidth - CARD_WIDTH,
      ),
      top: Math.min(
        Math.max(0, card.top + offset.y),
        window.innerHeight - height,
      ),
    };
  });

  function startDrag(event: PointerEvent) {
    // Buttons in the header still click.
    if (event.button !== 0 || (event.target as Element).closest("button"))
      return;
    event.preventDefault();
    drag = {
      pointerId: event.pointerId,
      x: event.clientX - offset.x,
      y: event.clientY - offset.y,
    };
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent) {
    if (drag?.pointerId !== event.pointerId) return;
    offset = { x: event.clientX - drag.x, y: event.clientY - drag.y };
  }

  function endDrag(event: PointerEvent) {
    if (drag?.pointerId === event.pointerId) drag = null;
  }

  function close() {
    markIntroductionSeen();
    open = false;
  }

  function next() {
    if (last) close();
    else index += 1;
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (open && event.key === "Escape") close();
  }}
/>

{#if open && shown}
  {#each rings as ring, i (i)}
    <div
      aria-hidden="true"
      class="intro-ring pointer-events-none fixed z-1500 rounded-xl border-2 border-primary"
      style={`left: ${ring.left}px; top: ${ring.top}px; width: ${ring.width}px; height: ${ring.height}px;`}
    ></div>
  {/each}

  <div
    class={[
      surfaceClass,
      "fixed z-1600 flex flex-col gap-3 bg-surface/95 p-4 shadow-xl",
    ]}
    bind:this={cardElement}
    style={`left: ${shown.left}px; top: ${shown.top}px; width: ${CARD_WIDTH}px;`}
    role="dialog"
    aria-modal="false"
    aria-labelledby="introduction-title"
  >
    <!-- The header is the handle for moving the card off what it covers.
         Mouse-only by design: the card never needs moving to be used. -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="-m-2 flex cursor-move touch-none items-start justify-between gap-2 rounded-lg p-2 select-none"
      data-testid="introduction-handle"
      onpointerdown={startDrag}
      onpointermove={moveDrag}
      onpointerup={endDrag}
      onpointercancel={endDrag}
    >
      <div class="flex flex-col gap-0.5">
        <span class="text-[11px] font-medium tracking-wide text-body uppercase">
          Introduction · {index + 1} of {INTRO_STEPS.length}
        </span>
        <h2
          id="introduction-title"
          class="text-base font-semibold text-heading"
        >
          {step.title}
        </h2>
      </div>
      <IconButton label="Close introduction" size="sm" onclick={close}>
        <X />
      </IconButton>
    </div>
    <p class="text-sm">{step.body}</p>
    <div class="flex items-center justify-between gap-2">
      <Button variant="ghost" size="sm" onclick={close}>Skip</Button>
      <div class="flex gap-2">
        {#if index > 0}
          <Button size="sm" onclick={() => (index -= 1)}>Back</Button>
        {/if}
        <Button variant="primary" size="sm" onclick={next}>
          {last ? "Done" : "Next"}
        </Button>
      </div>
    </div>
  </div>
{/if}

<style>
  .intro-ring {
    box-shadow: 0 0 0 4px
      color-mix(in srgb, var(--color-primary) 25%, transparent);
    animation: intro-pulse 1.6s ease-in-out infinite;
  }

  @keyframes intro-pulse {
    50% {
      box-shadow: 0 0 0 8px
        color-mix(in srgb, var(--color-primary) 10%, transparent);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .intro-ring {
      animation: none;
    }
  }
</style>
