<script lang="ts">
  import { api } from "../../api/client";
  import {
    altogetherSentence,
    costSubject,
    perPlantSentences,
    soFarSentence,
    takingsSentences,
    type Costing,
  } from "../../lib/costs";
  import { i18n } from "../../lib/i18n";

  // "What it cost", on a batch's trace report: the whole cost and what each plant has cost, for the owner. An inspector
  // may be looking at the screen too and needn't see what the nursery paid, so it waits behind a button and is left off
  // the printed report.
  let { batchId }: { batchId: string } = $props();

  let costing = $state<Costing | null>(null);
  let problem = $state("");
  let shown = $state(false);

  function toggle() {
    shown = !shown;
    if (shown && !costing) void load();
  }

  async function load() {
    problem = "";
    try {
      const { data, response } = await api.GET("/api/batches/{id}/costing", {
        params: { path: { id: batchId } },
      });
      costing = response.ok ? (data ?? null) : null;
      problem =
        response.ok && data
          ? ""
          : i18n.m.money.traceCost.whatThisBatchCostCouldntBe;
    } catch {
      problem = i18n.m.money.traceCost.whatThisBatchCostWillShow;
    }
  }

  const nothingSpent = $derived(
    !!costing?.total &&
      Number(costing.total.withVat) === 0 &&
      Number(costing.total.beforeVat) === 0,
  );
</script>

<section
  class="stack no-print"
  aria-label={i18n.m.money.traceCost.whatItCostAndTook}
>
  <button
    type="button"
    class="secondary trace-cost-toggle"
    aria-expanded={shown}
    onclick={toggle}
  >
    {shown
      ? i18n.m.money.traceCost.hideWhatItCost
      : i18n.m.money.traceCost.showWhatItCost}
  </button>
  {#if shown}
    <h2>{i18n.m.money.traceCost.whatItCostAndTook}</h2>
    {#if problem}<p class="muted">{problem}</p>{/if}
    {#if costing}
      {#if nothingSpent}
        <p>{i18n.m.money.traceCost.nothingHasBeenSpentOnThis}</p>
      {:else if costing.total}
        <p>
          {altogetherSentence(costing.total, costing.counts)}
        </p>
        {#each perPlantSentences(costing) as sentence, index (index)}
          <p>{sentence}</p>
        {/each}
      {:else if costing.material.state === "NotKnown"}
        <p class="muted">
          {i18n.m.money.costs.nobodyKnows[costSubject(costing.source)]}
        </p>
      {:else}
        <p class="muted">
          {i18n.m.money.costs.nobodyHasSaidYet[costSubject(costing.source)]}
        </p>
      {/if}
      <!-- What it took is said whether or not its cost is known. -->
      {#each takingsSentences(costing) as sentence, index (index)}
        <p>{sentence}</p>
      {/each}
      {#if soFarSentence(costing)}<p>{soFarSentence(costing)}</p>{/if}
    {/if}
  {/if}
</section>

<style>
  .trace-cost-toggle {
    align-self: flex-start;
  }
</style>
