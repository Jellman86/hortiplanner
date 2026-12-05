<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import FileUp from "@lucide/svelte/icons/file-up";
  import Link2 from "@lucide/svelte/icons/link-2";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Plus from "@lucide/svelte/icons/plus";
  import Search from "@lucide/svelte/icons/search";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { crumbs } from "../../lib/crumbs.svelte";
  import {
    asNum,
    formatLifecycleTitle,
    lifecycleStageLabel,
    provenanceGapMessage,
    stageCounts,
    type LifecycleDetail,
    type LifecycleRef,
    type LifecycleStageFilter,
    type LifecycleSummary,
  } from "../../lib/lifecycles";
  import { formatSeedAmount } from "../../lib/seedStock";
  import { attempt, type Schemas } from "../../lib/types";
  import { money, type BatchPrefill } from "../../lib/work";
  import HubNav from "../HubNav.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";
  import LifecycleTimeline from "./LifecycleTimeline.svelte";

  let {
    isOwner = false,
    initialLifecycle = null,
    onBack,
    onStartBatch,
    onOpenTray,
    onOpenPurchase,
    onOpenPurchases,
    onOpenSeedStockList,
    onTrace,
  }: {
    isOwner?: boolean;
    initialLifecycle?: LifecycleRef | null;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onOpenTray: (label: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onOpenPurchases?: () => void;
    onOpenSeedStockList?: () => void;
    onTrace?: (batchId: string) => void;
  } = $props();

  let items = $state<LifecycleSummary[]>([]);
  let loading = $state(true);
  let loadingDetail = $state(false);
  let problem = $state("");

  let stageFilter = $state<LifecycleStageFilter>("all");
  let gapsOnly = $state(false);
  let includeFinished = $state(false);
  let query = $state("");
  let newPanelOpen = $state(false);

  let selected = $state<LifecycleRef | null>(null);
  let detail = $state<LifecycleDetail | null>(null);
  let listRequestSeq = 0;
  let detailRequestSeq = 0;

  crumbs(() =>
    detail ? [{ label: formatLifecycleTitle(detail.summary) }] : [],
  );

  const counts = $derived(stageCounts(items));
  const gapCount = $derived(items.filter((i) => i.hasProvenanceGap).length);

  const visibleItems = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (gapsOnly && !item.hasProvenanceGap) return false;
      if (
        stageFilter === "seed" &&
        item.stage !== "SeedStore" &&
        asNum(item.seedRemainingAmount) <= 0
      )
        return false;
      if (stageFilter === "sown" && item.stage !== "Sown") return false;
      if (stageFilter === "germinated" && item.stage !== "Germinated")
        return false;
      if (stageFilter === "growing" && item.stage !== "Growing") return false;
      if (stageFilter === "ready" && item.stage !== "Ready") return false;
      if (
        stageFilter === "sold" &&
        asNum(item.soldTotal) <= 0 &&
        item.stage !== "Sold"
      )
        return false;
      if (!q) return true;
      const hay = [
        item.title,
        item.variety,
        item.botanicalName,
        item.supplierName,
        item.purchaseReference,
        item.sourceReference,
        ...item.traceabilityCodes,
        ...item.containerLabels,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  });

  async function loadList(forStage: LifecycleStageFilter = stageFilter) {
    const seq = ++listRequestSeq;
    loading = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const { data, response } = await api.GET("/api/lifecycles", {
            params: {
              query: {
                includeFinished: includeFinished || forStage === "sold",
              },
            },
          });
          if (seq !== listRequestSeq) return;
          if (!response.ok || !data) {
            problem = "Could not load plant lifecycles right now.";
            return;
          }
          items = data;
        },
        (msg) => {
          if (seq === listRequestSeq) problem = msg;
        },
      );
    } finally {
      if (seq === listRequestSeq) loading = false;
    }
  }

  async function selectStage(nextStage: LifecycleStageFilter) {
    const prevNeedsFinished = includeFinished || stageFilter === "sold";
    const nextNeedsFinished = includeFinished || nextStage === "sold";
    stageFilter = nextStage;
    if (prevNeedsFinished !== nextNeedsFinished) {
      await loadList(nextStage);
    }
  }

  async function openLifecycle(ref: LifecycleRef) {
    const seq = ++detailRequestSeq;
    selected = ref;
    loadingDetail = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const { data, response } = await api.GET(
            "/api/lifecycles/{kind}/{id}",
            {
              params: { path: { kind: ref.kind, id: ref.id } },
            },
          );
          if (seq !== detailRequestSeq) return;
          if (!response.ok || !data) {
            problem = "That plant lifecycle could not be found.";
            detail = null;
            return;
          }
          detail = data;
          selected = {
            kind: data.summary.kind === "seed-stock" ? "seed-stock" : "batch",
            id: data.summary.id,
          };
        },
        (msg) => {
          if (seq === detailRequestSeq) problem = msg;
        },
      );
    } finally {
      if (seq === detailRequestSeq) loadingDetail = false;
    }
  }

  async function refreshCurrent() {
    await loadList();
    if (selected) {
      await openLifecycle(selected);
    }
  }

  function closeDetail() {
    detailRequestSeq += 1;
    selected = null;
    detail = null;
    loadingDetail = false;
    void loadList();
  }

  let lastInitialKey = "";
  onMount(() => {
    void loadList();
  });

  $effect(() => {
    const key = initialLifecycle
      ? `${initialLifecycle.kind}:${initialLifecycle.id}`
      : "";
    if (key && key !== lastInitialKey) {
      lastInitialKey = key;
      void openLifecycle(initialLifecycle!);
    }
  });

  const stageButtons: Array<{
    key: LifecycleStageFilter;
    label: string;
    sub: string;
  }> = [
    { key: "all", label: "All active", sub: "Full provenance" },
    { key: "seed", label: "1. Seed store", sub: "Ready to sow" },
    { key: "sown", label: "2. Sown", sub: "Waiting to emerge" },
    { key: "germinated", label: "3. Emerged", sub: "Seedlings" },
    { key: "growing", label: "4. Growing", sub: "In pots and trays" },
    { key: "ready", label: "5. Ready", sub: "Passport ready" },
    { key: "sold", label: "6. Sold", sub: "Passports issued" },
  ];
</script>

<main class="stack lifecycles-screen">
  <HubNav page="lifecycles" />

  {#if detail && selected}
    <LifecycleTimeline
      {detail}
      {isOwner}
      onBack={closeDetail}
      onRefresh={refreshCurrent}
      {onStartBatch}
      {onOpenTray}
      {onOpenPurchase}
      {onTrace}
    />
  {:else if loadingDetail}
    <p class="muted">Loading lifecycle timeline…</p>
  {:else}
    <div class="lifecycles-head">
      <div>
        <h1>Plant lifecycles</h1>
        <p class="muted">
          Follow every seed lot and batch from supplier invoice through growing
          to UK Plant Passport and sale.
        </p>
      </div>
      <div class="row lifecycles-head-actions">
        <button type="button" onclick={() => (newPanelOpen = !newPanelOpen)}>
          <Plus size={16} aria-hidden="true" />
          New lifecycle
        </button>
      </div>
    </div>

    {#if newPanelOpen}
      <section
        class="card stack lifecycles-new-panel"
        aria-label="Start a new lifecycle"
      >
        <div class="row lifecycles-new-head">
          <h2>Start a new lifecycle</h2>
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => (newPanelOpen = false)}
          >
            Close
          </button>
        </div>
        <div class="lifecycles-start-grid">
          {#if isOwner && onOpenPurchases}
            <button
              type="button"
              class="secondary lifecycles-start-card"
              onclick={() => onOpenPurchases?.()}
            >
              <FileUp size={18} aria-hidden="true" />
              <strong>Upload a supplier invoice</strong>
              <span class="muted"
                >Read a PDF or photo with standard or AI reading to create seed
                lots automatically.</span
              >
            </button>
          {/if}
          <button
            type="button"
            class="secondary lifecycles-start-card"
            onclick={() =>
              onStartBatch({ supplierId: "", quantity: 0, description: "" })}
          >
            <Sprout size={18} aria-hidden="true" />
            <strong>Start a new sowing or batch</strong>
            <span class="muted"
              >Sow from seed stock, receive bought-in plugs, or start cuttings
              from a mother plant.</span
            >
          </button>
          {#if onOpenSeedStockList}
            <button
              type="button"
              class="secondary lifecycles-start-card"
              onclick={() => onOpenSeedStockList?.()}
            >
              <PackageOpen size={18} aria-hidden="true" />
              <strong>Add seed to the seed store</strong>
              <span class="muted"
                >Record packets or grams held in stock so every future sowing
                links back to them.</span
              >
            </button>
          {/if}
        </div>
      </section>
    {/if}

    {#if problem}
      <p class="error-banner" role="alert">{problem}</p>
    {/if}

    <div
      class="lifecycles-stages"
      role="group"
      aria-label="Filter by lifecycle stage"
    >
      {#each stageButtons as btn (btn.key)}
        <button
          type="button"
          class="secondary lifecycles-stage-btn"
          aria-pressed={stageFilter === btn.key}
          onclick={() => void selectStage(btn.key)}
        >
          <span class="stage-name">{btn.label}</span>
          <strong class="stage-count">{counts[btn.key]}</strong>
          <span class="muted stage-sub">{btn.sub}</span>
        </button>
      {/each}
    </div>

    <div class="lifecycles-filter-bar">
      <label class="lifecycles-search">
        <span class="visually-hidden"
          >Look up by plant, invoice reference, batch or tray ID</span
        >
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          bind:value={query}
          placeholder="Look up by plant, supplier, invoice ref, batch B000…, or tray C000…"
        />
      </label>
      <div class="row lifecycles-toggles">
        <button
          type="button"
          class="secondary compact-btn"
          aria-pressed={gapsOnly}
          onclick={() => (gapsOnly = !gapsOnly)}
        >
          <Link2 size={14} aria-hidden="true" />
          Provenance gaps ({gapCount})
        </button>
        <button
          type="button"
          class="secondary compact-btn"
          aria-pressed={includeFinished}
          onclick={async () => {
            includeFinished = !includeFinished;
            await loadList();
          }}
        >
          {includeFinished ? "Showing finished" : "Include finished"}
        </button>
      </div>
    </div>

    {#if loading}
      <p class="muted">Loading lifecycles…</p>
    {:else if visibleItems.length === 0}
      <section class="card stack">
        <p class="muted">
          {#if query.trim() || gapsOnly || stageFilter !== "all"}
            No plant lifecycles match those filters.
          {:else}
            No plant lifecycles have been started yet. Upload a supplier invoice
            or start a batch to begin your first timeline.
          {/if}
        </p>
        {#if query.trim() || gapsOnly || stageFilter !== "all"}
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => {
              query = "";
              gapsOnly = false;
              void selectStage("all");
            }}
          >
            Clear filters
          </button>
        {/if}
      </section>
    {:else}
      <ul class="lifecycles-list">
        {#each visibleItems as item (`${item.kind}:${item.id}`)}
          <li>
            <article
              class="card lifecycle-row-card"
              class:gap={item.hasProvenanceGap}
            >
              <div class="lifecycle-row-top">
                <div class="lifecycle-row-id">
                  <PlantThumb
                    url={item.hasPhoto && item.plantId
                      ? `/api/plants/${item.plantId}/photo`
                      : null}
                  />
                  <div>
                    <strong>{formatLifecycleTitle(item)}</strong>
                    <p class="muted lifecycle-row-sub">
                      {#if item.supplierName}{item.supplierName}{/if}
                      {#if item.purchaseReference}
                        · Invoice {item.purchaseReference}{/if}
                      {#if item.sourceReference}
                        · Lot {item.sourceReference}{/if}
                      {#if item.traceabilityCodes.length > 0}
                        · {item.traceabilityCodes.join(", ")}{/if}
                    </p>
                  </div>
                </div>
                <div class="row lifecycle-row-badges">
                  {#if item.hasProvenanceGap}
                    <span class="lifecycle-badge warn">
                      {provenanceGapMessage(item.provenanceGapReason)}
                    </span>
                  {:else if item.passportReady}
                    <span class="lifecycle-badge ok">Passport ready</span>
                  {:else if item.provenanceComplete}
                    <span class="lifecycle-badge ok">Provenance complete</span>
                  {/if}
                  <span class="lifecycle-badge"
                    >{lifecycleStageLabel(item.stage)}</span
                  >
                </div>
              </div>

              <div class="lifecycle-mini-funnel">
                <div class="mini-cell">
                  <span class="muted">Origin</span>
                  <strong>
                    {#if item.seedInitialAmount != null && item.seedUnit}
                      {formatSeedAmount(
                        item.seedInitialAmount,
                        item.seedUnit as Schemas["SeedStockUnit"],
                      )}
                    {:else if item.hasPurchaseLink}
                      Linked invoice
                    {:else}
                      {item.source ?? "Started"}
                    {/if}
                  </strong>
                </div>
                <div class="mini-cell">
                  <span class="muted">Batches</span>
                  <strong>{item.batchCount}</strong>
                </div>
                <div class="mini-cell">
                  <span class="muted">Emerged</span>
                  <strong
                    >{asNum(item.germinatedTotal) > 0
                      ? item.germinatedTotal
                      : "-"}</strong
                  >
                </div>
                <div class="mini-cell" class:now={asNum(item.growingNow) > 0}>
                  <span class="muted">Growing</span>
                  <strong
                    >{item.notCounted && asNum(item.growingNow) === 0
                      ? "Unmeasured"
                      : item.growingNow}</strong
                  >
                </div>
                <div class="mini-cell">
                  <span class="muted">Sold / Lost</span>
                  <strong>{item.soldTotal} / {item.lostTotal}</strong>
                </div>
              </div>

              <div class="row lifecycle-row-foot">
                <span class="muted lifecycle-row-meta">
                  {#if item.seedRemainingAmount != null && item.seedUnit && asNum(item.seedRemainingAmount) > 0}
                    {formatSeedAmount(
                      item.seedRemainingAmount,
                      item.seedUnit as Schemas["SeedStockUnit"],
                    )} left in store
                  {:else if item.containerLabels.length > 0}
                    Containers: {item.containerLabels.slice(0, 4).join(", ")}
                  {:else}
                    Origin {item.originCountry || "GB"}
                  {/if}
                  {#if isOwner && item.unitCost != null}
                    · {money(asNum(item.unitCost))}/plant{/if}
                </span>
                <div class="row lifecycle-row-actions">
                  <button
                    type="button"
                    class="compact-btn"
                    onclick={() =>
                      openLifecycle({
                        kind:
                          item.kind === "seed-stock" ? "seed-stock" : "batch",
                        id: item.id,
                      })}
                  >
                    Open timeline
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          </li>
        {/each}
      </ul>
    {/if}

    <button type="button" class="back" onclick={onBack}>Back</button>
  {/if}
</main>

<style>
  .lifecycles-screen {
    gap: 1rem;
  }

  .lifecycles-head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: flex-start;
    justify-content: space-between;
  }

  .lifecycles-head h1 {
    margin: 0;
  }

  .lifecycles-head p {
    margin: 0.25rem 0 0;
  }

  .lifecycles-head-actions button {
    width: auto;
  }

  .lifecycles-new-panel {
    border-color: var(--accent);
    gap: 0.85rem;
  }

  .lifecycles-new-head {
    justify-content: space-between;
    align-items: center;
  }

  .lifecycles-new-head h2 {
    margin: 0;
    font-size: 1.05rem;
  }

  .lifecycles-start-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 0.75rem;
  }

  .lifecycles-start-card {
    display: grid;
    justify-items: start;
    gap: 0.35rem;
    padding: 0.9rem;
    text-align: left;
    height: 100%;
  }

  .lifecycles-start-card span {
    font-size: 0.85rem;
    font-weight: 400;
  }

  .lifecycles-stages {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    gap: 0.5rem;
  }

  .lifecycles-stage-btn {
    display: grid;
    justify-items: start;
    gap: 0.15rem;
    padding: 0.65rem 0.75rem;
    text-align: left;
  }

  .lifecycles-stage-btn[aria-pressed="true"] {
    border-color: var(--accent);
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .stage-name {
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .stage-count {
    font-size: 1.15rem;
    font-variant-numeric: tabular-nums;
  }

  .stage-sub {
    font-size: 0.72rem;
    font-weight: 400;
  }

  .lifecycles-filter-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    align-items: center;
    justify-content: space-between;
  }

  .lifecycles-search {
    position: relative;
    flex: 1 1 16rem;
    display: flex;
    align-items: center;
  }

  .lifecycles-search :global(svg) {
    position: absolute;
    left: 0.75rem;
    color: var(--muted);
    pointer-events: none;
  }

  .lifecycles-search input {
    width: 100%;
    padding-left: 2.25rem;
  }

  .lifecycles-toggles {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .compact-btn {
    width: auto;
    min-height: 2.1rem;
    padding: 0.3rem 0.75rem;
    font-size: 0.86rem;
  }

  .lifecycles-list {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lifecycle-row-card {
    display: grid;
    gap: 0.75rem;
    padding: 1rem;
    border: 1px solid var(--line);
  }

  .lifecycle-row-card.gap {
    border-style: dashed;
    border-color: var(--warning);
  }

  .lifecycle-row-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
    justify-content: space-between;
  }

  .lifecycle-row-id {
    display: flex;
    gap: 0.7rem;
    align-items: center;
    min-width: 0;
  }

  .lifecycle-row-sub {
    margin: 0.1rem 0 0;
    font-size: 0.85rem;
  }

  .lifecycle-row-badges {
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lifecycle-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.78rem;
    font-weight: 600;
  }

  .lifecycle-badge.ok {
    border-color: var(--accent);
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .lifecycle-badge.warn {
    border-color: var(--warning);
  }

  .lifecycle-mini-funnel {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.45rem;
  }

  @media (max-width: 40rem) {
    .lifecycle-mini-funnel {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .mini-cell {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.35rem;
    padding: 0.4rem 0.6rem;
    border-radius: calc(var(--radius) - 2px);
    background: var(--surface-subtle);
    font-size: 0.82rem;
    font-variant-numeric: tabular-nums;
  }

  .mini-cell.now {
    border: 1px solid var(--accent);
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .lifecycle-row-foot {
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .lifecycle-row-meta {
    font-size: 0.85rem;
  }

  .lifecycle-row-actions {
    gap: 0.45rem;
  }

  .error-banner {
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--danger, var(--warning));
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--danger, var(--text));
    margin: 0;
  }
</style>
