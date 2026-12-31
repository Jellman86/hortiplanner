<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import FileDown from "@lucide/svelte/icons/file-down";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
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
  import { helpCopy } from "../../lib/helpCopy";
  import { money, plantName } from "../../lib/work";
  import BarList from "../BarList.svelte";
  import DataTable from "../DataTable.svelte";
  import HelpTip from "../HelpTip.svelte";
  import { i18n } from "../../lib/i18n";

  // What the plants cost and made, for the owner, above the growing figures.
  let { onCosts }: { onCosts: () => void } = $props();

  const loader = createLoader(
    i18n.m.money.moneyFigures.theCostAndProfitFiguresCouldnt,
  );
  let started = $state<StartedIn>("ThisYear");
  let figures = $state<MoneyFigures | null>(null);
  // The choice the figures on show belong to, so a slow reply never sits under another choice's words.
  let shownFor = $state<StartedIn>("ThisYear");

  function choose(choice: StartedIn) {
    if (choice !== started) {
      started = choice;
      figures = null;
    }
  }

  async function load(chosen: StartedIn) {
    await loader.run(
      async () => {
        const data = expectLoaded(
          await api.GET("/api/figures/money", {
            params: { query: { started: chosen } },
          }),
          i18n.m.money.moneyFigures.theCostAndProfitFiguresCouldnt,
        );

        // A reply for a choice no longer made is left alone.
        if (chosen === started) {
          figures = data;
          shownFor = chosen;
        }
      },
      { reset: true },
    );
  }

  $effect(() => {
    void load(started);
  });

  const costLabel = (side: "withVat" | "beforeVat") =>
    side === "withVat"
      ? i18n.m.money.moneyFigures.costWithVat
      : i18n.m.money.moneyFigures.costBeforeVat;

  const plantColumns = $derived.by((): Column<PlantMoney>[] => {
    const counts = figures?.counts ?? "WithVat";
    const [primarySide] = costOrder(counts);
    return [
      {
        label: i18n.m.money.moneyFigures.plant,
        value: (row) => plantName(row.commonName, row.variety),
      },
      {
        label: i18n.m.money.moneyFigures.batches,
        value: (row) => Number(row.batches),
        numeric: true,
      },
      {
        label: i18n.m.money.moneyFigures.sold,
        value: (row) => Number(row.sold),
        numeric: true,
      },
      {
        label: i18n.m.money.moneyFigures.takings,
        value: (row) => counting(row.takings, counts),
        text: (row) => money(counting(row.takings, counts)),
        numeric: true,
      },
      {
        label: costLabel(primarySide),
        value: (row) => (row.cost ? Number(row.cost[primarySide]) : null),
        text: (row) => costCell(row.cost, row.complete, primarySide),
        numeric: true,
        strong: true,
        hint: i18n.m.money.moneyFigures.theFiguresThatCount,
        cell: costComparisonCell,
      },
      {
        label: i18n.m.money.moneyFigures.profit,
        value: (row) => (row.profit ? counting(row.profit, counts) : null),
        text: (row) => figureCell(row.profit, counts),
        numeric: true,
      },
      {
        label: i18n.m.money.moneyFigures.costForEachPlant,
        value: (row) => (row.each ? counting(row.each, counts) : null),
        text: (row) => figureCell(row.each, counts),
        numeric: true,
      },
      {
        label: i18n.m.money.moneyFigures.lostPlantsHadCost,
        value: (row) =>
          row.lostValue ? counting(row.lostValue, counts) : null,
        text: (row) => lostCell(row, counts),
        numeric: true,
        tooltip: helpCopy.terms.lostPlantsValue,
      },
    ];
  });

  /** Where the last word starts, so the help button beside it never drops to a line of its own. Chinese and
      Japanese have no spaces, so there it's the last two characters. */
  const lastWordAt = (words: string) =>
    words.includes(" ") ? words.lastIndexOf(" ") + 1 : words.length - 2;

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
        label: i18n.m.money.moneyFigures.takings,
        value: (row) => counting(row.takings, counts),
        text: (row) => money(counting(row.takings, counts)),
        numeric: true,
      },
      {
        label: i18n.m.money.moneyFigures.cost,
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
        label: i18n.m.money.moneyFigures.profit,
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
            get title() {
              return i18n.m.money.moneyFigures.byYearStarted;
            },
            get caption() {
              return i18n.m.money.moneyFigures.takingsByYearStarted;
            },
            get heading() {
              return i18n.m.money.moneyFigures.yearStarted;
            },
            rows: figures.byYear,
          },
          {
            get title() {
              return i18n.m.money.moneyFigures.bySupplier;
            },
            get caption() {
              return i18n.m.money.moneyFigures.takingsBySupplier;
            },
            get heading() {
              return i18n.m.money.moneyFigures.supplier;
            },
            rows: figures.bySupplier,
          },
        ].filter((group) => group.rows.length > 0)
      : [],
  );

  const unbatched = $derived(
    figures ? figures.plants.filter((plant) => plant.unbatched) : [],
  );
</script>

{#snippet costComparisonCell(row: PlantMoney)}
  {@const counts = figures?.counts ?? "WithVat"}
  {@const [primarySide, secondarySide] = costOrder(counts)}
  <span class="cost-cell-stack">
    <strong>{costCell(row.cost, row.complete, primarySide)}</strong>
    <small class="muted">
      {secondarySide === "beforeVat"
        ? i18n.t(i18n.m.money.moneyFigures.exVat, {
            cost: costCell(row.cost, row.complete, secondarySide),
          })
        : i18n.t(i18n.m.money.moneyFigures.incVat, {
            cost: costCell(row.cost, row.complete, secondarySide),
          })}
    </small>
  </span>
{/snippet}

<section class="stack money-figures" aria-labelledby="money-figures-heading">
  <h2 id="money-figures-heading">
    {i18n.m.money.moneyFigures.whatThePlantsCostAndMade}
  </h2>

  <p id="started-in">{i18n.m.money.moneyFigures.batchesToCount}</p>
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

  {#if loader.loading}
    <Loading text={i18n.m.money.moneyFigures.workingOutTheFigures} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(started)} />
  {:else if figures}
    {@const counts = figures.counts}
    <p class="muted">{countsSentence(figures.vatRegistered)}</p>

    {#if figures.plants.length === 0}
      <p class="note-empty muted">{emptySentence(shownFor)}</p>
    {:else}
      <div class="stat-tiles money-tiles">
        {#each tiles(figures) as tile (tile.key)}
          <div class="stat-tile">
            {#if tile.amount}
              <strong>{tile.amount}</strong>
              {#if tile.key === "lost"}
                <span class="tile-label-with-help">
                  {tile.words.slice(0, lastWordAt(tile.words))}<span
                    class="last-word"
                  >
                    {tile.words.slice(lastWordAt(tile.words))}
                    <HelpTip
                      topic={i18n.m.money.moneyFigures.lostPlantsValue}
                      text={helpCopy.terms.lostPlantsValue}
                    />
                  </span>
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
          <p>{soFarNote()}</p>
          <div>
            <button class="secondary" onclick={onCosts}>
              {i18n.m.money.moneyFigures.goToCostsToFillIn}
              <ArrowRight size={16} aria-hidden="true" />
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
          caption={i18n.m.money.moneyFigures.whatEachPlantCostAndMade}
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
              caption={group.caption}
              rows={group.rows.map((row) => ({
                label: row.name,
                value: counting(row.takings, counts),
                text: money(counting(row.takings, counts)),
              }))}
            />
            <details>
              <summary>{i18n.m.money.moneyFigures.seeTheNumbers}</summary>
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
        <h3>{i18n.m.money.moneyFigures.eachPlant}</h3>
        <div class="card-grid">
          {#each figures.plants as plant (plant.plantId)}
            <section class="card stack tight">
              <h4>{plantName(plant.commonName, plant.variety)}</h4>
              <dl class="figure-facts">
                <dt>{i18n.m.money.moneyFigures.batches}</dt>
                <dd>{plant.batches}</dd>
                <dt>{i18n.m.money.moneyFigures.sold}</dt>
                <dd>{plant.sold}</dd>
                <dt>{i18n.m.money.moneyFigures.takings}</dt>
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
                <dt>{i18n.m.money.moneyFigures.profit}</dt>
                <dd>{figureCell(plant.profit, counts)}</dd>
                <dt>{i18n.m.money.moneyFigures.costForEachPlant}</dt>
                <dd>{figureCell(plant.each, counts)}</dd>
                <dt class="dt-with-help">
                  {i18n.m.money.moneyFigures.lostPlantsHadCost}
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
        <FileDown size={16} aria-hidden="true" />
        {i18n.m.money.moneyFigures.downloadTheseFiguresCsv}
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

  .last-word {
    white-space: nowrap;
  }

  .dt-with-help {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .figure-grid details :global(.data-table td:first-child) {
    overflow-wrap: break-word;
    word-break: normal;
  }

  .cost-cell-stack {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.1rem;
    white-space: nowrap;
  }

  .cost-cell-stack small {
    font-size: 0.78rem;
  }

  .money-figures :global(.wide-only .data-table th),
  .money-figures :global(.wide-only .data-table th button) {
    white-space: normal;
  }

  .money-figures :global(.wide-only .data-table th),
  .money-figures :global(.wide-only .data-table td) {
    padding-inline: 0.55rem;
  }
</style>
