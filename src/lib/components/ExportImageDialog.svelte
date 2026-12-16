<script lang="ts">
  import { untrack } from "svelte";
  import { get } from "svelte/store";
  import { Moon, Sun } from "@lucide/svelte";
  import type { ColorScheme } from "../../config/defaults";
  import { currentFilePath } from "../../stores";
  import { downloadBlob } from "../../utils/download";
  import { pathStem } from "../../utils/filename";
  import { captureField, hasSchemeVariants } from "../fieldImageExport";
  import { showToast } from "../toast";
  import Button from "./ui/Button.svelte";
  import Modal from "./ui/Modal.svelte";

  interface Props {
    isOpen: boolean;
    /** The field to capture. */
    element: HTMLElement | undefined;
    fieldMap: string | undefined;
    /** The app's current scheme, the starting choice. */
    scheme: ColorScheme;
  }

  let { isOpen = $bindable(), element, fieldMap, scheme }: Props = $props();

  const OPTIONS: { value: ColorScheme; label: string }[] = [
    { value: "dark", label: "Dark" },
    { value: "light", label: "Light" },
  ];

  let background = $state<ColorScheme>("dark");
  let busy = $state(false);
  let variants = $derived(hasSchemeVariants(fieldMap));

  // Start from the app's own look each time the dialog opens.
  $effect(() => {
    if (!isOpen) return;
    background = untrack(() => scheme);
  });

  function close() {
    if (!busy) isOpen = false;
  }

  async function exportImage() {
    if (!element) return;
    busy = true;
    try {
      const blob = await captureField(element, variants ? background : null);
      const name = pathStem(get(currentFilePath)) || "field";
      downloadBlob(blob, `${name}_field.png`);
      showToast("Exported field as image", "success");
      busy = false;
      close();
    } catch (error) {
      console.error("Field image export failed:", error);
      showToast("Couldn't export the field as an image.", "error");
      busy = false;
    }
  }
</script>

<Modal
  {isOpen}
  titleId="export-image-title"
  panelClass="w-full max-w-sm mx-4 p-5"
  onClose={close}
>
  <div class="flex flex-col gap-4">
    <h2 id="export-image-title" class="text-base font-semibold text-heading">
      Export field as image
    </h2>
    <p class="-mt-2 text-sm text-body">
      Saves a PNG of the field with your paths.
    </p>

    <!-- Only fields with a light and a dark image can change background. -->
    {#if variants}
      <fieldset class="flex flex-col gap-2" disabled={busy}>
        <legend class="mb-2 text-xs font-medium text-body">Background</legend>
        <div class="grid grid-cols-2 gap-2">
          {#each OPTIONS as option (option.value)}
            <label
              class={[
                "flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition",
                background === option.value
                  ? "border-primary/60 bg-primary/10 text-heading"
                  : "border-border text-body hover:bg-body/8",
              ]}
            >
              <input
                type="radio"
                name="export-background"
                class="sr-only"
                value={option.value}
                bind:group={background}
              />
              {#if option.value === "dark"}<Moon class="size-4" />{:else}<Sun
                  class="size-4"
                />{/if}
              {option.label}
            </label>
          {/each}
        </div>
      </fieldset>
    {/if}

    <div class="flex items-center justify-end gap-2">
      <Button variant="ghost" onclick={close} disabled={busy}>Cancel</Button>
      <Button variant="primary" onclick={exportImage} disabled={busy}>
        {busy ? "Exporting…" : "Export PNG"}
      </Button>
    </div>
  </div>
</Modal>
