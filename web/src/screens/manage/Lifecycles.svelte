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
  import RouteIcon from "@lucide/svelte/icons/route";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { batchPurposeBadge } from "../../lib/batchPurpose";
  import { originCountryName, originCountryWords } from "../../lib/countries";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { formatNumber, i18n } from "../../lib/i18n";
  import {
    asNum,
    badgeSortKey,
    cropPlaceWords,
    formatLifecycleTitle,
    isGrowingLifecycleStage,
    lifecycleBadgeEntries,
    lifecycleStageLabel,
    lifecycleStageOrder,
    milestoneStops,
    openLifecycleLabel,
    plantsNowWords,
    stageCounts,
    type LifecycleBadgeEntry,
    type LifecycleDetail,
    type LifecycleRef,
    type LifecycleStageFilter,
    type LifecycleSummary,
  } from "../../lib/lifecycles";
  import { formatSeedRemainingCompact } from "../../lib/seedStock";
  import { sowByWords } from "../../lib/sowBy";
  import { attempt, type Schemas } from "../../lib/types";
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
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
  import {
    pathWords,
    placeTrails,
    trailWords,
    withEverythingInside,
    type Place,
  } from "../../lib/places";
  import { phone } from "../../lib/screen";
  import { tabStrip } from "../../lib/tabStrip";
  import HubNav from "../HubNav.svelte";
  import ListToolbar from "../ListToolbar.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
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
    onStartBatch: (prefill?: BatchPrefill) => void;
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
  let placesFailed = $state(false);
  let wizardOpen = $state(false);
  let mobileToolsOpen = $state(false);
  let moreColumns = $state(false);
  let filtersOpen = $state(false);
  // The crops whose details a phone has open: elsewhere there's room to show them all.
  let detailsOpen = $state<Record<string, boolean>>({});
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
  let wizardSessionSeq = 0;
  let activeWizardSession = 0;

  const wizardTitle = $derived(
    isOwner && isOn("Purchases")
      ? i18n.m.production.lifecycles.addInvoiceOrSeed
      : i18n.m.production.lifecycles.addSeedOrBatch,
  );

  crumbs(() =>
    wizardOpen
      ? [
          {
            label: wizardTitle,
          },
        ]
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
      notice = i18n.m.production.lifecycles.placeArchivedNotice;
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
  const activeFilterCount = $derived(
    (placeId ? 1 : 0) + (gapsOnly ? 1 : 0) + (includeFinished ? 1 : 0),
  );
  const shortTrails = $derived(placeTrails(places));
  const hasTools = $derived(
    !!onOpenTrays || !!onOpenSeedStockList || !!onOpenTrace || !!onOpenRegister,
  );

  const pageSize = 50;
  let shownCount = $state(pageSize);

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

  // Start back at the first page whenever the filters or search change so long lists stay quick to render.
  $effect(() => {
    void stageFilter;
    void gapsOnly;
    void includeFinished;
    void query;
    void placeId;
    shownCount = pageSize;
  });

  const displayedItems = $derived(visibleItems.slice(0, shownCount));

  const listLoader = createLoader(
    () => i18n.m.production.lifecycles.loadFailed,
  );

  // The places, for telling what's inside the chosen one. Without them the list still shows, unfiltered by place.
  async function loadPlaces() {
    const res = await api.GET("/api/locations").catch(() => null);
    if (res?.response.ok && res.data) {
      places = res.data;
      placesLoaded = true;
      placesFailed = false;
    } else {
      placesFailed = true;
    }
  }

  async function loadList(
    forStage: LifecycleStageFilter = stageFilter,
    reset = false,
  ) {
    const seq = ++listRequestSeq;
    loading = true;
    problem = "";
    if (reset) {
      items = [];
    }
    try {
      await listLoader.run(
        async () => {
          const res = await api.GET("/api/lifecycles", {
            params: {
              query: {
                includeFinished: includeFinished || forStage === "sold",
              },
            },
          });
          if (seq !== listRequestSeq) return;
          items = expectLoaded(res, i18n.m.production.lifecycles.loadFailed);
        },
        { reset },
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
      await loadList(nextStage, true);
    }
  }

  async function openLifecycle(ref: LifecycleRef, push = true) {
    const seq = ++detailRequestSeq;
    wizardOpen = false;
    activeWizardSession = 0;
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
            problem =
              response.status === 404
                ? i18n.m.production.lifecycles.detailNotFound
                : i18n.m.production.lifecycles.detailLoadFailed;
            detail = null;
            return;
          }
          detail = data;
          const resolved: LifecycleRef = {
            kind: data.summary.kind === "seed-stock" ? "seed-stock" : "batch",
            id: data.summary.id,
          };
          selected = resolved;
          if (push) {
            pushSteps({
              lifecycleView: "detail",
              lifecycleRef: resolved,
              lifecycleStep: null,
              lifecycleTrail: null,
              lifecycleWizardSession: null,
            });
          }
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
      await openLifecycle(selected, false);
    }
  }

  function closeDetail(syncHistory = true) {
    const hasStep = syncHistory && stepOf<string>("lifecycleView") !== null;
    detailRequestSeq += 1;
    selected = null;
    detail = null;
    loadingDetail = false;
    if (hasStep) {
      replaceSteps({
        lifecycleView: null,
        lifecycleRef: null,
        lifecycleStep: null,
        lifecycleTrail: null,
        lifecycleWizardSession: null,
      });
    }
    void loadList();
  }

  function openWizard() {
    notice = "";
    activeWizardSession = ++wizardSessionSeq;
    wizardOpen = true;
    pushSteps({
      lifecycleView: "wizard",
      lifecycleRef: null,
      lifecycleStep: 1,
      lifecycleTrail: [1],
      lifecycleWizardSession: activeWizardSession,
    });
  }

  function closeWizard() {
    const wasWizard = stepOf<string>("lifecycleView") === "wizard";
    wizardOpen = false;
    activeWizardSession = 0;
    if (wasWizard) {
      replaceSteps({
        lifecycleView: null,
        lifecycleRef: null,
        lifecycleStep: null,
        lifecycleTrail: null,
        lifecycleWizardSession: null,
      });
    }
  }

  async function handleWizardComplete(ref: LifecycleRef | null, msg: string) {
    wizardOpen = false;
    activeWizardSession = 0;
    notice = msg;
    await loadList();
    if (ref) {
      await openLifecycle(ref, false);
      replaceSteps({
        lifecycleView: "detail",
        lifecycleRef: ref,
        lifecycleStep: null,
        lifecycleTrail: null,
        lifecycleWizardSession: null,
      });
    } else {
      replaceSteps({
        lifecycleView: null,
        lifecycleRef: null,
        lifecycleStep: null,
        lifecycleTrail: null,
        lifecycleWizardSession: null,
      });
    }
  }

  let lastInitialKey = "";
  // svelte-ignore state_referenced_locally
  let lastInitialStage: LifecycleStageFilter | null = initialStage ?? null;
  onMount(() => {
    void loadList();
    void loadPlaces().catch(() => {});
    return onStepChange(() => {
      const nextView = stepOf<"wizard" | "detail">("lifecycleView");
      const nextRef = stepOf<LifecycleRef>("lifecycleRef");
      const session = stepOf<number>("lifecycleWizardSession");

      if (nextView === "wizard") {
        if (activeWizardSession > 0 && session === activeWizardSession) {
          wizardOpen = true;
        } else {
          history.back();
        }
        return;
      }

      if (nextView === "detail" && nextRef) {
        wizardOpen = false;
        activeWizardSession = 0;
        if (
          selected?.id !== nextRef.id ||
          selected?.kind !== nextRef.kind ||
          !detail
        ) {
          void openLifecycle(nextRef, false);
        }
        return;
      }

      if (wizardOpen) {
        wizardOpen = false;
        activeWizardSession = 0;
      }
      if (detail || selected) {
        closeDetail(false);
      }
    });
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
      void openLifecycle(initialLifecycle!, false);
    }
  });

  const stageButtons = $derived<
    Array<{
      key: LifecycleStageFilter;
      label: string;
      growing: boolean;
    }>
  >([
    {
      key: "all",
      label: i18n.m.production.lifecycles.stageFilters.all,
      growing: false,
    },
    {
      key: "seed",
      label: i18n.m.production.lifecycles.stageFilters.seed,
      growing: false,
    },
    {
      key: "sown",
      label: i18n.m.production.lifecycles.stageFilters.sown,
      growing: true,
    },
    {
      key: "germinated",
      label: i18n.m.production.lifecycles.stageFilters.germinated,
      growing: true,
    },
    {
      key: "growing",
      label: i18n.m.production.lifecycles.stageFilters.growing,
      growing: true,
    },
    {
      key: "ready",
      label: i18n.m.production.lifecycles.stageFilters.ready,
      growing: true,
    },
    {
      key: "sold",
      label: i18n.m.production.lifecycles.stageFilters.sold,
      growing: false,
    },
  ]);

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
    i18n.plural(i18n.m.production.lifecycles.traysCount, asNum(count));
  const badgesOf = (item: LifecycleSummary) =>
    lifecycleBadgeEntries(
      item,
      batchPurposeBadge(item.purpose),
      isOn("Passports"),
      isOwner,
    );
  const badgeTone = (badge: LifecycleBadgeEntry) =>
    !isOwner && badge.tone === "warn" && badge.kind !== "hold"
      ? "plain"
      : badge.tone;

  function tablePlaceWords(item: LifecycleSummary): string {
    const [first, ...more] = placesOf(item);
    if (!first) return "";
    const trail = shortTrails.get(first.locationId);
    const where = trail
      ? trailWords(trail)
      : pathWords(first.path || first.name);
    return more.length === 0
      ? where
      : i18n.plural(i18n.m.production.lifecycles.placeAndMore, more.length, {
          where,
        });
  }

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

  // Once a crop is past sowing, plants that are growing, sold or lost must have come up, even if nobody wrote down how
  // many did.
  const germinatedWords = (item: LifecycleSummary) =>
    asNum(item.germinatedTotal) > 0
      ? formatNumber(asNum(item.germinatedTotal), i18n.locale)
      : item.notCounted ||
          (item.stage !== "Sown" &&
            asNum(item.growingNow) +
              asNum(item.soldTotal) +
              asNum(item.lostTotal) >
              0)
        ? i18n.m.production.lifecycles.notCounted
        : i18n.m.production.lifecycles.noneYet;

  const counted = (value: number | string, notCounted: boolean) =>
    notCounted && asNum(value) === 0
      ? i18n.m.production.lifecycles.notCounted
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

  // Core 8 columns fit comfortably on a laptop; "More columns" reveals full counts, costs and codes.
  const tableColumns: Column<LifecycleSummary>[] = $derived([
    {
      label: i18n.m.production.lifecycles.columns.plant,
      value: (item) => formatLifecycleTitle(item),
      cell: plantCell,
    },
    {
      label: i18n.m.production.lifecycles.columns.growingNow,
      value: (item) => asNum(item.growingNow),
      text: (item) =>
        asNum(item.batchCount) === 0
          ? ""
          : counted(item.growingNow, item.notCounted),
      numeric: true,
      strong: true,
    },
    {
      label: i18n.m.production.lifecycles.columns.stage,
      value: (item) => lifecycleStageOrder(item.stage),
      text: (item) => lifecycleStageLabel(item.stage),
      cell: stageCell,
    },
    {
      label: i18n.m.production.lifecycles.columns.where,
      value: (item) => tablePlaceWords(item) || null,
      text: tablePlaceWords,
      cell: whereCell,
    },
    {
      label: i18n.m.production.lifecycles.columns.details,
      value: (item) => badgeSortKey(badgesOf(item)),
      cell: statusCell,
      tooltip: i18n.m.production.lifecycles.columns.detailsTooltip,
    },
    ...(items.some((item) => seedLeft(item))
      ? [
          {
            label: i18n.m.production.lifecycles.columns.seedLeft,
            value: (item: LifecycleSummary) =>
              item.seedInitialAmount != null
                ? asNum(item.seedRemainingAmount)
                : null,
            text: seedLeft,
            numeric: true,
            nowrap: true,
          },
        ]
      : []),
    {
      label: i18n.m.production.lifecycles.columns.lastWork,
      value: (item) => item.latestActivityAt,
      nowrap: true,
      text: (item) => onDay(item.latestActivityAt),
    },
    {
      label: i18n.m.production.lifecycles.columns.supplier,
      value: (item) => item.supplierName,
    },
    ...(moreColumns
      ? [
          {
            label: i18n.m.production.lifecycles.columns.germinated,
            value: (item: LifecycleSummary) => asNum(item.germinatedTotal),
            text: (item: LifecycleSummary) =>
              asNum(item.batchCount) === 0 ? "" : germinatedWords(item),
            numeric: true,
          },
          {
            label: i18n.m.production.lifecycles.columns.sold,
            value: (item: LifecycleSummary) => asNum(item.soldTotal),
            numeric: true,
          },
          {
            label: i18n.m.production.lifecycles.columns.lost,
            value: (item: LifecycleSummary) => asNum(item.lostTotal),
            numeric: true,
          },
          {
            label: i18n.m.production.lifecycles.columns.batches,
            value: (item: LifecycleSummary) => asNum(item.batchCount),
            numeric: true,
          },
          {
            label: i18n.m.production.lifecycles.columns.trays,
            value: (item: LifecycleSummary) => asNum(item.containerCount),
            numeric: true,
          },
          {
            label: i18n.m.production.lifecycles.columns.invoice,
            value: (item: LifecycleSummary) => item.purchaseReference,
          },
          ...(isOwner
            ? [
                {
                  label: i18n.m.production.lifecycles.columns.unitCost,
                  value: (item: LifecycleSummary) =>
                    item.unitCost == null ? null : asNum(item.unitCost),
                  text: (item: LifecycleSummary) =>
                    item.unitCost == null ? "" : money(asNum(item.unitCost)),
                  numeric: true,
                },
                {
                  label: i18n.m.production.lifecycles.columns.totalCost,
                  value: (item: LifecycleSummary) =>
                    item.totalCost == null ? null : asNum(item.totalCost),
                  text: (item: LifecycleSummary) =>
                    item.totalCost == null ? "" : money(asNum(item.totalCost)),
                  numeric: true,
                },
              ]
            : []),
          {
            label: i18n.m.production.lifecycles.columns.started,
            value: (item: LifecycleSummary) => item.startedAt ?? "",
            nowrap: true,
            text: (item: LifecycleSummary) =>
              item.startedAt
                ? onDay(item.startedAt)
                : i18n.m.production.lifecycles.notKnown,
          },
          {
            label: i18n.m.production.lifecycles.columns.traysAndBatches,
            value: (item: LifecycleSummary) =>
              item.containerLabels[0] ?? item.traceabilityCodes[0] ?? null,
            cell: codesCell,
          },
        ]
      : []),
  ]);
  describePage(() => ({
    page: i18n.m.nav.pages.lifecycles,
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
    aria-label={i18n.t(
      phone.current
        ? i18n.m.production.lifecycles.whereGrowingPhone
        : i18n.m.production.lifecycles.whereGrowingDesktop,
      { title: formatLifecycleTitle(item) },
    )}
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
            {pathWords(place.path)}
          </span>
          <span class="muted lifecycle-place-trays">{trays(place.trays)}</span>
        </div>
      {/if}
    {/each}
    {#if placesOf(item).length > most}
      <span class="muted lifecycle-row-meta">
        {i18n.plural(
          i18n.m.production.lifecycles.andMorePlaces,
          placesOf(item).length - most,
        )}
      </span>
    {/if}
  </div>
{/snippet}

{#snippet stageCell(item: LifecycleSummary)}
  <span
    class="status-pill neutral"
    class:growing-badge={isGrowingLifecycleStage(item.stage)}
  >
    {lifecycleStageLabel(item.stage)}
  </span>
{/snippet}

{#snippet whereCell(item: LifecycleSummary)}
  <span class="lifecycle-table-where">{tablePlaceWords(item)}</span>
{/snippet}

{#snippet badges(item: LifecycleSummary)}
  {#each badgesOf(item) as badge (badge.label)}
    {@const tone = badgeTone(badge)}
    <span
      class="status-pill"
      class:ok={tone === "ok"}
      class:warning={tone === "warn"}
      class:neutral={tone === "plain"}
    >
      {badge.label}
    </span>
  {/each}
{/snippet}

{#snippet statusCell(item: LifecycleSummary)}
  <span class="lifecycle-table-badges">{@render badges(item)}</span>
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

{#snippet openButton(item: LifecycleSummary)}
  <button
    type="button"
    class="secondary compact-btn"
    onclick={() => openItem(item)}
  >
    {openLifecycleLabel(item)}
    <ArrowRight size={14} aria-hidden="true" />
  </button>
{/snippet}

<!-- What someone standing at the bench wants of a crop: how many there are, and where. -->
{#snippet glance(item: LifecycleSummary, key: string)}
  <div class="crop-glance">
    <p class="crop-now">
      <strong>{plantsNowWords(item)}</strong>
      {#if item.seedRemainingUncertain && seedLeft(item)}
        <strong class="seed-check-text">{seedLeft(item)}</strong>
      {:else if asNum(item.batchCount) === 0 && seedLeft(item)}
        <span class="muted">{seedLeft(item)}</span>
      {:else if asNum(item.soldTotal) > 0}
        <span class="muted">
          {i18n.plural(
            i18n.m.production.lifecycles.stops.soldCount,
            asNum(item.soldTotal),
            {
              count: formatNumber(asNum(item.soldTotal), i18n.locale, {
                useGrouping: false,
              }),
            },
          )}
        </span>
      {/if}
    </p>
    {#if placesOf(item).length > 0}
      <p
        class="crop-where"
        role="group"
        aria-label={i18n.t(i18n.m.production.lifecycles.whereGrowingDesktop, {
          title: formatLifecycleTitle(item),
        })}
      >
        <MapPin size={16} aria-hidden="true" />
        <span>{cropPlaceWords(item)}</span>
      </p>
    {/if}
  </div>
  <div class="crop-actions">
    {@render openButton(item)}
    <button
      type="button"
      class="secondary compact-btn"
      aria-expanded={!!detailsOpen[key]}
      onclick={() => (detailsOpen[key] = !detailsOpen[key])}
    >
      {detailsOpen[key]
        ? i18n.m.production.lifecycles.hideDetails
        : i18n.m.production.lifecycles.moreDetails}
      <ChevronDown size={14} aria-hidden="true" />
    </button>
  </div>
{/snippet}

{#snippet cropSource(item: LifecycleSummary)}
  {#if asNum(item.batchCount) > 0}
    {#if item.supplierName || item.purchaseReference || item.sourceReference}
      <p class="muted lifecycle-row-sub">
        {[
          item.supplierName,
          item.purchaseReference
            ? i18n.t(i18n.m.production.lifecycles.invoiceRef, {
                ref: item.purchaseReference,
              })
            : null,
          item.sourceReference
            ? i18n.t(i18n.m.production.lifecycles.lotRef, {
                ref: item.sourceReference,
              })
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
        </em>{/if}{item.botanicalName && item.sourceReference
        ? " · "
        : ""}{#if item.sourceReference}{i18n.t(
          i18n.m.production.lifecycles.lotRef,
          { ref: item.sourceReference },
        )}{/if}
    </p>
  {/if}
{/snippet}

{#snippet cropDetails(item: LifecycleSummary)}
  {@const hasBatches = asNum(item.batchCount) > 0}
  {@const hasRemainingSeed =
    item.seedInitialAmount != null &&
    !!item.seedUnit &&
    (asNum(item.seedRemainingAmount) > 0 || item.seedRemainingUncertain)}
  <!-- A phone has already named the first place, so its details list them only when there's more to show. -->
  {@const morePlaces =
    placesOf(item).length > 1 || placesOf(item).some((place) => place.media)}
  {#if !hasBatches}
    <dl class="seed-store-strip">
      <div class="seed-strip-item">
        <dt>{i18n.m.production.lifecycles.seedPacketHeading}</dt>
        <dd>
          {#if item.seedInitialAmount != null && item.seedUnit}
            <span class:seed-check-text={item.seedRemainingUncertain}>
              {formatSeedRemainingCompact(
                item.seedRemainingAmount ?? 0,
                item.seedUnit as Schemas["SeedStockUnit"],
                item.seedRemainingUncertain,
                item.seedStatus as
                  Schemas["SeedStockStatus"] | null | undefined,
              )}
            </span>
          {:else if item.hasPurchaseLink}
            {i18n.m.production.lifecycles.linkedInvoice}
          {:else}
            {item.source ?? i18n.m.production.lifecycles.startedFallback}
          {/if}
        </dd>
      </div>
      {#if isOwner && item.totalCost != null}
        <div class="seed-strip-item">
          <dt>{i18n.m.production.lifecycles.costHeading}</dt>
          <dd>{money(asNum(item.totalCost))}</dd>
        </div>
      {/if}
      {#if item.supplierName || item.purchaseReference}
        <div class="seed-strip-item seed-strip-wide">
          <dt>
            {item.supplierName && item.purchaseReference
              ? i18n.m.production.lifecycles.supplierAndInvoice
              : item.supplierName
                ? i18n.m.production.lifecycles.supplierHeading
                : i18n.m.production.lifecycles.invoiceHeading}
          </dt>
          <dd>
            {[
              item.supplierName,
              item.purchaseReference
                ? i18n.t(i18n.m.production.lifecycles.invoiceRef, {
                    ref: item.purchaseReference,
                  })
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </dd>
        </div>
      {:else if item.originCountry}
        <div class="seed-strip-item">
          <dt>{i18n.m.production.lifecycles.originHeading}</dt>
          <dd>{originCountryName(item.originCountry)}</dd>
        </div>
      {/if}
    </dl>

    {#if placesOf(item).length > 0 && (!phone.current || morePlaces)}
      {@render placesStrip(item, shown === "cards" ? 2 : 3)}
    {/if}
    <div class="row lifecycle-row-foot">
      <div class="lifecycle-row-meta-group">
        <span class="muted lifecycle-row-meta">
          {i18n.t(i18n.m.production.lifecycles.lastWorkOn, {
            day: onDay(item.latestActivityAt),
          })}
        </span>
        {#if item.provenanceGapReason === "MissingPlant"}
          <span class="muted lifecycle-row-meta">
            {i18n.m.production.lifecycles.needsPlantMatch}
          </span>
        {:else if item.sowBy}
          <span class="muted lifecycle-row-meta">
            {i18n.t(i18n.m.production.lifecycles.sowByDate, {
              date: sowByWords(item.sowBy),
            })}
          </span>
        {:else if item.originCountry && (item.supplierName || item.purchaseReference)}
          <span class="muted lifecycle-row-meta">
            {originCountryWords(item.originCountry)}
          </span>
        {/if}
      </div>
      {#if !phone.current}
        <div class="row lifecycle-row-actions">
          {@render openButton(item)}
        </div>
      {/if}
    </div>
  {:else}
    <div class="lifecycle-mini-funnel">
      <div class="mini-cell">
        <span class="muted">{i18n.m.production.lifecycles.batchesHeading}</span>
        <strong>{item.batchCount}</strong>
      </div>
      <div class="mini-cell">
        <span class="muted">
          {i18n.m.production.lifecycles.germinatedHeading}
        </span>
        <strong>
          {germinatedWords(item)}
        </strong>
      </div>
      <div class="mini-cell" class:now={asNum(item.growingNow) > 0}>
        <span class="muted">
          {i18n.m.production.lifecycles.growingNowHeading}
        </span>
        <strong>
          {item.notCounted && asNum(item.growingNow) === 0
            ? i18n.m.production.lifecycles.notCounted
            : item.notCounted && asNum(item.growingNow) > 0
              ? `${item.growingNow}+`
              : item.growingNow}
        </strong>
      </div>
      {#if hasRemainingSeed}
        <div class="mini-cell">
          <span class="muted">
            {i18n.m.production.lifecycles.seedStoreHeading}
          </span>
          <strong class:seed-check-text={item.seedRemainingUncertain}>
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
            {item.unitCost != null
              ? i18n.m.production.lifecycles.unitCostHeading
              : i18n.m.production.lifecycles.costHeading}
          </span>
          <strong>
            {item.unitCost != null
              ? money(asNum(item.unitCost))
              : money(asNum(item.totalCost))}
          </strong>
        </div>
      {:else if asNum(item.soldTotal) > 0 || asNum(item.lostTotal) > 0}
        <div class="mini-cell">
          <span class="muted">
            {i18n.m.production.lifecycles.soldSlashLost}
          </span>
          <strong>{item.soldTotal} / {item.lostTotal}</strong>
        </div>
      {/if}
    </div>

    {#if placesOf(item).length > 0 && (!phone.current || morePlaces)}
      {@render placesStrip(item, shown === "cards" ? 2 : 3)}
    {/if}
    <div class="row lifecycle-row-foot">
      <div class="lifecycle-row-meta-group">
        <span class="muted lifecycle-row-meta">
          {i18n.t(i18n.m.production.lifecycles.lastWorkOn, {
            day: onDay(item.latestActivityAt),
          })}
        </span>
        {#if item.containerLabels.length > 0 || item.traceabilityCodes.length > 0}
          <div class="lifecycle-code-chips">
            {#each item.containerLabels.slice(0, 4) as label (label)}
              <code class="lifecycle-code-chip">{label}</code>
            {/each}
            {#if item.containerLabels.length > 4}
              <span class="muted lifecycle-row-meta">
                {i18n.t(i18n.m.production.lifecycles.moreChips, {
                  count: item.containerLabels.length - 4,
                })}
              </span>
            {/if}
            {#each item.traceabilityCodes.slice(0, 3) as code (code)}
              <code class="lifecycle-code-chip batch-chip">
                {code}
              </code>
            {/each}
          </div>
        {:else if item.originCountry}
          <span class="muted lifecycle-row-meta">
            {originCountryWords(item.originCountry)}
          </span>
        {/if}
        {#if asNum(item.soldTotal) > 0 || asNum(item.lostTotal) > 0}
          <span class="muted lifecycle-row-meta">
            {i18n.t(i18n.m.production.lifecycles.soldAndLost, {
              sold: item.soldTotal,
              lost: item.lostTotal,
            })}
          </span>
        {/if}
      </div>
      {#if !phone.current}
        <div class="row lifecycle-row-actions">
          {@render openButton(item)}
        </div>
      {/if}
    </div>
  {/if}
{/snippet}

<main class="page-wide stack lifecycles-screen">
  <HubNav page="lifecycles" />

  {#if wizardOpen}
    <NewLifecycleWizard
      {isOwner}
      onCancel={closeWizard}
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
    <p class="muted">{i18n.m.production.lifecycles.loadingTimeline}</p>
  {:else}
    {#if onBackToPlace}
      <div class="detail-top">
        <button
          type="button"
          class="secondary detail-back"
          onclick={onBackToPlace}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {i18n.t(i18n.m.production.lifecycles.backToPlace, {
            place:
              cameFrom?.name ?? i18n.m.production.lifecycles.thePlaceFallback,
          })}
        </button>
      </div>
    {/if}
    <PageHeader
      title={i18n.m.production.lifecycles.title}
      helpTopic={i18n.m.production.lifecycles.helpTopic}
      helpText={i18n.m.production.lifecycles.helpText}
      actionLabel={!listLoader.failed ? wizardTitle : ""}
      actionDisabled={!listLoader.loaded}
      onAction={openWizard}
    >
      {#snippet extra()}
        {#if hasTools}
          <button
            type="button"
            class="secondary compact-btn mobile-tools-toggle"
            aria-expanded={mobileToolsOpen}
            onclick={() => (mobileToolsOpen = !mobileToolsOpen)}
          >
            {i18n.m.common.more}
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          <div
            class="row production-tools production-tools-desk"
            role="group"
            aria-label={i18n.m.production.lifecycles.toolsLabel}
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
                {i18n.m.production.lifecycles.toolTrays}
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
                {i18n.m.production.lifecycles.toolSeedStore}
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
                {i18n.m.production.lifecycles.toolTrace}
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
                {i18n.m.production.lifecycles.toolRegister}
              </button>
            {/if}
          </div>
        {/if}
      {/snippet}
    </PageHeader>

    {#if hasTools && mobileToolsOpen}
      <div
        class="row production-tools production-tools-phone"
        role="group"
        aria-label={i18n.m.production.lifecycles.toolsLabel}
      >
        {#if onOpenTrays}
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => {
              mobileToolsOpen = false;
              onOpenTrays?.(placeId || null);
            }}
          >
            <Layers size={14} aria-hidden="true" />
            {i18n.m.production.lifecycles.toolTrays}
          </button>
        {/if}
        {#if onOpenSeedStockList}
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => {
              mobileToolsOpen = false;
              onOpenSeedStockList?.();
            }}
          >
            <PackageOpen size={14} aria-hidden="true" />
            {i18n.m.production.lifecycles.toolSeedStore}
          </button>
        {/if}
        {#if onOpenTrace}
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => {
              mobileToolsOpen = false;
              onOpenTrace?.();
            }}
          >
            <RouteIcon size={14} aria-hidden="true" />
            {i18n.m.production.lifecycles.toolTrace}
          </button>
        {/if}
        {#if onOpenRegister}
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => {
              mobileToolsOpen = false;
              onOpenRegister?.();
            }}
          >
            <ClipboardCheck size={14} aria-hidden="true" />
            {i18n.m.production.lifecycles.toolRegister}
          </button>
        {/if}
      </div>
    {/if}

    {#if notice}
      <p class="status-banner" role="status">
        <Check size={16} aria-hidden="true" />
        <span>{notice}</span>
      </p>
    {/if}

    {#if listLoader.loading}
      <Loading text={i18n.m.production.lifecycles.loadingProduction} />
    {:else if listLoader.failed}
      <LoadError
        message={listLoader.problem}
        onRetry={() => void loadList(stageFilter, true)}
      />
    {:else}
      {#if listLoader.reloadFailed}
        <LoadError
          message={listLoader.problem}
          onRetry={() => void loadList(stageFilter)}
        />
      {/if}
      {#if placesFailed}
        <LoadError
          message={i18n.m.production.lifecycles.placesLoadFailed}
          onRetry={() => void loadPlaces()}
        />
      {/if}
      {#if problem}
        <p class="error-banner" role="alert">{problem}</p>
      {/if}

      <div class="lifecycles-filters">
        <ListToolbar
          bind:query
          searchLabel={i18n.m.production.lifecycles.searchLabel}
          searchPlaceholder={i18n.m.production.lifecycles.searchPlaceholder}
          {activeFilterCount}
          bind:filtersOpen
          controlsId="lifecycles-filters-panel"
        >
          {#snippet filters()}
            {#if placeChoices.length > 0 || placeId}
              <label class="lifecycles-place">
                <MapPin size={16} aria-hidden="true" />
                <span class="visually-hidden">
                  {i18n.m.production.lifecycles.placeFilterLabel}
                </span>
                <select bind:value={placeId}>
                  <option value="">
                    {i18n.m.production.lifecycles.allPlaces}
                  </option>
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
                onclick={() => (gapsOnly = !gapsOnly)}
              >
                <Link2 size={14} aria-hidden="true" />
                {i18n.t(i18n.m.production.lifecycles.missingDetailsCount, {
                  count: gapCount,
                })}
              </button>
              <HelpTip
                topic={i18n.m.production.lifecycles.missingDetailsHelpTopic}
                text={isOn("Passports")
                  ? helpCopy.terms.provenanceGaps
                  : helpCopy.terms.provenanceGapsNoPassports}
              />
              <button
                type="button"
                class="secondary filter-toggle-btn"
                aria-pressed={includeFinished}
                use:tooltip={helpCopy.terms.includeFinished}
                onclick={async () => {
                  includeFinished = !includeFinished;
                  await loadList(stageFilter, true);
                }}
              >
                {includeFinished
                  ? i18n.m.production.lifecycles.showingFinished
                  : i18n.m.production.lifecycles.includeFinished}
              </button>
            </div>
          {/snippet}
        </ListToolbar>

        <div class="lifecycles-filter-row">
          <div class="filter-strip-shell stage-strip-shell">
            <div
              class="filter-strip lifecycles-stage-pills"
              use:tabStrip={stageFilter}
              role="group"
              aria-label={i18n.m.production.lifecycles.stageFilterGroupLabel}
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
          </div>
          {#if wide}
            <div class="lifecycles-layout">
              {#if shown === "table"}
                <button
                  type="button"
                  class="secondary compact-btn"
                  aria-pressed={moreColumns}
                  onclick={() => (moreColumns = !moreColumns)}
                >
                  {moreColumns
                    ? i18n.m.production.lifecycles.fewerColumns
                    : i18n.m.production.lifecycles.moreColumns}
                </button>
              {/if}
              <div
                class="segmented layout-switch"
                role="group"
                aria-label={i18n.m.production.lifecycles.layoutGroupLabel}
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
                topic={i18n.m.production.lifecycles.layoutHelpTopic}
                text={helpCopy.terms.productionLayout}
              />
            </div>
          {/if}
        </div>

        {#if place}
          <p class="lifecycles-place-note">
            <span>
              {i18n.t(i18n.m.production.lifecycles.placeScopeNote, {
                place: pathWords(place.path || place.name),
              })}
            </span>
            <button
              type="button"
              class="secondary compact-btn"
              onclick={() => (placeId = "")}
            >
              {i18n.m.production.lifecycles.showEveryPlace}
            </button>
          </p>
        {/if}
      </div>

      {#if loading}
        <Loading text={i18n.m.production.lifecycles.loadingProduction} />
      {:else if visibleItems.length === 0}
        <section class="card stack lifecycles-empty">
          <p class="muted">
            {#if query.trim() || gapsOnly || stageFilter !== "all" || placeId}
              {i18n.m.production.lifecycles.emptyFiltered}
            {:else}
              {i18n.m.production.lifecycles.emptyNone}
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
              {i18n.m.production.lifecycles.clearFilters}
            </button>
          {:else}
            <div class="row">
              <button type="button" onclick={() => onStartBatch()}>
                {i18n.m.production.lifecycles.startBatch}
              </button>
            </div>
          {/if}
        </section>
      {:else if shown === "table"}
        <div class="lifecycles-table">
          <DataTable
            rows={visibleItems}
            columns={tableColumns}
            key={(item) => `${item.kind}:${item.id}`}
            caption={i18n.m.production.lifecycles.tableCaption}
            onSelect={openItem}
            limit={shownCount}
          />
        </div>
      {:else}
        <ul class="lifecycles-list" class:card-layout={shown === "cards"}>
          {#each displayedItems as item (`${item.kind}:${item.id}`)}
            {@const growingStage = isGrowingLifecycleStage(item.stage)}
            {@const wash = shown === "list" ? washOf(item) : null}
            {@const key = `${item.kind}:${item.id}`}
            {@const stops = milestoneStops(item, isOwner)}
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
                      <button
                        type="button"
                        class="link-button lifecycle-row-title"
                        onclick={() => openItem(item)}
                      >
                        {formatLifecycleTitle(item)}
                      </button>
                      {#if !phone.current}{@render cropSource(item)}{/if}
                    </div>
                  </div>
                  <!-- On a phone the pathway just below says which stage it's at, so it isn't said twice. -->
                  {#if !phone.current || badgesOf(item).length > 0}
                    <div class="row lifecycle-row-badges">
                      {#if !phone.current}{@render stageCell(item)}{/if}
                      {@render badges(item)}
                    </div>
                  {/if}
                </div>

                <ol
                  class="lifecycle-path"
                  class:in-columns={phone.current || shown === "cards"}
                  class:four={stops.length === 4}
                  style:--stops={stops.length > 4 ? 3 : stops.length}
                  aria-label={i18n.m.production.lifecycles.howFarLabel}
                >
                  {#each stops as stop, index (index)}
                    <li
                      class="lifecycle-path-stop {stop.state}"
                      aria-current={stop.state === "now" ? "step" : undefined}
                    >
                      <span class="lifecycle-path-dot" aria-hidden="true"
                      ></span>
                      <!-- How many have sold is said once: here, or beside the plants on a phone. -->
                      {stop.key === "Sold" &&
                      stop.state === "done" &&
                      !phone.current
                        ? stop.sub
                        : stop.label}{#if stop.state === "gap"}<span
                          class="visually-hidden"
                        >
                          {i18n.m.production.lifecycles.detailsMissingSr}
                        </span>{/if}
                    </li>
                  {/each}
                </ol>

                {#if !phone.current}
                  {@render cropDetails(item)}
                {:else}
                  {@render glance(item, key)}
                  {#if detailsOpen[key]}
                    <div class="crop-details">
                      {@render cropSource(item)}
                      {@render cropDetails(item)}
                    </div>
                  {/if}
                {/if}
              </article>
            </li>
          {/each}
        </ul>
      {/if}

      <ShowMore
        shown={Math.min(shownCount, visibleItems.length)}
        total={visibleItems.length}
        step={pageSize}
        noun={i18n.m.production.lifecycles.cropsNoun}
        buttonLabel={i18n.m.production.lifecycles.showMoreLabel}
        onMore={() => (shownCount += pageSize)}
      />
    {/if}

    {#if !onBackToPlace}
      <button type="button" class="back" onclick={onBack}>
        {i18n.m.common.back}
      </button>
    {/if}
  {/if}
</main>

<style>
  .lifecycles-screen {
    gap: 0.9rem;
  }

  .production-tools {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .mobile-tools-toggle,
  .production-tools-phone {
    display: none;
  }

  .production-tools-phone {
    padding: 0.6rem;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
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

  .lifecycles-place {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.55rem;
    min-height: 2.75rem;
    padding: 0 0.85rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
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

  .stage-strip-shell {
    flex: 1 1 24rem;
  }

  .lifecycles-stage-pills {
    flex-wrap: wrap;
    gap: 0.45rem;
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

  @media (max-width: 899.98px) {
    .stage-pill {
      min-height: 2.75rem;
    }
  }

  .stage-pill.growing-pill {
    background: var(--growing-surface);
    border-color: var(--growing-border);
  }

  .stage-pill[aria-pressed="true"] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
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

  .lifecycles-list > li {
    container: crop / inline-size;
    min-width: 0;
  }

  /* Two or three cards across, each the same height with its actions along the bottom. */
  .lifecycles-list.card-layout {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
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

  /* In a card and across a phone, the stops stand in columns of one width, so they line up from crop to crop: up to
     four on one line, and five or six as two lines of three. The line between two stops fills whatever room is left. */
  .lifecycle-path.in-columns {
    display: grid;
    grid-template-columns: repeat(var(--stops), minmax(min-content, 1fr));
    gap: 0.35rem 0.4rem;
  }

  /* Origin, Started, Growing or "Ready to sell", and Sold: the third needs the most room, and the last the least. */
  .lifecycle-path.in-columns.four {
    grid-template-columns:
      minmax(min-content, 24fr) minmax(min-content, 26fr)
      minmax(min-content, 33fr) minmax(min-content, 17fr);
  }

  .in-columns .lifecycle-path-stop {
    gap: 0.4rem;
  }

  .in-columns .lifecycle-path-stop + .lifecycle-path-stop::before {
    display: none;
  }

  .in-columns .lifecycle-path-stop:not(:last-child)::after {
    content: "";
    flex: 1;
    height: 2px;
    border-radius: 2px;
    background: var(--line);
  }

  .in-columns:not(.four) .lifecycle-path-stop:nth-child(3n)::after {
    display: none;
  }

  /* On a narrow phone "Ready to sell" needs more than a third of the line, and "Sown" less. The shares are the same on
     every card, whichever words it has, so the stops still line up. Too narrow for four, they go two and two. */
  @container crop (max-width: 20em) {
    .lifecycle-path.in-columns {
      grid-template-columns:
        minmax(min-content, 94fr) minmax(min-content, 101fr)
        minmax(min-content, 50fr);
      column-gap: 0.25rem;
    }

    .in-columns .lifecycle-path-stop {
      gap: 0.3rem;
    }

    .lifecycle-path.in-columns.four {
      grid-template-columns: repeat(2, minmax(min-content, 1fr));
    }

    .in-columns.four .lifecycle-path-stop:nth-child(2n)::after {
      display: none;
    }
  }

  .lifecycle-path-dot {
    flex: none;
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    border: 1.5px solid var(--border);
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

  /* After the rules above, which it changes. */
  @media (max-width: 639.98px) {
    /* Always on a line of their own, or a short name would pull its warning up beside it. */
    .lifecycle-row-badges {
      flex-basis: 100%;
    }

    .lifecycles-screen {
      gap: 0.65rem;
    }

    .lifecycle-path {
      font-size: 0.74rem;
      line-height: 1.25;
    }

    .lifecycle-path-dot {
      width: 0.5rem;
      height: 0.5rem;
    }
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
    padding: 0.4rem 0.5rem;
    font-size: 0.86rem;
  }

  /* Keep Growing now tight beside Plant (letting its two-word heading wrap), and trim Stage. */
  .lifecycles-table :global(.data-table th:nth-child(2)) {
    width: 1%;
    white-space: normal;
  }

  .lifecycles-table :global(.data-table th:nth-child(2) .sort-button) {
    white-space: normal;
    text-align: right;
    line-height: 1.2;
  }

  .lifecycles-table :global(.data-table td:nth-child(2)),
  .lifecycles-table :global(.data-table th:nth-child(3)),
  .lifecycles-table :global(.data-table td:nth-child(3)) {
    width: 1%;
    white-space: nowrap;
  }

  .lifecycle-table-plant {
    min-width: 13.5rem;
  }

  .lifecycle-table-where {
    display: block;
    min-width: 7rem;
    max-width: 11rem;
    white-space: normal;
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
    gap: 0.4rem;
    min-width: 13rem;
    max-width: 18rem;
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

  .crop-glance,
  .crop-details {
    display: grid;
    gap: 0.35rem;
  }

  .crop-details {
    gap: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .crop-now,
  .crop-where {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.6rem;
    align-items: baseline;
    margin: 0;
  }

  .crop-now strong:first-child {
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }

  .crop-where {
    flex-wrap: nowrap;
    gap: 0.4rem;
    align-items: flex-start;
    overflow-wrap: anywhere;
  }

  .crop-where :global(svg) {
    flex: none;
    margin-top: 0.2rem;
    color: var(--muted);
  }

  .crop-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }

  .crop-actions .compact-btn {
    width: 100%;
    min-height: 2.75rem;
  }

  .crop-actions [aria-expanded="true"] :global(svg) {
    transform: rotate(180deg);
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

  /* Tighter batch cards on a phone so more crops fit on screen without endless scrolling. */
  @media (max-width: 639.98px) {
    .lifecycle-row-card {
      gap: 0.4rem;
      padding: 0.6rem 0.75rem;
    }

    .lifecycle-row-top {
      gap: 0.3rem 0.45rem;
    }

    .lifecycle-row-id {
      gap: 0.5rem;
    }

    .lifecycle-row-card.rich :global(.lifecycle-row-id .plant-thumb) {
      width: 2.4rem;
      height: 2.4rem;
      border-radius: 0.5rem;
    }

    .crop-glance {
      gap: 0.15rem;
    }

    .crop-now strong:first-child {
      font-size: 1rem;
      line-height: 1.25;
    }

    .crop-where {
      font-size: 0.84rem;
      line-height: 1.25;
    }

    .crop-where :global(svg) {
      width: 14px;
      height: 14px;
      margin-top: 0.12rem;
    }

    .crop-actions {
      gap: 0.4rem;
    }

    .crop-actions .compact-btn {
      min-height: max(44px, 2.55rem);
      padding: 0.25rem 0.55rem;
      font-size: 0.82rem;
    }
  }

  /* The padding makes a line of words tall enough to press, and the margin keeps it from pushing the card apart. */
  .lifecycle-row-title {
    width: auto;
    min-height: 0;
    margin-block: -10px;
    padding: 10px 0;
    border: 0;
    background: transparent;
    box-shadow: none;
    text-align: left;
    font-weight: 700;
    color: var(--text);
    text-decoration: none;
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .lifecycle-row-title:hover {
    border: 0;
    background: transparent;
    color: var(--primary);
    text-decoration: underline;
  }

  .lifecycle-row-sub {
    overflow-wrap: anywhere;
    word-break: break-word;
    margin: 0.15rem 0 0;
    font-size: 0.84rem;
  }

  .lifecycle-row-badges {
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .growing-badge {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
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
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.25rem), 1fr));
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
    .mobile-tools-toggle {
      display: inline-flex;
      flex-shrink: 0;
    }

    .production-tools-desk {
      display: none;
    }

    .production-tools-phone {
      display: flex;
    }

    .lifecycles-place {
      flex: 1 1 100%;
      max-width: none;
    }

    /* The stages stay on one line that scrolls sideways, rather than piling up. */
    .stage-strip-shell {
      flex-basis: 100%;
    }

    .lifecycles-stage-pills {
      flex-wrap: nowrap;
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
    }

    .lifecycle-mini-funnel {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  /* At 150-200% text zoom on a narrow phone (em tracks page font size), let filter toggles, badges, pathway stops and card actions stack cleanly. */
  @container page (max-width: 17em) {
    .lifecycles-toggles {
      flex-wrap: wrap;
    }

    .lifecycle-path.in-columns {
      display: flex;
      flex-wrap: wrap;
    }

    .in-columns .lifecycle-path-stop {
      max-width: 100%;
      white-space: normal;
      overflow-wrap: anywhere;
    }

    .in-columns .lifecycle-path-stop::after {
      display: none;
    }

    .crop-actions,
    .lifecycle-row-actions {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
