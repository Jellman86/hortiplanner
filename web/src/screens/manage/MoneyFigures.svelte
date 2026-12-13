<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import FileDown from "@lucide/svelte/icons/file-down";
  import { api } from "../../api/client";
  import { countsSentence } from "../../lib/costs";
  import { isOn } from "../../lib/features.svelte";
  import {
    costCell,
    costOrder,
    counting,
    emptySentence,
    figureCell,
    notKnownSentence,
    soFarNote,
    startedChoices,
    tillSentence,
    tiles,
    unansweredSentence,
    unbatchedNote,
    unbatchedSentence,
    type GroupMoney,
    type MoneyFigures,
    type PlantMoney,
    type StartedIn,
  } from "../../lib/moneyFigures";
  import type { Column } from "../../lib/table";
  import { attempt } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { money, plantName } from "../../lib/work";
  import BarList from "../BarList.svelte";
  import DataTable from "../DataTable.svelte";
  import HelpTip from "../HelpTip.svelte";

  // What the plants cost and made, for the owner, above the growing figures.
  let { onCosts }: { onCosts: () => void } = $props();

  let started = $state<StartedIn>("ThisYear");
  let figures = $state<MoneyFigures | null>(null);
  // The choice the figures on show belong to, so a slow reply never sits under another choice's words.
  let shownFor = $state<StartedIn>("ThisYear");
  let problem = $state("");

  function choose(choice: StartedIn) {
    if (choice !== started) {
      started = choice;
      figures = null;
    }
  }

  async function load(chosen: StartedIn) {
    problem = "";
    await attempt(
      async () => {
        const data = (
          await api.GET("/api/figures/money", {
            params: { query: { started: chosen } },
          })
        ).data;

        // A reply for a choice no longer made is left alone.
        if (chosen === started) {
          figures = data ?? null;
          shownFor = chosen;
        }
      },
      (message) => (problem = message),
    );
  }

  $effect(() => {
    void load(started);
  });

  const costLabel = (side: "withVat" | "beforeVat") =>
    side === "withVat" ? "Cost with VAT" : "Cost before VAT";

  const plantColumns = $derived.by((): Column<PlantMoney>[] => {
    const counts = figures?.counts ?? "WithVat";
    return [
      {
        label: "Plant",
        value: (row) => plantName(row.commonName, row.variety),
      },
      { label: "Batches", value: (row) => Number(row.batches), numeric: true },
      { label: "Sold", value: (row) => Number(row.sold), numeric: true },
      {
        label: "Takings",
        value: (row) => counting(row.takings, counts),
        text: (row) => money(counting(row.takings, counts)),
        numeric: true,
      },
      ...costOrder(counts).map((side, index): Column<PlantMoney> => ({
        label: costLabel(side),
        value: (row) => (row.cost ? Number(row.cost[side]) : null),
        text: (row) => costCell(row.cost, row.complete, side),
        numeric: true,
        strong: index === 0,
        hint: index === 0 ? "the figures that count" : undefined,
      })),
      {
        label: "Profit",
        value: (row) => (row.profit ? counting(row.profit, counts) : null),
        text: (row) => figureCell(row.profit, counts),
        numeric: true,
      },
      {
        label: "Cost for each plant",
        value: (row) => (row.each ? counting(row.each, counts) : null),
        text: (row) => figureCell(row.each, counts),
        numeric: true,
      },
      {
        label: "Lost plants had cost",
        value: (row) =>
          row.lostValue ? counting(row.lostValue, counts) : null,
        text: (row) => lostCell(row, counts),
        numeric: true,
        tooltip: helpCopy.terms.lostPlantsValue,
      },
    ];
  });

  /** What lost plants had cost, "so far" while a batch has no answer. */
  const lostCell = (row: PlantMoney, counts: MoneyFigures["counts"]) =>
    costCell(
      row.lostValue,
      row.complete,
      counts === "BeforeVat" ? "beforeVat" : "withVat",
    );

  const groupColumns = (label: string): Column<GroupMoney>[] => {
    const counts = figures?.counts ?? "WithVat";
    return [
      { label, value: (row) => row.name },
      {
        label: "Takings",
        value: (row) => counting(row.takings, counts),
        text: (row) => money(counting(row.takings, counts)),
        numeric: true,
      },
      {
        label: "Cost",
        value: (row) => (row.cost ? counting(row.cost, counts) : null),
        text: (row) =>
          costCell(
            row.cost,
            row.complete,
            counts === "BeforeVat" ? "beforeVat" : "withVat",
          ),
        numeric: true,
      },
      {
        label: "Profit",
        value: (row) => (row.profit ? counting(row.profit, counts) : null),
        text: (row) => figureCell(row.profit, counts),
        numeric: true,
      },
    ];
  };

  const groups = $derived(
    figures
      ? [
          {
            title: "By year started",
            heading: "Year started",
            rows: figures.byYear,
          },
          {
            title: "By supplier",
            heading: "Supplier",
            rows: figures.bySupplier,
          },
        ].filter((group) => group.rows.length > 0)
      : [],
  );

  const unbatched = $derived(
    figures ? figures.plants.filter((plant) => plant.unbatched) : [],
  );
</script>

<section class="stack money-figures" aria-labelledby="money-figures-heading">
  <h2 id="money-figures-heading">What the plants cost and made</h2>

  <p id="started-in">Batches to count</p>
  <div class="segmented" role="group" aria-labelledby="started-in">
    {#each startedChoices as choice (choice.value)}
      <button
        class={started === choice.value ? "" : "secondary"}
        aria-pressed={started === choice.value}
        onclick={() => choose(choice.value)}
      >
        {choice.label}
      </button>
    {/each}
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if !figures && !problem}
    <p class="muted" role="status">Working out the figures…</p>
  {/if}

  {#if figures}
    {@const counts = figures.counts}
    <p class="muted">{countsSentence(figures.vatRegistered)}</p>

    {#if figures.plants.length === 0}
      <p class="note-empty muted">{emptySentence(shownFor)}</p>
    {:else}
      <div class="stat-tiles money-tiles">
        {#each tiles(figures) as tile (tile.key)}
          <div
            class="stat-tile"
            use:tooltip={tile.key === "lost"
              ? helpCopy.terms.lostPlantsValue
              : ""}
          >
            {#if tile.amount}
              <strong>{tile.amount}</strong>
              {#if tile.key === "lost"}
                <span class="tile-label-with-help">
                  <span>{tile.words}</span>
                  <HelpTip
                    topic="lost plants value"
                    text={helpCopy.terms.lostPlantsValue}
                  />
                </span>
              {:else}
                <span>{tile.words}</span>
              {/if}
            {:else}
              <p class="unknown">{tile.words}</p>
            {/if}
            {#if tile.compare}<span class="compare">{tile.compare}</span>{/if}
          </div>
        {/each}
      </div>

      {#if Number(figures.unanswered) > 0}
        <div class="card caution stack tight">
          <p>{unansweredSentence(Number(figures.unanswered))}</p>
          <p>{soFarNote}</p>
          <div>
            <button class="secondary" onclick={onCosts}>
              Go to Costs to fill in <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      {/if}

      {#if Number(figures.notKnown) > 0}
        <p class="muted">{notKnownSentence(Number(figures.notKnown))}</p>
      {/if}

      {#if isOn("TraySales") && Number(figures.till.taken) > 0}
        <p>{tillSentence(figures.till, shownFor)}</p>
      {/if}

      <div class="wide-only stack tight">
        <DataTable
          rows={figures.plants}
          columns={plantColumns}
          key={(row) => row.plantId}
          caption="What each plant cost and made"
        />
        {#each unbatched as plant (plant.plantId)}
          <p class="muted">{unbatchedNote(plant, counts)}</p>
        {/each}
      </div>

      <div class="figure-grid">
        {#each groups as group (group.title)}
          <section class="card">
            <h3>{group.title}</h3>
            <BarList
              caption="Takings, {group.title.toLowerCase()}"
              rows={group.rows.map((row) => ({
                label: row.name,
                value: counting(row.takings, counts),
                text: money(counting(row.takings, counts)),
              }))}
            />
            <details>
              <summary>See the numbers</summary>
              <DataTable
                rows={group.rows}
                columns={groupColumns(group.heading)}
                key={(row) => row.name}
                caption={group.title}
                fit
              />
            </details>
          </section>
        {/each}
      </div>

      <!-- On a phone, a card for each plant. -->
      <div class="narrow-only stack">
        <h3>Each plant</h3>
        <div class="card-grid">
          {#each figures.plants as plant (plant.plantId)}
            <section class="card stack tight">
              <h4>{plantName(plant.commonName, plant.variety)}</h4>
              <dl class="figure-facts">
                <dt>Batches</dt>
                <dd>{plant.batches}</dd>
                <dt>Sold</dt>
                <dd>{plant.sold}</dd>
                <dt>Takings</dt>
                <dd>{money(counting(plant.takings, counts))}</dd>
                {#each costOrder(counts) as side, index (side)}
                  <dt>{costLabel(side)}</dt>
                  <dd>
                    {#if index === 0}<strong>
                        {costCell(plant.cost, plant.complete, side)}
                      </strong>{:else}{costCell(
                        plant.cost,
                        plant.complete,
                        side,
                      )}{/if}
                  </dd>
                {/each}
                <dt>Profit</dt>
                <dd>{figureCell(plant.profit, counts)}</dd>
                <dt>Cost for each plant</dt>
                <dd>{figureCell(plant.each, counts)}</dd>
                <dt class="dt-with-help">
                  <span>Lost plants had cost</span>
                  <HelpTip
                    topic="lost plants value"
                    text={helpCopy.terms.lostPlantsValue}
                  />
                </dt>
                <dd>{lostCell(plant, counts)}</dd>
              </dl>
              {#if plant.unbatched}
                <p class="muted">{unbatchedSentence(plant, counts)}</p>
              {/if}
            </section>
          {/each}
        </div>
      </div>
    {/if}

    <div>
      <a
        class="button secondary"
        href="/api/figures/money.csv?started={shownFor}"
        download
      >
        <FileDown size={16} aria-hidden="true" /> Download these figures (CSV)
      </a>
    </div>
  {/if}
</section>

<style>
  .money-tiles .compare {
    font-size: 0.8rem;
  }

  .money-tiles .unknown {
    margin: 0;
    color: var(--muted);
  }

  .tile-label-with-help,
  .dt-with-help {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }
</style>
