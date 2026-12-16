<script lang="ts">
  import { Lock, LockOpen } from "@lucide/svelte";
  import type { StartPose } from "../../types";
  import { FIELD_SIZE } from "../../config";
  import { updateStartPoint } from "../../model/commands";
  import { useProject } from "../../state/project.svelte";
  import IconButton from "./ui/IconButton.svelte";
  import { fieldClass, labelClass } from "./ui/styles";
  import CoordinateField from "./ui/CoordinateField.svelte";

  const project = useProject();
  let startPoint = $derived(project.doc.startPoint);

  function update(patch: Partial<StartPose>, field?: string) {
    project.apply(updateStartPoint(patch), {
      coalesce: field && `start.${field}`,
    });
  }
</script>

<div class="grid grid-cols-[1fr_1fr_auto] items-end gap-2 px-1">
  <label class="col-span-2 flex flex-col gap-1">
    <span class={labelClass}>Name</span>
    <input
      class={fieldClass}
      value={startPoint.name ?? ""}
      placeholder="start"
      disabled={startPoint.locked}
      oninput={(event) => update({ name: event.currentTarget.value }, "name")}
    />
  </label>
  <IconButton
    label={startPoint.locked ? "Unlock the start" : "Lock the start"}
    active={startPoint.locked}
    onclick={() => update({ locked: !startPoint.locked })}
  >
    {#if startPoint.locked}<Lock />{:else}<LockOpen />{/if}
  </IconButton>

  {#each ["x", "y"] as const as axis (axis)}
    <CoordinateField
      axis={axis.toUpperCase()}
      ariaLabel={`Start ${axis.toUpperCase()}`}
      value={startPoint[axis]}
      min={0}
      max={FIELD_SIZE}
      disabled={startPoint.locked}
      onvalue={(value) => update({ [axis]: value }, axis)}
    />
  {/each}
</div>
