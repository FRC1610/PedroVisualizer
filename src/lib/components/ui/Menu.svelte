<script lang="ts">
  import type { Snippet } from "svelte";
  import { ChevronDown } from "@lucide/svelte";
  import MenuList from "./MenuList.svelte";
  import type { MenuEntry } from "./menu";

  interface Props {
    label: string;
    entries: MenuEntry[];
    align?: "start" | "end";
    icon?: Snippet;
    /** Show only the icon, like an IconButton; the label becomes its tooltip. */
    iconOnly?: boolean;
  }

  let {
    label,
    entries,
    align = "start",
    icon,
    iconOnly = false,
  }: Props = $props();

  let open = $state(false);
  let root = $state<HTMLElement>();

  function onWindowPointerDown(event: PointerEvent) {
    if (open && !root?.contains(event.target as Node)) open = false;
  }
</script>

<svelte:window
  onpointerdown={onWindowPointerDown}
  onkeydown={(event) => {
    if (open && event.key === "Escape") open = false;
  }}
/>

<div class="relative" bind:this={root}>
  <button
    type="button"
    class={[
      "inline-flex h-8 items-center rounded-lg text-sm font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-primary/40 [&_svg]:size-4",
      iconOnly ? "w-8 justify-center" : "gap-1.5 px-2.5",
      open
        ? "bg-body/10 text-heading"
        : "text-body hover:bg-body/10 hover:text-heading",
    ]}
    aria-haspopup="menu"
    aria-expanded={open}
    aria-label={iconOnly ? label : undefined}
    title={iconOnly ? label : undefined}
    onclick={() => (open = !open)}
  >
    {@render icon?.()}
    {#if !iconOnly}
      {label}
      <ChevronDown class="size-3.5! opacity-60" />
    {/if}
  </button>
  {#if open}
    <MenuList
      {entries}
      onPick={() => (open = false)}
      class={[
        "absolute top-full z-50 mt-1",
        align === "end" ? "right-0" : "left-0",
      ].join(" ")}
    />
  {/if}
</div>
