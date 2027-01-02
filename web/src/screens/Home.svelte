<script lang="ts">
  import AccountMenu from "./AccountMenu.svelte";
  import { stopTune } from "../lib/tune";
  import { isOn, loadFeatures, watchFeatures } from "../lib/features.svelte";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import { onMount, tick, untrack } from "svelte";
  import { focusHeading } from "../lib/steps";
  import {
    clearAllPurchaseDrafts,
    clearOtherPurchaseDrafts,
  } from "../lib/purchaseDraft";
  import {
    clearAllStartBatchDrafts,
    clearOtherStartBatchDrafts,
  } from "../lib/startBatchDraft";
  import { api, sessionEnded } from "../api/client";
  import {
    externalSignInProblem,
    signInAsYourselfKey,
    type Me,
  } from "../lib/boot";
  import {
    forgetMe,
    rememberBench,
    rememberBenchCounts,
    rememberContainers,
    rememberPlaces,
    rememberProduction,
    rememberedBenchCounts,
    rememberedPlaces,
    type BenchCountsNow,
  } from "../lib/offline";
  import { reachAfterFailure, type Reach } from "../lib/reach";
  import {
    containerScope,
    flush,
    onQueueChange,
    pauseQueue,
    probeServerHealthy,
    useQueue,
    stopQueue,
    waitingByOthers,
    type FailedWork,
  } from "../lib/queue";
  import {
    clearPendingEventId,
    confirmFromRecent,
    finishPendingRequest,
    peekPendingIdentity,
    preparePendingRequest,
    stableRepeatKey,
  } from "../lib/pendingIdentity";
  import {
    allPendingPhotos,
    clearPendingPhotos,
  } from "../lib/pendingPhotos.svelte";
  import {
    appUpdate,
    checkStoredReleaseUpdate,
    dismissUpdateBanner,
    noteAutoFocusedScanBox,
    startAppUpdateWatch,
    updateReadyMessage,
  } from "../lib/appUpdate.svelte";
  import { reveal } from "../lib/reveal";
  import { useScreenWork } from "../lib/screenWork";
  import { lookupTimeoutMs, withTimeout } from "../lib/timeout";
  import type { Schemas } from "../lib/types";
  import {
    canUndo,
    describeRecent,
    groupRecentActions,
    isRecorded,
    outcomeProblem,
    recentInBrief,
    repeatOf,
    retainIdentity,
    undoProblem,
    type BatchPrefill,
    type Outcome,
    type WorkRequest,
    submit,
  } from "../lib/work";
  import {
    buildManageCrumbs,
    firstPage,
    hubOf,
    isManageSection,
    sectionLabel,
    type Hub,
    type HubName,
    type HubPage,
    type ManageSection,
  } from "../lib/sections";
  import { setHubNav } from "../lib/hubNav";
  import {
    movedToSettings,
    settingsLabel,
    type SettingsPage,
  } from "../lib/settings";
  import { crumbs, type Crumb } from "../lib/crumbs.svelte";
  import Breadcrumbs from "./Breadcrumbs.svelte";
  import {
    applyTheme,
    savedCollapsed,
    savedTheme,
    saveCollapsed,
    type Theme,
  } from "../lib/theme";
  import AppLogo from "./AppLogo.svelte";
  import { helpCopy } from "../lib/helpCopy";
  import { formatNumber, i18n } from "../lib/i18n";
  import { phone, touch } from "../lib/screen";
  import { tooltip } from "../lib/tooltip.svelte";
  import { newItems, type NewItemId } from "../lib/newItems";
  import NewMenu from "./NewMenu.svelte";
  import GettingStartedCard, {
    type GettingStartedStatus,
  } from "./work/GettingStartedCard.svelte";
  import StartSomethingNew from "./work/StartSomethingNew.svelte";
  import BottomNav from "./BottomNav.svelte";
  import LazyScreen from "./LazyScreen.svelte";
  import { reloadForUpdate } from "../lib/lazy";
  import type { Stage } from "../lib/production";
  import {
    mapProductionStageToLifecycleFilter,
    type LifecycleRef,
    type LifecycleStageFilter,
  } from "../lib/lifecycles";
  import PrintButton from "./PrintButton.svelte";
  import Sidebar from "./Sidebar.svelte";
  import FindTray from "./work/FindTray.svelte";
  import ScanInput from "./work/ScanInput.svelte";
  import type { MoveManySummary } from "./work/MoveMany.svelte";
  import JobsDue from "./work/JobsDue.svelte";
  import HomeComplianceBar from "./work/HomeComplianceBar.svelte";
  import SignalCard from "./work/SignalCard.svelte";
  import { resolveCategories, type ResolveFilter } from "../lib/resolve";
  import Bell from "@lucide/svelte/icons/bell";
  import {
    announcement,
    badgeText,
    bellName,
    withRefused,
    type Alert,
  } from "../lib/needs";
  import { loadNeeds, needs, watchNeeds } from "../lib/needs.svelte";
  import { findPlaceByCode, isPlaceCode, type Place } from "../lib/places";
  import LifecycleBenchBar from "./work/LifecycleBenchBar.svelte";
  import {
    askPanel,
    closeAskPanel,
    isAskShortcut,
    openAskPanel,
    toggleAskPanel,
  } from "../lib/askPanel.svelte";
  import { describePage } from "../lib/pageContext.svelte";
  import type { AskOpeners } from "./ask/askOpen";
  import { AskSession } from "../lib/askSession.svelte";
  import type { MadeTray } from "../lib/traySizes";
  import Search from "./Search.svelte";
  import type { SearchTarget } from "../lib/search";
  import type { BatchOrigin } from "../lib/lifecycleBench";

  const loadManage = () => import("./Manage.svelte");
  const loadProduction = () => import("./Production.svelte");
  const loadPlants = () => import("./manage/Plants.svelte");
  const loadOverview = () => import("./Overview.svelte");
  const loadSettings = () => import("./Settings.svelte");
  const loadCamera = () => import("./work/Camera.svelte");
  const loadContainerView = () => import("./work/ContainerView.svelte");
  const loadMoveMany = () => import("./work/MoveMany.svelte");
  const loadLabelSheets = () => import("./work/LabelSheets.svelte");
  const loadNeedsALook = () => import("./work/NeedsALook.svelte");
  const loadHealthCheckWizard = () => import("./work/HealthCheckWizard.svelte");
  const loadPlaceView = () => import("./work/PlaceView.svelte");
  const loadStartBatch = () => import("./work/StartBatch.svelte");
  const loadAsk = () => import("./Ask.svelte");
  const loadAskPanel = () => import("./ask/AskPanel.svelte");
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import CalendarDays from "@lucide/svelte/icons/calendar-days";
  import Repeat from "@lucide/svelte/icons/repeat";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import {
    assistant,
    clearTemporaryAskState,
    loadAssistant,
    type AskAbout,
  } from "../lib/assistant.svelte";

  let {
    me,
    atBench,
    onSignedOut,
    onMeChanged = () => {},
  }: {
    me: Me;
    atBench: boolean;
    onSignedOut: () => void;
    // The signed-in person changed something about themselves, such as their picture.
    onMeChanged?: (me: Me) => void;
  } = $props();

  const benchIdleLimit = 5 * 60 * 1000;
  const stockRefreshEvery = 5 * 60 * 1000;

  const screenTitles = $derived<Record<string, string>>({
    home: i18n.m.home.screenTitles.home,
    container: i18n.m.home.screenTitles.container,
    start: i18n.m.home.screenTitles.start,
    healthCheck: i18n.m.home.screenTitles.healthCheck,
    camera: i18n.m.home.screenTitles.camera,
    settings: i18n.m.home.screenTitles.settings,
    production: i18n.m.home.screenTitles.production,
    place: i18n.m.home.screenTitles.place,
    moveMany: i18n.m.home.screenTitles.moveMany,
    labelSheets: i18n.m.home.screenTitles.labelSheets,
    plants: i18n.m.home.screenTitles.plants,
    manage: i18n.m.home.screenTitles.manage,
    ask: i18n.m.home.screenTitles.ask,
    needs: i18n.m.home.screenTitles.needs,
  });
  const sendEvery = 30 * 1000;
  const cameraAvailable = !!navigator.mediaDevices?.getUserMedia;
  // In the hand the camera is the scanner, so it leads. At a desk or bench a handheld scanner types into the box.
  const cameraFirst = $derived(
    cameraAvailable && (touch.current || phone.current),
  );

  type TrayOrigin =
    | {
        kind: "lifecycles";
        ref: LifecycleRef | null;
        label: string | null;
        stage: LifecycleStageFilter | null;
        placeId?: string | null;
        fromPlace?: PlaceOrigin;
      }
    | {
        kind: "trays";
        stage: Stage | null;
        placeId?: string | null;
        fromPlace?: PlaceOrigin;
        fromLifecycles?: { placeId: string; fromPlace?: PlaceOrigin };
      }
    | {
        kind: "place";
        place: PlaceOrigin;
      }
    | false;

  /** The place page that opened Production, and whether it was reached from the list of places. */
  type PlaceOrigin = { id: string; inList: boolean; name?: string };

  type View =
    | { name: "home" }
    | {
        name: "container";
        label: string;
        fromProduction?: TrayOrigin;
      }
    | {
        name: "start";
        prefill?: BatchPrefill;
        initialOrigin?: BatchOrigin | null;
        returnTo?: Exclude<View, { name: "start" }>;
      }
    | { name: "camera" }
    | {
        name: "settings";
        page: SettingsPage | null;
        /** The printer being adjusted and tested, under Printers. */
        printerId?: string;
        returnTo?: Exclude<View, { name: "settings" }>;
      }
    | {
        name: "production";
        stage?: Stage | null;
        startWith?: "treat";
        placeId?: string | null;
        fromPlace?: PlaceOrigin;
        /** Production, filtered to a place, to return to when it opened this. */
        fromLifecycles?: { placeId: string; fromPlace?: PlaceOrigin };
      }
    | { name: "needs"; tab?: "alerts" | "resolve"; filter?: ResolveFilter }
    | { name: "place"; id: string; said?: string }
    | { name: "healthCheck"; placeIds?: string[]; fromPlace?: string }
    | { name: "moveMany"; destination?: string | null; fromPlace?: PlaceOrigin }
    | { name: "labelSheets"; trays?: string[] }
    | { name: "plants"; plantId?: string | null }
    | { name: "ask" }
    | {
        name: "manage";
        section: ManageSection | null;
        startNew?: boolean;
        unpaidOnly?: boolean;
        batchId?: string | null;
        plantId?: string | null;
        seedStockId?: string | null;
        purchaseId?: string | null;
        supplierId?: string | null;
        placeId?: string | null;
        lifecycleRef?: LifecycleRef | null;
        lifecycleStage?: LifecycleStageFilter | null;
        /** Production filtered to a place, and the place's page that asked for it. */
        lifecyclePlaceId?: string | null;
        fromPlace?: PlaceOrigin;
      };

  /** Trays & bulk work as it was when a tray was opened from it. */
  const traysView = (origin: Extract<TrayOrigin, { kind: "trays" }>): View => ({
    name: "production",
    stage: origin.stage,
    placeId: origin.placeId,
    fromPlace: origin.fromPlace,
    fromLifecycles: origin.fromLifecycles,
  });

  const placeView = ({ id, inList }: PlaceOrigin): View =>
    inList
      ? { name: "manage", section: "places", placeId: id }
      : { name: "place", id };

  /** Production, showing the crops growing in a place and everywhere inside it. Back leads to the place again. */
  function seeInProduction(fromPlace: PlaceOrigin) {
    // The list of places opens a place without a step in the browser's history, so its Back button needs telling.
    if (fromPlace.inList) {
      history.replaceState({ view: placeView(fromPlace) }, "");
    }

    view = {
      name: "manage",
      section: "lifecycles",
      lifecyclePlaceId: fromPlace.id,
      fromPlace,
    };
  }

  /** Production as it was when a tray was opened from it. */
  const lifecyclesView = (
    origin: Extract<TrayOrigin, { kind: "lifecycles" }>,
    ref: LifecycleRef | null = null,
  ): View => ({
    name: "manage",
    section: "lifecycles",
    lifecycleRef: ref,
    lifecycleStage: origin.stage,
    lifecyclePlaceId: origin.placeId ?? null,
    fromPlace: origin.fromPlace,
  });

  function trayReturnView(origin: TrayOrigin | undefined): View | undefined {
    if (!origin) return undefined;
    switch (origin.kind) {
      case "trays":
        return traysView(origin);
      case "lifecycles":
        return lifecyclesView(origin, origin.ref);
      case "place":
        return placeView(origin.place);
    }
  }

  function openMoveTraysHere(fromPlace: PlaceOrigin) {
    // The list of places opens a place without a step in the browser's history, so Back needs telling.
    if (fromPlace.inList) {
      history.replaceState({ view: placeView(fromPlace) }, "");
    }
    view = { name: "moveMany", destination: fromPlace.id, fromPlace };
  }

  /** Where an item that needs a look is dealt with. */
  function needsView(where: string): View {
    switch (where) {
      case "data":
        return { name: "settings", page: "data" };
      case "nursery":
        return { name: "settings", page: "nursery" };
      case "health-check":
        return canCheckHealth ? { name: "healthCheck" } : { name: "home" };
      case "where-we-stand":
        return { name: "manage", section: "where-we-stand" };
      case "register":
        return { name: "manage", section: "register" };
      case "consignments":
        return { name: "manage", section: "consignments" };
      case "plants":
        return { name: "manage", section: "plants" };
      case "production":
        return { name: "manage", section: "lifecycles" };
      case "seed-stock":
        return { name: "manage", section: "seed-stock" };
      case "jobs":
        return { name: "manage", section: "jobs" };
      case "invoices":
        return { name: "manage", section: "invoices" };
      case "costs":
        return { name: "manage", section: "costs" };
      case "climate":
        return { name: "manage", section: "climate" };
      case "resolve":
        return { name: "needs", tab: "resolve" };
      default:
        return { name: "home" };
    }
  }

  // Bumped to show a screen afresh, from the top, when its breadcrumb is tapped.
  let fresh = $state(0);
  let complianceHasWork = $state(false);
  let complianceCoveredAlerts = $state<ReadonlySet<string>>(new Set());

  const starters = $derived(newItems({ isOwner: me.isOwner, atBench }, isOn));
  const canCheckHealth = $derived(
    starters.some((item) => item.id === "health-check"),
  );
  const newSections = {
    "supplier-invoice": "purchases",
    sale: "invoices",
    consignment: "consignments",
    takings: "money",
    plant: "plants",
    place: "places",
    supplier: "suppliers",
    customer: "customers",
    "seed-packet": "seed-stock",
    "pot-size": "potSizes",
    job: "jobs",
  } satisfies Record<string, ManageSection>;

  function startNew(id: NewItemId) {
    if (!starters.some((item) => item.id === id)) return;
    done = null;
    notice = "";
    problem = "";
    bannerViewSnapshot = null;
    switch (id) {
      case "batch":
        return again({ name: "start" });
      case "health-check":
        return again({ name: "healthCheck" });
      case "treatment":
        return again({ name: "production", startWith: "treat" });
      case "move-trays":
        return again({ name: "moveMany" });
      default: {
        const targetSection = newSections[id];
        if (view.name === "manage" && view.section === targetSection) {
          const openForm = document.querySelector<HTMLElement>(
            "main .panel-body, main [data-edit-form], main form.form-card, main .taking-drawer, main.page-form",
          );
          if (openForm) {
            const firstField = openForm.querySelector<HTMLElement>(
              "input, select, textarea, h2, h1",
            );
            firstField?.focus?.();
            openForm.scrollIntoView?.({ block: "nearest" });
            return;
          }
        }
        return again({
          name: "manage",
          section: targetSection,
          startNew: true,
        });
      }
    }
  }

  function again(next: View) {
    view = next;
    fresh += 1;
  }

  const recordWorkCrumb = $derived<Crumb>({
    label: i18n.m.nav.sidebar.recordWork,
    go: () => void goHome(),
  });

  /** A place's page, or a place on its first page: Production and staff's Plants have screens of their own. */
  function pageView(page: HubPage): View {
    return page === "production"
      ? { name: "production" }
      : page === "plants" && !me.isOwner
        ? { name: "plants" }
        : { name: "manage", section: page };
  }

  function openPage(page: HubPage) {
    again(pageView(page));
  }

  // svelte-ignore state_referenced_locally
  setHubNav({ open: openPage, isOwner: me.isOwner, atBench });

  /**
   * The trail for an owner's page starts at its place: "Selling, Invoices". When the place and its page share a name
   * it's said once, and a page reached from another, such as Costs to fill in from Figures, has that one between.
   */
  function manageCrumbs(section: ManageSection | null): Crumb[] {
    return buildManageCrumbs(section, {
      isOwner: me.isOwner,
      recordWorkCrumb,
      openSection: (next) => again({ name: "manage", section: next }),
      openHubPage: (page) => again(pageView(page)),
    });
  }

  /** A treatment started from + New belongs to Record work, and goes back there. One started from a place or Production doesn't. */
  const isTreatmentFromRecordWork = (from: View) =>
    from.name === "production" &&
    from.startWith === "treat" &&
    !from.fromPlace &&
    !from.fromLifecycles;

  /** The place the sidebar marks: where the trail starts, without double-marking screens that live in the top bar. */
  const currentHub = $derived.by((): HubName | "settings" | null => {
    switch (view.name) {
      case "manage":
        return view.section ? hubOf(view.section).hub : null;
      case "container":
        return view.fromProduction
          ? view.fromProduction.kind === "place"
            ? "places"
            : "production"
          : "home";
      case "production":
        return isTreatmentFromRecordWork(view) ? "home" : "production";
      case "plants":
        return "plants";
      case "place":
        return "places";
      case "moveMany":
        return view.fromPlace?.inList ? "places" : "home";
      case "settings":
        return "settings";
      case "ask":
      case "needs":
        return null;
      default:
        return "home";
    }
  });

  // The top of the breadcrumb trail: the screens below add their own part.
  crumbs((): Crumb[] => {
    const current = view;
    const t = screenTitles;

    switch (current.name) {
      case "home":
        return [{ label: t.home }];
      case "container": {
        const origin = current.fromProduction;
        if (origin && origin.kind === "trays") {
          return [
            {
              label: i18n.m.nav.hubs.production,
              go: () => again({ name: "manage", section: "lifecycles" }),
            },
            {
              label: t.production,
              go: () => again(traysView(origin)),
            },
          ];
        }
        if (origin && origin.kind === "lifecycles") {
          const trail: Crumb[] = [
            {
              label: i18n.m.nav.hubs.production,
              go: () => again(lifecyclesView(origin)),
            },
          ];
          if (origin.ref && origin.label) {
            trail.push({
              label: origin.label,
              go: () => again(lifecyclesView(origin, origin.ref)),
            });
          }
          return trail;
        }
        if (origin && origin.kind === "place") {
          return origin.place.inList
            ? manageCrumbs("places")
            : [recordWorkCrumb];
        }
        return [recordWorkCrumb];
      }
      case "healthCheck":
        return [recordWorkCrumb, { label: t.healthCheck }];
      case "start":
        if (current.returnTo?.name === "manage") {
          return [
            ...manageCrumbs(current.returnTo.section),
            { label: t.start },
          ];
        }
        if (current.returnTo?.name === "production") {
          const backToTrays = current.returnTo;
          return [
            {
              label: i18n.m.nav.hubs.production,
              go: () => again({ name: "manage", section: "lifecycles" }),
            },
            {
              label: t.production,
              go: () => again(backToTrays),
            },
            { label: t.start },
          ];
        }
        return [recordWorkCrumb, { label: t.start }];
      case "camera":
        return [recordWorkCrumb, { label: t.camera }];
      case "production": {
        if (isTreatmentFromRecordWork(current)) {
          return [
            recordWorkCrumb,
            { label: i18n.m.tray.production.treatmentHeading },
          ];
        }
        const fromLifecycles = current.fromLifecycles;
        return [
          {
            label: i18n.m.nav.hubs.production,
            go: () =>
              again({
                name: "manage",
                section: "lifecycles",
                lifecyclePlaceId: fromLifecycles?.placeId ?? null,
                fromPlace: fromLifecycles?.fromPlace,
              }),
          },
          {
            label: t.production,
            go: () => again({ name: "production" }),
          },
        ];
      }
      case "manage":
        if (current.section === "lifecycles" && current.fromPlace) {
          const fromPlace = current.fromPlace;
          return [
            ...manageCrumbs("places"),
            {
              label: fromPlace.name ?? t.place,
              go: () => again(placeView(fromPlace)),
            },
            { label: i18n.m.nav.hubs.production },
          ];
        }
        return manageCrumbs(current.section);
      case "needs":
        return [recordWorkCrumb, { label: t.needs }];
      case "place":
        return [recordWorkCrumb];
      case "moveMany":
        return current.fromPlace?.inList
          ? [...manageCrumbs("places"), { label: t.moveMany }]
          : [recordWorkCrumb, { label: t.moveMany }];
      case "labelSheets":
        return [recordWorkCrumb, { label: t.labelSheets }];
      case "plants":
        return [{ label: t.plants, go: () => again({ name: "plants" }) }];
      case "ask":
        return [recordWorkCrumb, { label: t.ask }];
      case "settings":
        return [
          {
            label: t.settings,
            go: () => again({ name: "settings", page: null }),
          },
          ...(current.page
            ? [
                {
                  label: settingsLabel(current.page),
                  go: () => again({ name: "settings", page: current.page }),
                },
              ]
            : []),
        ];
    }
  });

  // svelte-ignore state_referenced_locally
  const queue = useQueue(me.id, me.name);
  let queueProblem = "";
  // Work used to be kept under a person's name, which can change.
  try {
    // svelte-ignore state_referenced_locally
    queue.adopt(me.name);
  } catch {
    queueProblem = i18n.m.home.banners.queueUpdateFailed;
  }

  // A reload comes back to the screen it was on, including one kept before Settings had its own section.
  function upgrade(kept: unknown): View | undefined {
    const old = kept as
      { name?: string; section?: unknown; page?: unknown } | undefined;

    if (old?.name === "settings" && old.page === "potSizes") {
      return { name: "manage", section: "potSizes" };
    }

    if (old?.name === "more") {
      return { name: "settings", page: "account" };
    }

    if (old?.name === "manage" && old.section != null) {
      const page = movedToSettings(old.section);

      if (page) {
        return { name: "settings", page };
      }

      if (!isManageSection(old.section)) {
        return { name: "manage", section: null };
      }
    }

    return kept as View | undefined;
  }

  const keptView = upgrade((history.state as { view?: unknown } | null)?.view);
  let view = $state<View>(keptView ?? { name: "home" });
  let featuresLoaded = $state(false);

  // Wait for the current feature switches before opening a check kept in history.
  $effect.pre(() => {
    if (view.name === "healthCheck" && featuresLoaded && !canCheckHealth) {
      history.replaceState({ view: { name: "home" } }, "");
      view = { name: "home" };
    }
  });
  let notice = $state("");
  let nurseryDetailsSavedForInvoice = $state(false);
  let bannerViewSnapshot = $state<string | null>(null);
  let lastStockRefresh = 0;
  let lastProductionRefresh = 0;
  let productionInFlight: Promise<boolean> | null = null;
  let label = $state("");
  let scanBox = $state<HTMLInputElement | null>(null);
  let showRecent = $state(false);
  const dashboardDate = $derived(
    new Intl.DateTimeFormat(i18n.bcp47, {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
  );
  const recentPageSize = 20;
  let recent = $state<Schemas["RecentAction"][]>([]);
  let recentHasMore = $state(false);
  let loadingMoreRecent = $state(false);
  let expandedRecentGroups = $state<Record<string, boolean>>({});
  const groupedRecent = $derived(groupRecentActions(recent));
  // A bench shows the whole list, a desk the last three entries, and a phone just what's worth checking or repeating.
  const recentEntriesShown = $derived.by(() => {
    if (atBench || showRecent) return groupedRecent;
    if (phone.current) {
      const briefIds = new Set(recentInBrief(recent).map((item) => item.id));
      return groupedRecent.filter((entry) =>
        entry.kind === "single"
          ? briefIds.has(entry.action.id)
          : entry.actions.some((action) => briefIds.has(action.id)),
      );
    }
    return groupedRecent.slice(0, 3);
  });
  let done = $state<{
    // One full stop between the sentences, whether or not the message ends with its own.
    message: string;
    queued?: boolean;
    eventId: string;
    containerId?: string;
    newLabel?: string;
    /** When plants went into several sizes of tray at once, the work and label for each. */
    madeTrays?: MadeTray[];
    /** When several trays were moved together, every event to undo in reverse order. */
    undoEventIds?: string[];
    /** The tray for each event in undoEventIds, so queued undos keep tray order. */
    undoContainers?: Record<string, string>;
    /** Destination place to view straight from the confirmation card. */
    placeLink?: { id: string; label: string };
  } | null>(null);
  let problem = $state(queueProblem);
  let reach = $state<Reach>("ok");
  let waiting = $state(queue.visibleWaiting);
  let waitingItems = $state(queue.visibleItems);
  let blockedWaiting = $state(queue.blockedByFailed);
  let failed = $state<FailedWork[]>(queue.failed);
  const unsavedPhotos = $derived(allPendingPhotos(me.id));
  const unsavedPhotoTrays = $derived([
    ...new Set(
      unsavedPhotos
        .map((item) => item.trayLabel)
        .filter((label): label is string => Boolean(label)),
    ),
  ]);
  // svelte-ignore state_referenced_locally
  let othersWaiting = $state(waitingByOthers(me.id));
  let backupNeverReported = $state(false);
  let backupStopped = $state(false);
  let collapsed = $state(savedCollapsed());
  // Settings has its own list beside the page, so the sidebar folds down to icons while it's open. Opening it out there
  // lasts for that visit and leaves the kept choice alone.
  let openedInSettings = $state(false);
  const inSettings = $derived(view.name === "settings");
  const rail = $derived(inSettings ? !openedInSettings : collapsed);
  $effect(() => {
    if (!inSettings) openedInSettings = false;
  });
  let theme = $state<Theme>(savedTheme());
  /** What's at each stage, when it was counted, and whether that's now. Nothing until the first answer or refusal. */
  let benchCounts = $state<BenchCountsNow | null>(null);
  let productionRows = $state<Schemas["ProductionRow"][] | null>(null);
  let productionError = $state(false);
  let benchCountsInFlight: Promise<void> | null = null;
  let gettingStarted = $state<GettingStartedStatus | null>(null);
  let sawIncompleteGettingStarted = $state(false);
  let showReadyNotice = $state(false);
  let featuresReady: Promise<void> = Promise.resolve();

  const welcomeDismissedKey = $derived(
    `hortiplanner.welcomeDismissed.${me.id}`,
  );

  function isDismissedLocally(): boolean {
    try {
      return localStorage.getItem(welcomeDismissedKey) === "1";
    } catch {
      return false;
    }
  }

  function rememberDismissedLocally(dismissed: boolean) {
    try {
      if (dismissed) localStorage.setItem(welcomeDismissedKey, "1");
      else localStorage.removeItem(welcomeDismissedKey);
    } catch {
      // Storage can be unavailable; the server copy is still authoritative.
    }
  }

  async function refreshGettingStarted() {
    if (atBench || !(me as typeof me | undefined)) {
      return;
    }
    try {
      const { data, response } = await api.GET("/api/getting-started");
      if (!response.ok || !data || typeof data.dismissed !== "boolean") {
        return;
      }
      rememberDismissedLocally(data.dismissed);
      gettingStarted = data;
      if (me.isOwner && !data.dismissed && data.steps) {
        const s = data.steps;
        const doneNow =
          s.nurseryDetailsDone &&
          s.passportsDecided &&
          s.placesDone &&
          s.potSizesDone &&
          s.stockStarted &&
          s.firstBatchDone;
        if (!doneNow) {
          sawIncompleteGettingStarted = true;
        } else if (sawIncompleteGettingStarted) {
          showReadyNotice = true;
          sawIncompleteGettingStarted = false;
        }
      }
    } catch {
      if (isDismissedLocally() && gettingStarted) {
        gettingStarted = { ...gettingStarted, dismissed: true };
      }
    }
  }

  async function dismissGettingStarted() {
    rememberDismissedLocally(true);
    if (gettingStarted) {
      gettingStarted = { ...gettingStarted, dismissed: true };
    }
    try {
      const { response } = await api.POST("/api/getting-started/dismiss");
      if (!response.ok) {
        problem = i18n.m.home.gettingStartedDismissFailed;
      }
    } catch {
      // Kept dismissed locally on this device until back online.
    }
  }
  let sending = $state(false);
  let signingOut = false;
  let fromHistory = false;

  // The app takes `me` away as the person signs out, which can happen while this was waiting its turn.
  function refreshBenchCounts(): Promise<void> {
    if (atBench || !(me as typeof me | undefined)) {
      return Promise.resolve();
    }

    if (benchCountsInFlight) {
      return benchCountsInFlight;
    }

    const run = (async () => {
      await featuresReady;
      if (atBench || !(me as typeof me | undefined)) {
        return;
      }

      try {
        const res = await withTimeout(lookupTimeoutMs, (signal) =>
          api.GET("/api/production/bench-counts", { signal }),
        );
        if (res.response.ok && res.data) {
          const counts = {
            buyingWaitingCount: Number(res.data.buyingWaitingCount ?? 0),
            loggedInvoiceCount: Number(res.data.loggedInvoiceCount ?? 0),
            seedStoreCount: Number(res.data.seedStoreCount ?? 0),
            uncertainSeedCount: Number(res.data.uncertainSeedCount ?? 0),
            growingTrayCount: Number(res.data.growingTrayCount ?? 0),
            readyTrayCount: Number(res.data.readyTrayCount ?? 0),
          };
          benchCounts = { counts, at: Date.now(), current: true };
          rememberBenchCounts(me.id, benchCounts);
          return;
        }
      } catch {
        // The last known counts stay, saying when they're from.
      }
      const last = benchCounts ?? rememberedBenchCounts(me.id);
      benchCounts = last
        ? { ...last, current: false }
        : { counts: null, at: null, current: false };
    })().finally(() => {
      if (benchCountsInFlight === run) {
        benchCountsInFlight = null;
      }
    });

    benchCountsInFlight = run;
    return run;
  }

  // Turning UK plant passports on or off changes what needs a look, wherever it was done.
  let passportsWere = isOn("Passports");
  $effect(() => {
    const passportsNow = isOn("Passports");
    if (passportsNow === passportsWere) return;
    passportsWere = passportsNow;
    if (!atBench) void loadNeeds();
  });

  // Each screen is a step in the browser's history, so the phone's Back button goes back a screen.
  $effect(() => {
    const current = $state.snapshot(view);
    if (current.name === "healthCheck" && !featuresLoaded) return;
    const currentJson = JSON.stringify(current);
    const kept = (history.state as { view?: View } | null)?.view;

    const bannerSnap = untrack(() => bannerViewSnapshot);
    if (bannerSnap !== null && bannerSnap !== currentJson) {
      bannerViewSnapshot = null;
      done = null;
      notice = "";
    }

    if (fromHistory) {
      fromHistory = false;
    } else if (JSON.stringify(kept) !== currentJson) {
      if (kept) {
        history.pushState({ view: current }, "");
      } else {
        history.replaceState({ view: current }, "");
      }
    }

    // An owner's page is named for itself, More for the list of them.
    document.title = `${
      current.name === "manage"
        ? current.section
          ? sectionLabel(current.section)
          : i18n.m.nav.more.heading
        : screenTitles[current.name]
    } · ${i18n.m.nav.brand}`;

    // Someone using a screen reader or keyboard starts at the top of the new screen.
    if (current.name !== "home") {
      void focusHeading();
    }
  });

  function setTheme(chosen: Theme) {
    theme = chosen;
    applyTheme(chosen);
  }

  function toggleCollapsed() {
    if (inSettings) {
      openedInSettings = !openedInSettings;
      return;
    }

    collapsed = !collapsed;
    saveCollapsed(collapsed);
  }

  function syncDoneCard() {
    if (!done) {
      return;
    }
    const failedIds = new Set(queue.failed.map((item) => item.eventId));
    const doneIds = done.madeTrays
      ? done.madeTrays.map((tray) => tray.eventId)
      : (done.undoEventIds ?? [done.eventId]);
    if (doneIds.some((id) => failedIds.has(id))) {
      done = null;
    } else if (doneIds.every((id) => !queue.has(id))) {
      done = {
        ...done,
        queued: false,
      };
    }
  }

  function showQueue() {
    const previousWaiting = waiting;
    waiting = queue.visibleWaiting;
    waitingItems = queue.visibleItems;
    blockedWaiting = queue.blockedByFailed;
    failed = queue.failed;
    othersWaiting = waitingByOthers(me.id);
    syncDoneCard();
    if (waiting < previousWaiting && !sending && view.name === "home") {
      void refresh();
    }
  }

  function refreshProduction(force = false): Promise<boolean> {
    if (!(me as typeof me | undefined)) {
      return Promise.resolve(false);
    }
    if (!force && Date.now() - lastProductionRefresh <= stockRefreshEvery) {
      return Promise.resolve(true);
    }
    if (productionInFlight) {
      return productionInFlight;
    }

    const run = (async () => {
      try {
        const res = await withTimeout(lookupTimeoutMs, (signal) =>
          api.GET("/api/production", { signal }),
        );
        if (res.response.ok && res.data) {
          rememberProduction(res.data);
          productionRows = res.data;
          productionError = false;
          lastProductionRefresh = Date.now();
          return true;
        }
      } catch {
        // Keep any previously loaded rows; mark error so Overview can offer Try again.
      }
      productionError = true;
      return false;
    })().finally(() => {
      if (productionInFlight === run) {
        productionInFlight = null;
      }
    });

    productionInFlight = run;
    return run;
  }

  // Refreshes what the device keeps for working with no signal.
  async function refresh() {
    // Recording work, or coming back to Record work, can change what needs a look.
    if (!atBench) {
      void loadNeeds();
      void refreshBenchCounts();
      void refreshGettingStarted();
      // Keep the wide-screen Nursery overview in step with the bench counts in the background,
      // without fetching /api/production on phones or for staff where the overview is not shown.
      if (me.isOwner && wide) {
        void refreshProduction(true);
      }
    }

    try {
      const recentRes = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/events/recent", {
          params: { query: { limit: recentPageSize } },
          signal,
        }),
      );
      if (!recentRes.response.ok) {
        // It answered, so there's a signal, but it couldn't give the list.
        reach = "cantReach";
        return;
      }
      recent = recentRes.data ?? [];
      recentHasMore = recent.length >= recentPageSize;

      if (me.isOwner) {
        const backups = (
          await withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/backups/status", { signal }),
          )
        ).data;
        backupNeverReported = !!backups && !backups.known;
        backupStopped = !!backups && !backups.healthy;
      }
      // What the device keeps for no signal is refreshed every few minutes, not after every press.
      if (Date.now() - lastStockRefresh > stockRefreshEvery) {
        const [containersRes, placesRes] = await Promise.all([
          withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/containers/active", { signal }),
          ),
          withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/locations", { signal }),
          ),
        ]);

        if (containersRes.response.ok && containersRes.data) {
          rememberContainers(containersRes.data);
        }

        if (placesRes.response.ok && placesRes.data) {
          rememberPlaces(placesRes.data);
        }

        if (
          containersRes.response.ok &&
          containersRes.data &&
          placesRes.response.ok &&
          placesRes.data
        ) {
          lastStockRefresh = Date.now();
        }
      }
      if (!me.isOwner || atBench || !wide) {
        void refreshProduction(false);
      }

      reach = "ok";
    } catch {
      reach = reachAfterFailure();
    }
  }

  async function sendWaiting() {
    if (sending) {
      return;
    }

    sending = true;

    try {
      const before = queue.waiting;
      await flush(queue, submit, outcomeProblem, probeServerHealthy);
      showQueue();

      if (queue.waiting < before) {
        await refresh();
      }
    } catch {
      problem = i18n.m.home.banners.queueKeepOpenFailed;
    } finally {
      sending = false;
    }
  }

  const trace = (batchId: string | null) =>
    (view = { name: "manage", section: "trace", batchId });

  /** Goes where a search result leads, afresh even if that screen is already open. */
  function goTo(target: SearchTarget) {
    if (target.kind === "action" && target.action === "ask") {
      if (view.name !== "ask") openAskPanel();
      return;
    }

    done = null;
    notice = "";
    problem = "";
    bannerViewSnapshot = null;

    switch (target.kind) {
      case "tray":
        again({ name: "container", label: target.label });
        break;
      case "label":
        // As if it had been scanned on Record work: a place code opens its place, anything else is looked for as a
        // tray. A place code that isn't found says so on Record work, so it's opened from there.
        if (isPlaceCode(target.code)) {
          void goHome();
        }
        open(target.code);
        break;
      case "plant":
        again(
          me.isOwner
            ? { name: "manage", section: "plants", plantId: target.id }
            : { name: "plants", plantId: target.id },
        );
        break;
      case "place":
        again({ name: "place", id: target.id });
        break;
      case "batch":
        again({ name: "manage", section: "trace", batchId: target.batchId });
        break;
      case "seedStock":
        again({
          name: "manage",
          section: "seed-stock",
          seedStockId: target.id,
        });
        break;
      case "supplier":
        again({
          name: "manage",
          section: "suppliers",
          supplierId: target.id,
        });
        break;
      case "purchase":
        again({
          name: "manage",
          section: "purchases",
          purchaseId: target.id,
        });
        break;
      case "customer":
        again({ name: "manage", section: "customers" });
        break;
      case "invoice":
        again({ name: "manage", section: "invoices" });
        break;
      case "page":
        again(pageView(target.page));
        break;
      case "settings":
        again({ name: "settings", page: target.page });
        break;
      case "action":
        if (target.action === "home") {
          void goHome();
        } else if (target.action === "treat") {
          again({ name: "production", startWith: "treat" });
        } else {
          again({ name: target.action });
        }
        break;
    }
  }

  function focusScanBox() {
    if (!window.matchMedia("(pointer: coarse)").matches) {
      noteAutoFocusedScanBox(scanBox);
      scanBox?.focus({ preventScroll: true });
    }
  }

  // A USB scanner types into the focused box, so it must always be ready on desktops and benches.
  async function goHome() {
    bannerViewSnapshot = null;
    view = { name: "home" };
    label = "";
    showQueue();
    // Record work opens at its top, where the cards above the scan box are.
    void tick().then(() => window.scrollTo({ top: 0 }));
    await refresh();
    await tick();
    // Unless someone has opened Search or + New, or begun typing to Ask Hortiplanner, while Record work loaded.
    if (
      !document.querySelector(":is(.search-panel, .new-menu):popover-open") &&
      !document.activeElement?.matches("input, textarea, select")
    ) {
      // The box is ready for a scanner without moving the page past what's above it, such as what was just recorded,
      // its labels to print, or a new nursery's setup card.
      focusScanBox();
    }
    void sendWaiting();
  }

  function checkHealthHere(id: string) {
    if (!canCheckHealth) return;
    view = { name: "healthCheck", placeIds: [id], fromPlace: id };
  }

  function finishWork(
    message: string,
    eventId: string,
    newLabel?: string,
    madeTrays?: MadeTray[],
    returnTo?: View,
    containerId?: string,
  ) {
    notice = "";
    const saved = queue.has(eventId);

    if (saved) {
      updateQueue(() => queue.describe(eventId, message));
    }

    done = {
      message,
      queued: saved,
      eventId,
      containerId,
      newLabel,
      madeTrays,
    };
    problem = "";
    if (returnTo && returnTo.name !== "home") {
      bannerViewSnapshot = JSON.stringify(returnTo);
      view = returnTo;
      showQueue();
      void refresh();
      void sendWaiting();
    } else {
      bannerViewSnapshot = null;
      void goHome();
    }
    // A long form leaves the page scrolled down, which would hide what was just said and its labels to print.
    void tick().then(() => window.scrollTo({ top: 0 }));
  }

  /**
   * Work can finish saving after the person has gone on to something else. They're told where they are now, and stay
   * there with whatever they've begun.
   */
  function sayWhereTheyAre(message: string, unsaved: boolean) {
    done = null;
    notice = unsaved ? "" : message;
    problem = unsaved ? message : "";
    bannerViewSnapshot = view.name === "home" ? null : JSON.stringify(view);
    void refresh();
  }

  function seeSeed(placeId: string, seedStockId?: string) {
    view = { name: "manage", section: "seed-stock", placeId, seedStockId };
  }

  async function openPlace(code: string) {
    let places: Place[];

    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/locations", { signal }),
      );
      if (response.ok && data) {
        rememberPlaces(data);
        places = data;
      } else {
        places = rememberedPlaces() as Place[];
      }
    } catch {
      places = rememberedPlaces() as Place[];
    }

    const place = findPlaceByCode(code, places, "open");

    if (place) {
      done = null;
      problem = "";
      bannerViewSnapshot = null;
      view = { name: "place", id: place.id };
    } else {
      problem = i18n.t(i18n.m.home.banners.noPlaceLabel, {
        code: code.trim(),
      });
      // Record work says so. The camera's screen has nowhere to, and has stopped scanning.
      if (view.name === "camera") {
        void goHome();
      }
    }
  }

  function open(code: string, fromProduction: TrayOrigin = false) {
    const scanned = code.trim();

    if (isPlaceCode(scanned)) {
      void openPlace(scanned);
    } else if (scanned) {
      done = null;
      notice = "";
      problem = "";
      bannerViewSnapshot = null;
      view = { name: "container", label: scanned, fromProduction };
    }
  }

  let repeatingId = $state<string | null>(null);
  const pendingRepeats: Record<string, WorkRequest> = {};
  const homeScreenWork = useScreenWork(() => view.name === "home");
  const bannerScreenWork = useScreenWork(
    () =>
      view.name === "home" ||
      (bannerViewSnapshot !== null &&
        JSON.stringify(view) === bannerViewSnapshot),
  );

  async function repeat(action: Schemas["RecentAction"]) {
    if (repeatingId !== null) {
      return;
    }

    const base = repeatOf(action);

    if (!base) {
      return;
    }

    const isBatch = base.url === "/api/batches";
    const repeatKey = isBatch ? stableRepeatKey(base) : `repeat:${action.id}`;
    const loadRecentActions = async () => {
      const res = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/events/recent", {
          params: { query: { limit: 30 } },
          signal,
        }),
      );
      return res.response.ok ? res.data : null;
    };

    repeatingId = action.id;
    problem = "";

    let item: WorkRequest;
    let wasAttempted: boolean;
    let outcome: Outcome;
    try {
      // Before reusing an old batch repeat identity, check whether the earlier press already saved:
      // if it did, clear it and treat this press as a fresh batch.
      if (isBatch) {
        const existing = peekPendingIdentity(me.id, repeatKey);
        if (existing) {
          const priorSaved = await confirmFromRecent(
            existing.eventId,
            loadRecentActions,
          );
          if (priorSaved) {
            clearPendingEventId(me.id, existing.eventId);
            delete pendingRepeats[repeatKey];
          }
        }
      }

      const prepared = isBatch
        ? preparePendingRequest(
            me.id,
            repeatKey,
            base,
            pendingRepeats[repeatKey] ?? null,
          )
        : {
            request: retainIdentity(base, pendingRepeats[repeatKey] ?? null),
            wasAttempted: Boolean(pendingRepeats[repeatKey]),
          };
      item = prepared.request;
      wasAttempted = prepared.wasAttempted;
      pendingRepeats[repeatKey] = item;

      outcome = await (isBatch
        ? submit(item, me.id)
        : homeScreenWork.record(
            item,
            i18n.t(i18n.m.home.banners.againPrefix, {
              description: describeRecent(action),
            }),
          ));
      if (
        isBatch &&
        homeScreenWork.isOpen() &&
        (outcome.kind === "serverError" || outcome.kind === "unreachable")
      ) {
        const confirmed = await confirmFromRecent(
          item.body.eventId,
          loadRecentActions,
        );
        if (confirmed) {
          outcome = confirmed;
        }
      }
    } finally {
      repeatingId = null;
    }

    const cleared = isBatch
      ? finishPendingRequest(
          me.id,
          repeatKey,
          outcome,
          wasAttempted,
          item.body.eventId,
        )
      : isRecorded(outcome) ||
        (outcome.kind === "refused" && outcome.problem !== "IdInUse") ||
        (outcome.kind === "rejected" && !wasAttempted);
    if (cleared) {
      delete pendingRepeats[repeatKey];
    }

    if (!homeScreenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      const description = describeRecent(action);
      const repeatedMessage =
        outcome.kind === "stored" && outcome.labelCode
          ? i18n.t(i18n.m.home.banners.againWithLabel, {
              description,
              dot: description.endsWith(".") ? "" : ".",
              code: outcome.labelCode,
            })
          : i18n.t(i18n.m.home.banners.againPrefix, { description });
      finishWork(
        repeatedMessage,
        outcome.eventId,
        outcome.kind === "stored" ? outcome.labelCode : undefined,
        undefined,
        undefined,
        containerScope(item) ?? undefined,
      );
    } else {
      done = null;
      problem = outcomeProblem(outcome);
    }
  }

  async function undo(eventId: string, words: string, containerId?: string) {
    if (undoing) {
      return;
    }

    undoing = true;
    notice = "";

    let outcome: Outcome;
    try {
      outcome = await bannerScreenWork.undo(
        eventId,
        i18n.t(i18n.m.tray.view.undoDescription, { entry: words }),
        containerId,
      );
    } finally {
      undoing = false;
    }

    if (!bannerScreenWork.isOpen()) {
      showQueue();
      return;
    }

    if (isRecorded(outcome)) {
      done = null;
      problem = "";
      notice =
        outcome.kind === "queued"
          ? i18n.t(i18n.m.home.done.undoQueuedFor, { words })
          : i18n.t(i18n.m.home.banners.undonePrefix, { words });
      showQueue();
      if (view.name !== "home") fresh += 1;
      await refresh();
    } else {
      problem = undoProblem(outcome);
    }
  }

  /** Plants put into several sizes of tray at once, or several moved trays, come back together. */
  let undoing = $state(false);
  async function undoDone() {
    const undone = done;
    if (!undone || undoing) return;
    if (!undone.madeTrays && !undone.undoEventIds) {
      await undo(undone.eventId, undone.message, undone.containerId);
      return;
    }

    const cleanMessage = undone.message;
    undoing = true;
    notice = "";
    let trouble = "";
    let anyQueued = false;

    if (undone.madeTrays) {
      const trays = [...undone.madeTrays];
      // Held separately from the message on screen, which goes as soon as someone scans another label.
      for (let last = trays.at(-1); last && !trouble; last = trays.at(-1)) {
        const outcome = await bannerScreenWork.undo(
          last.eventId,
          i18n.t(i18n.m.tray.view.undoDescription, { entry: last.labelCode }),
          undone.containerId,
        );
        if (isRecorded(outcome)) {
          if (outcome.kind === "queued") anyQueued = true;
          trays.pop();
        } else {
          trouble = i18n.t(i18n.m.home.banners.trayNotUndone, {
            code: last.labelCode,
            problem: undoProblem(outcome),
          });
        }
      }
      undoing = false;

      if (!bannerScreenWork.isOpen()) {
        showQueue();
        return;
      }

      const stillShown = done?.eventId === undone.eventId;
      if (stillShown) done = trouble ? { ...undone, madeTrays: trays } : null;
      problem = trouble || (stillShown ? "" : problem);
    } else {
      const remaining = [...(undone.undoEventIds ?? [])];
      for (
        let last = remaining.at(-1);
        last && !trouble;
        last = remaining.at(-1)
      ) {
        const outcome = await bannerScreenWork.undo(
          last,
          i18n.t(i18n.m.tray.view.undoDescription, { entry: cleanMessage }),
          undone.undoContainers?.[last],
        );
        if (isRecorded(outcome)) {
          if (outcome.kind === "queued") anyQueued = true;
          remaining.pop();
        } else {
          trouble = undoProblem(outcome);
        }
      }
      undoing = false;

      if (!bannerScreenWork.isOpen()) {
        showQueue();
        return;
      }

      const stillShown = done?.eventId === undone.eventId;
      if (stillShown) {
        done = trouble ? { ...undone, undoEventIds: remaining } : null;
      }
      problem = trouble || (stillShown ? "" : problem);
    }

    if (!trouble) {
      notice = anyQueued
        ? i18n.t(i18n.m.home.done.undoQueuedFor, { words: cleanMessage })
        : i18n.t(i18n.m.home.banners.undonePrefix, { words: cleanMessage });
      if (view.name !== "home") fresh += 1;
    }
    showQueue();
    await refresh();
  }

  function finishBulkTreatment(
    message: string,
    recorded: { eventId: string; containerId: string; labelCode: string }[],
  ) {
    done = null;
    notice = "";
    problem = "";

    if (recorded.length > 0) {
      const eventIds = recorded.map((item) => item.eventId);
      const anyWaiting = eventIds.some((id) => queue.has(id));
      done = {
        message,
        queued: anyWaiting,
        eventId: eventIds[0],
        undoEventIds: eventIds,
        undoContainers: Object.fromEntries(
          recorded.map((item) => [item.eventId, item.containerId]),
        ),
      };
    } else {
      notice = message;
    }

    bannerViewSnapshot = null;
    void goHome();
    void tick().then(() => window.scrollTo({ top: 0 }));
  }

  function finishMoveMany(
    summary: MoveManySummary | null,
    fromPlace?: PlaceOrigin,
  ) {
    done = null;
    notice = "";
    problem = "";

    if (summary && summary.count > 0) {
      const anyWaiting = summary.eventIds.some((id) => queue.has(id));
      const undoContainers = summary.movedItems
        ? Object.fromEntries(
            summary.movedItems.map((item) => [item.eventId, item.containerId]),
          )
        : undefined;
      done = {
        message: summary.summary,
        queued: anyWaiting,
        eventId: summary.eventIds[0],
        undoEventIds: summary.eventIds,
        undoContainers,
        placeLink:
          !fromPlace && summary.destinationId && summary.destinationLabel
            ? { id: summary.destinationId, label: summary.destinationLabel }
            : undefined,
      };
      if (fromPlace) {
        const target = placeView(fromPlace);
        bannerViewSnapshot = JSON.stringify(target);
        view = target;
        showQueue();
        void refresh();
        void sendWaiting();
      } else {
        bannerViewSnapshot = null;
        void goHome();
      }
      void tick().then(() => window.scrollTo({ top: 0 }));
      return;
    }

    if (fromPlace) view = placeView(fromPlace);
    else void goHome();
  }

  function undoRecent(action: Schemas["RecentAction"]) {
    const described = describeRecent(action);
    if (
      confirm(
        i18n.t(i18n.m.home.banners.undoConfirm, { description: described }),
      )
    ) {
      void undo(action.id, described, action.containerId ?? undefined);
    }
  }

  async function undoRecentGroup(
    summary: string,
    actions: Schemas["RecentAction"][],
  ) {
    if (!confirm(i18n.t(i18n.m.home.recent.confirmUndoGroup, { summary }))) {
      return;
    }
    undoing = true;
    problem = "";
    try {
      for (const action of actions) {
        const outcome = await bannerScreenWork.undo(
          action.id,
          describeRecent(action),
          action.containerId ?? undefined,
        );
        if (!bannerScreenWork.isOpen()) {
          showQueue();
          return;
        }
        if (!isRecorded(outcome)) {
          problem = undoProblem(outcome);
          break;
        }
      }
      showQueue();
      await refresh();
    } finally {
      undoing = false;
    }
  }

  async function loadMoreRecent() {
    if (loadingMoreRecent || !recentHasMore) return;
    loadingMoreRecent = true;
    try {
      const res = await api.GET("/api/events/recent", {
        params: { query: { limit: recentPageSize, skip: recent.length } },
      });
      if (res.response.ok && Array.isArray(res.data)) {
        const seen = new Set(recent.map((item) => item.id));
        const extra = res.data.filter((item) => !seen.has(item.id));
        recent = [...recent, ...extra];
        recentHasMore = res.data.length >= recentPageSize;
      }
    } catch {
      problem = i18n.m.home.recent.loadMoreFailed;
    } finally {
      loadingMoreRecent = false;
    }
  }

  function updateQueue(change: () => void): boolean {
    try {
      change();
      showQueue();
      return true;
    } catch {
      problem = i18n.m.home.banners.queueUpdateFailed;
      return false;
    }
  }

  function dismiss(eventId: string) {
    if (updateQueue(() => queue.dismiss(eventId)) && queue.waiting > 0) {
      void sendWaiting();
    }
  }

  function retry(eventId: string) {
    if (updateQueue(() => queue.retry(eventId))) void sendWaiting();
  }

  function clearLocalSession(clearPhotos: boolean) {
    stopTune();
    clearTemporaryAskState();
    clearAllStartBatchDrafts();
    clearAllPurchaseDrafts();
    // Only discard unsaved photos when the person explicitly chose Sign out and confirmed.
    // Bench idle sign-out keeps each person's waiting photos while the app stays open.
    if (clearPhotos) {
      clearPendingPhotos(me.id);
    }
    forgetMe();
    stopQueue();
  }

  async function leaveSession(askIfWaiting: boolean) {
    if (signingOut) {
      return;
    }

    stopTune();
    const photoCount = unsavedPhotos.length;
    if (askIfWaiting && (queue.waiting > 0 || photoCount > 0)) {
      const message =
        queue.waiting > 0 && photoCount > 0
          ? i18n.t(i18n.m.home.signOutWaitingBoth, {
              waiting: i18n.plural(
                i18n.m.home.signOutWaitingWorkSentence,
                queue.waiting,
              ),
              photos: i18n.plural(
                i18n.m.home.signOutWaitingPhotosSentence,
                photoCount,
              ),
            })
          : queue.waiting > 0
            ? i18n.plural(i18n.m.home.signOutWaitingOnlyWork, queue.waiting)
            : i18n.plural(i18n.m.home.signOutWaitingOnlyPhotos, photoCount);
      if (!confirm(message)) {
        return;
      }
    }

    signingOut = true;

    // Leaving the nursery team account means someone wants to sign in as themselves.
    if (me.isTeam) {
      try {
        sessionStorage.setItem(signInAsYourselfKey, "yes");
      } catch {
        // Without storage the device simply goes back in as the team.
      }
    }

    clearLocalSession(askIfWaiting);
    try {
      await api.POST("/api/account/sign-out");
    } catch {
      // Offline or unreachable: still finish signing out locally so the device never stays on a dead queue.
    } finally {
      onSignedOut();
    }
  }

  async function signOutEverywhere(): Promise<string | null> {
    if (signingOut) {
      return null;
    }

    const photoCount = unsavedPhotos.length;
    const message =
      queue.waiting > 0 && photoCount > 0
        ? i18n.t(i18n.m.home.signOutEverywhereBoth, {
            waiting: i18n.plural(
              i18n.m.home.signOutWaitingWorkSentence,
              queue.waiting,
            ),
            photos: i18n.plural(
              i18n.m.home.signOutWaitingPhotosSentence,
              photoCount,
            ),
          })
        : queue.waiting > 0
          ? i18n.plural(i18n.m.home.signOutEverywhereWork, queue.waiting)
          : photoCount > 0
            ? i18n.plural(i18n.m.home.signOutEverywherePhotos, photoCount)
            : i18n.m.account.signOutEverywhereConfirm;
    if (!confirm(message)) {
      return null;
    }

    signingOut = true;
    try {
      const { response } = await api.POST("/api/account/sign-out-everywhere");
      if (!response.ok) {
        signingOut = false;
        return i18n.m.home.signOutEverywhereFailed;
      }
    } catch {
      signingOut = false;
      return i18n.m.account.signOutEverywhereOffline;
    }

    clearLocalSession(true);
    onSignedOut();
    return null;
  }

  const signOut = () => leaveSession(true);

  // A change the owner makes to Settings, Features reaches this device when the app comes back into view.
  onMount(() => {
    clearOtherStartBatchDrafts(me.isTeam ? null : me.id);
    clearOtherPurchaseDrafts(me.isTeam ? null : me.id);
    return watchFeatures();
  });

  // On a phone the bar at the top stays put while the page scrolls under it. Safari can scroll a field given focus
  // right under the bar, so the page is moved just enough to show it. On a desk the breadcrumbs move up into the bar.
  let topbar = $state<HTMLElement>();
  const wideQuery = "(min-width: 900px)";
  let wide = $state(matchMedia(wideQuery).matches);

  onMount(() => {
    const query = matchMedia(wideQuery);
    const changed = () => {
      wide = query.matches;
      if (wide && me.isOwner && !atBench) {
        void refreshProduction(true);
      }
    };
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  });

  // When a new release finishes staging in the background (or was already stored before mount), offer to reload.
  onMount(() => {
    startAppUpdateWatch();
    void checkStoredReleaseUpdate();
  });

  onMount(() => {
    const reveal = (field: Element) => {
      // The bar's own buttons, and anything in a dialog, which doesn't scroll with the page, are left alone. So is
      // anything already gone, such as a suggested question once it's pressed.
      if (
        !topbar ||
        !field.isConnected ||
        topbar.contains(field) ||
        field.closest("dialog, .ask-panel") ||
        getComputedStyle(topbar).display === "none"
      ) {
        return;
      }

      const covered =
        topbar.getBoundingClientRect().bottom -
        field.getBoundingClientRect().top;

      if (covered > 0) {
        window.scrollBy({ top: -(covered + 8) });
      }
    };
    const focused = (event: FocusEvent) => {
      if (event.target instanceof Element) {
        const field = event.target;
        reveal(field);
        requestAnimationFrame(() => reveal(field));
      }
    };

    document.addEventListener("focusin", focused);
    return () => document.removeEventListener("focusin", focused);
  });

  // What needs a look, with anything this device couldn't save first. A bench station has no bell: it's shared.
  onMount(() => (atBench ? undefined : watchNeeds()));
  const allNeeds = $derived(withRefused(needs.alerts, failed.length));

  // Said once when the list grows while the app is open; never on first loading, nor when it shrinks.
  let needsSaid = $state("");
  let needsBefore: Alert[] | null = null;
  let quiet: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    const now = allNeeds;

    if (!needs.loaded) {
      needsBefore = null;
      return;
    }

    const said = announcement(needsBefore, now);
    if (said) {
      needsSaid = said;
      // Cleared again shortly, so the same news later is said again and an old sentence isn't left to be read.
      clearTimeout(quiet);
      quiet = setTimeout(() => (needsSaid = ""), 6000);
    } else if (needsBefore && now.length < needsBefore.length) {
      needsSaid = "";
    }
    needsBefore = now;
  });

  // Whether Ask Hortiplanner can be offered, checked again whenever the app comes back into view.
  onMount(() => {
    const visible = () => {
      if (document.visibilityState === "visible") {
        void loadAssistant();
      }
    };

    document.addEventListener("visibilitychange", visible);
    return () => document.removeEventListener("visibilitychange", visible);
  });

  onMount(() => {
    featuresReady = loadFeatures().then(() => {
      featuresLoaded = true;
      void loadAssistant();
    });

    if (location.search.includes("sso=")) {
      problem = externalSignInProblem(location.search);
      history.replaceState(null, "", location.pathname);
    }

    rememberBench(atBench);

    if (view.name === "home") {
      void goHome();
    } else {
      void refresh();
    }

    const stepBack = (event: PopStateEvent) => {
      fromHistory = true;
      view = upgrade((event.state as { view?: unknown } | null)?.view) ?? {
        name: "home",
      };
    };
    window.addEventListener("popstate", stepBack);

    const send = () => {
      void sendWaiting();
      // Nothing may be waiting, and the screen still has to notice the signal is back.
      if (reach !== "ok" && view.name === "home") void refresh();
    };
    const visible = () => {
      if (document.visibilityState === "visible") {
        send();
      }
    };
    const timer = setInterval(send, sendEvery);
    window.addEventListener("online", send);
    document.addEventListener("visibilitychange", visible);

    const unwatchQueue = onQueueChange(() => showQueue());
    window.addEventListener(sessionEnded, pauseQueue);
    const stopSending = () => {
      unwatchQueue();
      stopQueue(queue);
      window.removeEventListener(sessionEnded, pauseQueue);
      clearInterval(timer);
      window.removeEventListener("online", send);
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("popstate", stepBack);
    };

    if (!atBench) {
      return stopSending;
    }

    // Requests would keep the session alive, so idleness is judged here on the device.
    const idleSignOut = () => void leaveSession(false);
    let idle = setTimeout(idleSignOut, benchIdleLimit);
    const activity = () => {
      clearTimeout(idle);
      idle = setTimeout(idleSignOut, benchIdleLimit);
    };

    window.addEventListener("pointerdown", activity);
    window.addEventListener("keydown", activity);

    return () => {
      stopSending();
      clearTimeout(idle);
      window.removeEventListener("pointerdown", activity);
      window.removeEventListener("keydown", activity);
    };
  });

  // One conversation with Ask Hortiplanner for the panel and its page, kept while the person moves between screens.
  // svelte-ignore state_referenced_locally
  const askSession = new AskSession(me);
  onMount(() => () => askSession.dispose());
  $effect(() => {
    if (assistant.savesConversations) {
      untrack(() => void askSession.start());
    }
  });

  // Where the records in an answer open, for the ones this person can open.
  const ownerHere = $derived(me.isOwner && !atBench);
  const openPlant = (id: string) =>
    (view = ownerHere
      ? { name: "manage", section: "plants", plantId: id }
      : { name: "plants", plantId: id });
  const askOpeners = $derived<AskOpeners>({
    onOpenTray: (code) => open(code),
    onOpenPlace: (id) => (view = { name: "place", id }),
    onOpenPlant: openPlant,
    onOpenSeedStock: (id) =>
      (view = { name: "manage", section: "seed-stock", seedStockId: id }),
    onOpenLifecycle: (ref) =>
      (view = { name: "manage", section: "lifecycles", lifecycleRef: ref }),
    ...(ownerHere
      ? {
          onOpenMoney: (target: string) =>
            (view = {
              name: "manage",
              section:
                target === "figures" ||
                target === "purchases" ||
                target === "invoices"
                  ? target
                  : "money",
            }),
          onOpenPurchase: (id: string) =>
            (view = { name: "manage", section: "purchases", purchaseId: id }),
          onOpenSupplier: (id: string) =>
            (view = { name: "manage", section: "suppliers", supplierId: id }),
          onOpenSettings: (page: SettingsPage) =>
            (view = { name: "settings", page }),
        }
      : {}),
  });

  describePage(() => ({
    page:
      view.name === "manage" && view.section
        ? sectionLabel(view.section)
        : screenTitles[view.name],
  }));

  const canShowAskPanel = $derived(
    assistant.canAsk && !atBench && view.name !== "ask",
  );
  const showingAskPanel = $derived(canShowAskPanel && askPanel.open);

  function askKey(event: KeyboardEvent) {
    if (!canShowAskPanel || event.defaultPrevented) return;
    if (isAskShortcut(event)) {
      event.preventDefault();
      if (!event.repeat) toggleAskPanel();
    } else if (
      event.key === "Escape" &&
      showingAskPanel &&
      !document.querySelector("dialog[open], :popover-open")
    ) {
      closeAskPanel();
    }
  }

  async function openFullAskPage() {
    view = { name: "ask" };
    await tick();
    document.querySelector<HTMLElement>(".ask h1")?.focus();
  }

  // Ask Hortiplanner about something on screen, when this person can ask and isn't at a shared bench.
  const askAbout = $derived(
    assistant.canAsk && !atBench
      ? (about: AskAbout) => {
          askSession.pin(about);
          openAskPanel();
        }
      : undefined,
  );
</script>

<svelte:window onkeydown={askKey} />

<!-- Ask Hortiplanner about what's on screen, wherever it can be asked: one way in for trays, plants and photos. -->
{#snippet screen()}
  {#if view.name === "manage"}
    {@const current = view}
    <LazyScreen load={loadManage}>
      {#snippet children(Manage)}
        <Manage
          section={current.section}
          onSeeSeed={seeSeed}
          startNew={current.startNew}
          initialUnpaidOnly={current.unpaidOnly ?? false}
          isOwner={me.isOwner && !atBench}
          userId={me.isTeam ? null : me.id}
          batchId={current.batchId}
          plantId={current.plantId}
          seedStockId={current.seedStockId ?? null}
          purchaseId={current.purchaseId ?? null}
          supplierId={current.supplierId ?? null}
          placeId={current.placeId ?? null}
          onSeeInProduction={(id, name) =>
            seeInProduction({ id, inList: true, name })}
          lifecycleRef={current.lifecycleRef ?? null}
          lifecycleStage={current.lifecycleStage ?? null}
          lifecyclePlaceId={current.lifecyclePlaceId ?? null}
          backToPlaceId={current.fromPlace?.id ?? null}
          onBackToPlace={current.fromPlace
            ? () => {
                if (view.name === "manage" && view.fromPlace)
                  view = placeView(view.fromPlace);
              }
            : undefined}
          onOpenTraysIn={(placeId) =>
            (view = {
              name: "production",
              placeId,
              fromLifecycles: {
                placeId,
                fromPlace: view.name === "manage" ? view.fromPlace : undefined,
              },
            })}
          onSection={(section) =>
            (view =
              section === "plants" && (!me.isOwner || atBench)
                ? { name: "plants" }
                : { name: "manage", section })}
          onTrace={trace}
          onBack={goHome}
          onStartBatch={(prefill) => {
            const returnTo =
              view.name === "manage"
                ? { ...$state.snapshot(view), startNew: undefined }
                : undefined;
            view = { name: "start", prefill, returnTo };
          }}
          onOpenTray={(
            code,
            lifecycleRef,
            lifecycleStage,
            lifecycleLabel,
            placeId,
          ) =>
            open(
              code,
              view.name === "manage" && view.section === "lifecycles"
                ? {
                    kind: "lifecycles",
                    ref: lifecycleRef ?? null,
                    label: lifecycleLabel ?? null,
                    stage: lifecycleStage ?? null,
                    placeId: placeId ?? null,
                    fromPlace: view.fromPlace,
                  }
                : view.name === "manage" &&
                    view.section === "places" &&
                    view.placeId
                  ? {
                      kind: "place",
                      place: { id: view.placeId, inList: true },
                    }
                  : false,
            )}
          onMoveTraysHere={(id) => openMoveTraysHere({ id, inList: true })}
          onCheckHealth={checkHealthHere}
          onStartHealthCheck={canCheckHealth
            ? () => again({ name: "healthCheck" })
            : undefined}
          onNewCustomer={() =>
            (view = { name: "manage", section: "customers", startNew: true })}
          onOpenNurseryDetails={(returnToSection) => {
            nurseryDetailsSavedForInvoice = false;
            view = {
              name: "settings",
              page: "nursery",
              ...(returnToSection
                ? { returnTo: { name: "manage", section: returnToSection } }
                : {}),
            };
          }}
          nurseryDetailsSaved={nurseryDetailsSavedForInvoice}
          onClearNurseryDetailsSaved={() =>
            (nurseryDetailsSavedForInvoice = false)}
          onOpenEmailSettings={() =>
            (view = { name: "settings", page: "email" })}
          onOpenSensors={() => (view = { name: "settings", page: "sensors" })}
          onOpenResolve={(category) =>
            (view = {
              name: "needs",
              tab: "resolve",
              filter: resolveCategories.includes(
                category as (typeof resolveCategories)[number],
              )
                ? (category as ResolveFilter)
                : "all",
            })}
          onAsk={askAbout}
        />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "start"}
    {@const current = view}
    {@const returnTo = current.returnTo}
    {#key `${current.initialOrigin ?? ""}:${current.prefill?.purchaseLineId ?? current.prefill?.seedStockId ?? ""}`}
      <LazyScreen load={loadStartBatch}>
        {#snippet children(StartBatch)}
          <StartBatch
            userId={me.id}
            prefill={current.prefill}
            isOwner={me.isOwner && !atBench}
            initialOrigin={current.initialOrigin ?? null}
            onLogInvoice={me.isOwner && !atBench && isOn("Purchases")
              ? () => (view = { name: "manage", section: "purchases" })
              : undefined}
            onDone={(message, eventId, newLabel) =>
              finishWork(message, eventId, newLabel, undefined, returnTo)}
            onOpenTray={(label) => open(label)}
            onCancel={() => {
              if (returnTo) view = returnTo;
              else void goHome();
            }}
          />
        {/snippet}
      </LazyScreen>
    {/key}
  {:else if view.name === "camera"}
    <LazyScreen load={loadCamera}>
      {#snippet children(Camera)}
        <Camera onScan={open} onCancel={goHome} />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "healthCheck" && featuresLoaded && canCheckHealth}
    {@const current = view}
    {@const fromPlace = current.fromPlace}
    <LazyScreen load={loadHealthCheckWizard}>
      {#snippet children(HealthCheckWizard)}
        <HealthCheckWizard
          placeIds={current.placeIds}
          isOwner={me.isOwner && !atBench}
          onDone={(message) => {
            if (fromPlace)
              view = { name: "place", id: fromPlace, said: message };
            else {
              notice = message;
              void goHome();
            }
          }}
          onCancel={() => {
            if (fromPlace) view = { name: "place", id: fromPlace };
            else void goHome();
          }}
          onDoneAfterLeaving={sayWhereTheyAre}
        />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "place"}
    {@const current = view}
    {#key current.id}
      <LazyScreen load={loadPlaceView}>
        {#snippet children(PlaceView)}
          <PlaceView
            placeId={current.id}
            onSeeSeed={seeSeed}
            said={current.said}
            onCheckHealth={checkHealthHere}
            canManage={me.isOwner && !atBench}
            onBack={goHome}
            onOpenTray={(code) =>
              open(
                code,
                view.name === "place"
                  ? { kind: "place", place: { id: view.id, inList: false } }
                  : false,
              )}
            onOpenPlace={(id) => (view = { name: "place", id })}
            onMoveTraysHere={(id) => openMoveTraysHere({ id, inList: false })}
            onSeeInProduction={(id, name) =>
              seeInProduction({ id, inList: false, name })}
            onOpenPlant={openPlant}
            onAsk={askAbout}
          />
        {/snippet}
      </LazyScreen>
    {/key}
  {:else if view.name === "moveMany"}
    {@const current = view}
    {@const fromPlace = current.fromPlace}
    <LazyScreen load={loadMoveMany}>
      {#snippet children(MoveMany)}
        <MoveMany
          destination={current.destination}
          isOwner={me.isOwner && !atBench}
          onFinished={(summary) => finishMoveMany(summary, fromPlace)}
        />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "labelSheets"}
    {@const current = view}
    <LazyScreen load={loadLabelSheets}>
      {#snippet children(LabelSheets)}
        <LabelSheets onBack={goHome} trayLabels={current.trays ?? []} />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "plants"}
    {@const current = view}
    <LazyScreen load={loadPlants}>
      {#snippet children(Plants)}
        <Plants
          canManage={false}
          plantId={current.plantId}
          onBack={wide || atBench
            ? goHome
            : () => (view = { name: "manage", section: null })}
          onAsk={askAbout}
          onOpenTray={(label) => void open(label)}
          onStartBatch={(prefill) => (view = { name: "start", prefill })}
        />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "ask"}
    <LazyScreen load={loadAsk}>
      {#snippet children(Ask)}
        <Ask {me} session={askSession} openers={askOpeners} />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "needs"}
    {@const current = view}
    <LazyScreen load={loadNeedsALook}>
      {#snippet children(NeedsALook)}
        <NeedsALook
          alerts={allNeeds}
          isOwner={me.isOwner && !atBench}
          initialTab={current.tab ?? "alerts"}
          initialFilter={current.filter ?? "all"}
          onGo={(where) =>
            where === "record" ? void goHome() : (view = needsView(where))}
          onOpenTray={(code) => open(code)}
          onOpenLifecycle={(ref) =>
            (view = {
              name: "manage",
              section: "lifecycles",
              lifecycleRef: ref,
            })}
          onOpenSeedStock={(id) =>
            (view = {
              name: "manage",
              section: "seed-stock",
              seedStockId: id,
            })}
        />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "production"}
    {@const current = view}
    {@const fromPlace = current.fromPlace}
    {@const fromLifecycles = current.fromLifecycles}
    <LazyScreen load={loadProduction}>
      {#snippet children(Production)}
        <Production
          initialStage={current.stage ?? null}
          initialPlaceId={current.placeId ?? null}
          fromPlaceId={fromPlace?.id ?? null}
          startWith={current.startWith}
          onTreatmentDone={current.startWith === "treat"
            ? finishBulkTreatment
            : undefined}
          onOpen={(code, stage, placeId) =>
            open(code, {
              kind: "trays",
              stage,
              placeId,
              fromPlace,
              fromLifecycles,
            })}
          onBack={() => {
            if (isTreatmentFromRecordWork(current)) {
              void goHome();
              return;
            }
            view = fromPlace
              ? placeView(fromPlace)
              : {
                  name: "manage",
                  section: "lifecycles",
                  lifecyclePlaceId: fromLifecycles?.placeId ?? null,
                  fromPlace: fromLifecycles?.fromPlace,
                };
          }}
          onLabels={(trays) => (view = { name: "labelSheets", trays })}
          onNewBatch={() => {
            const returnTo =
              view.name === "production"
                ? { ...$state.snapshot(view), startWith: undefined }
                : undefined;
            view = { name: "start", returnTo };
          }}
        />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "settings"}
    {@const current = view}
    <LazyScreen load={loadSettings}>
      {#snippet children(Settings)}
        <Settings
          {me}
          onPictureChanged={(pictureAt) => onMeChanged({ ...me, pictureAt })}
          page={current.page}
          printerId={current.printerId}
          returnToInvoice={current.returnTo?.name === "manage" &&
            current.returnTo.section === "invoices"}
          onReturnToInvoice={current.returnTo
            ? (savedDetails = false) => {
                nurseryDetailsSavedForInvoice = savedDetails;
                view = current.returnTo!;
              }
            : undefined}
          {theme}
          onPage={(page, printerId) =>
            (view = { name: "settings", page, printerId })}
          onTheme={setTheme}
          onBack={goHome}
          onSignOut={signOut}
          onSignOutEverywhere={signOutEverywhere}
          onBecameStation={() => {
            clearAllStartBatchDrafts();
            clearAllPurchaseDrafts();
            onSignedOut();
          }}
        />
      {/snippet}
    </LazyScreen>
  {:else if view.name === "container"}
    {@const current = view}
    {@const returnTo = trayReturnView(current.fromProduction)}
    {#key current.label}
      <LazyScreen load={loadContainerView}>
        {#snippet children(ContainerView)}
          <ContainerView
            label={current.label}
            onAsk={askAbout}
            onOpenTray={(nextLabel) =>
              (view = {
                name: "container",
                label: nextLabel,
                fromProduction:
                  view.name === "container" ? view.fromProduction : undefined,
              })}
            onTrace={me.isOwner && !atBench ? trace : undefined}
            onPurchases={me.isOwner && !atBench && isOn("Purchases")
              ? () => (view = { name: "manage", section: "purchases" })
              : undefined}
            onPotSizes={me.isOwner && !atBench
              ? () => (view = { name: "manage", section: "potSizes" })
              : undefined}
            onDone={(message, eventId, newLabel, madeTrays, containerId) =>
              finishWork(
                message,
                eventId,
                newLabel,
                madeTrays,
                returnTo,
                containerId,
              )}
            onCancel={() => {
              if (returnTo) view = returnTo;
              else void goHome();
            }}
            onNotFound={(message) => {
              problem = message;
              void goHome();
            }}
          />
        {/snippet}
      </LazyScreen>
    {/key}
  {:else}
    <main class="page-wide record-work">
      <div class="home-header stack tight">
        <div class="home-welcome">
          <h1 class="greeting">
            {i18n.t(i18n.m.home.greeting, { name: me.name })}
          </h1>
          <span class="muted">
            <CalendarDays size={17} aria-hidden="true" />{dashboardDate.format(
              needs.checkedAt ?? Date.now(),
            )}
          </span>
        </div>

        <SignalCard
          {reach}
          {waiting}
          blocked={blockedWaiting}
          items={waitingItems}
          {sending}
          checksAlerts={!atBench}
          onSend={() => void sendWaiting()}
        />

        {#if backupStopped && !backupNeverReported}
          <div class="card problem" role="alert">
            <span>{i18n.m.home.banners.backupsStopped}</span>
            {@render seeBackups()}
          </div>
        {/if}

        {#if unsavedPhotos.length > 0}
          <div
            class="card notice"
            class:stack={unsavedPhotoTrays.length > 1}
            class:tight={unsavedPhotoTrays.length > 1}
            data-testid="unsaved-photos"
          >
            <span>
              {unsavedPhotoTrays.length === 1
                ? i18n.plural(
                    i18n.m.home.unsavedPhotosOneTray,
                    unsavedPhotos.length,
                  )
                : i18n.plural(
                    i18n.m.home.unsavedPhotosMultiTrays,
                    unsavedPhotos.length,
                  )}
            </span>
            {#if unsavedPhotoTrays.length === 1}
              <button
                type="button"
                class="secondary"
                onclick={() => open(unsavedPhotoTrays[0])}
              >
                {i18n.t(i18n.m.tray.plantHealth.openTrayButton, {
                  code: unsavedPhotoTrays[0],
                })}
              </button>
            {:else if unsavedPhotoTrays.length > 1}
              <div class="row">
                {#each unsavedPhotoTrays as trayLabel (trayLabel)}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => open(trayLabel)}
                  >
                    {i18n.t(i18n.m.tray.plantHealth.openTrayButton, {
                      code: trayLabel,
                    })}
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        {/if}

        {#each failed as item (item.eventId)}
          <div class="card problem" role="alert">
            <strong>
              {i18n.t(i18n.m.home.banners.couldntBeSaved, {
                description: item.description,
              })}
            </strong>
            <span>{item.reason}</span>
            <div class="row">
              {#if item.request}
                <button onclick={() => retry(item.eventId)}>
                  {i18n.m.common.tryAgain}
                </button>
              {/if}
              <button class="secondary" onclick={() => dismiss(item.eventId)}>
                {i18n.m.home.banners.forgetIt}
              </button>
            </div>
          </div>
        {/each}

        {#if done}
          {@render doneCard(done)}
        {/if}
        {#if notice}<p class="card notice" role="status">{notice}</p>{/if}
        {#each othersWaiting as other (other.owner)}
          <p class="card notice">
            {#if other.name}
              {i18n.plural(i18n.m.home.otherWaitingNamed, other.count, {
                name: other.name,
              })}
            {:else}
              {i18n.plural(i18n.m.home.otherWaitingAnonymous, other.count)}
            {/if}
          </p>
        {/each}
        {#if problem}<p class="problem" role="alert" use:reveal={problem}>
            {problem}
          </p>{/if}

        {#if showReadyNotice}
          <div class="card done row" role="status">
            <span class="grow">{i18n.m.home.readyNotice}</span>
            <button
              type="button"
              class="secondary"
              onclick={() => (showReadyNotice = false)}
            >
              {i18n.m.common.close}
            </button>
          </div>
        {/if}
      </div>

      {#if !atBench}
        <div class="home-compliance-wrap">
          <HomeComplianceBar
            isOwner={me.isOwner}
            refreshKey={fresh}
            unreachable={reach !== "ok"}
            registrationNotAsked={gettingStarted?.dismissed === false &&
              gettingStarted.steps?.passportsDecided === false}
            onHasWorkChange={(hasWork) => (complianceHasWork = hasWork)}
            onCoveredAlertsChange={(covered) =>
              (complianceCoveredAlerts = covered)}
            onOpenWhereWeStand={() =>
              again({ name: "manage", section: "where-we-stand" })}
            onStartHealthCheck={canCheckHealth
              ? () => startNew("health-check")
              : undefined}
            onOpenTray={(code) => open(code)}
          />
        </div>
      {/if}

      <div class="home-getting-started">
        <GettingStartedCard
          isOwner={me.isOwner}
          {atBench}
          status={gettingStarted}
          onRefresh={refreshGettingStarted}
          onDismiss={dismissGettingStarted}
          onOpenSupplierInvoice={me.isOwner && !atBench && isOn("Purchases")
            ? () => startNew("supplier-invoice")
            : undefined}
          onAddSeedPacket={() =>
            again({ name: "manage", section: "seed-stock", startNew: true })}
          onAddAlreadyGrowing={() =>
            again({ name: "start", initialOrigin: "already-growing" })}
          onOpenImport={() => again({ name: "settings", page: "data" })}
          onStartFirstBatch={() => startNew("batch")}
        />
      </div>

      <div class="split home">
        <section class="fill home-existing-col">
          <div class="home-scanner stack tight">
            <h2 class="home-col-heading">{i18n.m.home.lookup.heading}</h2>
            <div class="card home-lookup">
              <ScanInput
                bind:value={label}
                bind:input={scanBox}
                {cameraAvailable}
                {cameraFirst}
                cameraTooltip={helpCopy.home.camera}
                onSubmit={(code) => open(code)}
                onCamera={() => (view = { name: "camera" })}
              />

              <hr class="home-lookup-rule" />
              <FindTray onOpen={(code) => open(code)} />
            </div>
          </div>

          <StartSomethingNew
            items={starters}
            onPick={startNew}
            onPrint={atBench
              ? undefined
              : () => (view = { name: "labelSheets" })}
          />
          <div class="home-actions">
            {#if atBench}
              <button
                class="secondary"
                onclick={() =>
                  (view = { name: "manage", section: "lifecycles" })}
              >
                {i18n.m.nav.hubs.production}
              </button>
              <button
                class="secondary"
                onclick={() =>
                  (view = { name: "manage", section: "seed-stock" })}
              >
                {i18n.m.nav.hubs.seedStock}
              </button>
              <button
                class="secondary"
                onclick={() => (view = { name: "plants" })}
              >
                {i18n.m.nav.hubs.plants}
              </button>
            {/if}
          </div>
          {#if !atBench}
            {@render recentWork()}
          {/if}
        </section>

        {#snippet recentWork()}
          <div
            class="home-recent stack tight"
            class:desktop-only={recent.length === 0}
          >
            {#if recent.length > 0}
              <h2 class="home-col-heading">{i18n.m.home.recent.heading}</h2>
              {#each recentEntriesShown as entry (entry.key)}
                {#if entry.kind === "single"}
                  {@const action = entry.action}
                  <div class="card recent">
                    <span>{describeRecent(action)}</span>
                    <div class="row">
                      {#if repeatOf(action)}
                        <button
                          class="link-button"
                          disabled={repeatingId !== null}
                          onclick={() => repeat(action)}
                        >
                          <Repeat size={16} aria-hidden="true" />
                          {repeatingId === action.id
                            ? i18n.m.common.saving
                            : i18n.m.home.recent.doItAgain}
                        </button>
                      {/if}
                      {#if canUndo(action.type, action.details)}
                        <button
                          class="link-button"
                          disabled={undoing}
                          onclick={() => undoRecent(action)}
                        >
                          <Undo2 size={16} aria-hidden="true" />
                          {i18n.m.common.undo}
                        </button>
                      {/if}
                    </div>
                  </div>
                {:else}
                  <div class="card recent stack tight">
                    <span>{entry.summary}</span>
                    <div class="row">
                      {#if entry.actions.every( (a) => canUndo(a.type, a.details) )}
                        <button
                          type="button"
                          class="link-button"
                          disabled={undoing}
                          onclick={() =>
                            void undoRecentGroup(entry.summary, entry.actions)}
                        >
                          <Undo2 size={16} aria-hidden="true" />
                          {i18n.t(i18n.m.home.recent.undoAll, {
                            count: formatNumber(
                              entry.actions.length,
                              i18n.locale,
                            ),
                          })}
                        </button>
                      {/if}
                      <button
                        type="button"
                        class="link-button"
                        aria-expanded={!!expandedRecentGroups[entry.key]}
                        onclick={() =>
                          (expandedRecentGroups = {
                            ...expandedRecentGroups,
                            [entry.key]: !expandedRecentGroups[entry.key],
                          })}
                      >
                        {expandedRecentGroups[entry.key]
                          ? i18n.m.home.recent.hideTrays
                          : i18n.plural(
                              i18n.m.home.recent.showTrays,
                              entry.actions.length,
                            )}
                      </button>
                    </div>
                    {#if expandedRecentGroups[entry.key]}
                      <ul class="stack tight muted">
                        {#each entry.actions as sub (sub.id)}
                          <li>{describeRecent(sub)}</li>
                        {/each}
                      </ul>
                    {/if}
                  </div>
                {/if}
              {/each}
              {#if !atBench && (showRecent || groupedRecent.length > recentEntriesShown.length || recentHasMore)}
                <div class="row">
                  <button
                    type="button"
                    class="link-button"
                    aria-expanded={showRecent}
                    onclick={() => (showRecent = !showRecent)}
                  >
                    {showRecent
                      ? i18n.m.home.recent.showFewer
                      : i18n.m.home.recent.showMore}
                  </button>
                  {#if showRecent && recentHasMore}
                    <button
                      type="button"
                      class="secondary"
                      disabled={loadingMoreRecent}
                      onclick={() => void loadMoreRecent()}
                    >
                      {loadingMoreRecent
                        ? i18n.m.common.loading
                        : i18n.m.home.recent.loadMore}
                    </button>
                  {/if}
                </div>
                {#if showRecent}
                  <p class="muted">{i18n.m.home.recent.olderWorkHint}</p>
                {/if}
              {/if}
            {:else}
              <p class="muted desktop-only">
                {i18n.m.home.recent.empty}
              </p>
            {/if}
          </div>
        {/snippet}

        <section class="home-start-col">
          {#if !atBench}
            <JobsDue
              onGo={(where) => (view = needsView(where))}
              owner={me.isOwner}
              hasOtherWork={complianceHasWork}
              coveredByComplianceBar={complianceCoveredAlerts}
              unreachable={reach !== "ok"}
              onAllJobs={() => (view = { name: "manage", section: "jobs" })}
            />
            <!-- Setting backups up is the owner's job for a quiet moment, so it waits below the day's work. -->
            {#if backupStopped && backupNeverReported}
              <div class="card notice home-setup">
                <span>{i18n.m.home.banners.backupsNeverReported}</span>
                {@render seeBackups()}
              </div>
            {/if}
          {:else}
            {@render recentWork()}
          {/if}
        </section>

        <!-- The owner's view of the whole nursery: mounted only on a wide screen so phones don't load it. -->
        {#if me.isOwner && !atBench && wide}
          <div class="desktop-only home-glance">
            <LazyScreen load={loadOverview} inline>
              {#snippet children(Overview)}
                <Overview
                  production={productionRows}
                  productionFailed={productionError}
                  unreachable={reach !== "ok"}
                  onProductionLoaded={(rows) => {
                    rememberProduction(rows);
                    productionRows = rows;
                    productionError = false;
                    lastProductionRefresh = Date.now();
                  }}
                  onOpen={(code) => open(code)}
                  onProduction={(stage) =>
                    (view = {
                      name: "manage",
                      section: "lifecycles",
                      lifecycleStage:
                        mapProductionStageToLifecycleFilter(stage),
                    })}
                  onTrays={(stage) => (view = { name: "production", stage })}
                  onUnpaidPurchases={() =>
                    (view = {
                      name: "manage",
                      section: "purchases",
                      unpaidOnly: true,
                    })}
                  onMoney={() => (view = { name: "manage", section: "money" })}
                />
              {/snippet}
            </LazyScreen>
          </div>
        {/if}
      </div>

      {#if !atBench}
        <LifecycleBenchBar
          counts={benchCounts?.counts ?? null}
          countedAt={benchCounts && !benchCounts.current
            ? benchCounts.at
            : null}
          loading={!benchCounts}
          showBuying={me.isOwner && isOn("Purchases")}
          onOpenPurchases={me.isOwner && isOn("Purchases")
            ? () => (view = { name: "manage", section: "purchases" })
            : undefined}
          onOpenSeedStock={() =>
            (view = { name: "manage", section: "seed-stock" })}
          onOpenGrowing={() => (view = { name: "production" })}
          onOpenReady={() => (view = { name: "production", stage: "Ready" })}
        />
      {/if}

      {#if atBench}
        <button class="secondary" onclick={signOut}>
          {i18n.m.nav.settings.signOut}
        </button>
      {/if}
    </main>
  {/if}
{/snippet}

{#snippet seeBackups()}
  <button
    class="secondary"
    onclick={() => (view = { name: "settings", page: "data" })}
  >
    {i18n.m.home.banners.seeBackups}
  </button>
{/snippet}

{#snippet doneCard(item: NonNullable<typeof done>)}
  <div class="card done" role="status">
    <strong class="done-heading">
      <CircleCheck size={22} aria-hidden="true" />{item.queued
        ? i18n.t(i18n.m.home.done.savedOnDevice, {
            message: item.message.replace(/\.$/, ""),
          })
        : item.message}
    </strong>
    {#if item.madeTrays}
      <ul class="made-trays">
        {#each item.madeTrays as made (made.eventId)}
          <li>
            <span>{made.words}</span>
            <PrintButton
              href="/api/labels/containers/{encodeURIComponent(made.labelCode)}"
              label={i18n.t(i18n.m.home.recent.printLabelCode, {
                code: made.labelCode,
              })}
              onPrinted={focusScanBox}
            />
          </li>
        {/each}
      </ul>
    {:else if item.newLabel}
      <PrintButton
        href="/api/labels/containers/{encodeURIComponent(item.newLabel)}"
        label={i18n.m.tray.view.printLabel}
        onPrinted={focusScanBox}
      />
    {/if}
    {#if item.placeLink}
      <div class="row done-actions">
        <button
          type="button"
          class="secondary"
          onclick={() => {
            const targetId = item.placeLink!.id;
            done = null;
            notice = "";
            problem = "";
            bannerViewSnapshot = null;
            view = { name: "place", id: targetId };
          }}
        >
          <ArrowRight size={16} aria-hidden="true" />
          {i18n.t(i18n.m.home.done.seeTraysAt, {
            place: item.placeLink.label,
          })}
        </button>
        <button class="secondary" disabled={undoing} onclick={undoDone}>
          <Undo2 size={16} aria-hidden="true" />
          {i18n.m.common.undo}
        </button>
      </div>
    {:else}
      <button class="secondary" disabled={undoing} onclick={undoDone}>
        <Undo2 size={16} aria-hidden="true" />
        {i18n.m.common.undo}
      </button>
    {/if}
  </div>
{/snippet}

{#snippet updateBanner()}
  {#if appUpdate.showBanner}
    <div class="work-banner" role="status" data-testid="update-ready">
      <div class="card notice update-banner">
        <p>
          {updateReadyMessage(
            waiting,
            allPendingPhotos(me.isTeam ? null : me.id).length,
          )}
        </p>
        <div class="row update-actions">
          <button type="button" onclick={reloadForUpdate}>
            {i18n.m.home.reloadButton}
          </button>
          <button type="button" class="secondary" onclick={dismissUpdateBanner}>
            {i18n.m.home.laterButton}
          </button>
        </div>
      </div>
    </div>
  {/if}
{/snippet}

{#snippet workBanner()}
  {#if view.name !== "home" && bannerViewSnapshot !== null && (done || notice || problem)}
    <div
      class="work-banner stack tight"
      role="region"
      aria-label={i18n.m.home.topbar.recordedWorkRegionAria}
    >
      {#if done}
        {@render doneCard(done)}
      {/if}
      {#if notice}<p class="card notice" role="status">{notice}</p>{/if}
      {#if problem}<p class="problem" role="alert" use:reveal={problem}>
          {problem}
        </p>{/if}
    </div>
  {/if}
{/snippet}

{#if atBench}
  <div class="bench-layout">
    <Breadcrumbs />
    {@render updateBanner()}
    {@render workBanner()}
    {#key fresh}{@render screen()}{/key}
  </div>
{:else}
  <div
    class="with-sidebar"
    class:collapsed={rail}
    class:ask-docked={showingAskPanel}
  >
    <Sidebar
      {me}
      collapsed={rail}
      current={currentHub}
      onHome={goHome}
      onHub={(hub: Hub) => openPage(firstPage(hub, me.isOwner))}
      onToggleCollapsed={toggleCollapsed}
      onSettings={() => (view = { name: "settings", page: null })}
    />
    <div class="content">
      <!-- The bar along the top of every screen: fixed, so nothing scrolled beneath it is covered by its buttons. -->
      <header class="topbar" bind:this={topbar}>
        <span class="topbar-brand-text">
          <!-- On a phone, Record in the bar at the bottom goes back to Record work. -->
          <AppLogo plain class="brand-icon brand-icon-sm" size={28} />
          <span class="topbar-name">{i18n.m.nav.brand}</span>
        </span>
        {#if wide}
          <Breadcrumbs />
        {/if}
        <div class="topbar-tools">
          <Search
            personId={me.id}
            isOwner={me.isOwner}
            canAsk={assistant.canAsk}
            onGo={goTo}
          />
          <NewMenu items={starters} onPick={startNew} variant="bar" />
          {#if assistant.canAsk}
            <button
              class="icon-button topbar-ask"
              aria-label={i18n.m.home.screenTitles.ask}
              use:tooltip={helpCopy.topbar.ask}
              aria-current={view.name === "ask" ? "page" : undefined}
              aria-expanded={showingAskPanel}
              aria-controls={showingAskPanel ? "ask-panel" : undefined}
              onclick={() => {
                if (canShowAskPanel) toggleAskPanel();
              }}
            >
              <Sparkles size={17} aria-hidden="true" /><span
                class="topbar-words"
              >
                {i18n.m.home.screenTitles.ask}
              </span>
            </button>
          {/if}
          <button
            class="icon-button topbar-bell"
            aria-label={bellName(allNeeds.length)}
            use:tooltip={helpCopy.topbar.bell}
            aria-current={view.name === "needs" ? "page" : undefined}
            onclick={() => (view = { name: "needs" })}
          >
            <Bell size={19} aria-hidden="true" />
            {#if allNeeds.length > 0}<span
                class="bell-badge"
                aria-hidden="true"
                data-count={badgeText(allNeeds.length)}
              ></span>{/if}
          </button>
          <AccountMenu
            {me}
            {theme}
            onAccount={() => (view = { name: "settings", page: "account" })}
            onTheme={setTheme}
            onFinished={signOut}
          />
        </div>
      </header>
      <!-- Polite, and not a status message, so it doesn't stand in for a screen's own "saved" message. -->
      <p
        class="visually-hidden needs-said"
        aria-live="polite"
        aria-atomic="true"
      >
        {needsSaid}
      </p>
      {#if !wide}
        <Breadcrumbs
          compact
          fallbackBack={view.name === "manage" &&
          view.section &&
          view.section !== "lifecycles"
            ? me.isOwner && !atBench
              ? {
                  label: i18n.m.nav.more.heading,
                  go: () => again({ name: "manage", section: null }),
                }
              : recordWorkCrumb
            : null}
        />
      {/if}
      {@render updateBanner()}
      {@render workBanner()}
      {#key fresh}{@render screen()}{/key}
    </div>
    {#if showingAskPanel}
      <LazyScreen load={loadAskPanel} inline>
        {#snippet children(AskPanel)}
          <AskPanel
            {me}
            session={askSession}
            openers={askOpeners}
            onFullPage={openFullAskPage}
          />
        {/snippet}
      </LazyScreen>
    {/if}
    <BottomNav
      current={currentHub === "production"
        ? "production"
        : isTreatmentFromRecordWork(view)
          ? "home"
          : view.name === "plants"
            ? "manage"
            : view.name === "home" ||
                view.name === "start" ||
                view.name === "manage" ||
                view.name === "settings"
              ? view.name
              : null}
      onHome={goHome}
      newItems={starters}
      onPickNew={startNew}
      onManage={() => (view = { name: "manage", section: null })}
      onProduction={() => again({ name: "manage", section: "lifecycles" })}
      onSettings={() => (view = { name: "settings", page: null })}
    />
  </div>
{/if}

<style>
  /* Japanese has no spaces to break at, so this keeps a name and its さん together. */
  .greeting:lang(ja) {
    word-break: keep-all;
    overflow-wrap: anywhere;
  }

  .done-actions > button {
    flex-basis: 14rem;
  }

  .work-banner {
    width: 100%;
    max-width: var(--page-work);
    margin-inline: auto;
    padding: 0.75rem 1rem 0;
  }

  .update-banner {
    gap: 0.65rem;
  }

  .update-banner > p {
    margin: 0;
  }

  .update-actions > button {
    flex: 1 1 7rem;
  }

  @media (min-width: 640px) {
    .update-banner {
      flex-flow: row wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem 1rem;
    }

    .update-banner > p {
      flex: 1 1 16rem;
    }

    .update-actions {
      flex: none;
    }

    .update-actions > button {
      flex: 0 0 auto;
      min-width: 6.5rem;
    }
  }

  @media (max-width: 639.98px) {
    .work-banner {
      max-width: 100%;
      padding-inline: 0.9rem;
    }
  }

  @media (min-width: 640px) and (max-width: 899.98px) {
    .work-banner {
      max-width: 46rem;
    }
  }

  @media (min-width: 900px) {
    .done-actions > button {
      flex-basis: auto;
    }

    .work-banner {
      max-width: var(--page-wide);
      padding: 1rem 2.5rem 0;
    }
  }
</style>
