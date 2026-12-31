<script lang="ts">
  import { formatNumber, i18n } from "../lib/i18n";

  // One series as horizontal bars, each labelled with its value at the tip.
  // The series picks the colour: 1 for how many plants, 2 for survival, 3 for losses.
  let {
    rows,
    caption,
    max,
    series = 1,
  }: {
    rows: { label: string; value: number; text?: string }[];
    caption: string;
    max?: number;
    series?: 1 | 2 | 3;
  } = $props();

  const largest = $derived(max ?? Math.max(1, ...rows.map((row) => row.value)));
</script>

<dl class="bar-list series-{series}" aria-label={caption}>
  {#each rows as row (row.label)}
    {@const shown = row.text ?? formatNumber(row.value, i18n.locale)}
    <dt>{row.label}</dt>
    <dd title="{row.label}: {shown}">
      <span class="bar-track">
        <span
          class="bar"
          style:min-width={row.value > 0 ? "2px" : null}
          style:width="{Math.min(
            100,
            Math.max(0, (row.value / largest) * 100),
          )}%"
        ></span>
      </span>
      <span class="bar-value">{shown}</span>
    </dd>
  {/each}
</dl>
