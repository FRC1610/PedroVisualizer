<script lang="ts">
  import { untrack } from "svelte";
  import { FileUp } from "@lucide/svelte";
  import { updateRobot } from "../../model/commands";
  import { useProject } from "../../state/project.svelte";
  import type { RobotConfig } from "../../types";
  import {
    parseTuning,
    round,
    type TuningField,
  } from "../../utils/tuningImport";
  import { tuningDialogOpen } from "../savedLocationDialog";
  import { showToast } from "../toast";
  import Button from "./ui/Button.svelte";
  import Modal from "./ui/Modal.svelte";

  const project = useProject();

  const LABELS: Record<TuningField, string> = {
    forwardVelocity: "Forward velocity",
    strafeVelocity: "Strafe velocity",
    maxDeceleration: "Max decel",
  };
  const UNITS: Record<TuningField, string> = {
    forwardVelocity: "in/s",
    strafeVelocity: "in/s",
    maxDeceleration: "in/s²",
  };
  const PLACEHOLDER =
    "c.maxAchievableForwardVelocity.set(80.1);\nc.maxAchievableStrafeVelocity.set(60.4);\n…";

  let text = $state("");
  let fileName = $state<string | null>(null);
  /** Ticked rows; a row starts ticked when the parser recommends it. */
  let picked = $state<Partial<Record<TuningField, boolean>>>({});

  let result = $derived(parseTuning(text));

  // Tick the recommended values whenever the text gives a new set.
  $effect(() => {
    const values = result.values;
    picked = untrack(() =>
      Object.fromEntries(values.map((v) => [v.field, v.recommended])),
    );
  });

  // Start empty each time the dialog opens.
  $effect(() => {
    if (!$tuningDialogOpen) return;
    untrack(() => {
      text = "";
      fileName = null;
    });
  });

  const current = (field: TuningField) =>
    field === "maxDeceleration"
      ? project.doc.robot.maxDeceleration || project.doc.robot.maxAcceleration
      : project.doc.robot[field];

  let chosen = $derived(result.values.filter((v) => picked[v.field]));

  function close() {
    tuningDialogOpen.set(false);
  }

  function openFile() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".java,.kt,.txt,.json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      text = await file.text();
      fileName = file.name;
    };
    input.click();
  }

  function apply() {
    const patch: Partial<RobotConfig> = {};
    for (const value of chosen) patch[value.field] = round(value.value);
    project.apply(updateRobot(patch));
    const n = chosen.length;
    showToast(`Updated ${n} motion setting${n === 1 ? "" : "s"}`, "success");
    close();
  }
</script>

<Modal
  isOpen={$tuningDialogOpen}
  titleId="tuning-import-title"
  panelClass="w-full max-w-lg mx-4 p-5"
  onClose={close}
>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-1">
      <h2 id="tuning-import-title" class="text-base font-semibold text-heading">
        Import tuning results
      </h2>
      <p class="text-sm text-body">
        Paste the code the Pedro Pathing tuner gives you, or open your Constants
        file. Reads the Foresight tuner and Pedro Pathing 1 and 2.
      </p>
    </div>

    <div class="flex flex-col gap-1.5">
      <div class="flex items-center justify-between gap-2">
        <label for="tuning-text" class="text-xs font-medium text-body">
          {fileName ?? "Tuning output"}
        </label>
        <Button size="sm" variant="ghost" onclick={openFile}>
          <FileUp class="size-3.5" /> Open file…
        </Button>
      </div>
      <textarea
        id="tuning-text"
        bind:value={text}
        oninput={() => (fileName = null)}
        rows="7"
        spellcheck="false"
        placeholder={PLACEHOLDER}
        class="w-full resize-y rounded-lg border border-border bg-base/60 px-2.5 py-2 font-mono text-xs text-heading placeholder:text-body/50 focus:border-primary/60 focus:outline-none"
      ></textarea>
    </div>

    {#if text.trim() && result.values.length === 0}
      <p class="rounded-lg bg-body/8 px-3 py-2 text-sm text-body">
        No tuning values found. Paste the tuner's code, or the part of your
        Constants file with the velocities.
      </p>
    {:else if result.values.length}
      <div class="flex flex-col gap-1.5">
        {#if result.library}
          <p class="text-xs text-body">Read as {result.library}.</p>
        {/if}
        <ul class="flex flex-col gap-px" aria-label="Values found">
          {#each result.values as value (value.field)}
            <li class="rounded-md px-2 py-1.5 hover:bg-body/8">
              <label class="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  class="size-4 shrink-0 accent-primary"
                  checked={picked[value.field]}
                  onchange={(event) =>
                    (picked[value.field] = event.currentTarget.checked)}
                />
                <span class="flex-1 text-heading">{LABELS[value.field]}</span>
                <span class="font-mono text-xs text-body tabular-nums">
                  {round(current(value.field))} →
                  <span class="text-heading">{round(value.value)}</span>
                  {UNITS[value.field]}
                </span>
              </label>
              <p class="mt-0.5 pl-6 text-xs text-body">
                From <code class="font-mono">{value.source}</code>.
                {value.note ?? ""}
              </p>
            </li>
          {/each}
        </ul>
        <p class="text-xs text-body">
          The tuner doesn't measure acceleration or turn rate; set those in
          Motion.
        </p>
      </div>
    {/if}

    <div class="flex items-center justify-end gap-2">
      <Button variant="ghost" onclick={close}>Cancel</Button>
      <Button variant="primary" disabled={chosen.length === 0} onclick={apply}>
        Apply {chosen.length || ""}
      </Button>
    </div>
  </div>
</Modal>
