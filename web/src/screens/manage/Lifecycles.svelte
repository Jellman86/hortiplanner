<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import { lifecyclesShowing } from "../../lib/pageShowing";
  import { plantThumbUrl } from "../../lib/photo";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
  import Layers from "@lucide/svelte/icons/layers";
  import Link2 from "@lucide/svelte/icons/link-2";
  import MapPin from "@lucide/svelte/icons/map-pin";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Plus from "@lucide/svelte/icons/plus";
  import RouteIcon from "@lucide/svelte/icons/route";
  import Search from "@lucide/svelte/icons/search";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { batchPurposeBadge } from "../../lib/batchPurpose";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import {
    asNum,
    badgeSortKey,
    formatLifecycleTitle,
    isGrowingLifecycleStage,
    lifecycleBadges,
    lifecycleStageLabel,
    lifecycleStageOrder,
    milestoneStops,
    provenanceGapMessage,
    stageCounts,
    type LifecycleDetail,
    type LifecycleRef,
    type LifecycleStageFilter,
    type LifecycleSummary,
  } from "../../lib/lifecycles";
  import { formatSeedRemainingCompact } from "../../lib/seedStock";
  import { sowByWords } from "../../lib/sowBy";
  import { attempt, type Schemas } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { money, type BatchPrefill } from "../../lib/work";
  import HelpTip from "../HelpTip.svelte";
  import DataTable from "../DataTable.svelte";
  import type { Column } from "../../lib/table";
  import { dayLabel } from "../../lib/dates";
  import {
    productionLayouts,
    readProductionLayout,
    shownLayout,
    wideEnoughForLayouts,
    writeProductionLayout,
    type ProductionLayout,
  } from "../../lib/productionLayout";
  import { growingPlaces } from "../../lib/placeTotals";
  import { withEverythingInside, type Place } from "../../lib/places";
  import HubNav from "../HubNav.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";
  import LifecycleTimeline from "./LifecycleTimeline.svelte";
  import TimelinePlacePreview from "./TimelinePlacePreview.svelte";
  import NewLifecycleWizard from "./NewLifecycleWizard.svelte";

  let {
    isOwner = false,
    initialLifecycle = null,
    initialStage = null,
    initialPlaceId = null,
    backToPlaceId = null,
    onBackToPlace,
    onBack,
    onStartBatch,
    onOpenTray,
    onOpenTrays,
    onOpenPurchase,
    onOpenSeedStockList,
    onOpenTrace,
    onOpenRegister,
    onTrace,
    onAsk,
  }: {
    isOwner?: boolean;
    initialLifecycle?: LifecycleRef | null;
    initialStage?: LifecycleStageFilter | null;
    /** A place to show when opened from its page: only crops growing in it and in the places inside it. */
    initialPlaceId?: string | null;
    /** The place whose page opened this, which Back returns to: not always the place being shown. */
    backToPlaceId?: string | null;
    /** Returns to the place's page, when that page opened this. */
    onBackToPlace?: () => void;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onOpenTray: (
      label: string,
      lifecycleRef?: LifecycleRef | null,
      lifecycleStage?: LifecycleStageFilter | null,
      lifecycleLabel?: string | null,
      placeId?: string | null,
    ) => void;
    /** Opens Trays & bulk work, showing the chosen place when there is one. */
    onOpenTrays?: (placeId: string | null) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onOpenPurchases?: () => void;
    onOpenSeedStockList?: () => void;
    onOpenTrace?: () => void;
    onOpenRegister?: () => void;
    onTrace?: (batchId: string) => void;
    onAsk?: (about: import("../../lib/assistant.svelte").AskAbout) => void;
  } = $props();

  let items = $state<LifecycleSummary[]>([]);
  let loading = $state(true);
  let loadingDetail = $state(false);
  let problem = $state("");
  let notice = $state("");

  // svelte-ignore state_referenced_locally
  let stageFilter = $state<LifecycleStageFilter>(initialStage ?? "all");
  let gapsOnly = $state(false);
  let includeFinished = $state(false);
  let query = $state("");
  // svelte-ignore state_referenced_locally
  let placeId = $state(initialPlaceId ?? "");
  let places = $state<Place[]>([]);
  let placesLoaded = $state(false);
  let wizardOpen = $state(false);
  let mobileToolsOpen = $state(false);
  // List, cards or table, as this device last chose. A narrow screen always shows the list.
  let layout = $state<ProductionLayout>(readProductionLayout());
  let wide = $state(matchMedia(wideEnoughForLayouts).matches);
  const shown = $derived(shownLayout(layout, wide));

  onMount(() => {
    const query = matchMedia(wideEnoughForLayouts);
    const changed = () => (wide = query.matches);
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  });

  function chooseLayout(next: ProductionLayout) {
    layout = next;
    writeProductionLayout(next);
  }

  let selected = $state<LifecycleRef | null>(null);
  let detail = $state<LifecycleDetail | null>(null);
  let listRequestSeq = 0;
  let detailRequestSeq = 0;

  crumbs(() =>
    wizardOpen
      ? [{ label: "New plant lifecycle" }]
      : detail
        ? [{ label: formatLifecycleTitle(detail.summary) }]
        : [],
  );

  const placesById = $derived(new Map(places.map((item) => [item.id, item])));
  const place = $derived(placeId ? placesById.get(placeId) : undefined);
  const cameFrom = $derived(
    backToPlaceId ? placesById.get(backToPlaceId) : undefined,
  );
  // A crop is in a place when any of its trays stands there or in a place inside it. Until the places are known there's
  // no telling what's inside the chosen one, so the list waits unfiltered rather than showing too little.
  const within = $derived(
    placeId && placesLoaded ? withEverythingInside(placeId, places) : null,
  );

  // A place no longer in use, or gone, can't be shown: say so and show every place.
  $effect(() => {
    if (!placesLoaded || !placeId) return;
    const chosen = placesById.get(placeId);
    if (!chosen || chosen.archived) {
      placeId = "";
      notice = "That place is no longer in use, so all places are shown.";
    }
  });
  const inPlace = $derived(
    within
      ? items.filter((item) =>
          placesOf(item).some((at) => within.has(at.locationId)),
        )
      : items,
  );
  const placeChoices = $derived(
    growingPlaces(
      places,
      items.flatMap((item) => placesOf(item)),
      placeId,
    ),
  );
  const counts = $derived(stageCounts(inPlace));
  const gapCount = $derived(inPlace.filter((i) => i.hasProvenanceGap).length);
  const hasTools = $derived(
    !!onOpenTrays || !!onOpenSeedStockList || !!onOpenTrace || !!onOpenRegister,
  );

  const visibleItems = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return inPlace.filter((item) => {
      if (gapsOnly && !item.hasProvenanceGap) return false;
      if (
        stageFilter === "seed" &&
        item.stage !== "SeedStore" &&
        (asNum(item.seedRemainingAmount) <= 0 || item.seedRemainingUncertain)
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

  // The places, for telling what's inside the chosen one. Without them the list still shows, unfiltered by place.
  async function loadPlaces() {
    const { data } = await api.GET("/api/locations");
    if (data) {
      places = data;
      placesLoaded = true;
    }
  }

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
    wizardOpen = false;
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

  async function handleWizardComplete(ref: LifecycleRef | null, msg: string) {
    wizardOpen = false;
    notice = msg;
    await loadList();
    if (ref) {
      await openLifecycle(ref);
    }
  }

  let lastInitialKey = "";
  // svelte-ignore state_referenced_locally
  let lastInitialStage: LifecycleStageFilter | null = initialStage ?? null;
  onMount(() => {
    void loadList();
    void loadPlaces().catch(() => {});
  });

  $effect(() => {
    if (initialStage && initialStage !== lastInitialStage) {
      lastInitialStage = initialStage;
      void selectStage(initialStage);
    }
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
    growing: boolean;
  }> = [
    { key: "all", label: "All", growing: false },
    { key: "seed", label: "Seed store", growing: false },
    { key: "sown", label: "Sown", growing: true },
    { key: "germinated", label: "Emerged", growing: true },
    { key: "growing", label: "Growing", growing: true },
    { key: "ready", label: "Ready", growing: true },
    { key: "sold", label: "Sold", growing: false },
  ];

  const openItem = (item: LifecycleSummary) =>
    openLifecycle({
      kind: item.kind === "seed-stock" ? "seed-stock" : "batch",
      id: item.id,
    });

  const placesOf = (item: LifecycleSummary) => item.places ?? [];
  // The first place with a photo paints a faint wash behind the crop's card, as on the timeline.
  const washOf = (item: LifecycleSummary) =>
    placesOf(item).find((place) => place.media?.photoId)?.media ?? null;
  const trays = (count: number | string) =>
    `${count} ${asNum(count) === 1 ? "tray" : "trays"}`;
  const placeWords = (item: LifecycleSummary) => {
    const places = placesOf(item);
    if (places.length === 0) return "";
    return places.length === 1
      ? places[0].name
      : `${places[0].name} and ${places.length - 1} more`;
  };

  const badgesOf = (item: LifecycleSummary) =>
    lifecycleBadges(item, batchPurposeBadge(item.purpose), isOn("Passports"));

  /** A moment as the day it fell on, such as "Mon 8 Dec". */
  function onDay(moment: string | null | undefined): string {
    if (!moment) return "";
    const at = new Date(moment);
    if (Number.isNaN(at.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return dayLabel(
      `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`,
    );
  }

  const counted = (value: number | string, notCounted: boolean) =>
    notCounted && asNum(value) === 0
      ? "Not counted"
      : notCounted
        ? `${value}+`
        : String(value);

  const seedLeft = (item: LifecycleSummary) =>
    item.seedInitialAmount != null && item.seedUnit
      ? formatSeedRemainingCompact(
          item.seedRemainingAmount ?? 0,
          item.seedUnit as Schemas["SeedStockUnit"],
          item.seedRemainingUncertain,
          item.seedStatus as Schemas["SeedStockStatus"] | null | undefined,
        )
      : "";

  // Every column sorts: by what it says, or for stages and status by what matters most.
  const tableColumns: Column<LifecycleSummary>[] = $derived([
    {
      label: "Plant",
      value: (item) => formatLifecycleTitle(item),
      cell: plantCell,
    },
    {
      label: "Stage",
      value: (item) => lifecycleStageOrder(item.stage),
      text: (item) => lifecycleStageLabel(item.stage),
      cell: stageCell,
    },
    {
      label: "Growing now",
      value: (item) => asNum(item.growingNow),
      text: (item) =>
        asNum(item.batchCount) === 0
          ? ""
          : counted(item.growingNow, item.notCounted),
      numeric: true,
      strong: true,
    },
    {
      label: "Emerged",
      value: (item) => asNum(item.germinatedTotal),
      text: (item) =>
        asNum(item.batchCount) === 0
          ? ""
          : asNum(item.germinatedTotal) > 0
            ? String(item.germinatedTotal)
            : item.notCounted
              ? "Not counted"
              : "None yet",
      numeric: true,
    },
    { label: "Sold", value: (item) => asNum(item.soldTotal), numeric: true },
    { label: "Lost", value: (item) => asNum(item.lostTotal), numeric: true },
    {
      label: "Where",
      value: (item) => placesOf(item)[0]?.path ?? null,
      text: placeWords,
    },
    {
      label: "Status",
      value: (item) => badgeSortKey(badgesOf(item)),
      cell: statusCell,
      tooltip: "Sorts crops needing attention first.",
    },
    {
      label: "Seed left",
      value: (item) =>
        item.seedInitialAmount != null ? asNum(item.seedRemainingAmount) : null,
      text: seedLeft,
      numeric: true,
    },
    {
      label: "Batches",
      value: (item) => asNum(item.batchCount),
      numeric: true,
    },
    {
      label: "Trays",
      value: (item) => asNum(item.containerCount),
      numeric: true,
    },
    { label: "Supplier", value: (item) => item.supplierName },
    { label: "Invoice", value: (item) => item.purchaseReference },
    ...(isOwner
      ? [
          {
            label: "Unit cost",
            value: (item: LifecycleSummary) =>
              item.unitCost == null ? null : asNum(item.unitCost),
            text: (item: LifecycleSummary) =>
              item.unitCost == null ? "" : money(asNum(item.unitCost)),
            numeric: true,
          },
          {
            label: "Total cost",
            value: (item: LifecycleSummary) =>
              item.totalCost == null ? null : asNum(item.totalCost),
            text: (item: LifecycleSummary) =>
              item.totalCost == null ? "" : money(asNum(item.totalCost)),
            numeric: true,
          },
        ]
      : []),
    {
      label: "Started",
      value: (item) => item.startedAt,
      nowrap: true,
      text: (item) => onDay(item.startedAt),
    },
    {
      label: "Last work",
      value: (item) => item.latestActivityAt,
      nowrap: true,
      text: (item) => onDay(item.latestActivityAt),
    },
    {
      label: "Trays and batches",
      value: (item) =>
        item.containerLabels[0] ?? item.traceabilityCodes[0] ?? null,
      cell: codesCell,
    },
  ]);
  describePage(() => ({
    page: "Production",
    showing: lifecyclesShowing({
      stage: stageFilter,
      gapsOnly,
      includeFinished,
      query,
      place: place?.path || place?.name || "",
    }),
  }));
</script>

{#snippet plantCell(item: LifecycleSummary)}
  <span class="table-plant lifecycle-table-plant">
    <PlantThumb
      url={item.hasPhoto && item.plantId ? plantThumbUrl(item.plantId) : null}
    />
    <span>
      <button
        type="button"
        class="link-button"
        onclick={(event) => {
          event.stopPropagation();
          openItem(item);
        }}
      >
        {formatLifecycleTitle(item)}
      </button>
      {#if item.botanicalName}<em class="muted lifecycle-table-sub">
          {item.botanicalName}
        </em>{/if}
    </span>
  </span>
{/snippet}

{#snippet placesStrip(item: LifecycleSummary, most: number)}
  <div
    class="lifecycle-places"
    role="group"
    aria-label="Where {formatLifecycleTitle(item)} is growing"
  >
    {#each placesOf(item).slice(0, most) as place (place.locationId)}
      {#if place.media && (place.media.photoId || place.media.mapShapes.length > 0)}
        <div class="lifecycle-place">
          <TimelinePlacePreview media={place.media} stripOnly={true} />
          <span class="muted lifecycle-place-trays">{trays(place.trays)}</span>
        </div>
      {:else}
        <div class="lifecycle-place lifecycle-place-plain">
          <span class="lifecycle-place-name">
            <MapPin size={13} aria-hidden="true" />
            {place.path}
          </span>
          <span class="muted lifecycle-place-trays">{trays(place.trays)}</span>
        </div>
      {/if}
    {/each}
    {#if placesOf(item).length > most}
      <span class="muted lifecycle-row-meta">
        {placesOf(item).length - most === 1
          ? "And 1 more place."
          : `And ${placesOf(item).length - most} more places.`}
      </span>
    {/if}
  </div>
{/snippet}

{#snippet stageCell(item: LifecycleSummary)}
  <span
    class="lifecycle-badge"
    class:growing-badge={isGrowingLifecycleStage(item.stage)}
  >
    {lifecycleStageLabel(item.stage)}
  </span>
{/snippet}

{#snippet statusCell(item: LifecycleSummary)}
  <span class="lifecycle-table-badges">
    {#each badgesOf(item) as badge (badge.label)}
      <span
        class="lifecycle-badge"
        class:ok={badge.tone === "ok"}
        class:warn={badge.tone === "warn"}
      >
        {badge.label}
      </span>
    {/each}
  </span>
{/snippet}

{#snippet codesCell(item: LifecycleSummary)}
  <span class="lifecycle-code-chips">
    {#each item.containerLabels.slice(0, 2) as label (label)}
      <code class="lifecycle-code-chip">{label}</code>
    {/each}
    {#if item.containerLabels.length > 2}
      <span class="muted">+{item.containerLabels.length - 2}</span>
    {/if}
    {#if item.containerLabels.length === 0}
      {#each item.traceabilityCodes.slice(0, 1) as code (code)}
        <code class="lifecycle-code-chip batch-chip">{code}</code>
      {/each}
    {/if}
  </span>
{/snippet}

<main class="page-wide stack lifecycles-screen">
  <HubNav page="lifecycles" />

  {#if wizardOpen}
    <NewLifecycleWizard
      {isOwner}
      onCancel={() => (wizardOpen = false)}
      onComplete={handleWizardComplete}
    />
  {:else if detail && selected}
    <LifecycleTimeline
      {detail}
      {isOwner}
      onBack={closeDetail}
      onRefresh={refreshCurrent}
      {onStartBatch}
      onOpenTray={(label) =>
        onOpenTray(
          label,
          selected,
          stageFilter,
          detail ? formatLifecycleTitle(detail.summary) : null,
          placeId || null,
        )}
      {onOpenPurchase}
      onOpenLifecycle={openLifecycle}
      {onTrace}
      {onAsk}
    />
  {:else if loadingDetail}
    <p class="muted">Loading lifecycle timeline…</p>
  {:else}
    {#if onBackToPlace}
      <div class="detail-top">
        <button
          type="button"
          class="secondary detail-back"
          onclick={onBackToPlace}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to {cameFrom?.name ?? "the place"}
        </button>
      </div>
    {/if}
    <div class="lifecycles-head">
      <div class="lifecycles-head-title">
        <div>
          <h1>Production</h1>
          <p class="muted">
            Every crop from supplier invoice through growing to UK Plant
            Passport.
          </p>
        </div>
        {#if hasTools}
          <button
            type="button"
            class="secondary compact-btn mobile-tools-toggle"
            aria-expanded={mobileToolsOpen}
            onclick={() => (mobileToolsOpen = !mobileToolsOpen)}
          >
            Tools
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        {/if}
      </div>

      <div class="row lifecycles-head-actions">
        {#if hasTools}
          <div
            class="row production-tools"
            class:open={mobileToolsOpen}
            role="group"
            aria-label="Production tools"
          >
            {#if onOpenTrays}
              <button
                type="button"
                class="secondary compact-btn"
                use:tooltip={helpCopy.hubPages.production}
                onclick={() => {
                  mobileToolsOpen = false;
                  onOpenTrays?.(placeId || null);
                }}
              >
                <Layers size={14} aria-hidden="true" />
                Trays &amp; bulk work
              </button>
            {/if}
            {#if onOpenSeedStockList}
              <button
                type="button"
                class="secondary compact-btn"
                use:tooltip={helpCopy.hubPages["seed-stock"]}
                onclick={() => {
                  mobileToolsOpen = false;
                  onOpenSeedStockList?.();
                }}
              >
                <PackageOpen size={14} aria-hidden="true" />
                Seed stock
              </button>
            {/if}
            {#if onOpenTrace}
              <button
                type="button"
                class="secondary compact-btn"
                use:tooltip={helpCopy.hubPages.trace}
                onclick={() => {
                  mobileToolsOpen = false;
                  onOpenTrace?.();
                }}
              >
                <RouteIcon size={14} aria-hidden="true" />
                Trace a batch
              </button>
            {/if}
            {#if onOpenRegister}
              <button
                type="button"
                class="secondary compact-btn"
                use:tooltip={helpCopy.hubPages.register}
                onclick={() => {
                  mobileToolsOpen = false;
                  onOpenRegister?.();
                }}
              >
                <ClipboardCheck size={14} aria-hidden="true" />
                Plant health register
              </button>
            {/if}
          </div>
        {/if}
        <button
          type="button"
          class="new-lifecycle-cta"
          onclick={() => {
            notice = "";
            wizardOpen = true;
          }}
        >
          <Plus size={16} aria-hidden="true" />
          New plant lifecycle
        </button>
      </div>
    </div>

    {#if notice}
      <p class="status-banner" role="status">
        <Check size={16} aria-hidden="true" />
        <span>{notice}</span>
      </p>
    {/if}

    {#if problem}
      <p class="error-banner" role="alert">{problem}</p>
    {/if}

    <div class="lifecycles-filters">
      <div class="lifecycles-filter-row">
        <div class="lifecycles-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            aria-label="Look up by plant, invoice reference, batch or tray ID"
            bind:value={query}
            placeholder="Search plants, invoices, batches or trays"
          />
        </div>
        {#if placeChoices.length > 0 || placeId}
          <label class="lifecycles-place">
            <MapPin size={16} aria-hidden="true" />
            <span class="visually-hidden">Place</span>
            <select bind:value={placeId}>
              <option value="">All places</option>
              {#each placeChoices as choice (choice.id)}
                <option value={choice.id}>{choice.label}</option>
              {/each}
            </select>
          </label>
        {/if}
        <div class="lifecycles-toggles">
          <button
            type="button"
            class="secondary filter-toggle-btn"
            aria-pressed={gapsOnly}
            use:tooltip={helpCopy.terms.provenanceGaps}
            onclick={() => (gapsOnly = !gapsOnly)}
          >
            <Link2 size={14} aria-hidden="true" />
            Provenance gaps ({gapCount})
          </button>
          <HelpTip
            topic="Provenance gaps"
            text={helpCopy.terms.provenanceGaps}
          />
          <button
            type="button"
            class="secondary filter-toggle-btn"
            aria-pressed={includeFinished}
            use:tooltip={helpCopy.terms.includeFinished}
            onclick={async () => {
              includeFinished = !includeFinished;
              await loadList();
            }}
          >
            {includeFinished ? "Showing finished" : "Include finished"}
          </button>
        </div>
      </div>

      <div class="lifecycles-filter-row">
        <div
          class="lifecycles-stage-pills"
          role="group"
          aria-label="Filter by lifecycle stage"
        >
          {#each stageButtons as btn (btn.key)}
            <button
              type="button"
              class="secondary stage-pill"
              class:growing-pill={btn.growing}
              aria-pressed={stageFilter === btn.key}
              use:tooltip={helpCopy.terms.stageFilter[btn.key]}
              onclick={() => void selectStage(btn.key)}
            >
              <span>{btn.label}</span>
              <strong>{counts[btn.key]}</strong>
            </button>
          {/each}
        </div>
        {#if wide}
          <div class="lifecycles-layout">
            <div
              class="segmented layout-switch"
              role="group"
              aria-label="Layout"
            >
              {#each productionLayouts as option (option.layout)}
                <button
                  type="button"
                  aria-pressed={layout === option.layout}
                  onclick={() => chooseLayout(option.layout)}
                >
                  {option.label}
                </button>
              {/each}
            </div>
            <HelpTip
              topic="the Production layouts"
              text={helpCopy.terms.productionLayout}
            />
          </div>
        {/if}
      </div>

      {#if place}
        <p class="lifecycles-place-note">
          <span>
            Showing crops growing in {place.name} and the places inside it.
          </span>
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => (placeId = "")}
          >
            Show every place
          </button>
        </p>
      {/if}
    </div>

    {#if loading}
      <p class="muted">Loading lifecycles…</p>
    {:else if visibleItems.length === 0}
      <section class="card stack lifecycles-empty">
        <p class="muted">
          {#if query.trim() || gapsOnly || stageFilter !== "all" || placeId}
            No plant lifecycles match those filters.
          {:else}
            No plant lifecycles have been started yet. Start a new plant
            lifecycle from a supplier invoice, seed packet, or cuttings.
          {/if}
        </p>
        {#if query.trim() || gapsOnly || stageFilter !== "all" || placeId}
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => {
              query = "";
              gapsOnly = false;
              placeId = "";
              void selectStage("all");
            }}
          >
            Clear filters
          </button>
        {/if}
      </section>
    {:else if shown === "table"}
      <div class="lifecycles-table">
        <DataTable
          rows={visibleItems}
          columns={tableColumns}
          key={(item) => `${item.kind}:${item.id}`}
          caption="Every crop, one row each"
          onSelect={openItem}
        />
      </div>
    {:else}
      <ul class="lifecycles-list" class:card-layout={shown === "cards"}>
        {#each visibleItems as item (`${item.kind}:${item.id}`)}
          {@const growingStage = isGrowingLifecycleStage(item.stage)}
          {@const wash = shown === "list" ? washOf(item) : null}
          {@const hasBatches = asNum(item.batchCount) > 0}
          {@const hasRemainingSeed =
            item.seedInitialAmount != null &&
            !!item.seedUnit &&
            (asNum(item.seedRemainingAmount) > 0 ||
              item.seedRemainingUncertain)}
          <li>
            <article
              class="card lifecycle-row-card rich"
              class:growing-card={growingStage}
            >
              {#if wash}
                <TimelinePlacePreview media={wash} washOnly={true} />
              {/if}
              <div class="lifecycle-row-top">
                <div class="lifecycle-row-id">
                  <PlantThumb
                    url={item.hasPhoto && item.plantId
                      ? plantThumbUrl(item.plantId)
                      : null}
                  />
                  <div class="lifecycle-row-text">
                    <strong>{formatLifecycleTitle(item)}</strong>
                    {#if hasBatches}
                      {#if item.supplierName || item.purchaseReference || item.sourceReference}
                        <p class="muted lifecycle-row-sub">
                          {[
                            item.supplierName,
                            item.purchaseReference
                              ? `Invoice ${item.purchaseReference}`
                              : null,
                            item.sourceReference
                              ? `Lot ${item.sourceReference}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      {/if}
                    {:else if item.botanicalName || item.sourceReference}
                      <p class="muted lifecycle-row-sub">
                        {#if item.botanicalName}<em>
                            {item.botanicalName}
                          </em>{/if}{#if item.botanicalName && item.sourceReference}
                          ·
                        {/if}{#if item.sourceReference}Lot {item.sourceReference}{/if}
                      </p>
                    {/if}
                  </div>
                </div>
                <div class="row lifecycle-row-badges">
                  {#each badgesOf(item) as badge (badge.label)}
                    <span
                      class="lifecycle-badge"
                      class:ok={badge.tone === "ok"}
                      class:warn={badge.tone === "warn"}
                    >
                      {badge.label}
                    </span>
                  {/each}
                  <span
                    class="lifecycle-badge"
                    class:growing-badge={growingStage}
                  >
                    {lifecycleStageLabel(item.stage)}
                  </span>
                </div>
              </div>

              <ol class="lifecycle-path" aria-label="How far it has come">
                {#each milestoneStops(item) as stop, index (index)}
                  <li
                    class="lifecycle-path-stop {stop.state}"
                    aria-current={stop.state === "now" ? "step" : undefined}
                  >
                    <span class="lifecycle-path-dot" aria-hidden="true"></span>
                    {stop.key === "Sold" && stop.state === "done"
                      ? stop.sub
                      : stop.label}{#if stop.state === "gap"}<span
                        class="visually-hidden"
                      >
                        , details missing
                      </span>{/if}
                  </li>
                {/each}
              </ol>

              {#if !hasBatches}
                <dl class="seed-store-strip">
                  <div class="seed-strip-item">
                    <dt>Seed store</dt>
                    <dd>
                      {#if item.seedInitialAmount != null && item.seedUnit}
                        <span
                          class:seed-check-text={item.seedRemainingUncertain}
                        >
                          {formatSeedRemainingCompact(
                            item.seedRemainingAmount ?? 0,
                            item.seedUnit as Schemas["SeedStockUnit"],
                            item.seedRemainingUncertain,
                            item.seedStatus as
                              Schemas["SeedStockStatus"] | null | undefined,
                          )}
                        </span>
                      {:else if item.hasPurchaseLink}
                        Linked invoice
                      {:else}
                        {item.source ?? "Started"}
                      {/if}
                    </dd>
                  </div>
                  {#if isOwner && item.totalCost != null}
                    <div class="seed-strip-item">
                      <dt>Cost</dt>
                      <dd>{money(asNum(item.totalCost))}</dd>
                    </div>
                  {/if}
                  {#if item.supplierName || item.purchaseReference}
                    <div class="seed-strip-item seed-strip-wide">
                      <dt>
                        {item.supplierName && item.purchaseReference
                          ? "Supplier & invoice"
                          : item.supplierName
                            ? "Supplier"
                            : "Invoice"}
                      </dt>
                      <dd>
                        {[
                          item.supplierName,
                          item.purchaseReference
                            ? `Invoice ${item.purchaseReference}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </dd>
                    </div>
                  {:else if item.originCountry}
                    <div class="seed-strip-item">
                      <dt>Origin</dt>
                      <dd>{item.originCountry}</dd>
                    </div>
                  {/if}
                </dl>

                {#if placesOf(item).length > 0}
                  {@render placesStrip(item, shown === "cards" ? 2 : 3)}
                {/if}
                <div class="row lifecycle-row-foot">
                  <div class="lifecycle-row-meta-group">
                    <span class="muted lifecycle-row-meta">
                      Last work {onDay(item.latestActivityAt)}
                    </span>
                    {#if item.provenanceGapReason === "MissingPlant"}
                      <span class="seed-inline-prompt">
                        <Link2 size={14} aria-hidden="true" />
                        Needs a plant match
                      </span>
                    {:else if item.hasProvenanceGap}
                      <span class="seed-inline-prompt">
                        <Link2 size={14} aria-hidden="true" />
                        {provenanceGapMessage(
                          item.provenanceGapReason,
                          item.source,
                        )}
                      </span>
                    {:else if item.sowBy}
                      <span class="muted lifecycle-row-meta">
                        Sow by {sowByWords(item.sowBy)}
                      </span>
                    {:else if item.originCountry && (item.supplierName || item.purchaseReference)}
                      <span class="muted lifecycle-row-meta">
                        Origin {item.originCountry}
                      </span>
                    {/if}
                  </div>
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
              {:else}
                <div class="lifecycle-mini-funnel">
                  <div class="mini-cell">
                    <span class="muted">Batches</span>
                    <strong>{item.batchCount}</strong>
                  </div>
                  <div class="mini-cell">
                    <span class="muted">Emerged</span>
                    <strong>
                      {#if asNum(item.germinatedTotal) > 0}
                        {item.germinatedTotal}
                      {:else if item.notCounted}
                        Not counted
                      {:else}
                        None yet
                      {/if}
                    </strong>
                  </div>
                  <div class="mini-cell" class:now={asNum(item.growingNow) > 0}>
                    <span class="muted">Growing now</span>
                    <strong>
                      {item.notCounted && asNum(item.growingNow) === 0
                        ? "Not counted"
                        : item.notCounted && asNum(item.growingNow) > 0
                          ? `${item.growingNow}+`
                          : item.growingNow}
                    </strong>
                  </div>
                  {#if hasRemainingSeed}
                    <div class="mini-cell">
                      <span class="muted">Seed store</span>
                      <strong
                        class:seed-check-text={item.seedRemainingUncertain}
                      >
                        {formatSeedRemainingCompact(
                          item.seedRemainingAmount ?? 0,
                          item.seedUnit as Schemas["SeedStockUnit"],
                          item.seedRemainingUncertain,
                        )}
                      </strong>
                    </div>
                  {/if}
                  {#if isOwner && (item.unitCost != null || item.totalCost != null)}
                    <div class="mini-cell">
                      <span class="muted">
                        {item.unitCost != null ? "Unit cost" : "Cost"}
                      </span>
                      <strong>
                        {item.unitCost != null
                          ? money(asNum(item.unitCost))
                          : money(asNum(item.totalCost))}
                      </strong>
                    </div>
                  {:else if asNum(item.soldTotal) > 0 || asNum(item.lostTotal) > 0}
                    <div class="mini-cell">
                      <span class="muted">Sold / Lost</span>
                      <strong>{item.soldTotal} / {item.lostTotal}</strong>
                    </div>
                  {/if}
                </div>

                {#if placesOf(item).length > 0}
                  {@render placesStrip(item, shown === "cards" ? 2 : 3)}
                {/if}
                <div class="row lifecycle-row-foot">
                  <div class="lifecycle-row-meta-group">
                    <span class="muted lifecycle-row-meta">
                      Last work {onDay(item.latestActivityAt)}
                    </span>
                    {#if item.containerLabels.length > 0 || item.traceabilityCodes.length > 0}
                      <div class="lifecycle-code-chips">
                        {#each item.containerLabels.slice(0, 4) as label (label)}
                          <code class="lifecycle-code-chip">{label}</code>
                        {/each}
                        {#if item.containerLabels.length > 4}
                          <span class="muted lifecycle-row-meta">
                            +{item.containerLabels.length - 4} more
                          </span>
                        {/if}
                        {#each item.traceabilityCodes.slice(0, 3) as code (code)}
                          <code class="lifecycle-code-chip batch-chip">
                            {code}
                          </code>
                        {/each}
                      </div>
                    {:else}
                      <span class="muted lifecycle-row-meta">
                        Origin {item.originCountry || "GB"}
                      </span>
                    {/if}
                    {#if asNum(item.soldTotal) > 0 || asNum(item.lostTotal) > 0}
                      <span class="muted lifecycle-row-meta">
                        {item.soldTotal} sold, {item.lostTotal} lost
                      </span>
                    {/if}
                  </div>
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
              {/if}
            </article>
          </li>
        {/each}
      </ul>
    {/if}

    {#if !onBackToPlace}
      <button type="button" class="back" onclick={onBack}>Back</button>
    {/if}
  {/if}
</main>

<style>
  .lifecycles-screen {
    gap: 0.9rem;
  }

  .lifecycles-head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: flex-start;
    justify-content: space-between;
  }

  .lifecycles-head-title {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    flex: 1 1 16rem;
  }

  .lifecycles-head h1 {
    margin: 0;
  }

  .lifecycles-head p {
    margin: 0.2rem 0 0;
  }

  .lifecycles-head-actions {
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .production-tools {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .mobile-tools-toggle {
    display: none;
  }

  .new-lifecycle-cta {
    width: auto;
  }

  /* Two tidy rows: what to look for and where, then which stage and which extras. */
  .lifecycles-filters {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .lifecycles-filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    align-items: center;
  }

  .lifecycles-search,
  .lifecycles-place {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.55rem;
    min-height: 2.75rem;
    padding: 0 0.85rem;
    border-radius: var(--radius);
    border: 1px solid color-mix(in srgb, var(--border) 72%, var(--line));
    background: var(--surface);
  }

  .lifecycles-place {
    flex: 1 1 12rem;
    max-width: 16rem;
    min-width: 0;
    padding-right: 0;
  }

  .lifecycles-place :global(svg) {
    flex: none;
    color: var(--muted);
  }

  .lifecycles-place select {
    flex: 1;
    min-width: 0;
    min-height: 2.6rem;
    border: 0;
    background-color: transparent;
    box-shadow: none;
    padding-left: 0;
  }

  .lifecycles-place:focus-within {
    border-color: var(--accent);
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }

  .lifecycles-place select:focus-visible {
    outline: none;
  }

  .lifecycles-layout {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin-left: auto;
  }

  .lifecycles-place-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.75rem;
    margin: 0;
    padding: 0.55rem 0.55rem 0.55rem 0.85rem;
    border-radius: var(--radius);
    background: var(--accent-surface);
    color: var(--accent-text);
    font-size: 0.92rem;
  }

  .lifecycles-place-note span {
    flex: 1 1 14rem;
  }

  .lifecycles-place-note button {
    width: auto;
  }

  .lifecycles-search {
    flex: 2 1 18rem;
    min-height: 2.75rem;
    padding: 0 0.85rem;
    border-radius: var(--radius);
    border: 1px solid color-mix(in srgb, var(--border) 72%, var(--line));
    background: var(--surface);
    transition:
      border-color 0.12s ease,
      box-shadow 0.12s ease;
  }

  .lifecycles-search :global(svg) {
    flex: none;
    color: var(--muted);
  }

  .lifecycles-search:focus-within {
    border-color: var(--accent);
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }

  .lifecycles-search input {
    border: 0;
    background: transparent;
    padding: 0.4rem 0;
    min-height: 2.55rem;
    width: 100%;
    min-width: 0;
    box-shadow: none;
  }

  .lifecycles-search input:focus,
  .lifecycles-search input:focus-visible {
    outline: none;
  }

  .lifecycles-toggles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }

  @media (min-width: 1100px) {
    .lifecycles-toggles {
      margin-left: auto;
    }
  }

  .filter-toggle-btn {
    flex: 0 0 auto;
    width: auto;
    min-height: 2.75rem;
    padding: 0.35rem 0.85rem;
    font-size: 0.875rem;
  }

  .lifecycles-toggles button[aria-pressed="true"] {
    background: var(--accent-surface);
    color: var(--accent-text);
    border-color: var(--accent);
  }

  .lifecycles-empty {
    border-style: dashed;
    border-color: color-mix(in srgb, var(--border) 65%, var(--line));
    background: var(--surface-subtle);
  }

  .lifecycles-stage-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    flex: 1 1 24rem;
    min-width: 0;
  }

  .stage-pill {
    width: auto;
    min-height: 2.5rem;
    padding: 0.32rem 0.78rem;
    border-radius: 999px;
    font-size: 0.85rem;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .stage-pill.growing-pill {
    background: var(--growing-surface);
    border-color: var(--growing-border);
  }

  .stage-pill[aria-pressed="true"] {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--on-primary);
  }

  .stage-pill strong {
    font-size: 0.82rem;
    opacity: 0.85;
  }

  .lifecycles-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.75rem;
  }

  /* Two or three cards across, each the same height with its actions along the bottom. */
  .lifecycles-list.card-layout {
    grid-template-columns: repeat(auto-fill, minmax(19rem, 1fr));
  }

  .card-layout > li {
    display: grid;
  }

  /* Spare height goes above the foot, so the figures stay their own size and the actions line up along the bottom. */
  .card-layout .lifecycle-row-card {
    display: flex;
    flex-direction: column;
  }

  .card-layout .lifecycle-row-top {
    flex-direction: column;
  }

  .card-layout .lifecycle-row-foot {
    margin-top: auto;
  }

  /* In a card, or across a phone, the stops go three to a line rather than breaking after a dash. */
  .card-layout .lifecycle-path {
    display: grid;
    grid-template-columns: repeat(3, max-content);
    gap: 0.3rem 0;
  }

  .card-layout .lifecycle-path-stop:nth-child(3n + 1)::before {
    display: none;
  }

  @media (max-width: 599px) {
    .lifecycle-path {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.3rem 0.25rem;
    }

    .lifecycle-path-stop {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .lifecycle-path-stop + .lifecycle-path-stop::before {
      flex: none;
      width: 0.75rem;
      margin: 0 0.2rem 0 0;
    }

    .lifecycle-path-dot {
      flex: none;
    }

    .lifecycle-path-stop:nth-child(3n + 1)::before {
      display: none;
    }
  }

  .layout-switch {
    grid-template-columns: repeat(3, auto);
  }

  /* The list and the cards are the rich views: a larger photo, how far the crop has come, and its places with photos and
     map positions, as on the timeline. Only the list, with room to spare, adds a faint wash of where the crop grows. */
  .lifecycle-row-card.rich {
    position: relative;
    overflow: hidden;
  }

  .lifecycle-row-card.rich > :global(*:not(.timeline-place-wash):not(dialog)) {
    position: relative;
    z-index: 1;
  }

  .lifecycle-row-card.rich :global(.lifecycle-row-id .plant-thumb) {
    width: 4.75rem;
    height: 4.75rem;
    border-radius: 0.7rem;
  }

  .lifecycle-path {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--muted);
  }

  .lifecycle-path-stop {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }

  .lifecycle-path-stop + .lifecycle-path-stop::before {
    content: "";
    width: 1.1rem;
    height: 2px;
    margin: 0 0.35rem;
    border-radius: 2px;
    background: var(--line);
  }

  .lifecycle-path-dot {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    border: 1.5px solid var(--line);
    background: var(--surface);
  }

  .lifecycle-path-stop.done .lifecycle-path-dot {
    border-color: var(--primary);
    background: var(--primary);
  }

  .lifecycle-path-stop.now {
    color: var(--text);
  }

  .lifecycle-path-stop.now .lifecycle-path-dot {
    border-color: var(--primary);
    background: var(--surface);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 25%, transparent);
  }

  .lifecycle-path-stop.gap {
    color: var(--warning);
  }

  .lifecycle-path-stop.gap .lifecycle-path-dot {
    border-color: currentColor;
    border-style: dashed;
  }

  .lifecycle-places {
    display: grid;
    gap: 0.45rem;
  }

  .lifecycle-place {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem 0.75rem;
  }

  .lifecycle-place > :global(.timeline-place-strip) {
    flex: 1 1 18rem;
  }

  .lifecycle-place-plain {
    justify-content: space-between;
    padding-top: 0.35rem;
    border-top: 1px dashed var(--line);
  }

  .lifecycle-place-name {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.84rem;
    font-weight: 600;
  }

  .lifecycle-place-trays {
    font-size: 0.8rem;
  }

  .lifecycle-place-line {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }

  /* The table is the compact view: tight rows, small photos and plain names, so more crops fit on screen. */
  .lifecycles-table :global(.data-table th),
  .lifecycles-table :global(.data-table td) {
    padding: 0.4rem 0.6rem;
    font-size: 0.86rem;
  }

  .lifecycle-table-plant {
    min-width: 12rem;
  }

  .lifecycle-table-plant :global(.plant-thumb) {
    width: 2rem;
    height: 2rem;
    border-radius: 0.4rem;
  }

  .lifecycle-table-plant .link-button {
    min-height: 0;
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
    color: var(--text);
    font-weight: 700;
    text-align: left;
    text-decoration: none;
  }

  .lifecycle-table-plant .link-button:hover {
    text-decoration: underline;
  }

  .lifecycle-table-sub {
    display: block;
    font-size: 0.8rem;
  }

  .lifecycle-table-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    min-width: 9rem;
  }

  .lifecycle-row-card {
    display: grid;
    gap: 0.75rem;
    padding: 1rem 1.1rem;
    border: 1px solid var(--line);
    box-shadow: var(--shadow);
    transition:
      border-color 0.14s ease,
      box-shadow 0.14s ease;
  }

  .lifecycle-row-card:hover {
    border-color: color-mix(in srgb, var(--primary) 35%, var(--line));
    box-shadow: var(--shadow-lift);
  }

  .lifecycle-row-card.growing-card {
    background: var(--growing-surface);
    border-color: var(--growing-border);
  }

  .lifecycle-row-card.growing-card:hover {
    border-color: color-mix(in srgb, var(--primary) 48%, var(--growing-border));
  }

  .lifecycle-row-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: flex-start;
    justify-content: space-between;
  }

  .lifecycle-row-id {
    display: flex;
    gap: 0.65rem;
    align-items: center;
    min-width: 0;
  }

  .lifecycle-row-text {
    min-width: 0;
  }

  .lifecycle-row-text strong,
  .lifecycle-row-sub {
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .lifecycle-row-sub {
    margin: 0.15rem 0 0;
    font-size: 0.84rem;
  }

  .lifecycle-row-badges {
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lifecycle-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.78rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .lifecycle-badge.growing-badge {
    background: var(--growing-tag-bg);
    border-color: var(--growing-border);
    color: var(--growing-tag-text);
  }

  .lifecycle-badge.ok {
    background: var(--accent-surface);
    color: var(--accent-text);
    border-color: color-mix(in srgb, var(--accent) 28%, var(--line));
  }

  .lifecycle-badge.warn {
    border-color: color-mix(in srgb, var(--warning) 40%, var(--line));
    background: var(--callout-warm);
    color: var(--text);
  }

  .seed-check-text {
    color: var(--warning);
  }

  .seed-store-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem 1.4rem;
    margin: 0;
    padding: 0.55rem 0;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }

  .seed-strip-item {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .seed-strip-wide {
    flex: 1 1 12rem;
  }

  .seed-strip-item dt {
    margin: 0;
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .seed-strip-item dd {
    margin: 0;
    color: var(--text);
    font-size: 0.92rem;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .seed-inline-prompt {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.22rem 0.65rem;
    border-radius: 999px;
    border: 1px solid var(--callout-warm-border);
    background: var(--callout-warm);
    color: var(--text);
    font-size: 0.82rem;
    font-weight: 600;
  }

  .seed-inline-prompt :global(svg) {
    flex: none;
    color: var(--warning);
  }

  .lifecycle-mini-funnel {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6.25rem, 1fr));
    gap: 0.6rem 0.75rem;
    padding: 0.65rem 0.8rem;
    border-radius: 0.55rem;
    border: 1px solid var(--line);
    background: var(--surface);
  }

  .growing-card .lifecycle-mini-funnel {
    border-color: var(--growing-border);
  }

  .mini-cell {
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
    min-width: 0;
  }

  .mini-cell .muted {
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .mini-cell strong {
    font-size: 0.92rem;
    font-variant-numeric: tabular-nums;
  }

  .mini-cell.now strong {
    color: var(--primary);
  }

  .lifecycle-row-foot {
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.55rem;
  }

  .lifecycle-row-meta-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem 0.65rem;
    min-width: 0;
  }

  .lifecycle-row-actions {
    margin-left: auto;
  }

  .lifecycle-row-actions button {
    flex: 0 0 auto;
  }

  .lifecycle-code-chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .lifecycle-code-chip {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.5rem;
    border-radius: 0.4rem;
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--text);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    font-weight: 600;
  }

  .growing-card .lifecycle-code-chip {
    border-color: var(--growing-border);
  }

  .lifecycle-code-chip.batch-chip {
    background: var(--surface-subtle);
    color: var(--muted);
  }

  .lifecycle-row-meta {
    font-size: 0.84rem;
    overflow-wrap: anywhere;
  }

  .compact-btn {
    width: auto;
    min-height: 2.5rem;
    padding: 0.35rem 0.78rem;
    font-size: 0.85rem;
  }

  .status-banner,
  .error-banner {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius);
    font-size: 0.9rem;
  }

  .status-banner {
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .error-banner {
    border: 1px solid var(--problem);
    color: var(--problem);
    background: var(--surface);
  }

  @media (max-width: 640px) {
    .lifecycles-head-title {
      width: 100%;
    }

    .mobile-tools-toggle {
      display: inline-flex;
      flex-shrink: 0;
    }

    .lifecycles-head-actions {
      width: 100%;
      flex-direction: column;
      align-items: stretch;
    }

    .production-tools {
      display: none;
      width: 100%;
      padding: 0.6rem;
      border-radius: var(--radius);
      border: 1px solid var(--line);
      background: var(--surface);
    }

    .production-tools.open {
      display: flex;
    }

    .new-lifecycle-cta {
      width: 100%;
      flex: none;
    }

    .lifecycles-search,
    .lifecycles-place {
      flex: 1 1 100%;
    }

    /* The stages stay on one line that scrolls sideways, rather than piling up. */
    .lifecycles-stage-pills {
      flex-wrap: nowrap;
      overflow-x: auto;
      flex-basis: 100%;
      scrollbar-width: none;
      padding-block: 0.15rem;
    }

    .stage-pill {
      flex: none;
    }

    .lifecycles-toggles {
      width: 100%;
      flex-wrap: nowrap;
      margin-left: 0;
    }

    .lifecycles-toggles .filter-toggle-btn {
      flex: 1 1 auto;
      min-width: 0;
      justify-content: center;
      padding-inline: 0.6rem;
      white-space: nowrap;
    }

    .lifecycle-mini-funnel {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
