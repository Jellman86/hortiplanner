<script lang="ts">
  import AccountMenu from "./AccountMenu.svelte";
  import { stopTune } from "../lib/tune";
  import { isOn, loadFeatures, watchFeatures } from "../lib/features.svelte";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import { onMount, tick, untrack } from "svelte";
  import { focusHeading } from "../lib/steps";
  import { api, sessionEnded } from "../api/client";
  import {
    externalSignInProblem,
    signInAsYourselfKey,
    type Me,
  } from "../lib/boot";
  import {
    forgetMe,
    rememberBench,
    rememberContainers,
    rememberPlaces,
    rememberProduction,
    rememberedPlaces,
  } from "../lib/offline";
  import {
    flush,
    recordWork,
    useQueue,
    stopQueue,
    waitingByOthers,
    type FailedWork,
  } from "../lib/queue";
  import type { Schemas } from "../lib/types";
  import {
    canUndo,
    describeRecent,
    isRecorded,
    outcomeProblem,
    recentInBrief,
    repeatOf,
    undoProblem,
    type BatchPrefill,
    submit,
    work,
  } from "../lib/work";
  import {
    firstPage,
    hubOf,
    isManageSection,
    pageItem,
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
  import { currentAppIconSrc } from "../lib/appIcon.svelte";
  import { helpCopy } from "../lib/helpCopy";
  import { phone, touch } from "../lib/screen";
  import { tooltip } from "../lib/tooltip.svelte";
  import { newItems, type NewItemId } from "../lib/newItems";
  import NewMenu from "./NewMenu.svelte";
  import StartSomethingNew from "./work/StartSomethingNew.svelte";
  import BottomNav from "./BottomNav.svelte";
  import Manage from "./Manage.svelte";
  import Production from "./Production.svelte";
  import type { Stage } from "../lib/production";
  import {
    mapProductionStageToLifecycleFilter,
    type LifecycleRef,
    type LifecycleStageFilter,
  } from "../lib/lifecycles";
  import Plants from "./manage/Plants.svelte";
  import Overview from "./Overview.svelte";
  import PrintButton from "./PrintButton.svelte";
  import Settings from "./Settings.svelte";
  import Sidebar from "./Sidebar.svelte";
  import Camera from "./work/Camera.svelte";
  import ContainerView from "./work/ContainerView.svelte";
  import FindTray from "./work/FindTray.svelte";
  import LabelCodeForm from "./work/LabelCodeForm.svelte";
  import MoveMany from "./work/MoveMany.svelte";
  import LabelSheets from "./work/LabelSheets.svelte";
  import JobsDue from "./work/JobsDue.svelte";
  import NeedsALook from "./work/NeedsALook.svelte";
  import Bell from "@lucide/svelte/icons/bell";
  import {
    announcement,
    badgeText,
    bellName,
    withRefused,
    type Alert,
  } from "../lib/needs";
  import { loadNeeds, needs, watchNeeds } from "../lib/needs.svelte";
  import HealthCheckWizard from "./work/HealthCheckWizard.svelte";
  import PlaceView from "./work/PlaceView.svelte";
  import { findPlaceByCode, isPlaceCode, type Place } from "../lib/places";
  import StartBatch from "./work/StartBatch.svelte";
  import LifecycleBenchBar from "./work/LifecycleBenchBar.svelte";
  import Ask from "./Ask.svelte";
  import AskPanel from "./ask/AskPanel.svelte";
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
  import {
    computeLifecycleBenchCounts,
    type BatchOrigin,
    type LifecycleBenchCounts,
  } from "../lib/lifecycleBench";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import CameraIcon from "@lucide/svelte/icons/camera";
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

  const screenTitles: Record<string, string> = {
    home: "Record work",
    container: "Tray",
    start: "New batch",
    healthCheck: "Plant health check",
    camera: "Scan",
    settings: "Settings",
    production: "Trays & bulk work",
    place: "Place",
    moveMany: "Move several",
    labelSheets: "Labels on A4",
    plants: "Plants",
    manage: "Manage",
    ask: "Ask Hortiplanner",
    needs: "Needs a look",
  };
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
  type PlaceOrigin = { id: string; inList: boolean };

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
    | { name: "needs"; tab?: "alerts" | "resolve" }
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
      case "register":
        return { name: "manage", section: "register" };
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

  const starters = $derived(newItems({ isOwner: me.isOwner, atBench }, isOn));
  const canCheckHealth = $derived(
    starters.some((item) => item.id === "health-check"),
  );
  const newSections = {
    "supplier-invoice": "purchases",
    sale: "invoices",
    consignment: "consignments",
    plant: "plants",
    place: "places",
    supplier: "suppliers",
    customer: "customers",
    job: "jobs",
  } satisfies Record<string, ManageSection>;

  function startNew(id: NewItemId) {
    if (!starters.some((item) => item.id === id)) return;
    switch (id) {
      case "batch":
        return again({ name: "start" });
      case "health-check":
        return again({ name: "healthCheck" });
      case "treatment":
        return again({ name: "production", startWith: "treat" });
      case "move-trays":
        return again({ name: "moveMany" });
      default:
        return again({
          name: "manage",
          section: newSections[id],
          startNew: true,
        });
    }
  }

  function again(next: View) {
    view = next;
    fresh += 1;
  }

  const recordWorkCrumb: Crumb = {
    label: "Record work",
    go: () => void goHome(),
  };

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
    if (!section) {
      return [{ label: "More" }];
    }

    const hub = hubOf(section);
    const item = pageItem(section);
    const placeCrumb: Crumb =
      hub.hub === "home"
        ? recordWorkCrumb
        : {
            label: hub.label,
            go: () => again(pageView(firstPage(hub, me.isOwner))),
          };
    const between: Crumb[] =
      item?.parent && sectionLabel(item.parent) !== hub.label
        ? [
            {
              label: sectionLabel(item.parent),
              go: () => again({ name: "manage", section: item.parent! }),
            },
          ]
        : [];
    const own: Crumb = {
      label: sectionLabel(section),
      go: () => again({ name: "manage", section }),
    };

    return hub.label === own.label
      ? [own, ...between]
      : [placeCrumb, ...between, own];
  }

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
        return "production";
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

    switch (current.name) {
      case "home":
        return [{ label: "Record work" }];
      case "container": {
        const origin = current.fromProduction;
        if (origin && origin.kind === "trays") {
          return [
            {
              label: "Production",
              go: () => again({ name: "manage", section: "lifecycles" }),
            },
            {
              label: "Trays & bulk work",
              go: () => again(traysView(origin)),
            },
          ];
        }
        if (origin && origin.kind === "lifecycles") {
          const trail: Crumb[] = [
            {
              label: "Production",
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
        return [recordWorkCrumb, { label: "Plant health check" }];
      case "start":
        if (current.returnTo?.name === "manage") {
          return [
            ...manageCrumbs(current.returnTo.section),
            { label: "New batch" },
          ];
        }
        if (current.returnTo?.name === "production") {
          const backToTrays = current.returnTo;
          return [
            {
              label: "Production",
              go: () => again({ name: "manage", section: "lifecycles" }),
            },
            {
              label: "Trays & bulk work",
              go: () => again(backToTrays),
            },
            { label: "New batch" },
          ];
        }
        return [recordWorkCrumb, { label: "New batch" }];
      case "camera":
        return [recordWorkCrumb, { label: "Scan" }];
      case "production":
        return [
          {
            label: "Production",
            go: () => again({ name: "manage", section: "lifecycles" }),
          },
          {
            label: "Trays & bulk work",
            go: () => again({ name: "production" }),
          },
        ];
      case "manage":
        return manageCrumbs(current.section);
      case "needs":
        return [{ label: "Needs a look" }];
      case "place":
        return [recordWorkCrumb];
      case "moveMany":
        return current.fromPlace?.inList
          ? [...manageCrumbs("places"), { label: "Move several trays" }]
          : [recordWorkCrumb, { label: "Move several trays" }];
      case "labelSheets":
        return [recordWorkCrumb, { label: "Labels on A4" }];
      case "plants":
        return [{ label: "Plants", go: () => again({ name: "plants" }) }];
      case "ask":
        return [recordWorkCrumb, { label: "Ask Hortiplanner" }];
      case "settings":
        return [
          {
            label: "Settings",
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
    queueProblem =
      "This device could not update its waiting work. Check its storage and try again.";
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
  let bannerViewSnapshot = $state<string | null>(null);
  let lastStockRefresh = 0;
  let label = $state("");
  let scanBox = $state<HTMLInputElement | null>(null);
  let showRecent = $state(false);
  const dashboardDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  let recent = $state<Schemas["RecentAction"][]>([]);
  // A bench shows the whole list, a desk the last three, and a phone just what's worth checking or repeating.
  const recentShown = $derived(
    atBench || showRecent
      ? recent
      : phone.current
        ? recentInBrief(recent)
        : recent.slice(0, 3),
  );
  let done = $state<{
    message: string;
    eventId: string;
    newLabel?: string;
    /** When plants went into several sizes of tray at once, the work and label for each. */
    madeTrays?: MadeTray[];
  } | null>(null);
  let problem = $state(queueProblem);
  let offline = $state(false);
  let waiting = $state(queue.waiting);
  let failed = $state<FailedWork[]>(queue.failed);
  // svelte-ignore state_referenced_locally
  const othersWaiting = waitingByOthers(me.id);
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
  let benchCounts = $state<LifecycleBenchCounts>({
    buyingWaitingCount: 0,
    loggedInvoiceCount: 0,
    seedStoreCount: 0,
    uncertainSeedCount: 0,
    growingTrayCount: 0,
    readyTrayCount: 0,
  });
  let productionRows = $state<Schemas["ProductionRow"][] | null>(null);
  let productionError = $state(false);
  let benchCountsInFlight: Promise<void> | null = null;
  let featuresReady: Promise<void> = Promise.resolve();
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

      const canSeePurchases = me.isOwner && !atBench && isOn("Purchases");
      const [purchasesRes, stockRes, productionRes] = await Promise.all([
        canSeePurchases
          ? api.GET("/api/purchases").catch(() => ({
              data: [] as Schemas["PurchaseResponse"][],
            }))
          : Promise.resolve({ data: [] as Schemas["PurchaseResponse"][] }),
        api.GET("/api/seed-stock").catch(() => ({
          data: [] as Schemas["SeedStockResponse"][],
        })),
        api.GET("/api/production").then(
          (res) => {
            if (res.data) {
              rememberProduction(res.data);
              productionRows = res.data;
              productionError = false;
            } else {
              productionError = true;
            }
            return res;
          },
          () => {
            productionError = true;
            return {
              data: [] as Schemas["ProductionRow"][],
            };
          },
        ),
      ]);

      benchCounts = computeLifecycleBenchCounts({
        purchases: canSeePurchases ? purchasesRes.data : [],
        seedStock: stockRes.data,
        productionRows: productionRes.data,
        isOwner: canSeePurchases,
      });
    })().finally(() => {
      if (benchCountsInFlight === run) {
        benchCountsInFlight = null;
      }
    });

    benchCountsInFlight = run;
    return run;
  }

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
          : "More"
        : screenTitles[current.name]
    } · Hortiplanner`;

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

  function showQueue() {
    waiting = queue.waiting;
    failed = queue.failed;
  }

  // Refreshes what the device keeps for working with no signal.
  async function refresh() {
    // Recording work, or coming back to Record work, can change what needs a look.
    if (!atBench) {
      void loadNeeds();
      void refreshBenchCounts();
    }

    try {
      recent = (await api.GET("/api/events/recent")).data ?? [];

      if (me.isOwner) {
        const backups = (await api.GET("/api/backups/status")).data;
        backupNeverReported = !!backups && !backups.known;
        backupStopped = !!backups && !backups.healthy;
      }
      // What the device keeps for no signal is refreshed every few minutes, not after every press.
      if (Date.now() - lastStockRefresh > stockRefreshEvery) {
        const containers = (await api.GET("/api/containers/active")).data;
        const places = (await api.GET("/api/locations")).data;

        if (containers) {
          rememberContainers(containers);
        }

        if (places) {
          rememberPlaces(places);
        }

        lastStockRefresh = Date.now();
      }

      offline = false;
    } catch {
      offline = true;
    }
  }

  async function sendWaiting() {
    if (sending) {
      return;
    }

    sending = true;

    try {
      const before = queue.waiting;
      await flush(queue, submit, outcomeProblem);
      showQueue();

      // Once it has gone, the saved card stops saying it's only on this device.
      if (done && !queue.has(done.eventId)) {
        done = {
          ...done,
          message: done.message.replace(/ Saved on this device for now\.$/, ""),
        };
      }

      if (queue.waiting < before) {
        await refresh();
      }
    } catch {
      problem =
        "This device could not update its waiting work. Keep Hortiplanner open and try again.";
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
        } else {
          again({ name: target.action });
        }
        break;
    }
  }

  function focusScanBox(options?: { preventScroll?: boolean }) {
    if (!window.matchMedia("(pointer: coarse)").matches) {
      scanBox?.focus(options);
    }
  }

  // A USB scanner types into the focused box, so it must always be ready on desktops and benches.
  async function goHome() {
    bannerViewSnapshot = null;
    view = { name: "home" };
    label = "";
    showQueue();
    await refresh();
    await tick();
    // Unless someone has opened Search or + New, or begun typing to Ask Hortiplanner, while Record work loaded.
    if (
      !document.querySelector(":is(.search-panel, .new-menu):popover-open") &&
      !document.activeElement?.matches("input, textarea, select")
    ) {
      // What was just recorded, and its labels to print, stay in view above the box.
      focusScanBox({ preventScroll: done != null });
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
  ) {
    notice = "";
    const saved = queue.has(eventId);

    if (saved) {
      updateQueue(() => queue.describe(eventId, message));
    }

    done = {
      // One full stop between the sentences, whether or not the message ends with its own.
      message: saved
        ? `${message.replace(/\.$/, "")}. Saved on this device for now.`
        : message,
      eventId,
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

  function seeSeed(placeId: string, seedStockId?: string) {
    view = { name: "manage", section: "seed-stock", placeId, seedStockId };
  }

  async function openPlace(code: string) {
    let places: Place[];

    try {
      const data = (await api.GET("/api/locations")).data;
      if (data) {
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
      problem = `No place has the label ${code.trim()}.`;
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

  async function repeat(action: Schemas["RecentAction"]) {
    const item = repeatOf(action);

    if (!item) {
      return;
    }

    const outcome = await (item.url === "/api/batches"
      ? submit(item)
      : recordWork(item));

    if (isRecorded(outcome)) {
      const description = describeRecent(action);
      const suffix =
        outcome.kind === "stored" && outcome.labelCode
          ? `${description.endsWith(".") ? "" : "."} Label: ${outcome.labelCode}`
          : "";
      finishWork(
        `Again: ${description}${suffix}`,
        outcome.eventId,
        outcome.kind === "stored" ? outcome.labelCode : undefined,
      );
    } else {
      done = null;
      problem = outcomeProblem(outcome);
    }
  }

  async function undo(eventId: string, words: string) {
    notice = "";

    if (queue.has(eventId)) {
      if (!updateQueue(() => queue.remove(eventId))) return;
      done = null;
      notice = `Undone: ${words}`;
      showQueue();
      if (view.name !== "home") fresh += 1;
      return;
    }

    const outcome = await recordWork(work.undo(eventId));

    if (isRecorded(outcome)) {
      done = null;
      problem = "";
      notice = `Undone: ${words}`;
      showQueue();
      if (view.name !== "home") fresh += 1;
      await refresh();
    } else {
      problem = undoProblem(outcome);
    }
  }

  /** Plants put into several sizes of tray at once come back together, the last size first. */
  let undoing = $state(false);
  async function undoDone() {
    const undone = done;
    if (!undone || undoing) return;
    if (!undone.madeTrays) {
      await undo(undone.eventId, undone.message);
      return;
    }

    undoing = true;
    notice = "";
    const trays = [...undone.madeTrays];
    let trouble = "";
    // Held separately from the message on screen, which goes as soon as someone scans another label.
    for (let last = trays.at(-1); last && !trouble; last = trays.at(-1)) {
      const outcome = await recordWork(work.undo(last.eventId));
      if (isRecorded(outcome)) trays.pop();
      else
        trouble = `${last.labelCode} hasn't been undone. ${undoProblem(outcome)}`;
    }
    undoing = false;

    const stillShown = done?.eventId === undone.eventId;
    if (stillShown) done = trouble ? { ...undone, madeTrays: trays } : null;
    problem = trouble || (stillShown ? "" : problem);
    if (!trouble) {
      notice = `Undone: ${undone.message}`;
      if (view.name !== "home") fresh += 1;
    }
    showQueue();
    await refresh();
  }

  function undoRecent(action: Schemas["RecentAction"]) {
    if (
      confirm(
        `Undo "${describeRecent(action)}"? It stays in the tray's history, marked as undone.`,
      )
    ) {
      void undo(action.id, describeRecent(action));
    }
  }

  function updateQueue(change: () => void): boolean {
    try {
      change();
      showQueue();
      return true;
    } catch {
      problem =
        "This device could not update its waiting work. Check its storage and try again.";
      return false;
    }
  }

  function dismiss(eventId: string) {
    updateQueue(() => queue.dismiss(eventId));
  }

  function retry(eventId: string) {
    if (updateQueue(() => queue.retry(eventId))) void sendWaiting();
  }

  async function leaveSession(askIfWaiting: boolean) {
    if (signingOut) {
      return;
    }

    stopTune();
    if (
      askIfWaiting &&
      queue.waiting > 0 &&
      !confirm(
        `${queue.waiting} ${queue.waiting === 1 ? "thing you recorded is" : "things you recorded are"} still waiting to send. They'll send next time you sign in on this device. Sign out anyway?`,
      )
    ) {
      return;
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

    clearTemporaryAskState();
    forgetMe();
    stopQueue();
    try {
      await api.POST("/api/account/sign-out");
    } catch {
      // Offline or unreachable: still finish signing out locally so the device never stays on a dead queue.
    } finally {
      onSignedOut();
    }
  }

  const signOut = () => leaveSession(true);

  // A change the owner makes to Settings, Features reaches this device when the app comes back into view.
  onMount(watchFeatures);

  // On a phone the bar at the top stays put while the page scrolls under it. Safari can scroll a field given focus
  // right under the bar, so the page is moved just enough to show it. On a desk the breadcrumbs move up into the bar.
  let topbar = $state<HTMLElement>();
  const wideQuery = "(min-width: 900px)";
  let wide = $state(matchMedia(wideQuery).matches);

  onMount(() => {
    const query = matchMedia(wideQuery);
    const changed = () => (wide = query.matches);
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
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

    const send = () => void sendWaiting();
    const visible = () => {
      if (document.visibilityState === "visible") {
        void sendWaiting();
      }
    };
    const timer = setInterval(send, sendEvery);
    window.addEventListener("online", send);
    document.addEventListener("visibilitychange", visible);

    window.addEventListener(sessionEnded, stopQueue);
    const stopSending = () => {
      stopQueue();
      window.removeEventListener(sessionEnded, stopQueue);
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
    <Manage
      section={view.section}
      onSeeSeed={seeSeed}
      startNew={view.startNew}
      isOwner={me.isOwner && !atBench}
      batchId={view.batchId}
      plantId={view.plantId}
      seedStockId={view.seedStockId ?? null}
      purchaseId={view.purchaseId ?? null}
      supplierId={view.supplierId ?? null}
      placeId={view.placeId ?? null}
      onSeeInProduction={(id) => seeInProduction({ id, inList: true })}
      lifecycleRef={view.lifecycleRef ?? null}
      lifecycleStage={view.lifecycleStage ?? null}
      lifecyclePlaceId={view.lifecyclePlaceId ?? null}
      backToPlaceId={view.fromPlace?.id ?? null}
      onBackToPlace={view.fromPlace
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
      onNewCustomer={() =>
        (view = { name: "manage", section: "customers", startNew: true })}
      onOpenNurseryDetails={() =>
        (view = { name: "settings", page: "nursery" })}
      onOpenEmailSettings={() => (view = { name: "settings", page: "email" })}
      onAsk={askAbout}
    />
  {:else if view.name === "start"}
    {@const returnTo = view.returnTo}
    {#key `${view.initialOrigin ?? ""}:${view.prefill?.purchaseLineId ?? view.prefill?.seedStockId ?? ""}`}
      <StartBatch
        prefill={view.prefill}
        isOwner={me.isOwner && !atBench}
        initialOrigin={view.initialOrigin ?? null}
        onLogInvoice={me.isOwner && !atBench && isOn("Purchases")
          ? () => (view = { name: "manage", section: "purchases" })
          : undefined}
        onDone={(message, eventId, newLabel) =>
          finishWork(message, eventId, newLabel, undefined, returnTo)}
        onCancel={() => {
          if (returnTo) view = returnTo;
          else void goHome();
        }}
      />
    {/key}
  {:else if view.name === "camera"}
    <Camera onScan={open} onCancel={goHome} />
  {:else if view.name === "healthCheck" && featuresLoaded && canCheckHealth}
    {@const fromPlace = view.fromPlace}
    <HealthCheckWizard
      placeIds={view.placeIds}
      onDone={(message) => {
        if (fromPlace) view = { name: "place", id: fromPlace, said: message };
        else {
          notice = message;
          void goHome();
        }
      }}
      onCancel={() => {
        if (fromPlace) view = { name: "place", id: fromPlace };
        else void goHome();
      }}
    />
  {:else if view.name === "place"}
    {#key view.id}
      <PlaceView
        placeId={view.id}
        onSeeSeed={seeSeed}
        said={view.said}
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
        onSeeInProduction={(id) => seeInProduction({ id, inList: false })}
        onOpenPlant={openPlant}
        onAsk={askAbout}
      />
    {/key}
  {:else if view.name === "moveMany"}
    {@const fromPlace = view.fromPlace}
    <MoveMany
      destination={view.destination}
      onFinished={() => {
        if (fromPlace) view = placeView(fromPlace);
        else void goHome();
      }}
    />
  {:else if view.name === "labelSheets"}
    <LabelSheets onBack={goHome} trayLabels={view.trays ?? []} />
  {:else if view.name === "plants"}
    <Plants
      canManage={false}
      plantId={view.plantId}
      onBack={wide || atBench
        ? goHome
        : () => (view = { name: "manage", section: null })}
      onAsk={askAbout}
    />
  {:else if view.name === "ask"}
    <Ask {me} session={askSession} openers={askOpeners} />
  {:else if view.name === "needs"}
    <NeedsALook
      alerts={allNeeds}
      isOwner={me.isOwner && !atBench}
      initialTab={view.tab ?? "alerts"}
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
  {:else if view.name === "production"}
    {@const fromPlace = view.fromPlace}
    {@const fromLifecycles = view.fromLifecycles}
    <Production
      initialStage={view.stage ?? null}
      initialPlaceId={view.placeId ?? null}
      fromPlaceId={fromPlace?.id ?? null}
      startWith={view.startWith}
      onOpen={(code, stage, placeId) =>
        open(code, {
          kind: "trays",
          stage,
          placeId,
          fromPlace,
          fromLifecycles,
        })}
      onBack={() =>
        (view = fromPlace
          ? placeView(fromPlace)
          : {
              name: "manage",
              section: "lifecycles",
              lifecyclePlaceId: fromLifecycles?.placeId ?? null,
              fromPlace: fromLifecycles?.fromPlace,
            })}
      onLabels={(trays) => (view = { name: "labelSheets", trays })}
      onNewBatch={() => {
        const returnTo =
          view.name === "production"
            ? { ...$state.snapshot(view), startWith: undefined }
            : undefined;
        view = { name: "start", returnTo };
      }}
    />
  {:else if view.name === "settings"}
    <Settings
      {me}
      onPictureChanged={(pictureAt) => onMeChanged({ ...me, pictureAt })}
      page={view.page}
      printerId={view.printerId}
      {theme}
      onPage={(page, printerId) =>
        (view = { name: "settings", page, printerId })}
      onTheme={setTheme}
      onBack={goHome}
      onSignOut={signOut}
      onBecameStation={onSignedOut}
    />
  {:else if view.name === "container"}
    {@const returnTo = trayReturnView(view.fromProduction)}
    {#key view.label}
      <ContainerView
        label={view.label}
        onAsk={askAbout}
        onTrace={me.isOwner && !atBench ? trace : undefined}
        onPurchases={me.isOwner && !atBench && isOn("Purchases")
          ? () => (view = { name: "manage", section: "purchases" })
          : undefined}
        onPotSizes={me.isOwner && !atBench
          ? () => (view = { name: "manage", section: "potSizes" })
          : undefined}
        onDone={(message, eventId, newLabel, madeTrays) =>
          finishWork(message, eventId, newLabel, madeTrays, returnTo)}
        onCancel={() => {
          if (returnTo) view = returnTo;
          else void goHome();
        }}
        onNotFound={(message) => {
          problem = message;
          void goHome();
        }}
      />
    {/key}
  {:else}
    <main class="page-wide record-work">
      <div class="home-header stack tight">
        <div class="home-welcome">
          <h1>Hello, {me.name}</h1>
          <span class="muted">
            <CalendarDays size={17} aria-hidden="true" />{dashboardDate.format(
              needs.checkedAt ?? Date.now(),
            )}
          </span>
        </div>

        {#if offline}
          <p class="card notice" data-testid="offline">
            There's no connection, so the work you record is being saved on this
            device.
          </p>
        {/if}

        {#if backupStopped && !backupNeverReported}
          <div class="card problem" role="alert">
            <span>
              The backups may have stopped. The nursery's records aren't being
              protected until this is put right.
            </span>
            {@render seeBackups()}
          </div>
        {/if}

        {#if waiting > 0}
          <div class="card notice" data-testid="waiting">
            <span>
              {waiting}
              {waiting === 1 ? "thing is" : "things are"} waiting to send. Keep Hortiplanner
              open once you're back in signal and {waiting === 1
                ? "it"
                : "they"}'ll go.
            </span>
            <button
              type="button"
              class="secondary"
              disabled={sending}
              onclick={() => void sendWaiting()}
            >
              {sending ? "Sending…" : "Send now"}
            </button>
          </div>
        {/if}

        {#each failed as item (item.eventId)}
          <div class="card problem" role="alert">
            <strong>This couldn't be saved: {item.description}</strong>
            <span>{item.reason}</span>
            <div class="row">
              {#if item.request}
                <button onclick={() => retry(item.eventId)}>Try again</button>
              {/if}
              <button class="secondary" onclick={() => dismiss(item.eventId)}>
                Forget it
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
            {other.count}
            {other.count === 1 ? "thing" : "things"} recorded by {other.name}
            {other.count === 1 ? "is" : "are"} waiting on this device. They'll send
            when {other.name} signs in here.
          </p>
        {/each}
        {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
      </div>

      <div class="split home">
        <section class="fill home-existing-col">
          <h2 class="home-col-heading">Find a tray or place</h2>
          <div class="card home-lookup">
            {#if cameraFirst}
              <button
                type="button"
                class="scan-camera"
                onclick={() => (view = { name: "camera" })}
              >
                <CameraIcon size={24} aria-hidden="true" />
                Scan with the camera
              </button>
            {/if}
            {#snippet useCamera()}
              {#if cameraAvailable && !cameraFirst}
                <button
                  type="button"
                  class="secondary"
                  use:tooltip={helpCopy.home.camera}
                  onclick={() => (view = { name: "camera" })}
                >
                  <CameraIcon size={18} aria-hidden="true" />
                  Use the camera
                </button>
              {/if}
            {/snippet}
            <LabelCodeForm
              bind:value={label}
              bind:input={scanBox}
              beside={cameraFirst}
              onOpen={(code) => open(code)}
              more={useCamera}
            />

            <hr class="home-lookup-rule" />
            <FindTray onOpen={(code) => open(code)} />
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
                Production
              </button>
              <button
                class="secondary"
                onclick={() =>
                  (view = { name: "manage", section: "seed-stock" })}
              >
                Seed store
              </button>
              <button
                class="secondary"
                onclick={() => (view = { name: "plants" })}
              >
                Plants
              </button>
            {/if}
          </div>
          {#if !atBench}
            {@render recentWork()}
          {/if}
        </section>

        {#snippet recentWork()}
          <div class="home-recent stack tight">
            {#if recent.length > 0}
              <h2>Recent</h2>
              {#each recentShown as action (action.id)}
                <div class="card recent">
                  <span>{describeRecent(action)}</span>
                  <div class="row">
                    {#if repeatOf(action)}
                      <button
                        class="link-button"
                        onclick={() => repeat(action)}
                      >
                        <Repeat size={16} aria-hidden="true" /> Do it again
                      </button>
                    {/if}
                    {#if canUndo(action.type, action.details)}
                      <button
                        class="link-button"
                        onclick={() => undoRecent(action)}
                      >
                        <Undo2 size={16} aria-hidden="true" /> Undo
                      </button>
                    {/if}
                  </div>
                </div>
              {/each}
              {#if !atBench && (showRecent || recent.length > recentShown.length)}
                <button
                  type="button"
                  class="link-button"
                  aria-expanded={showRecent}
                  onclick={() => (showRecent = !showRecent)}
                >
                  {showRecent ? "Show fewer entries" : "Show all recent work"}
                </button>
              {/if}
            {:else}
              <p class="muted desktop-only">
                Nothing has been recorded yet. Scan a label, find a tray, or
                start a new batch.
              </p>
            {/if}
          </div>
        {/snippet}

        <section class="home-start-col">
          {#if !atBench}
            <JobsDue
              onGo={(where) => (view = needsView(where))}
              owner={me.isOwner}
              onAllJobs={() => (view = { name: "manage", section: "jobs" })}
            />
            <!-- Setting backups up is the owner's job for a quiet moment, so it waits below the day's work. -->
            {#if backupStopped && backupNeverReported}
              <div class="card notice home-setup">
                <span>
                  Hortiplanner has never heard from the backups. Please check
                  that the nursery's records are being backed up.
                </span>
                {@render seeBackups()}
              </div>
            {/if}
          {:else}
            {@render recentWork()}
          {/if}
        </section>

        <!-- The owner's view of the whole nursery: beneath on a smaller desk, a column of its own on a wide one. -->
        {#if me.isOwner && !atBench}
          <div class="desktop-only home-glance">
            <Overview
              production={productionRows}
              productionFailed={productionError}
              onOpen={(code) => open(code)}
              onProduction={(stage) =>
                (view = {
                  name: "manage",
                  section: "lifecycles",
                  lifecycleStage: mapProductionStageToLifecycleFilter(stage),
                })}
              onTrays={(stage) => (view = { name: "production", stage })}
              onMoney={() => (view = { name: "manage", section: "money" })}
            />
          </div>
        {/if}
      </div>

      {#if !atBench}
        <LifecycleBenchBar
          counts={benchCounts}
          showBuying={me.isOwner && isOn("Purchases")}
          onOpenPurchases={me.isOwner && isOn("Purchases")
            ? () => (view = { name: "manage", section: "purchases" })
            : undefined}
          onOpenSeedStock={() =>
            (view = { name: "manage", section: "seed-stock" })}
          onOpenGrowing={() =>
            (view = { name: "manage", section: "lifecycles" })}
          onOpenReady={() =>
            (view = {
              name: "manage",
              section: "lifecycles",
              lifecycleStage: "ready",
            })}
        />
      {/if}

      {#if atBench}
        <button class="secondary" onclick={signOut}>Sign out</button>
      {/if}
    </main>
  {/if}
{/snippet}

{#snippet seeBackups()}
  <button
    class="secondary"
    onclick={() => (view = { name: "settings", page: "data" })}
  >
    See backups
  </button>
{/snippet}

{#snippet doneCard(item: NonNullable<typeof done>)}
  <div class="card done" role="status">
    <strong class="done-heading">
      <CircleCheck size={22} aria-hidden="true" />{item.message}
    </strong>
    {#if item.madeTrays}
      <ul class="made-trays">
        {#each item.madeTrays as made (made.eventId)}
          <li>
            <span>{made.words}</span>
            <PrintButton
              href="/api/labels/containers/{encodeURIComponent(made.labelCode)}"
              label={`Print label ${made.labelCode}`}
              onPrinted={() => focusScanBox({ preventScroll: true })}
            />
          </li>
        {/each}
      </ul>
    {:else if item.newLabel}
      <PrintButton
        href="/api/labels/containers/{encodeURIComponent(item.newLabel)}"
        label="Print label"
        onPrinted={() => focusScanBox()}
      />
    {/if}
    <button class="secondary" disabled={undoing} onclick={undoDone}>
      Undo
    </button>
  </div>
{/snippet}

{#snippet workBanner()}
  {#if view.name !== "home" && bannerViewSnapshot !== null && (done || notice || problem)}
    <div
      class="work-banner stack tight"
      role="region"
      aria-label="Recorded work"
    >
      {#if done}
        {@render doneCard(done)}
      {/if}
      {#if notice}<p class="card notice" role="status">{notice}</p>{/if}
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    </div>
  {/if}
{/snippet}

{#if atBench}
  <div class="bench-layout">
    <Breadcrumbs />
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
          <img
            class="brand-icon brand-icon-sm"
            src={currentAppIconSrc()}
            alt=""
            width="28"
            height="28"
          />
          <span class="topbar-name">Hortiplanner</span>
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
              aria-label="Ask Hortiplanner"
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
                Ask Hortiplanner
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
        <Breadcrumbs />
      {/if}
      {@render workBanner()}
      {#key fresh}{@render screen()}{/key}
    </div>
    {#if showingAskPanel}
      <AskPanel
        {me}
        session={askSession}
        openers={askOpeners}
        onFullPage={openFullAskPage}
      />
    {/if}
    <BottomNav
      current={currentHub === "production"
        ? "production"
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
  .work-banner {
    width: 100%;
    max-width: var(--page-work);
    margin-inline: auto;
    padding: 0.75rem 1rem 0;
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
    .work-banner {
      max-width: var(--page-wide);
      padding: 1rem 2.5rem 0;
    }
  }
</style>
