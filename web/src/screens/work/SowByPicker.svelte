<script lang="ts">
  import type { Snippet } from "svelte";
  import { i18n, monthNames } from "../../lib/i18n";
  import { monthEnd, sowByParts } from "../../lib/sowBy";

  // A seed packet's sow-by or use-by date, as packets give it: a month and a year.
  let {
    value = $bindable(),
    children,
  }: {
    value: string;
    /** Shown under the question, such as a note that it was read from a photo. */
    children?: Snippet;
  } = $props();

  const months = $derived(monthNames(i18n.locale));
  const thisYear = new Date().getFullYear();
  const parts = $derived(sowByParts(value));
  // A few years either side, and whatever year is already kept, however far out.
  const years = $derived(
    [
      ...new Set([
        ...Array.from({ length: 9 }, (_, index) => thisYear - 3 + index),
        ...(parts ? [parts.year] : []),
      ]),
    ].sort((a, b) => a - b),
  );

  function set(month: number | null, year: number | null) {
    value = month && year ? monthEnd(year, month) : "";
  }
</script>

<fieldset class="day-picker">
  <legend class="field-label">{i18n.m.work.sowBy.legend}</legend>
  {@render children?.()}
  <div class="sow-by-fields">
    <label>
      {i18n.m.work.sowBy.monthLabel}
      <select
        value={parts?.month ?? ""}
        onchange={(event) =>
          set(
            Number(event.currentTarget.value) || null,
            parts?.year ?? thisYear,
          )}
      >
        <option value="">{i18n.m.work.sowBy.noDate}</option>
        {#each months as name, index (index)}
          <option value={index + 1}>{name}</option>
        {/each}
      </select>
    </label>
    <label>
      {i18n.m.work.sowBy.yearLabel}
      <select
        value={parts?.year ?? ""}
        disabled={!parts}
        onchange={(event) =>
          set(parts?.month ?? null, Number(event.currentTarget.value))}
      >
        {#if !parts}<option value="">{i18n.m.work.sowBy.notSet}</option>{/if}
        {#each years as year (year)}
          <option value={year}>{year}</option>
        {/each}
      </select>
    </label>
  </div>
</fieldset>
