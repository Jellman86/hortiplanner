<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Clock from "@lucide/svelte/icons/clock";
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import LayoutGrid from "@lucide/svelte/icons/layout-grid";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import PoundSterling from "@lucide/svelte/icons/pound-sterling";
  import Route from "@lucide/svelte/icons/route";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { aboutTray, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { capitalFirst, formatNumber, i18n } from "../../lib/i18n";
  import PrintButton from "../PrintButton.svelte";
  import BatchPhotos from "./BatchPhotos.svelte";
  import EditBatch from "./EditBatch.svelte";
  import AddCost from "./AddCost.svelte";
  import BatchCosting from "./BatchCosting.svelte";
  import DayPicker from "../DayPicker.svelte";
  import {
    chooseWorkDay,
    withRecordedDay,
    workDayFor,
  } from "../../lib/workDays";
  import { isoDay, momentOn, onDay } from "../../lib/days";
  import Germinate from "./Germinate.svelte";
  import PlantCard from "./PlantCard.svelte";
  import { onMount } from "svelte";
  import {
    findPlaceByCode,
    isPlaceCode,
    pathWords,
    type Place,
  } from "../../lib/places";
  import {
    focusHeading,
    onStepChange,
    pushStep,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { api } from "../../api/client";
  import { expectLoaded, LoadFailure } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import type { Schemas } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import Loading from "./Loading.svelte";
  import {
    rememberedContainer,
    rememberedContainersAt,
    rememberedPlaces,
  } from "../../lib/offline";
  import {
    onQueueChange,
    uncertainFailedForContainer,
    uncertainForContainer,
    waitingCountForContainer,
    waitingFor,
  } from "../../lib/queue";
  import { useScreenWork } from "../../lib/screenWork";
  import { tabStrip } from "../../lib/tabStrip";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import {
    batchPurposeBadge,
    containerKindLabel,
    isBatchForSale,
  } from "../../lib/batchPurpose";
  import { stageLabel, timeAtStage } from "../../lib/production";
  import { seedAmount, seedOnly } from "../../lib/sowing";
  import {
    actionLabels,
    describeHistory,
    likelyNext,
    otherActions,
    undoEntryProblem,
    whenWords,
    type HistoryEntry,
    type TrayAction,
  } from "../../lib/tray";
  import {
    canUndo,
    isRecorded,
    outcomeProblem,
    plantName,
    work,
    type WorkRequest,
  } from "../../lib/work";
  import Count from "./Count.svelte";
  import Lose from "./Lose.svelte";
  import Move from "./Move.svelte";
  import Note from "./Note.svelte";
  import Sell from "./Sell.svelte";
  import Passports from "./Passports.svelte";
  import PlantHealth from "./PlantHealth.svelte";
  import Transfer from "./Transfer.svelte";
  import type { MadeTray } from "../../lib/traySizes";
  import Treat from "./Treat.svelte";
  import { trayLayoutText } from "../../lib/trayLayout";

  let {
    label,
    onOpenTray,
    onTrace,
    onPurchases,
    onPotSizes,
    onDone,
    onCancel,
    onNotFound,
    onAsk,
  }: {
    label: string;
    /** Opens another tray by label, such as the origin tray of a plant health hold. */
    onOpenTray?: (label: string) => void;
    /** Opens Ask Hortiplanner about this tray, a plant in it or one of its photos, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    /** Only for the owner: opens the batch's trace report. */
    onTrace?: (batchId: string) => void;
    /** Only for the owner: opens Purchases, where a batch's cost can come from. */
    onPurchases?: () => void;
    /** Only for the owner: opens Seed store, Pot sizes, where the cost of potting is set. */
    onPotSizes?: () => void;
    onDone: (
      message: string,
      eventId: string,
      newLabel?: string,
      madeTrays?: MadeTray[],
      containerId?: string,
    ) => void;
    onCancel: () => void;
    onNotFound: (message: string) => void;
  } = $props();

  const loader = createLoader(i18n.m.tray.view.checkFailedGeneric);
  let container = $state<Schemas["ContainerResponse"] | null>(null);
  const layoutText = $derived(
    container
      ? trayLayoutText(
          container.trays == null ? null : Number(container.trays),
          container.cellsPerTray == null
            ? null
            : Number(container.cellsPerTray),
          container.cellsUsed,
        )
      : null,
  );
  let history = $state<HistoryEntry[]>([]);
  let historyFailed = $state(false);
  let health = $state<Schemas["PlantHealthStatus"] | null>(null);
  let healthFailed = $state(false);
  let action = $state<TrayAction | null>(null);
  let pendingPassportSale = $state<{
    batchId: string;
    quantity: number;
    priceEach: number | null;
  } | null>(null);
  let problem = $state("");
  let undoFailure = $state<{ eventId: string; message: string } | null>(null);
  let busy = $state(false);
  let cardPlant = $state<string | null>(null);
  let plantTrail = $state<string[]>([]);
  let editing = $state<string | null>(null);
  // The batch whose cost is being added, or whose costing the owner has open.
  let addingCost = $state<string | null>(null);
  let costing = $state<string | null>(null);
  let viewingHistory = $state(false);
  let showMoreActions = $state(false);
  let selectedBatchId = $state<string | null>(null);
  // Reset the mobile secondary-actions toggle when opening a different tray.
  let previousLabel = $state("");
  $effect(() => {
    if (label !== previousLabel) {
      previousLabel = label;
      showMoreActions = false;
    }
  });
  const lineOf = (batchId: string | null) =>
    container?.contents.find((line) => line.batchId === batchId);
  const activeLine = $derived(
    lineOf(selectedBatchId) ?? container?.contents[0] ?? null,
  );
  type TrayTab = "overview" | "plant" | "edit" | "costing" | "history";
  type TraySectionState = {
    tab: TrayTab;
    batchId: string | null;
    plantId: string | null;
  };
  const activeTab = $derived<TrayTab>(
    cardPlant !== null
      ? "plant"
      : editing !== null
        ? "edit"
        : costing !== null
          ? "costing"
          : viewingHistory
            ? "history"
            : "overview",
  );
  // The day work on this tray is recorded for: today, unless someone is writing up earlier work. A day chosen
  // is kept for this tray for a while, as each piece of work returns to Record and the tray is opened again.
  // svelte-ignore state_referenced_locally
  let workDay = $state(workDayFor(label));
  $effect(() => chooseWorkDay(label, workDay));
  let choosingDay = $state(false);
  const when = $derived(
    workDay === isoDay(new Date()) ? undefined : momentOn(workDay),
  );
  let saved = $state("");
  let fromDevice = $state<"offline" | "server" | null>(null);

  const now = new Date();
  // Actions for parts turned off under Settings, Features aren't offered.
  const offered = (action: TrayAction) =>
    ((action !== "passports" && action !== "plantHealth") ||
      isOn("Passports")) &&
    (action !== "plantHealth" || !fromDevice) &&
    (action !== "sold" || isOn("TraySales"));
  const first = $derived(
    container ? likelyNext(container).filter(offered) : [],
  );
  const rest = $derived(
    container ? otherActions(container).filter(offered) : [],
  );
  const isOwner = $derived(!!onTrace);
  const holdAlwaysBlockedActions = new Set<TrayAction>([
    "potOn",
    "prickOut",
    "ready",
    "sold",
  ]);
  const holdStaffBlockedActions = new Set<TrayAction>([
    "move",
    "potOn",
    "prickOut",
    "ready",
    "sold",
  ]);
  const actionDisabled = (item: TrayAction) =>
    busy ||
    (Boolean(health?.onHold) &&
      (isOwner ? holdAlwaysBlockedActions : holdStaffBlockedActions).has(item));
  const careActionSet = new Set<TrayAction>([
    "treat",
    "note",
    "passports",
    "plantHealth",
  ]);
  const growActions = $derived(rest.filter((item) => !careActionSet.has(item)));
  const careActions = $derived(rest.filter((item) => careActionSet.has(item)));
  // Each action and sub-tab is a step in the browser's history, so Back returns to Overview.
  const back = () => window.history.back();

  // The tray, then whatever is open on it.
  crumbs(() => {
    const v = i18n.m.tray.view;
    const step =
      cardPlant !== null
        ? v.tabPlant
        : costing !== null
          ? v.tabCosting
          : addingCost !== null
            ? v.tabAddCost
            : editing !== null
              ? v.tabEdit
              : viewingHistory
                ? v.tabHistory
                : action
                  ? actionLabels[action]
                  : null;
    const tray = i18n.t(v.trayCrumb, { code: container?.labelCode ?? label });

    if (cardPlant !== null && plantTrail.length > 0) {
      return [
        { label: tray, go: returnToOverview },
        { label: v.previousPlant, go: backFromPlantCard },
        { label: v.tabPlant },
      ];
    }

    return step
      ? [{ label: tray, go: returnToOverview }, { label: step }]
      : [{ label: tray }];
  });

  function clearTabState() {
    action = null;
    addingCost = null;
    cardPlant = null;
    plantTrail = [];
    editing = null;
    costing = null;
    viewingHistory = false;
    problem = "";
  }

  function currentSectionState(): TraySectionState {
    return {
      tab: activeTab,
      batchId: selectedBatchId ?? activeLine?.batchId ?? null,
      plantId: cardPlant,
    };
  }

  function pushSection(next: TraySectionState) {
    pushSteps({
      traySection: next,
      trayAction: null,
      trayAddCost: null,
    });
  }

  function returnToOverview() {
    clearTabState();
    replaceSteps({
      traySection: {
        tab: "overview",
        batchId: selectedBatchId ?? activeLine?.batchId ?? null,
        plantId: null,
      },
      trayAction: null,
      trayAddCost: null,
    });
    void focusHeading();
  }

  function openOverview() {
    if (activeTab === "overview") return;
    clearTabState();
    pushSection({
      tab: "overview",
      batchId: selectedBatchId ?? activeLine?.batchId ?? null,
      plantId: null,
    });
    void focusHeading();
  }

  function openCard(plantId: string, fromRelative = false) {
    if (activeTab === "plant" && cardPlant === plantId) return;
    const nextTrail =
      fromRelative && cardPlant ? [...plantTrail, cardPlant] : [];
    clearTabState();
    plantTrail = nextTrail;
    cardPlant = plantId;
    pushSection({
      tab: "plant",
      batchId: selectedBatchId ?? activeLine?.batchId ?? null,
      plantId,
    });
  }

  function backFromPlantCard() {
    if (plantTrail.length > 0) {
      const previous = plantTrail.at(-1)!;
      plantTrail = plantTrail.slice(0, -1);
      cardPlant = previous;
      replaceSteps({
        traySection: {
          tab: "plant",
          batchId: selectedBatchId ?? activeLine?.batchId ?? null,
          plantId: previous,
        },
        trayAction: null,
        trayAddCost: null,
      });
      window.scrollTo(0, 0);
      return;
    }
    returnToOverview();
  }

  function openEdit(batchId: string) {
    if (activeTab === "edit" && editing === batchId) return;
    saved = "";
    clearTabState();
    selectedBatchId = batchId;
    editing = batchId;
    pushSection({ tab: "edit", batchId, plantId: null });
  }

  function openCost(batchId: string, owner: boolean) {
    if (owner && activeTab === "costing" && costing === batchId) return;
    saved = "";
    clearTabState();
    selectedBatchId = batchId;
    if (owner) {
      costing = batchId;
      pushSection({ tab: "costing", batchId, plantId: null });
    } else {
      addingCost = batchId;
      pushSteps({
        traySection: { tab: "overview", batchId, plantId: null },
        trayAction: null,
        trayAddCost: batchId,
      });
    }
    void focusHeading();
  }

  function openHistory() {
    if (activeTab === "history") return;
    clearTabState();
    viewingHistory = true;
    pushSection({
      tab: "history",
      batchId: selectedBatchId ?? activeLine?.batchId ?? null,
      plantId: null,
    });
  }

  function selectBatch(item: Schemas["ContainerLine"]) {
    selectedBatchId = item.batchId;
    if (activeTab === "plant") cardPlant = item.plantId;
    if (activeTab === "edit") editing = item.batchId;
    if (activeTab === "costing") costing = item.batchId;
    replaceSteps({ traySection: currentSectionState() });
  }

  // The tray asks only while nobody has answered, here or in a cost still waiting on this device.
  const asksCost = (line: Schemas["ContainerLine"]) =>
    line.costMissing &&
    isBatchForSale(line.purpose) &&
    isOn("Costs") &&
    !waitingFor(`/api/batches/${line.batchId}/costs`);

  /** Back from the costing to the tray, which may no longer need to ask. */
  function costingClosed() {
    returnToOverview();
    void load();
  }

  function costSaved(message: string) {
    saved = message;
    returnToOverview();
    void load();
  }

  function editSaved(message: string) {
    saved = message;
    returnToOverview();
    void load();
  }

  function stepped() {
    action = stepOf<TrayAction>("trayAction");
    if (action !== "passports") {
      pendingPassportSale = null;
    }
    addingCost = stepOf<string>("trayAddCost");
    const section = stepOf<TraySectionState>("traySection");
    if (section?.batchId) {
      selectedBatchId = section.batchId;
    }
    cardPlant = section?.tab === "plant" ? (section.plantId ?? null) : null;
    editing = section?.tab === "edit" ? (section.batchId ?? null) : null;
    costing = section?.tab === "costing" ? (section.batchId ?? null) : null;
    viewingHistory = section?.tab === "history";
    void focusHeading();
  }

  // A USB scanner types a label then Enter. A place's label moves this tray there, without tapping Move.
  let typed = "";
  let lastKey = 0;

  async function scannedPlace(code: string) {
    if (
      !container ||
      action ||
      addingCost ||
      viewingHistory ||
      activeTab !== "overview"
    ) {
      return;
    }

    if (health?.onHold) {
      problem = i18n.m.tray.view.holdNotice;
      return;
    }

    let places: Place[];

    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/locations", { signal }),
      );
      places = response.ok && data ? data : (rememberedPlaces() as Place[]);
    } catch {
      places = rememberedPlaces() as Place[];
    }

    const place = findPlaceByCode(code, places);

    if (!place || place.kind === "Site" || place.archived) {
      problem = place
        ? i18n.t(i18n.m.tray.view.siteScanError, { name: place.name })
        : i18n.t(i18n.m.home.banners.noPlaceLabel, { code });
      return;
    }

    if (place.id === container.locationId) {
      problem = i18n.t(i18n.m.tray.view.alreadyOnPlace, {
        code: container.labelCode,
        place: place.path,
      });
      return;
    }

    await record(
      work.move(container.id, { locationId: place.id }, when),
      i18n.t(i18n.m.tray.view.movedToDone, {
        code: container.labelCode,
        place: place.path,
      }),
    );
  }

  function keyed(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;

    if (
      action ||
      cardPlant ||
      editing ||
      addingCost ||
      costing ||
      viewingHistory ||
      activeTab !== "overview" ||
      target?.closest("input, textarea, select")
    ) {
      return;
    }

    const now = Date.now();
    typed = now - lastKey > 100 ? "" : typed;
    lastKey = now;

    if (event.key === "Enter") {
      if (isPlaceCode(typed)) {
        event.preventDefault();
        void scannedPlace(typed.trim());
      }

      typed = "";
    } else if (event.key.length === 1) {
      typed += event.key;
    }
  }

  let prevTrayWaiting = 0;

  /** Reads the tray from the server. Throws when it can't, saying whether the server answered. */
  async function fetchLiveTray() {
    const previousId = container?.id ?? null;
    const res = await withTimeout(lookupTimeoutMs, (signal) =>
      api.GET("/api/containers/by-label/{label}", {
        params: { path: { label } },
        signal,
      }),
    );

    if (res.response.status === 404) {
      onNotFound(i18n.t(i18n.m.tray.view.notFound, { label }));
      return;
    }

    const data = expectLoaded(
      res,
      i18n.t(i18n.m.tray.view.checkFailed, { label }),
    );

    const sameContainer = previousId === data.id;
    container = data;
    fromDevice = null;
    prevTrayWaiting = waitingCountForContainer(data.id);
    const params = { path: { id: data.id } };
    const [workHistory, plantHealth] = await Promise.all([
      withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/containers/{id}/history", { params, signal }),
      ).catch(() => null),
      isOn("Passports")
        ? withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/containers/{id}/plant-health", { params, signal }),
          ).catch(() => null)
        : null,
    ]);
    if (workHistory?.response.ok) {
      history = workHistory.data ?? [];
      historyFailed = false;
    } else {
      if (!sameContainer) history = [];
      historyFailed = true;
    }
    if (!isOn("Passports")) {
      health = null;
      healthFailed = false;
    } else if (plantHealth?.response.ok) {
      health = plantHealth.data ?? null;
      healthFailed = false;
    } else {
      if (!sameContainer) health = null;
      healthFailed = true;
    }
  }

  async function load(reset = false) {
    const previousId = container?.id ?? null;
    fromDevice = null;
    await loader.run(
      async () => {
        try {
          await fetchLiveTray();
        } catch (error) {
          const cached = rememberedContainer(label);
          if (!cached) throw error;
          container = cached;
          fromDevice = error instanceof LoadFailure ? "server" : "offline";
          prevTrayWaiting = waitingCountForContainer(cached.id);
          healthFailed = false;
          historyFailed = false;
          if (cached.id !== previousId) {
            health = null;
            history = [];
          }
        }
      },
      {
        failedMessage: i18n.t(i18n.m.tray.view.checkFailed, { label }),
        reset,
      },
    );
  }

  let queueRevision = $state(0);
  const trayWaitingCount = $derived.by(() => {
    void queueRevision;
    if (!container) return 0;
    return fromDevice
      ? uncertainForContainer(container.id, rememberedContainersAt())
      : waitingCountForContainer(container.id);
  });
  const trayFailedCount = $derived.by(() => {
    void queueRevision;
    return container ? uncertainFailedForContainer(container.id) : 0;
  });

  onMount(() => {
    void load().then(focusHeading);
    window.addEventListener("keydown", keyed);
    const stop = onStepChange(stepped);
    const unwatchQueue = onQueueChange(() => {
      queueRevision += 1;
      if (!container) return;
      const nextWaiting = waitingCountForContainer(container.id);
      const workWasSent = nextWaiting < prevTrayWaiting;
      prevTrayWaiting = nextWaiting;
      if (workWasSent) {
        void fetchLiveTray().catch(() => {
          // Keep the projected count on screen if the server still cannot be reached.
        });
      } else if (fromDevice) {
        const refreshed = rememberedContainer(label);
        if (refreshed) container = refreshed;
      }
    });

    return () => {
      stop();
      unwatchQueue();
      window.removeEventListener("keydown", keyed);
    };
  });

  const finishAction = (
    message: string,
    eventId: string,
    newLabel?: string,
    madeTrays?: MadeTray[],
  ) =>
    onDone(
      withRecordedDay(message, workDay),
      eventId,
      newLabel,
      madeTrays,
      container?.id,
    );

  const changeWorkDay = (day: string) => {
    workDay = day;
  };

  const overviewWork = useScreenWork(
    () => !action && !addingCost && activeTab === "overview",
  );
  const trayUndoWork = useScreenWork(
    () =>
      !action &&
      !addingCost &&
      (activeTab === "overview" || activeTab === "history"),
  );

  async function record(item: WorkRequest, baseDescription: string) {
    busy = true;
    const description = withRecordedDay(baseDescription, workDay);
    const outcome = await overviewWork.record(item, description);
    busy = false;

    if (!overviewWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      onDone(description, outcome.eventId, undefined, undefined, container?.id);
    } else {
      problem = outcomeProblem(outcome);
    }
  }

  function choose(chosen: TrayAction) {
    problem = "";

    // On a tray nobody has counted, Germinated also offers a rough count.
    const uncounted = !!container?.contents.some((line) => line.notCounted);

    if (chosen === "germinated" && container && !uncounted) {
      void record(
        work.germinated(container.id, when),
        i18n.t(i18n.m.tray.view.germinatedDone, { code: container.labelCode }),
      );
    } else if (chosen === "ready" && container) {
      void record(
        work.ready(container.id, when),
        i18n.t(i18n.m.tray.view.readyDone, { code: container.labelCode }),
      );
    } else {
      action = chosen;
      pushStep("trayAction", chosen);
      if (typeof window !== "undefined") {
        window.scrollTo(0, 0);
      }
      void focusHeading();
    }
  }

  async function undo(entry: HistoryEntry) {
    const described = describeHistory(entry);
    if (
      !confirm(
        i18n.t(i18n.m.tray.view.undoHistoryConfirm, { description: described }),
      )
    ) {
      return;
    }

    busy = true;
    undoFailure = null;
    const outcome = await trayUndoWork.undo(
      entry.eventId,
      i18n.t(i18n.m.tray.view.undoDescription, { entry: described }),
      container?.id,
    );
    busy = false;

    if (!trayUndoWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      problem = "";
      undoFailure = null;
      saved = outcome.kind === "queued" ? i18n.m.tray.view.undoQueued : "";
      await load();
    } else {
      undoFailure = {
        eventId: entry.eventId,
        message: undoEntryProblem(outcome, entry),
      };
    }
  }
  const subject = $derived(container ? aboutTray(container.labelCode) : null);
  describePage(() => ({
    page: container
      ? capitalFirst(
          i18n.t(i18n.m.ask.aboutTitles.tray, { label: container.labelCode }),
        )
      : undefined,
    about: subject,
    showing: null,
  }));
</script>

{#if loader.failed && !container}
  <main class="tray">
    <div class="detail-top">
      <button type="button" class="secondary detail-back" onclick={onCancel}>
        <ArrowLeft size={16} aria-hidden="true" />
        {i18n.m.common.back}
      </button>
    </div>
    <h1>{label}</h1>
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  </main>
{:else if !container}
  <main><Loading text={i18n.t(i18n.m.tray.view.opening, { label })} /></main>
{:else if addingCost && lineOf(addingCost)}
  <AddCost line={lineOf(addingCost)!} onSaved={costSaved} onCancel={back} />
{:else if action === "lost"}
  <Lose
    {container}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    onOpenPlantHealth={isOn("Passports") && !fromDevice
      ? () => choose("plantHealth")
      : undefined}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "move"}
  <Move
    {container}
    {health}
    {isOwner}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "potOn"}
  <Transfer
    {container}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    type="PottedOn"
    isOwner={!!onTrace}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "prickOut"}
  <Transfer
    {container}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    type="PrickedOut"
    isOwner={!!onTrace}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "germinated"}
  <Germinate
    {container}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "count"}
  <Count
    {container}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "treat"}
  <Treat
    {container}
    {health}
    {isOwner}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "passports" && isOn("Passports")}
  <Passports
    {container}
    isOwner={!!onTrace}
    {pendingPassportSale}
    {when}
    {workDay}
    onSaleDone={(message) => {
      pendingPassportSale = null;
      saved = message;
      void load();
    }}
    onCancel={() => {
      pendingPassportSale = null;
      back();
    }}
  />
{:else if action === "plantHealth" && isOn("Passports")}
  <PlantHealth
    {container}
    {health}
    {isOwner}
    {onOpenTray}
    onSaved={editSaved}
    onCancel={back}
  />
{:else if action === "note"}
  <Note
    {container}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    onDone={finishAction}
    onCancel={back}
  />
{:else if action === "sold" && isOn("TraySales")}
  <Sell
    {container}
    {when}
    {workDay}
    onChangeDay={changeWorkDay}
    owner={!!onTrace}
    onDone={finishAction}
    onCancel={back}
    onCount={() => choose("count")}
    onSellWithPassport={isOn("Passports")
      ? (sale) => {
          pendingPassportSale = sale;
          action = "passports";
          pushStep("trayAction", "passports");
          if (typeof window !== "undefined") {
            window.scrollTo(0, 0);
          }
          void focusHeading();
        }
      : undefined}
  />
{:else}
  <main class="tray">
    <div class="detail-top">
      <button
        type="button"
        class="secondary detail-back"
        onclick={activeTab === "plant" && plantTrail.length > 0
          ? backFromPlantCard
          : activeTab !== "overview"
            ? returnToOverview
            : onCancel}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {activeTab === "plant" && plantTrail.length > 0
          ? i18n.m.tray.view.backToPlant
          : activeTab !== "overview"
            ? i18n.m.tray.view.backToTray
            : i18n.m.common.back}
      </button>
    </div>
    <header class="tray-header">
      <div class="plant-title">
        {#if activeLine && container.contents.length === 1}
          <h1 class="tray-heading">
            <span>
              {plantName(activeLine.commonName, activeLine.variety)}
              <span aria-hidden="true"> · </span>
              {#if activeLine.notCounted}
                <span class="tray-quantity">{seedOnly(activeLine.sown)}</span>
              {:else}
                <span class="tray-quantity">
                  {activeLine.rough
                    ? i18n.t(i18n.m.tray.view.aboutQuantity, {
                        count: formatNumber(
                          Number(activeLine.quantity),
                          i18n.locale,
                        ),
                      })
                    : formatNumber(Number(activeLine.quantity), i18n.locale)}
                </span>
              {/if}
            </span>
            <span class="tray-code-tag">{container.labelCode}</span>
          </h1>
        {:else if activeLine}
          <h1 class="tray-heading">
            <span>{plantName(activeLine.commonName, activeLine.variety)}</span>
            <span class="tray-code-tag">{container.labelCode}</span>
          </h1>
        {:else}
          <h1>{container.labelCode}</h1>
        {/if}
        <p class="muted">
          {#if activeLine && container.contents.length === 1}
            {i18n.t(i18n.m.tray.view.batchCode, {
              code: activeLine.traceabilityCode,
            })}
            {#if batchPurposeBadge(activeLine.purpose)}
              · <span class="badge">
                {batchPurposeBadge(activeLine.purpose)}
              </span>
            {/if}
          {/if}
          {`${activeLine && container.contents.length === 1 ? "· " : ""}${
            container.kind === "Tray"
              ? ""
              : `${containerKindLabel(container.kind)} · `
          }`}{container.locationName
            ? pathWords(container.locationName)
            : i18n.m.home.lookup.noPlaceRecorded}{container.kind !== "Tray" &&
          container.potSizeName
            ? ` · ${container.potSizeName}`
            : ""}
        </p>
        {#if activeLine && container.contents.length === 1 && !activeLine.notCounted && activeLine.sownOriginally && activeLine.sownOriginally.sownAs !== "Unknown"}
          <p class="muted credit">
            {i18n.t(i18n.m.tray.view.originallySown, {
              measure: seedOnly(activeLine.sownOriginally),
            })}
          </p>
        {/if}
        {#if layoutText}
          <p class="muted" data-testid="tray-layout">{layoutText}.</p>
        {/if}
      </div>
      {#if container.stage && container.contents.length > 0}
        <ul class="tags">
          <li class="stage-tag">{stageLabel(container.stage)}</li>
          {#if container.stageSince}<li>
              {isoDay(new Date(container.stageSince)) === isoDay(now)
                ? timeAtStage(container.stageSince, now)
                : i18n.t(i18n.m.tray.view.forTime, {
                    time: timeAtStage(container.stageSince, now),
                  })}
            </li>{/if}
        </ul>
      {/if}
    </header>

    {#if container.contents.length > 1}
      <div
        class="chips"
        role="group"
        aria-label={i18n.m.tray.view.chooseBatchAria}
      >
        {#each container.contents as item (item.batchId)}
          <button
            type="button"
            aria-pressed={activeLine?.batchId === item.batchId}
            onclick={() => selectBatch(item)}
          >
            {plantName(item.commonName, item.variety)}
            <span class="chip-count">{item.traceabilityCode}</span>
          </button>
        {/each}
      </div>
    {/if}

    {#if activeLine || history.length > 0 || historyFailed}
      <div class="hub-nav-shell">
        <nav
          class="hub-nav tray-tabs"
          aria-label={i18n.m.tray.view.traySectionsAria}
          use:tabStrip={{ activeTab, line: activeLine?.batchId, history }}
        >
          <button
            type="button"
            aria-current={activeTab === "overview" ? "page" : undefined}
            onclick={openOverview}
          >
            <LayoutGrid size={17} aria-hidden="true" />
            {i18n.m.tray.view.tabOverview}
          </button>
          {#if activeLine}
            <button
              type="button"
              aria-label={i18n.m.tray.view.tabPlant}
              aria-current={activeTab === "plant" ? "page" : undefined}
              onclick={() => openCard(activeLine.plantId)}
            >
              <Flower2 size={17} aria-hidden="true" />
              {i18n.m.tray.view.tabPlantShort}
            </button>
            {#if !fromDevice}
              <button
                type="button"
                aria-label={i18n.m.tray.view.tabEdit}
                aria-current={activeTab === "edit" ? "page" : undefined}
                onclick={() => openEdit(activeLine.batchId)}
              >
                <Pencil size={17} aria-hidden="true" />
                {i18n.m.common.edit}
              </button>
            {/if}
            {#if onTrace && isOn("Costs") && !fromDevice}
              <button
                type="button"
                aria-label={i18n.m.tray.view.tabCosting}
                aria-current={activeTab === "costing" ? "page" : undefined}
                onclick={() => openCost(activeLine.batchId, true)}
              >
                <PoundSterling size={17} aria-hidden="true" />
                {i18n.m.tray.view.tabCostsShort}
              </button>
            {/if}
          {/if}
          {#if history.length > 0 || historyFailed}
            <button
              type="button"
              aria-current={activeTab === "history" ? "page" : undefined}
              onclick={openHistory}
            >
              <Clock size={17} aria-hidden="true" />
              {historyFailed
                ? i18n.m.tray.view.tabHistory
                : i18n.t(i18n.m.tray.view.tabHistoryCount, {
                    count: formatNumber(history.length, i18n.locale),
                  })}
            </button>
          {/if}
        </nav>
      </div>
    {/if}

    {#key `${activeTab}:${cardPlant ?? ""}:${editing ?? ""}:${costing ?? ""}`}
      <div class="wizard-step">
        {#if activeTab === "plant" && cardPlant}
          <PlantCard
            plantId={cardPlant}
            embedded
            onBack={backFromPlantCard}
            {onAsk}
            onOpenPlant={(id) => {
              openCard(id, true);
              window.scrollTo(0, 0);
            }}
          />
        {:else if activeTab === "edit" && editing}
          <EditBatch
            batchId={editing}
            containerId={container.id}
            trayLabel={container.labelCode}
            embedded
            canLinkPurchase={Boolean(onPurchases)}
            onSaved={editSaved}
            onCancel={returnToOverview}
          />
        {:else if activeTab === "costing" && costing && lineOf(costing)}
          <BatchCosting
            line={lineOf(costing)!}
            embedded
            {onPurchases}
            {onPotSizes}
            onBack={costingClosed}
          />
        {:else if activeTab === "history"}
          <section class="tray-history" aria-busy={busy ? "true" : undefined}>
            <h2>{i18n.m.tray.view.whatsHappened}</h2>
            {#if busy}<p class="muted" role="status">
                {i18n.m.common.saving}
              </p>{/if}
            {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
            {#if saved}<p class="card done" role="status">{saved}</p>{/if}
            {#if historyFailed}
              <LoadError
                message={i18n.m.tray.view.historyLoadFailed}
                onRetry={() => void load()}
              />
            {:else}
              <ol class="timeline">
                {#each history as entry (entry.eventId)}
                  <li class:undone={entry.undone}>
                    <span class="timeline-what">{describeHistory(entry)}</span>
                    <span class="muted credit">
                      {whenWords(entry.occurredAt, now)}{entry.recordedBy
                        ? `, ${entry.recordedBy}`
                        : ""}{entry.undone
                        ? ` · ${i18n.m.tray.view.undoneTag}`
                        : ""}
                    </span>
                    {#if !entry.undone && canUndo(entry.type, entry.details)}
                      <button
                        class="link-button"
                        disabled={busy}
                        onclick={() => undo(entry)}
                      >
                        <Undo2 size={16} aria-hidden="true" />{i18n.m.common
                          .undo}
                      </button>
                    {/if}
                    {#if undoFailure?.eventId === entry.eventId}
                      <p class="problem" role="alert">{undoFailure.message}</p>
                    {/if}
                  </li>
                {/each}
              </ol>
            {/if}
          </section>
        {:else}
          {@const hasTrayDetails =
            loader.reloadFailed ||
            Boolean(fromDevice) ||
            trayWaitingCount > 0 ||
            trayFailedCount > 0 ||
            Boolean(health?.onHold) ||
            healthFailed ||
            (isOn("Passports") &&
              container.contents.some(
                (line) => line.missingReceivedPassport,
              )) ||
            container.contents.length !== 1}
          <div class="tray-layout">
            {#if hasTrayDetails}
              <section class="tray-details">
                {#if loader.reloadFailed}
                  <LoadError
                    message={loader.problem}
                    onRetry={() => void load()}
                  />
                {/if}
                {#if fromDevice === "offline"}
                  <p class="muted">{i18n.m.tray.view.offlineNotice}</p>
                {:else if fromDevice === "server"}
                  <LoadError
                    message={i18n.m.tray.view.fromDeviceServer}
                    onRetry={() => void load()}
                  />
                {/if}

                {#if trayWaitingCount > 0}
                  <p class="card notice" data-testid="tray-waiting-notice">
                    {i18n.plural(
                      i18n.m.tray.view.waitingNotice,
                      trayWaitingCount,
                    )}
                  </p>
                {/if}

                {#if trayFailedCount > 0}
                  <p class="card notice" data-testid="tray-failed-notice">
                    {i18n.plural(
                      i18n.m.tray.view.failedNotice,
                      trayFailedCount,
                    )}
                  </p>
                {/if}

                {#if health?.onHold}
                  <div class="card notice stack tight" role="status">
                    {#if health.originTrayCode && health.originTrayCode !== container.labelCode}
                      <p>
                        {#each i18n.parts( i18n.m.tray.view.holdBannerOrigin, { code: health.originTrayCode } ) as part, index (index)}{#if part.key}<strong>
                              {part.text}
                            </strong>{:else}{part.text}{/if}{/each}
                      </p>
                    {:else}
                      <p>{i18n.m.tray.view.holdBanner}</p>
                    {/if}
                    <div class="row">
                      {#if health.originTrayCode && health.originTrayCode !== container.labelCode && onOpenTray}
                        <button
                          type="button"
                          class="secondary"
                          onclick={() => onOpenTray(health!.originTrayCode!)}
                        >
                          {i18n.t(i18n.m.tray.plantHealth.openTrayButton, {
                            code: health.originTrayCode,
                          })}
                        </button>
                      {/if}
                      {#if !fromDevice}
                        <button
                          type="button"
                          class="secondary"
                          onclick={() => choose("plantHealth")}
                        >
                          {i18n.m.tray.view.openPlantHealth}
                        </button>
                      {/if}
                    </div>
                  </div>
                {/if}
                {#if healthFailed}
                  <LoadError
                    message={i18n.m.tray.view.healthLoadFailed}
                    onRetry={() => void load()}
                  />
                {/if}

                {#if isOn("Passports") && container.contents.some((line) => line.missingReceivedPassport)}
                  <div class="card caution stack tight" role="status">
                    <p>{i18n.m.tray.view.missingPassportBanner}</p>
                    <div>
                      <button
                        type="button"
                        class="secondary"
                        onclick={() => choose("passports")}
                      >
                        {i18n.m.tray.view.openPlantPassports}
                      </button>
                    </div>
                  </div>
                {/if}

                {#if container.contents.length > 1}
                  {#each container.contents as line (line.batchId)}
                    <div class="card tray-line">
                      <p>
                        {#if line.notCounted}
                          <strong>{seedAmount(line.sown)}</strong>
                        {:else}
                          <strong class="tray-quantity">
                            {line.rough
                              ? i18n.t(i18n.m.tray.view.aboutQuantity, {
                                  count: formatNumber(
                                    Number(line.quantity),
                                    i18n.locale,
                                  ),
                                })
                              : formatNumber(
                                  Number(line.quantity),
                                  i18n.locale,
                                )}
                          </strong>
                        {/if}
                        {plantName(line.commonName, line.variety)}
                      </p>
                      <span class="muted credit">
                        {i18n.t(i18n.m.tray.view.batchCode, {
                          code: line.traceabilityCode,
                        })}
                        {#if batchPurposeBadge(line.purpose)}
                          · <span class="badge">
                            {batchPurposeBadge(line.purpose)}
                          </span>
                        {/if}
                      </span>
                      {#if !line.notCounted && line.sownOriginally && line.sownOriginally.sownAs !== "Unknown"}
                        <span class="muted credit">
                          {i18n.t(i18n.m.tray.view.originallySown, {
                            measure: seedOnly(line.sownOriginally),
                          })}
                        </span>
                      {/if}
                    </div>
                  {/each}
                {:else if container.contents.length === 0}
                  <p class="note-empty muted">{i18n.m.tray.view.emptyTray}</p>
                {/if}
              </section>
            {/if}

            <section class="tray-actions" aria-busy={busy ? "true" : undefined}>
              {#if busy}<p class="muted" role="status">
                  {i18n.m.common.saving}
                </p>{/if}
              {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
              {#if saved}<p class="card done" role="status">{saved}</p>{/if}

              {#if when || choosingDay}
                <div class="work-day" class:earlier={!!when}>
                  <span>
                    {#each i18n.parts( i18n.m.tray.view.recordingFor, { day: onDay(workDay).replace(/^on /, "") } ) as part, index (index)}{#if part.key}<strong>
                          {part.text}
                        </strong>{:else}{part.text}{/if}{/each}
                  </span>
                  <button
                    class="link-button"
                    aria-expanded={choosingDay}
                    onclick={() => (choosingDay = !choosingDay)}
                  >
                    {choosingDay ? i18n.m.common.done : i18n.m.common.change}
                  </button>
                </div>
                {#if choosingDay}
                  <DayPicker
                    bind:value={workDay}
                    label={i18n.m.tray.view.whenDoneLabel}
                    min={container.startedAt
                      ? isoDay(new Date(container.startedAt))
                      : null}
                  />
                  <p class="muted">{i18n.m.tray.view.recordingForHint}</p>
                {/if}
              {/if}

              {#if first.length > 0}
                <div class="tray-action-block">
                  <p class="tray-action-eyebrow">
                    {i18n.m.tray.view.likelyNextStep}
                  </p>
                  <div class="next-actions">
                    {#each first as item, index (item)}
                      <button
                        class={item === "lost"
                          ? "secondary destructive"
                          : index > 0
                            ? "secondary"
                            : undefined}
                        disabled={actionDisabled(item)}
                        onclick={() => choose(item)}
                      >
                        {actionLabels[item]}
                      </button>
                    {/each}
                  </div>
                </div>
              {/if}

              {#if !when && !choosingDay}
                <div class="work-day">
                  <span>
                    {#each i18n.parts( i18n.m.tray.view.recordingFor, { day: onDay(workDay).replace(/^on /, "") } ) as part, index (index)}{#if part.key}<strong>
                          {part.text}
                        </strong>{:else}{part.text}{/if}{/each}
                  </span>
                  <button
                    class="link-button"
                    aria-expanded={choosingDay}
                    onclick={() => (choosingDay = !choosingDay)}
                  >
                    {i18n.m.common.change}
                  </button>
                </div>
              {/if}

              {#if growActions.length > 0 || careActions.length > 0}
                {@const secondaryCount =
                  growActions.length + careActions.length}
                <div
                  class="tray-secondary-actions"
                  class:expanded={showMoreActions || first.length === 0}
                >
                  {#if first.length > 0}
                    <button
                      type="button"
                      class="secondary tray-more-toggle"
                      aria-expanded={showMoreActions}
                      aria-controls="tray-secondary-panel"
                      onclick={() => (showMoreActions = !showMoreActions)}
                    >
                      <span>
                        {showMoreActions
                          ? i18n.m.tray.view.hideMoreActions
                          : i18n.t(i18n.m.tray.view.moreActionsCount, {
                              count: formatNumber(secondaryCount, i18n.locale),
                            })}
                      </span>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        class="tray-more-chevron"
                      />
                    </button>
                  {/if}
                  <div
                    id="tray-secondary-panel"
                    class="card tray-action-panel stack"
                  >
                    {#if growActions.length > 0}
                      <div class="tray-action-block">
                        <p class="tray-action-eyebrow">
                          {i18n.m.tray.view.growAndMove}
                        </p>
                        <div class="other-actions">
                          {#each growActions as item (item)}
                            <button
                              class="secondary"
                              disabled={actionDisabled(item)}
                              onclick={() => choose(item)}
                            >
                              {actionLabels[item]}
                            </button>
                          {/each}
                        </div>
                      </div>
                    {/if}
                    {#if careActions.length > 0}
                      <div class="tray-action-block">
                        <p class="tray-action-eyebrow">
                          {i18n.m.tray.view.careAndRecords}
                        </p>
                        <div class="other-actions">
                          {#each careActions as item (item)}
                            <button
                              class="secondary"
                              disabled={actionDisabled(item)}
                              onclick={() => choose(item)}
                            >
                              {actionLabels[item]}
                            </button>
                          {/each}
                        </div>
                      </div>
                    {/if}
                  </div>
                </div>
              {/if}

              {#if onTrace && activeLine}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => onTrace(activeLine.batchId)}
                >
                  <Route size={16} aria-hidden="true" />
                  {i18n.m.tray.view.traceBatch}
                </button>
              {/if}
              <PrintButton
                href="/api/labels/containers/{encodeURIComponent(
                  container.labelCode,
                )}"
                label={i18n.m.tray.view.printLabel}
              />
              <AskAboutButton about={subject!} {onAsk} />
            </section>

            <!-- Photos and costs help the records, but nobody has to add them to get on, so the work comes first. -->
            {#if container.contents.some(asksCost) || (isOn("BatchPhotos") && container.contents.length > 0)}
              <section class="tray-extras">
                {#each container.contents as line (line.batchId)}
                  {#if container.contents.length > 1 && (asksCost(line) || isOn("BatchPhotos"))}
                    <h2>{plantName(line.commonName, line.variety)}</h2>
                  {/if}
                  {#if asksCost(line)}
                    <div class="card caution stack tight">
                      <p>
                        {line.source === "BoughtIn"
                          ? i18n.m.tray.view.costMissingPlants
                          : i18n.m.tray.view.costMissingSeed}
                      </p>
                      <button
                        type="button"
                        onclick={() => openCost(line.batchId, false)}
                      >
                        <Plus size={16} aria-hidden="true" />
                        {i18n.m.tray.view.addWhatItCost}
                      </button>
                    </div>
                  {/if}
                  {#if isOn("BatchPhotos")}
                    <BatchPhotos
                      batchId={line.batchId}
                      containerId={container.id}
                      kinds={fromDevice ? [] : ["Growing"]}
                      of={plantName(line.commonName, line.variety)}
                      askWith={{ trayLabel: container.labelCode }}
                      {onAsk}
                    />
                  {/if}
                {/each}
              </section>
            {/if}

            {#if history.length > 0 || historyFailed}
              <section class="tray-history">
                <div class="tray-history-head">
                  <h2>{i18n.m.tray.view.recentActivity}</h2>
                  {#if history.length > 2}
                    <button
                      type="button"
                      class="link-button"
                      onclick={openHistory}
                    >
                      {i18n.t(i18n.m.tray.view.seeAllCount, {
                        count: formatNumber(history.length, i18n.locale),
                      })}
                    </button>
                  {/if}
                </div>
                {#if historyFailed}
                  <LoadError
                    message={i18n.m.tray.view.recentActivityLoadFailed}
                    onRetry={() => void load()}
                  />
                {/if}
                <ol class="timeline">
                  {#each history.slice(0, 2) as entry (entry.eventId)}
                    <li class:undone={entry.undone}>
                      <span class="timeline-what">
                        {describeHistory(entry)}
                      </span>
                      <span class="muted credit">
                        {whenWords(entry.occurredAt, now)}{entry.recordedBy
                          ? `, ${entry.recordedBy}`
                          : ""}{entry.undone
                          ? ` · ${i18n.m.tray.view.undoneTag}`
                          : ""}
                      </span>
                      {#if !entry.undone && canUndo(entry.type, entry.details)}
                        <button
                          class="link-button"
                          disabled={busy}
                          onclick={() => undo(entry)}
                        >
                          <Undo2 size={16} aria-hidden="true" />{i18n.m.common
                            .undo}
                        </button>
                      {/if}
                      {#if undoFailure?.eventId === entry.eventId}
                        <p class="problem" role="alert">
                          {undoFailure.message}
                        </p>
                      {/if}
                    </li>
                  {/each}
                </ol>
              </section>
            {/if}
          </div>
        {/if}
      </div>
    {/key}
  </main>
{/if}
