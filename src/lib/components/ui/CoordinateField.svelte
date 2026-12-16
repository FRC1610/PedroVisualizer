<script lang="ts">
  /**
   * An editable coordinate: a small axis label over the value, with its unit.
   * The browser's up/down arrows, shown on hover like the robot size boxes,
   * and the arrow keys move it a quarter inch.
   */
  interface Props {
    /** Shown above the value, e.g. "X". */
    axis: string;
    value: number;
    /** The input's accessible name, e.g. "End X". */
    ariaLabel: string;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    unit?: string;
    onfocus?: () => void;
    onvalue: (value: number) => void;
  }

  let {
    axis,
    value,
    ariaLabel,
    min,
    max,
    step = 0.25,
    disabled = false,
    unit = "in",
    onfocus,
    onvalue,
  }: Props = $props();
</script>

<label
  class="flex min-w-0 cursor-text flex-col gap-0.5 rounded-lg border border-border bg-base/60 px-2.5 py-1.5 transition focus-within:border-primary/60 has-disabled:cursor-not-allowed has-disabled:opacity-60"
>
  <span class="text-[10px] font-medium tracking-wide text-body uppercase">
    {axis}
  </span>
  <span class="flex items-baseline gap-1">
    <input
      class="w-full min-w-0 bg-transparent font-mono text-sm text-heading tabular-nums outline-none disabled:cursor-not-allowed"
      type="number"
      {min}
      {max}
      {step}
      aria-label={ariaLabel}
      value={Number(value.toFixed(2))}
      {disabled}
      {onfocus}
      oninput={(event) => {
        const parsed = parseFloat(event.currentTarget.value);
        if (!Number.isNaN(parsed)) onvalue(parsed);
      }}
    />
    {#if unit}<span class="text-[10px] text-body">{unit}</span>{/if}
  </span>
</label>
