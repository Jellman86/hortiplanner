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
  import PrintButton from "../PrintButton.svelte";
  import BatchPhotos from "./BatchPhotos.svelte";
  import EditBatch from "./EditBatch.svelte";
  import AddCost from "./AddCost.svelte";
  import BatchCosting from "./BatchCosting.svelte";
  import DayPicker from "../DayPicker.svelte";
  import { chooseWorkDay, workDayFor } from "../../lib/workDays";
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
  import { rememberedPlaces } from "../../lib/offline";
  import {
    focusHeading,
    onStepChange,
    pushStep,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { api } from "../../api/client";
  import type { Schemas } from "../../lib/types";
  import { rememberedContainer } from "../../lib/offline";
  import { recordWork, waitingFor } from "../../lib/queue";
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
    onTrace,
    onPurchases,
    onPotSizes,
    onDone,
    onCancel,
    onNotFound,
    onAsk,
  }: {
    label: string;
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
    ) => void;
    onCancel: () => void;
    onNotFound: (message: string) => void;
  } = $props();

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
  let health = $state<Schemas["PlantHealthStatus"] | null>(null);
  let action = $state<TrayAction | null>(null);
  let problem = $state("");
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
  let fromDevice = $state(false);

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
  const holdBlockedActions = new Set<TrayAction>([
    "move",
    "potOn",
    "prickOut",
    "treat",
    "ready",
    "sold",
  ]);
  const actionDisabled = (item: TrayAction) =>
    busy || (Boolean(health?.onHold) && holdBlockedActions.has(item));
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
    const step =
      cardPlant !== null
        ? "About this plant"
        : costing !== null
          ? "Costs and takings"
          : addingCost !== null
            ? "What did it cost?"
            : editing !== null
              ? "Edit batch"
              : viewingHistory
                ? "History"
                : action
                  ? actionLabels[action]
                  : null;
    const tray = `Tray ${container?.labelCode ?? label}`;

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
      problem =
        "These plants are on a plant health hold. Keep them isolated and contact APHA before moving, selling or treating them.";
      return;
    }

    let places: Place[];

    try {
      places = (await api.GET("/api/locations")).data ?? [];
    } catch {
      places = rememberedPlaces() as Place[];
    }

    const place = findPlaceByCode(code, places);

    if (!place || place.kind === "Site" || place.archived) {
      problem = place
        ? `${place.name} is a whole site. Scan a bench or bed in it.`
        : `No place has the label ${code}.`;
      return;
    }

    if (place.id === container.locationId) {
      problem = `${container.labelCode} is already on ${place.path}.`;
      return;
    }

    await record(
      work.move(container.id, { locationId: place.id }, when),
      `moved to ${place.path}`,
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

  async function load() {
    try {
      const { data } = await api.GET("/api/containers/by-label/{label}", {
        params: { path: { label } },
      });

      if (!data) {
        onNotFound(`No tray or pot has the label ${label}.`);
        return;
      }

      container = data;
      const params = { path: { id: data.id } };
      const [workHistory, plantHealth] = await Promise.all([
        api.GET("/api/containers/{id}/history", { params }),
        isOn("Passports")
          ? api
              .GET("/api/containers/{id}/plant-health", { params })
              .catch(() => null)
          : null,
      ]);
      history = workHistory.data ?? [];
      health = plantHealth?.data ?? null;
    } catch {
      container = rememberedContainer(label);
      fromDevice = true;

      if (!container) {
        onNotFound(
          `There's no connection, and ${label} isn't saved on this device.`,
        );
      }
    }
  }

  onMount(() => {
    void load().then(focusHeading);
    window.addEventListener("keydown", keyed);
    const stop = onStepChange(stepped);

    return () => {
      stop();
      window.removeEventListener("keydown", keyed);
    };
  });

  async function record(item: WorkRequest, words: string) {
    busy = true;
    const outcome = await recordWork(item);
    busy = false;

    if (isRecorded(outcome)) {
      onDone(`${container?.labelCode} ${words}`, outcome.eventId);
    } else {
      problem = outcomeProblem(outcome);
    }
  }

  function choose(chosen: TrayAction) {
    problem = "";

    // On a tray nobody has counted, Germinated also offers a rough count.
    const uncounted = !!container?.contents.some((line) => line.notCounted);

    if (chosen === "germinated" && container && !uncounted) {
      void record(work.germinated(container.id, when), "germinated");
    } else if (chosen === "ready" && container) {
      void record(work.ready(container.id, when), "marked ready");
    } else {
      action = chosen;
      pushStep("trayAction", chosen);
      void focusHeading();
    }
  }

  async function undo(entry: HistoryEntry) {
    if (
      !confirm(
        `Undo "${describeHistory(entry)}"? It stays in the history, marked as undone.`,
      )
    ) {
      return;
    }

    busy = true;
    const outcome = await recordWork(work.undo(entry.eventId));
    busy = false;

    if (isRecorded(outcome)) {
      problem = "";
      await load();
    } else {
      problem = outcomeProblem(outcome);
    }
  }
  const subject = $derived(container ? aboutTray(container.labelCode) : null);
  describePage(() => ({
    page: container ? `Tray ${container.labelCode}` : undefined,
    about: subject,
    showing: null,
  }));
</script>

{#if !container}
  <main><p class="muted">Loading…</p></main>
{:else if addingCost && lineOf(addingCost)}
  <AddCost line={lineOf(addingCost)!} onSaved={costSaved} onCancel={back} />
{:else if action === "lost"}
  <Lose {container} {when} {onDone} onCancel={back} />
{:else if action === "move"}
  <Move {container} {when} {onDone} onCancel={back} />
{:else if action === "potOn"}
  <Transfer {container} {when} type="PottedOn" {onDone} onCancel={back} />
{:else if action === "prickOut"}
  <Transfer {container} {when} type="PrickedOut" {onDone} onCancel={back} />
{:else if action === "germinated"}
  <Germinate {container} {when} {onDone} onCancel={back} />
{:else if action === "count"}
  <Count {container} {when} {onDone} onCancel={back} />
{:else if action === "treat"}
  <Treat {container} {when} {onDone} onCancel={back} />
{:else if action === "passports" && isOn("Passports")}
  <Passports {container} onCancel={back} />
{:else if action === "plantHealth" && isOn("Passports")}
  <PlantHealth {container} {health} onSaved={editSaved} onCancel={back} />
{:else if action === "note"}
  <Note {container} {when} {onDone} onCancel={back} />
{:else if action === "sold" && isOn("TraySales")}
  <Sell
    {container}
    {when}
    owner={!!onTrace}
    {onDone}
    onCancel={back}
    onCount={() => choose("count")}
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
          ? "Back to plant"
          : activeTab !== "overview"
            ? "Back to tray"
            : "Back"}
      </button>
    </div>
    <header class="tray-header">
      <div class="plant-title">
        <h1>{container.labelCode}</h1>
        <p class="muted">
          {#if container.kind !== "Tray"}{containerKindLabel(container.kind)} ·
          {/if}{container.locationName
            ? pathWords(container.locationName)
            : "No place recorded"}{container.potSizeName
            ? ` · ${container.potSizeName}`
            : ""}
        </p>
        {#if layoutText}
          <p class="muted" data-testid="tray-layout">{layoutText}.</p>
        {/if}
      </div>
      {#if container.stage && container.contents.length > 0}
        <ul class="tags">
          <li class="stage-tag">{stageLabel(container.stage)}</li>
          {#if container.stageSince}<li>
              for {timeAtStage(container.stageSince, now)}
            </li>{/if}
        </ul>
      {/if}
    </header>

    {#if container.contents.length > 1}
      <div class="chips" role="group" aria-label="Choose a batch in this tray">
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

    {#if activeLine || history.length > 0}
      <nav class="hub-nav tray-tabs" aria-label="Tray sections">
        <button
          type="button"
          aria-current={activeTab === "overview" ? "page" : undefined}
          onclick={openOverview}
        >
          <LayoutGrid size={17} aria-hidden="true" />
          Overview
        </button>
        {#if activeLine}
          <button
            type="button"
            aria-current={activeTab === "plant" ? "page" : undefined}
            onclick={() => openCard(activeLine.plantId)}
          >
            <Flower2 size={17} aria-hidden="true" />
            About this plant
          </button>
          {#if !fromDevice}
            <button
              type="button"
              aria-current={activeTab === "edit" ? "page" : undefined}
              onclick={() => openEdit(activeLine.batchId)}
            >
              <Pencil size={17} aria-hidden="true" />
              Edit batch
            </button>
          {/if}
          {#if onTrace && isOn("Costs") && !fromDevice}
            <button
              type="button"
              aria-current={activeTab === "costing" ? "page" : undefined}
              onclick={() => openCost(activeLine.batchId, true)}
            >
              <PoundSterling size={17} aria-hidden="true" />
              Costs and takings
            </button>
          {/if}
        {/if}
        {#if history.length > 0}
          <button
            type="button"
            aria-current={activeTab === "history" ? "page" : undefined}
            onclick={openHistory}
          >
            <Clock size={17} aria-hidden="true" />
            History ({history.length})
          </button>
        {/if}
      </nav>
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
          <section class="tray-history">
            <h2>What's happened</h2>
            <ol class="timeline">
              {#each history as entry (entry.eventId)}
                <li class:undone={entry.undone}>
                  <span class="timeline-what">{describeHistory(entry)}</span>
                  <span class="muted credit">
                    {whenWords(entry.occurredAt, now)}{entry.recordedBy
                      ? `, ${entry.recordedBy}`
                      : ""}{entry.undone ? " · undone" : ""}
                  </span>
                  {#if !entry.undone && canUndo(entry.type, entry.details)}
                    <button
                      class="link-button"
                      disabled={busy}
                      onclick={() => undo(entry)}
                    >
                      <Undo2 size={16} aria-hidden="true" />Undo
                    </button>
                  {/if}
                </li>
              {/each}
            </ol>
          </section>
        {:else}
          <div class="tray-layout">
            <section class="tray-details">
              {#if fromDevice}
                <p class="muted">
                  There's no connection, so this is the tray as this device last
                  saw it.
                </p>
              {/if}

              {#if health?.onHold}
                <p class="card notice">
                  These plants are on a plant health hold. Keep them isolated
                  and contact APHA before moving, selling or treating them.
                </p>
              {/if}

              {#each container.contents as line (line.batchId)}
                <div class="card tray-line">
                  <p>
                    {#if line.notCounted}
                      <strong>{seedAmount(line.sown)}</strong>
                    {:else}
                      <strong class="tray-quantity">
                        {line.rough ? `about ${line.quantity}` : line.quantity}
                      </strong>
                    {/if}
                    {plantName(line.commonName, line.variety)}
                  </p>
                  <span class="muted credit">
                    Batch {line.traceabilityCode}
                    {#if batchPurposeBadge(line.purpose)}
                      · <span class="badge">
                        {batchPurposeBadge(line.purpose)}
                      </span>
                    {/if}
                  </span>
                  {#if !line.notCounted && line.sownOriginally && line.sownOriginally.sownAs !== "Unknown"}
                    <span class="muted credit">
                      Originally sown: {seedOnly(line.sownOriginally)}
                    </span>
                  {/if}
                </div>
              {:else}
                <p class="note-empty muted">This tray is empty.</p>
              {/each}
            </section>

            <section class="tray-actions">
              {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
              {#if saved}<p class="card done" role="status">{saved}</p>{/if}
              <div class="work-day" class:earlier={!!when}>
                <span>
                  Recording for <strong>
                    {onDay(workDay).replace(/^on /, "")}
                  </strong>
                </span>
                <button
                  class="link-button"
                  aria-expanded={choosingDay}
                  onclick={() => (choosingDay = !choosingDay)}
                >
                  {choosingDay ? "Done" : "Change"}
                </button>
              </div>
              {#if choosingDay}
                <DayPicker
                  bind:value={workDay}
                  label="When was this work done?"
                  min={container.startedAt
                    ? isoDay(new Date(container.startedAt))
                    : null}
                />
                <p class="muted">
                  Everything recorded on this tray is dated that day for the
                  next half hour, or until you change it back to today.
                </p>
              {/if}

              {#if first.length > 0}
                <div class="tray-action-block">
                  <p class="tray-action-eyebrow">Likely next step</p>
                  <div class="next-actions">
                    {#each first as item (item)}
                      <button
                        disabled={actionDisabled(item)}
                        onclick={() => choose(item)}
                      >
                        {actionLabels[item]}
                      </button>
                    {/each}
                  </div>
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
                          ? "Hide more actions"
                          : `More actions (${secondaryCount})`}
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
                        <p class="tray-action-eyebrow">Grow and move</p>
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
                        <p class="tray-action-eyebrow">Care and records</p>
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
                  Trace this batch
                </button>
              {/if}
              <PrintButton
                href="/api/labels/containers/{encodeURIComponent(
                  container.labelCode,
                )}"
                label="Print label"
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
                        Nobody has said what this batch's {line.source ===
                        "BoughtIn"
                          ? "plants"
                          : "seed"} cost yet.
                      </p>
                      <button
                        type="button"
                        onclick={() => openCost(line.batchId, false)}
                      >
                        <Plus size={16} aria-hidden="true" /> Add what it cost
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

            {#if history.length > 0}
              <section class="tray-history">
                <div class="tray-history-head">
                  <h2>Recent activity</h2>
                  {#if history.length > 2}
                    <button
                      type="button"
                      class="link-button"
                      onclick={openHistory}
                    >
                      See all ({history.length})
                    </button>
                  {/if}
                </div>
                <ol class="timeline">
                  {#each history.slice(0, 2) as entry (entry.eventId)}
                    <li class:undone={entry.undone}>
                      <span class="timeline-what">
                        {describeHistory(entry)}
                      </span>
                      <span class="muted credit">
                        {whenWords(entry.occurredAt, now)}{entry.recordedBy
                          ? `, ${entry.recordedBy}`
                          : ""}{entry.undone ? " · undone" : ""}
                      </span>
                      {#if !entry.undone && canUndo(entry.type, entry.details)}
                        <button
                          class="link-button"
                          disabled={busy}
                          onclick={() => undo(entry)}
                        >
                          <Undo2 size={16} aria-hidden="true" />Undo
                        </button>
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
