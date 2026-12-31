<script lang="ts">
  import { isOn } from "../lib/features.svelte";
  import Clock from "@lucide/svelte/icons/clock";
  import { onMount } from "svelte";
  import { api } from "../api/client";
  import {
    plantsByStage,
    stages,
    totalPlants,
    type ProductionRow,
    type Stage,
  } from "../lib/production";
  import { isBatchForSale } from "../lib/batchPurpose";
  import { byContainer } from "../lib/places";
  import type { Schemas } from "../lib/types";
  import { helpCopy } from "../lib/helpCopy";
  import { formatNumber, i18n } from "../lib/i18n";
  import { expectLoaded } from "../lib/loadState";
  import { createLoader } from "../lib/loader.svelte";
  import { tooltip } from "../lib/tooltip.svelte";
  import { describeRecent, money } from "../lib/work";
  import BarList from "./BarList.svelte";
  import LoadError from "./LoadError.svelte";

  // The owner's view of the whole nursery, for a wide screen.
  let {
    production,
    productionFailed = false,
    unreachable = false,
    onProductionLoaded,
    onOpen,
    onProduction,
    onTrays,
    onUnpaidPurchases,
    onMoney,
  }: {
    /** Production rows already loaded by the parent; omit to load them here. */
    production?: ProductionRow[] | null;
    /** Whether the parent's production load failed, so this card doesn't stay on a skeleton. */
    productionFailed?: boolean;
    /** The screen already says Hortiplanner can't be reached, so this doesn't say it again. */
    unreachable?: boolean;
    /** Called when this component refetches production rows on its own (e.g. via Try again). */
    onProductionLoaded?: (rows: ProductionRow[]) => void;
    onOpen: (label: string) => void;
    onProduction?: (stage?: Stage | null) => void;
    onTrays?: (stage?: Stage | null) => void;
    onUnpaidPurchases?: () => void;
    onMoney?: () => void;
  } = $props();

  /** Seed usually shows within four weeks; longer is worth a look. */
  const slowToGerminateDays = 28;

  let fetchedOwn = $state(false);
  let fetchedForParent = $state.raw<ProductionRow[] | null | undefined>(
    undefined,
  );
  const usesParentProduction = $derived(
    production !== undefined &&
      (!fetchedOwn || production !== fetchedForParent),
  );
  let fetchedRows = $state<ProductionRow[]>([]);
  let owed = $state(0);
  let today = $state<Schemas["RecentAction"][]>([]);
  const loader = createLoader(i18n.m.nav.overview.loadFailed);

  const rows = $derived(
    usesParentProduction ? (production ?? []) : fetchedRows,
  );
  const loaded = $derived(
    !loader.loading &&
      (!usesParentProduction || production !== null || productionFailed),
  );
  const failed = $derived(
    loader.failed ||
      (usesParentProduction && production === null && productionFailed),
  );

  const now = new Date();
  const daysSince = (since: string | null | undefined) =>
    since ? (now.getTime() - new Date(since).getTime()) / 86_400_000 : 0;

  const trays = $derived(byContainer(rows));
  const byStage = $derived(plantsByStage(rows));
  const stageBars = $derived(
    stages
      .filter((item) => item.always || (byStage.get(item.stage) ?? 0) > 0)
      .map((item) => ({
        label: item.label,
        value: byStage.get(item.stage) ?? 0,
      })),
  );
  // The trays that have waited longest come first.
  const slow = $derived(
    trays
      .filter(
        (lines) =>
          lines[0].stage === "Sown" &&
          daysSince(lines[0].stageSince) >= slowToGerminateDays,
      )
      .sort((a, b) => daysSince(b[0].stageSince) - daysSince(a[0].stageSince)),
  );
  /** How many slow trays are offered to open, so the card stays short. */
  const slowShown = 6;
  let expanded = $state(false);
  const ready = $derived(
    trays.filter(
      (lines) =>
        lines[0].stage === "Ready" &&
        lines.every((line) => isBatchForSale(line.purpose)),
    ),
  );

  async function load(reset = false) {
    const fetchOwnProduction = production === undefined || fetchedOwn || reset;
    await loader.run(
      async () => {
        const startOfDay = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
        );
        const [productionRes, moneyRes, recentRes] = await Promise.all([
          fetchOwnProduction ? api.GET("/api/production") : null,
          isOn("Purchases") ? api.GET("/api/money/summary") : null,
          api.GET("/api/events/recent", {
            params: { query: { limit: 50, everyone: true } },
          }),
        ]);
        if (fetchOwnProduction && productionRes) {
          const nextRows = expectLoaded(
            productionRes,
            i18n.m.nav.overview.loadFailed,
          );
          fetchedRows = nextRows;
          fetchedOwn = true;
          fetchedForParent = production;
          onProductionLoaded?.(nextRows);
        }
        if (moneyRes) {
          owed = Number(
            expectLoaded(moneyRes, i18n.m.nav.overview.loadFailed).owed ?? 0,
          );
        }
        const recent = expectLoaded(recentRes, i18n.m.nav.overview.loadFailed);
        today = recent.filter(
          (action) => new Date(action.occurredAt) >= startOfDay,
        );
      },
      { failedMessage: i18n.m.nav.overview.loadFailed, reset },
    );
  }

  onMount(() => void load());
</script>

{#if !loaded}
  <section
    class="stack overview"
    aria-label={i18n.m.nav.overview.regionAria}
    aria-busy="true"
  >
    <div class="stat-tiles">
      {#each [0, 1, 2, 3] as tile (tile)}
        <div class="stat-tile skeleton" aria-hidden="true">
          <span class="skeleton-bar wide"></span>
          <span class="skeleton-bar"></span>
        </div>
      {/each}
    </div>
  </section>
{:else if failed && unreachable}
  <!-- Record work has said why there's nothing here. -->
{:else if failed}
  <section class="stack overview" aria-label={i18n.m.nav.overview.regionAria}>
    <LoadError
      message={loader.problem || i18n.m.nav.overview.unreachable}
      onRetry={() => void load(true)}
    />
  </section>
{:else}
  <section class="stack overview" aria-label={i18n.m.nav.overview.regionAria}>
    <h2 class="home-col-heading">{i18n.m.nav.overview.heading}</h2>
    <div class="stat-tiles">
      <button
        type="button"
        class="stat-tile stat-tile-button"
        use:tooltip={helpCopy.overview.plantsGrowing}
        onclick={() => onProduction?.(null)}
      >
        <strong>{formatNumber(totalPlants(rows), i18n.locale)}</strong><span>
          {i18n.plural(i18n.m.nav.overview.plantsGrowing, totalPlants(rows))}
        </span>
      </button>
      <button
        type="button"
        class="stat-tile stat-tile-button"
        use:tooltip={helpCopy.overview.traysActive}
        onclick={() => (onTrays ?? onProduction)?.(null)}
      >
        <strong>{formatNumber(trays.length, i18n.locale)}</strong><span>
          {i18n.plural(i18n.m.nav.overview.traysActive, trays.length)}
        </span>
      </button>
      <button
        type="button"
        class="stat-tile stat-tile-button"
        use:tooltip={helpCopy.overview.readyTrays}
        onclick={() => onProduction?.("Ready")}
      >
        <strong>{formatNumber(ready.length, i18n.locale)}</strong><span>
          {i18n.m.nav.overview.ready}
        </span>
      </button>
      {#if isOn("Purchases")}
        <button
          type="button"
          class="stat-tile stat-tile-button"
          use:tooltip={helpCopy.overview.owedToSuppliers}
          onclick={() => (onUnpaidPurchases ?? onMoney)?.()}
        >
          <strong>{money(owed)}</strong><span>
            {i18n.m.nav.overview.owedToSuppliers}
          </span>
        </button>
      {/if}
    </div>

    {#if rows.length > 0}
      <div class="card">
        <h2 class="form-heading">{i18n.m.nav.overview.plantsAtEachStage}</h2>
        <BarList
          rows={stageBars}
          caption={i18n.m.nav.overview.plantsAtEachStage}
        />
      </div>
    {/if}

    {#if slow.length > 0}
      <div class="card">
        <h2 class="form-heading">{i18n.m.nav.overview.slowToGerminate}</h2>
        <ul class="attention">
          {#if slow.length > 0}
            <li>
              <Clock size={18} aria-hidden="true" />
              <div class="stack tight">
                <p>
                  {i18n.plural(i18n.m.nav.overview.slowTrays, slow.length, {
                    days: slowToGerminateDays,
                  })}
                  {#if slow.length > slowShown}
                    {` ${i18n.t(i18n.m.nav.overview.slowTraysShown, { shown: slowShown })}`}
                  {/if}
                </p>
                <div class="tray-codes">
                  {#each slow.slice(0, slowShown) as lines (lines[0].containerId)}
                    <button
                      class="link-button"
                      aria-label={i18n.t(i18n.m.nav.overview.openTrayAria, {
                        code: lines[0].labelCode,
                      })}
                      onclick={() => onOpen(lines[0].labelCode)}
                    >
                      {lines[0].labelCode}
                    </button>
                  {/each}
                </div>
              </div>
            </li>
          {/if}
        </ul>
      </div>
    {/if}

    <div class="card">
      <h2 class="form-heading">{i18n.m.nav.overview.todayAcrossNursery}</h2>
      {#each expanded ? today : today.slice(0, 3) as action (action.id)}
        <p>
          {describeRecent(action)}<span class="muted">
            {action.recordedBy ? ` · ${action.recordedBy}` : ""}
          </span>
        </p>
      {:else}
        <p class="muted">{i18n.m.nav.overview.nothingRecordedToday}</p>
      {/each}
      {#if today.length > 3}
        <button
          class="link-button"
          aria-expanded={expanded}
          onclick={() => (expanded = !expanded)}
        >
          {expanded
            ? i18n.m.nav.overview.showFewerEntries
            : i18n.m.nav.overview.showAllToday}
        </button>
      {/if}
    </div>
  </section>
{/if}

<style>
  .overview {
    gap: 0.8rem;
  }
  .overview > h2 {
    grid-column: 1 / -1;
  }
  /* Two and two on a phone or in a column, or all in a row, so there's never an empty space beside the last one. An
     odd one out takes the rest of its row. */
  .overview .stat-tiles {
    display: flex;
    flex-wrap: wrap;
  }
  .overview .stat-tiles > :global(*) {
    flex: 1 1
      clamp(calc(25% - 1px), calc((34rem - 100%) * 999), calc(50% - 1px));
  }
  .stat-tile.stat-tile-button {
    padding: 0.7rem 0.75rem;
  }
  .stat-tile strong {
    font-size: clamp(1.15rem, 15cqi, 1.45rem);
  }
  .stat-tile span {
    font-size: 0.84rem;
  }

  /* A row of tray codes to open, beneath what's worth a look about them. */
  .tray-codes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .tray-codes button {
    min-height: 2.5rem;
    padding: 0.3rem 0.75rem;
    font-variant-numeric: tabular-nums;
  }

  .stack.tight p {
    margin: 0;
  }
</style>
