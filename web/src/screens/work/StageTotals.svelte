<script lang="ts">
  import { stageTotals } from "../../lib/placeTotals";
  import type { ProductionRow } from "../../lib/production";

  // How many plants are at each stage, in growing order: the figures on Production's own stage buttons.
  let { rows, label }: { rows: ProductionRow[]; label: string } = $props();

  const totals = $derived(stageTotals(rows));
</script>

<ul class="stage-totals" aria-label={label}>
  {#each totals as item (item.label)}
    <li class="pill"><span>{item.label} {item.total}</span></li>
  {/each}
</ul>
