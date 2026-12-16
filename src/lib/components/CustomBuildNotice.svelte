<script lang="ts">
  import { TriangleAlert } from "@lucide/svelte";
  import Modal from "./ui/Modal.svelte";
  import Button from "./ui/Button.svelte";
  import { APP_VERSION, BUILD_NAME } from "../../version";
  import { CHANGELOG } from "../../changelog";
  import { acknowledgeNotice, noticeNeeded } from "../../utils/buildNotice";
  import { onMount } from "svelte";

  interface Props {
    /** Runs once the window is out of the way: acknowledged, or not needed. */
    ondone?: () => void;
  }

  let { ondone }: Props = $props();

  const BUTTON_ID = "custom-build-notice-ok";

  // Shows again whenever the version changes.
  let open = $state(noticeNeeded(APP_VERSION));

  // Focus the button so Enter or Space acknowledges.
  $effect(() => {
    if (open) document.getElementById(BUTTON_ID)?.focus();
  });

  onMount(() => {
    if (!open) ondone?.();
  });

  function acknowledge() {
    acknowledgeNotice(APP_VERSION);
    open = false;
    ondone?.();
  }
</script>

<!-- Shown on the first visit and after each new version; only the button closes it. -->
<Modal
  isOpen={open}
  titleId="custom-build-notice-title"
  panelClass="mx-4 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden"
  closeOnEscape={false}
  closeOnBackdrop={false}
>
  <header
    class="flex items-center justify-between gap-4 border-b border-border px-6 py-4"
  >
    <h2
      id="custom-build-notice-title"
      class="text-lg font-semibold text-heading"
    >
      Pedro Pathing Visualizer: {BUILD_NAME}
    </h2>
    <!-- The logo is drawn for dark backgrounds; in light mode it sits on a
         dark badge. A light-mode version of the logo could replace this. -->
    <img
      src="/blackwater-logo.webp"
      alt="Blackwater Robotics"
      class="h-16 w-auto shrink-0 rounded-xl bg-[#16161c] p-1.5 dark:bg-transparent dark:p-0"
      draggable="false"
    />
  </header>

  <div class="grid min-h-0 flex-1 md:grid-cols-2">
    <section
      class="flex min-h-0 flex-col gap-3 border-border px-6 py-5 md:border-r"
      aria-labelledby="changelog-title"
    >
      <h3 id="changelog-title" class="text-sm font-semibold text-heading">
        What's new
      </h3>
      <ol class="flex max-h-80 flex-col gap-4 overflow-y-auto pr-2">
        {#each CHANGELOG as release (release.version)}
          <li class="flex flex-col gap-1.5">
            <div class="flex items-baseline gap-2">
              <span class="font-mono text-xs font-semibold text-heading">
                v{release.version}
              </span>
              <span class="text-xs text-body">{release.date}</span>
              {#if release.version === APP_VERSION}
                <span
                  class="rounded-full bg-primary/10 px-1.5 text-[10px] font-medium text-primary"
                >
                  This version
                </span>
              {/if}
            </div>
            <ul class="flex list-disc flex-col gap-1 pl-4 text-sm">
              {#each release.changes as change (change)}
                <li>{change}</li>
              {/each}
            </ul>
          </li>
        {/each}
      </ol>
    </section>

    <section
      class="flex flex-col gap-4 border-t border-border px-6 py-5 md:border-t-0"
      aria-labelledby="custom-build-warning-title"
    >
      <h3
        id="custom-build-warning-title"
        class="flex items-center gap-2 text-sm font-semibold text-heading"
      >
        <TriangleAlert class="size-5 text-warning" />
        Warning
      </h3>
      <p class="text-sm">
        This is a custom build of the Pedro Pathing Visualizer by Blackwater
        Robotics, FTC 27248. It adds saved locations and disabled paths, which
        the main visualizer doesn't support.
      </p>
      <p class="text-sm">
        Files exported from this build may lose data if used with the main
        visualizer: saved locations are deleted when the file is saved there,
        and disabled paths are driven.
      </p>
      <div class="mt-auto flex justify-end">
        <Button variant="primary" id={BUTTON_ID} onclick={acknowledge}>
          I Understand
        </Button>
      </div>
    </section>
  </div>
</Modal>
