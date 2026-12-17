<script lang="ts">
  import { describePage } from "../lib/pageContext.svelte";
  import { productionShowing } from "../lib/pageShowing";
  import { plantThumbUrl } from "../lib/photo";
  import HubNav from "./HubNav.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Plus from "@lucide/svelte/icons/plus";
  import {
    batchPurposeBadge,
    batchPurposeOptions,
    isBatchForSale,
    type BatchPurpose,
  } from "../lib/batchPurpose";
  import { lineAmount, seedOnly } from "../lib/sowing";
  import { untrack, onMount } from "svelte";
  import { api } from "../api/client";
  import {
    choicesOf,
    filterRows,
    oldestFirst,
    plantsByStage,
    stageLabel,
    stages,
    timeAtStage,
    totalPlants,
    chipTotal,
    uncountedTrays,
    type ProductionRow,
    type Stage,
  } from "../lib/production";
  import { growingPlaces, insideName } from "../lib/placeTotals";
  import { withEverythingInside, type Place } from "../lib/places";
  import { plantName } from "../lib/work";
  import type { Column } from "../lib/table";
  import DataTable from "./DataTable.svelte";
  import PlantThumb from "./work/PlantThumb.svelte";
  import ManyTrays from "./work/ManyTrays.svelte";

  let {
    initialStage = null,
    initialPlaceId = null,
    fromPlaceId = null,
    startWith,
    onOpen,
    onBack,
    onLabels,
    onNewBatch,
  }: {
    /** Optional stage to filter by when opened from an overview tile. */
    initialStage?: Stage | null;
    /** A place to show when opened from its page: only what's in it and in the places inside it. */
    initialPlaceId?: string | null;
    /** The place Back returns to, when its page opened this. */
    fromPlaceId?: string | null;
    startWith?: "treat";
    /** Opens a tray, with the stage and place being shown, so coming back shows the same trays. */
    onOpen: (
      label: string,
      currentStage: Stage | null,
      currentPlaceId: string | null,
    ) => void;
    onBack: () => void;
    onLabels: (labelCodes: string[]) => void;
    /** Starts a new batch, from the top of Production. */
    onNewBatch: () => void;
  } = $props();

  // Choosing several trays to work on at once, instead of opening one.
  let choosing = $state(untrack(() => startWith === "treat"));
  let chosen = $state<Record<string, string>>({});
  let notice = $state("");
  // While work is being recorded on the chosen trays, the choice stays as it is.
  let recording = $state(false);

  function tap(row: ProductionRow) {
    if (!choosing) {
      onOpen(row.labelCode, stage, placeId || null);
      return;
    }

    if (recording) return;

    const next = { ...chosen };

    if (next[row.containerId]) {
      delete next[row.containerId];
    } else {
      next[row.containerId] = row.labelCode;
    }

    chosen = next;
  }

  function chooseShown() {
    if (recording) return;
    chosen = Object.fromEntries(shownContainers);
  }

  async function finished(message: string) {
    notice = message;
    chosen = {};
    choosing = false;
    await load();
  }

  let rows = $state<ProductionRow[]>([]);
  let places = $state<Place[]>([]);
  let loaded = $state(false);
  let problem = $state("");
  let stage = $derived<Stage | null>(initialStage);
  let text = $state("");
  let requestedPlaceId = $derived(initialPlaceId ?? "");
  let placesLoaded = $state(false);
  const placesById = $derived(new Map(places.map((item) => [item.id, item])));
  const unavailablePlace = $derived(
    placesLoaded &&
      !!requestedPlaceId &&
      (!placesById.has(requestedPlaceId) ||
        placesById.get(requestedPlaceId)?.archived),
  );
  const placeId = $derived(unavailablePlace ? "" : requestedPlaceId);

  function choosePlace(id: string) {
    chosen = {};
    requestedPlaceId = id;
  }
  let supplier = $state("");
  let purpose = $state<"" | BatchPurpose>("");

  // Production reports one stage per tray, even on trays with several batches. Filters don't change its stage.
  const trayStages = $derived(
    new Map(rows.map((row) => [row.containerId, row.stage])),
  );
  const trayForSale = $derived.by(() => {
    const map: Record<string, boolean> = {};
    for (const row of rows) {
      map[row.containerId] =
        (map[row.containerId] ?? true) && isBatchForSale(row.purpose);
    }
    return map;
  });
  const hasNonSaleRows = $derived(
    rows.some((row) => !isBatchForSale(row.purpose)),
  );
  const chosenTrays = $derived(
    Object.entries(chosen).map(([id, labelCode]) => ({
      id,
      labelCode,
      sown: trayStages.get(id) === "Sown",
      forSale: trayForSale[id] ?? true,
    })),
  );

  const now = new Date();
  const daysAt = (since: string | null | undefined) =>
    since
      ? Math.floor((now.getTime() - new Date(since).getTime()) / 86_400_000)
      : null;

  const columns: Column<ProductionRow>[] = $derived([
    { label: "Label", value: (row) => row.labelCode, nowrap: true },
    {
      label: "Plant",
      value: (row) => plantName(row.commonName, row.variety),
      thumb: (row) => (row.hasPhoto ? plantThumbUrl(row.plantId) : null),
    },
    {
      label: "Plants",
      value: (row) => Number(row.quantity),
      text: (row) =>
        row.notCounted ? seedOnly(row.sown) : String(row.quantity),
      numeric: true,
    },
    { label: "Stage", value: (row) => stageLabel(row.stage), pill: true },
    ...(hasNonSaleRows
      ? [
          {
            label: "Purpose",
            value: (row: ProductionRow) => batchPurposeBadge(row.purpose) ?? "",
            pill: true,
          },
        ]
      : []),
    {
      label: "Days",
      value: (row) => daysAt(row.stageSince),
      numeric: true,
    },
    { label: "Place", value: placeName },
    { label: "Pot", value: (row) => row.potSizeName },
    { label: "Supplier", value: (row) => row.supplierName },
  ]);

  const place = $derived(placesById.get(placeId));
  const fromPlace = $derived(placesById.get(fromPlaceId ?? ""));

  function placeName(row: ProductionRow) {
    if (!place) return row.locationName;
    if (row.locationId === place.id) return "Here";
    return insideName(row.locationId, place, placesById) ?? row.locationName;
  }
  const placeChoices = $derived(growingPlaces(places, rows, placeId));

  // The stage tabs count what the other filters leave, so the numbers match the list.
  const matching = $derived(
    filterRows(rows, {
      text,
      within: placeId ? withEverythingInside(placeId, places) : null,
      supplier,
      purpose,
    }),
  );
  const counts = $derived(plantsByStage(matching));
  const uncounted = $derived(uncountedTrays(matching));
  const shown = $derived(
    oldestFirst(
      stage ? matching.filter((row) => row.stage === stage) : matching,
    ),
  );
  const shownContainers = $derived(
    new Map(shown.map((row) => [row.containerId, row.labelCode])),
  );
  const visibleStages = $derived(
    stages.filter(
      (item) =>
        item.always ||
        counts.has(item.stage) ||
        uncounted.byStage.has(item.stage),
    ),
  );
  const suppliers = $derived(choicesOf(rows.map((row) => row.supplierName)));

  async function load() {
    try {
      const [production, locations] = await Promise.all([
        api.GET("/api/production"),
        api.GET("/api/locations"),
      ]);
      rows = production.data ?? [];
      places = locations.data ?? [];
      placesLoaded = !!locations.data;
      if (unavailablePlace) chosen = {};

      // Without the places there's no telling what's inside the chosen one, so a partial list must say so.
      if (placeId && !locations.data) {
        problem =
          "The places couldn't be loaded, so this may not show everything in the chosen place. Please try again.";
      }
    } catch {
      problem =
        "This device can't reach Hortiplanner. Please check the connection and try again.";
    } finally {
      loaded = true;
    }
  }

  onMount(load);
  describePage(() => ({
    page: "Trays & bulk work",
    showing: productionShowing({
      text,
      place: placeChoices.find((choice) => choice.id === placeId)?.label ?? "",
      supplier,
      purpose,
      stage,
    }),
  }));
</script>

<main class="page-wide">
  <div class="detail-top">
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      Back to {fromPlaceId ? (fromPlace?.name ?? "the place") : "Production"}
    </button>
  </div>
  <div class="title-row">
    <h1>Trays &amp; bulk work</h1>
    <div class="row">
      <button onclick={onNewBatch}>
        <Plus size={16} aria-hidden="true" /> Start a new batch
      </button>
      <button
        class="secondary"
        aria-pressed={choosing}
        disabled={recording}
        onclick={() => {
          choosing = !choosing;
          chosen = {};
          notice = "";
        }}
      >
        {choosing ? "Stop choosing" : "Choose several"}
      </button>
      {#if choosing}
        <button class="secondary" disabled={recording} onclick={chooseShown}>
          Choose all {shownContainers.size} shown
        </button>
      {/if}
    </div>
  </div>
  <HubNav page="production" />
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if unavailablePlace}
    <p role="status">
      That place is no longer in use, so all places are shown.
    </p>
  {/if}
  {#if notice}<p class="card done" role="status">{notice}</p>{/if}
  {#if choosing}
    <p class="muted">
      Tap or click trays to choose them, then pick what to do with them all
      below.
    </p>
  {/if}

  <div class="chips" role="group" aria-label="Stage">
    <button aria-pressed={stage === null} onclick={() => (stage = null)}>
      All <span class="chip-count">
        {chipTotal(totalPlants(matching), uncounted.all)}
      </span>
    </button>
    {#each visibleStages as item (item.stage)}
      <button
        aria-pressed={stage === item.stage}
        onclick={() => (stage = item.stage)}
      >
        {item.label}
        <span class="chip-count">
          {chipTotal(
            counts.get(item.stage) ?? 0,
            uncounted.byStage.get(item.stage) ?? 0,
          )}
        </span>
      </button>
    {/each}
  </div>

  <div class="filters">
    <label>
      Find
      <input
        type="search"
        bind:value={text}
        autocomplete="off"
        placeholder="Plant, label or batch"
      />
    </label>
    <label>
      Place
      <select disabled={recording} bind:value={() => placeId, choosePlace}>
        <option value="">All places</option>
        {#each placeChoices as choice (choice.id)}
          <option value={choice.id}>{choice.label}</option>
        {/each}
      </select>
    </label>
    <label>
      Supplier
      <select bind:value={supplier}>
        <option value="">All suppliers</option>
        {#each suppliers as name (name)}<option value={name}>
            {name}
          </option>{/each}
      </select>
    </label>
    <label>
      Purpose
      <select bind:value={purpose}>
        <option value="">All purposes</option>
        {#each batchPurposeOptions as option (option.value)}
          <option value={option.value}>{option.shortLabel}</option>
        {/each}
      </select>
    </label>
  </div>

  {#if loaded && shown.length === 0 && !problem}
    <p class="muted">
      {rows.length === 0
        ? "Nothing is growing yet. Start a new batch to see it here."
        : "Nothing matches that."}
    </p>
  {/if}

  {#if shown.length > 0}
    <div class="wide-only production-table">
      <DataTable
        rows={shown}
        {columns}
        key={(row) => `${row.containerId}/${row.batchId}`}
        caption="Everything growing"
        onSelect={tap}
        chosen={choosing ? (row) => !!chosen[row.containerId] : undefined}
        choosingDisabled={recording}
      />
    </div>
  {/if}

  <div class="narrow-only">
    <div class="card-grid">
      {#each shown as row (`${row.containerId}/${row.batchId}`)}
        <button
          class="plant-card production-row"
          class:chosen={!!chosen[row.containerId]}
          aria-pressed={choosing ? !!chosen[row.containerId] : undefined}
          disabled={recording}
          onclick={() => tap(row)}
        >
          <PlantThumb url={row.hasPhoto ? plantThumbUrl(row.plantId) : null} />
          <span class="plant-names">
            <span class="production-title">
              <strong>
                {lineAmount(row)}
                {plantName(row.commonName, row.variety)}
              </strong>
              <span class="muted production-stage">
                <span class="pill">{stageLabel(row.stage)}</span>
                {#if batchPurposeBadge(row.purpose)}
                  <span class="pill">{batchPurposeBadge(row.purpose)}</span>
                {/if}
                {timeAtStage(row.stageSince, now)}
              </span>
            </span>
            <span class="muted production-where">
              <span>{row.labelCode}</span>
              {#if row.locationName}<span class="production-place">
                  {row.locationName}
                </span>{/if}
              {#if row.potSizeName}<span>{row.potSizeName}</span>{/if}
            </span>
          </span>
        </button>
      {/each}
    </div>
  </div>

  {#if choosing && chosenTrays.length > 0}
    <ManyTrays
      trays={chosenTrays}
      {startWith}
      bind:busy={recording}
      onDone={finished}
      {onLabels}
      onClear={() => (chosen = {})}
      onKeepOnly={(ids) => {
        chosen = Object.fromEntries(
          Object.entries(chosen).filter(([id]) => ids.includes(id)),
        );
        void load();
      }}
    />
  {/if}
</main>
