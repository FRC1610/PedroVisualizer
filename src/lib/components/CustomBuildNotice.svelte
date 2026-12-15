<script lang="ts">
  import { TriangleAlert } from "@lucide/svelte";
  import Modal from "./ui/Modal.svelte";
  import Button from "./ui/Button.svelte";
  import { BUILD_NAME } from "../../version";

  /** Set once the user has acknowledged the notice in this browser. */
  const STORAGE_KEY = "customBuildNoticeAcknowledged";

  function acknowledged(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  const BUTTON_ID = "custom-build-notice-ok";

  let open = $state(!acknowledged());

  // Focus the button so Enter or Space acknowledges.
  $effect(() => {
    if (open) document.getElementById(BUTTON_ID)?.focus();
  });

  function acknowledge() {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Storage unavailable: the notice shows again on the next visit.
    }
    open = false;
  }
</script>

<!-- Shown on the first visit; only the button closes it. -->
<Modal
  isOpen={open}
  titleId="custom-build-notice-title"
  closeOnEscape={false}
  closeOnBackdrop={false}
>
  <div class="flex flex-col gap-4">
    <h2
      id="custom-build-notice-title"
      class="flex items-center gap-2 text-base font-semibold text-heading"
    >
      <TriangleAlert class="size-5 text-warning" />
      Warning: {BUILD_NAME}
    </h2>
    <p class="text-sm">
      This is a custom build of the Pedro Pathing Visualizer. It adds saved
      locations and disabled paths, which the main visualizer doesn't support.
    </p>
    <p class="text-sm">
      Files exported from this build may lose data if used with the main
      visualizer: saved locations are deleted when the file is saved there, and
      disabled paths are driven.
    </p>
    <div class="flex justify-end">
      <Button variant="primary" id={BUTTON_ID} onclick={acknowledge}>
        I Understand
      </Button>
    </div>
  </div>
</Modal>
