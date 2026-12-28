<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import HubNav from "../HubNav.svelte";
  import PageHeader from "../PageHeader.svelte";
  import { lossWords } from "../../lib/losses";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import type { Column } from "../../lib/table";
  import type { Schemas } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { lossReasons, percent, plantName } from "../../lib/work";
  import BarList from "../BarList.svelte";
  import DataTable from "../DataTable.svelte";
  import HelpTip from "../HelpTip.svelte";
  import { aboutFigures, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { isOn } from "../../lib/features.svelte";
  import MoneyFigures from "./MoneyFigures.svelte";
  import { formatMonthShort, i18n } from "../../lib/i18n";

  let {
    onBack,
    onCosts,
    onStartBatch,
    onAsk,
  }: {
    onBack: () => void;
    onCosts: () => void;
    onStartBatch?: () => void;
    onAsk?: (about: AskAbout) => void;
  } = $props();

  // Beneath "How the plants are growing" while the money figures sit above it, so headings stay in order.
  const sub = $derived(isOn("Costs") ? "h3" : "h2");

  type PlantFigures = Schemas["PlantFigures"];
  type GroupFigures = Schemas["GroupFigures"];

  let figures = $state<Schemas["Figures"] | null>(null);

  const reasonLabel = (reason: string) =>
    lossReasons.find((item) => item.reason === reason)?.label ?? reason;

  const rate = (value: number | string | null | undefined) =>
    value === null || value === undefined ? null : Number(value);

  /** "2026-11" as "Nov 2026". */
  const monthLabel = (name: string) => {
    const [year, month] = name.split("-").map(Number);
    return year && month
      ? formatMonthShort(year, month - 1, i18n.locale)
      : name;
  };

  // Seed sown "about so many" gives a rate that is only approximate, and says so.
  const germination = (
    value: number | string | null | undefined,
    approximate: boolean | undefined,
  ) =>
    approximate && value != null
      ? i18n.t(i18n.m.money.figures.about, { percent: percent(value) })
      : percent(value);

  const plantColumns: Column<PlantFigures>[] = [
    {
      get label() {
        return i18n.m.money.figures.plant;
      },
      value: (row) => plantName(row.commonName, row.variety),
    },
    {
      get label() {
        return i18n.m.money.figures.started;
      },
      value: (row) => Number(row.started),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.figures.germination;
      },
      value: (row) => rate(row.germinationRate),
      text: (row) =>
        germination(row.germinationRate, row.germinationApproximate),
      numeric: true,
      tooltip: helpCopy.terms.germination,
    },
    {
      get label() {
        return i18n.m.money.figures.survival;
      },
      value: (row) => rate(row.survivalRate),
      text: (row) => percent(row.survivalRate),
      numeric: true,
      tooltip: helpCopy.terms.survival,
    },
    {
      get label() {
        return i18n.m.money.figures.lost;
      },
      value: (row) => Number(row.lost),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.figures.counted;
      },
      value: (row) => Number(row.adjusted),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.figures.sold;
      },
      value: (row) => Number(row.sold),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.figures.growingNow;
      },
      value: (row) => Number(row.growingNow),
      numeric: true,
    },
  ];

  const groupColumns = (
    label: string,
    name = (row: GroupFigures) => row.name,
    startedLabel = i18n.m.money.figures.started,
    lostLabel = i18n.m.money.figures.lost,
  ) =>
    [
      { label, value: name },
      {
        label: startedLabel,
        value: (row) => Number(row.started),
        numeric: true,
      },
      {
        label: i18n.m.money.figures.germination,
        value: (row) => rate(row.germinationRate),
        text: (row) =>
          germination(row.germinationRate, row.germinationApproximate),
        numeric: true,
        tooltip: helpCopy.terms.germination,
      },
      {
        label: i18n.m.money.figures.survival,
        value: (row) => rate(row.survivalRate),
        text: (row) => percent(row.survivalRate),
        numeric: true,
        tooltip: helpCopy.terms.survival,
      },
      { label: lostLabel, value: (row) => Number(row.lost), numeric: true },
      {
        label: i18n.m.money.figures.counted,
        value: (row) => Number(row.adjusted),
        numeric: true,
      },
    ] as Column<GroupFigures>[];

  const survivalBars = (
    groups: GroupFigures[],
    name = (row: GroupFigures) => row.name,
  ) =>
    groups
      .filter((group) => group.survivalRate !== null)
      .map((group) => ({
        label: name(group),
        value: Number(group.survivalRate) * 100,
        text: percent(group.survivalRate),
      }));

  const breakdowns = $derived(
    figures
      ? [
          {
            get title() {
              return i18n.m.money.figures.survivalBySupplier;
            },
            get heading() {
              return i18n.m.money.figures.supplier;
            },
            groups: figures.bySupplier,
            name: (row: GroupFigures) => row.name,
          },
          {
            get title() {
              return i18n.m.money.figures.survivalByPlace;
            },
            get heading() {
              return i18n.m.money.figures.place;
            },
            get startedLabel() {
              return i18n.m.money.figures.arrived;
            },
            get lostLabel() {
              return i18n.m.money.figures.lostThere;
            },
            get helpTopic() {
              return i18n.m.money.figures.survivalByPlace2;
            },
            help: helpCopy.terms.survivalByPlace,
            groups: figures.byPlace,
            name: (row: GroupFigures) => row.name,
          },
          {
            get title() {
              return i18n.m.money.figures.survivalByMonthStarted;
            },
            get heading() {
              return i18n.m.money.figures.month;
            },
            groups: figures.bySeason,
            name: (row: GroupFigures) => monthLabel(row.name),
          },
        ].filter((item) => item.groups.length > 0)
      : [],
  );

  const loader = createLoader(
    i18n.m.money.figures.growingFiguresCouldntBeLoadedJust,
  );

  async function load(reset = false) {
    await loader.run(
      async () => {
        figures = expectLoaded(
          await api.GET("/api/figures"),
          i18n.m.money.figures.growingFiguresCouldntBeLoadedJust,
        );
      },
      { reset },
    );
  }

  onMount(() => void load());
  const subject = $derived(aboutFigures());
  describePage(() => ({
    page: i18n.m.nav.pages.figures,
    about: subject,
    showing: null,
  }));
</script>

<main class="page-wide">
  <PageHeader title={i18n.m.money.figures.figures} />
  <HubNav page="figures" />
  {#if onAsk}
    <div class="row">
      <AskAboutButton about={subject} {onAsk} />
    </div>
  {/if}

  {#if isOn("Costs")}
    <MoneyFigures {onCosts} />
    <h2>{i18n.m.money.figures.howThePlantsAreGrowing}</h2>
  {/if}

  {#if loader.loading}
    <Loading text={i18n.m.money.figures.workingOutTheGrowingFigures} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else if figures}
    {#if figures.plants.length === 0}
      <div class="card stack tight">
        <p class="note-empty muted">
          {i18n.m.money.figures.thereAreNoGrowingFiguresYet}
        </p>
        {#if onStartBatch}
          <div class="row">
            <button type="button" onclick={onStartBatch}>
              {i18n.m.money.figures.startABatch}
            </button>
          </div>
        {/if}
      </div>
    {:else}
      <div class="wide-only stack tight">
        <div class="figures-terms-bar">
          <span class="term-with-help">
            <span class="muted">{i18n.m.money.figures.germination}</span>
            <HelpTip topic="germination" text={helpCopy.terms.germination} />
          </span>
          <span class="term-with-help">
            <span class="muted">{i18n.m.money.figures.survival}</span>
            <HelpTip topic="survival" text={helpCopy.terms.survival} />
          </span>
        </div>
        <DataTable
          rows={figures.plants}
          columns={plantColumns}
          key={(row) => row.plantId}
          caption={i18n.m.money.figures.germinationAndSurvivalForEachPlant}
        />
      </div>
      <div class="figure-grid">
        {#if figures.losses.length > 0}
          <section class="card">
            <svelte:element this={sub}>
              {i18n.m.money.figures.lossesByReason}
            </svelte:element>
            <BarList
              caption={i18n.m.money.figures.plantsLostByReason}
              series={3}
              rows={figures.losses.map((loss) => ({
                label: reasonLabel(String(loss.reason)),
                value: Number(loss.quantity),
                text: lossWords(
                  Number(loss.quantity),
                  Number(loss.uncountedTrays),
                ),
              }))}
            />
          </section>
        {/if}

        {#each breakdowns as item (item.title)}
          <section class="card figure-breakdown-card">
            {#if item.help}
              <div class="card-heading-with-help">
                <svelte:element this={sub}>{item.title}</svelte:element>
                <HelpTip topic={item.helpTopic} text={item.help} />
              </div>
            {:else}
              <svelte:element this={sub}>{item.title}</svelte:element>
            {/if}
            <BarList
              caption={item.title}
              max={100}
              series={2}
              rows={survivalBars(item.groups, item.name)}
            />
            <details>
              <summary>{i18n.m.money.figures.seeTheNumbers}</summary>
              <div class="breakdown-table">
                <DataTable
                  rows={item.groups}
                  columns={groupColumns(
                    item.heading,
                    item.name,
                    item.startedLabel,
                    item.lostLabel,
                  )}
                  key={(row) => row.name}
                  caption={item.title}
                  fit
                />
              </div>
              <div class="breakdown-list">
                {#each item.groups as row (row.name)}
                  <div class="breakdown-item">
                    <div class="breakdown-item-name">{item.name(row)}</div>
                    <dl class="figure-facts breakdown-facts">
                      <dt>
                        {item.startedLabel ?? i18n.m.money.figures.started}
                      </dt>
                      <dd>{row.started}</dd>
                      <dt class="dt-with-help">
                        {i18n.m.money.figures.germination}
                      </dt>
                      <dd>
                        {germination(
                          row.germinationRate,
                          row.germinationApproximate,
                        )}
                      </dd>
                      <dt>{i18n.m.money.figures.survival}</dt>
                      <dd>{percent(row.survivalRate)}</dd>
                      <dt>{item.lostLabel ?? i18n.m.money.figures.lost}</dt>
                      <dd>{row.lost}</dd>
                      <dt>{i18n.m.money.figures.counted}</dt>
                      <dd>{row.adjusted}</dd>
                    </dl>
                  </div>
                {/each}
              </div>
            </details>
          </section>
        {/each}
      </div>

      <!-- On a phone the charts come first, then each plant's figures. -->
      <div class="narrow-only stack">
        <svelte:element this={sub}>
          {i18n.m.money.figures.eachPlant}
        </svelte:element>
        <div class="figures-terms-bar">
          <span class="term-with-help">
            <span class="muted">{i18n.m.money.figures.germination}</span>
            <HelpTip topic="germination" text={helpCopy.terms.germination} />
          </span>
          <span class="term-with-help">
            <span class="muted">{i18n.m.money.figures.survival}</span>
            <HelpTip topic="survival" text={helpCopy.terms.survival} />
          </span>
        </div>
        <div class="card-grid">
          {#each figures.plants as plant (plant.plantId)}
            <section class="card stack tight">
              <h3>{plantName(plant.commonName, plant.variety)}</h3>
              <dl class="figure-facts">
                <dt>{i18n.m.money.figures.started}</dt>
                <dd>{plant.started}</dd>
                <dt class="dt-with-help">{i18n.m.money.figures.germination}</dt>
                <dd>
                  {germination(
                    plant.germinationRate,
                    plant.germinationApproximate,
                  )}
                </dd>
                <dt>{i18n.m.money.figures.survival}</dt>
                <dd>{percent(plant.survivalRate)}</dd>
                <dt>{i18n.m.money.figures.lost}</dt>
                <dd>{plant.lost}</dd>
                {#if Number(plant.adjusted) !== 0}
                  <dt>{i18n.m.money.figures.stockCountAdjustments}</dt>
                  <dd>{plant.adjusted}</dd>
                {/if}
                <dt>{i18n.m.money.figures.sold}</dt>
                <dd>{plant.sold}</dd>
                <dt>{i18n.m.money.figures.growingNow}</dt>
                <dd>{plant.growingNow}</dd>
              </dl>
            </section>
          {/each}
        </div>
      </div>
    {/if}
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .figures-terms-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1.25rem;
    font-size: 0.9rem;
  }

  .term-with-help,
  .dt-with-help,
  .card-heading-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .card-heading-with-help :global(h2),
  .card-heading-with-help :global(h3) {
    margin: 0;
  }

  .figure-breakdown-card {
    container-type: inline-size;
    container-name: figure-card;
  }

  .breakdown-table {
    display: none;
  }

  .breakdown-list {
    display: grid;
    gap: 0.65rem;
    margin-top: 0.5rem;
  }

  .breakdown-item {
    display: grid;
    gap: 0.35rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--border);
  }

  .breakdown-item:first-child {
    padding-top: 0.25rem;
    border-top: none;
  }

  .breakdown-item-name {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .breakdown-facts {
    grid-template-columns: minmax(0, 1fr) auto;
    justify-content: stretch;
    gap: 0.2rem 1rem;
  }

  .breakdown-facts dd {
    text-align: right;
  }

  @container figure-card (min-width: 30rem) {
    .breakdown-table {
      display: block;
    }

    .breakdown-list {
      display: none;
    }
  }

  /* Keep the six-column breakdown tables from clipping inside half-width cards. */
  .figure-grid details :global(.table-wrap.fit) {
    width: 100%;
    min-width: 0;
  }

  .figure-grid details :global(.data-table th),
  .figure-grid details :global(.data-table td) {
    padding: 0.45rem 0.35rem;
  }

  .figure-grid details :global(.data-table th) {
    font-size: 0.68rem;
    white-space: normal;
    line-height: 1.2;
  }

  .figure-grid details :global(.data-table td:first-child) {
    overflow-wrap: break-word;
    word-break: normal;
  }
</style>
