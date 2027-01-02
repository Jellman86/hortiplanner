<script lang="ts">
  import { describePage } from "../lib/pageContext.svelte";
  import { productionShowing } from "../lib/pageShowing";
  import { plantThumbUrl } from "../lib/photo";
  import HubNav from "./HubNav.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Check from "@lucide/svelte/icons/check";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { useScreenWork } from "../lib/screenWork";
  import { isRecorded, undoProblem } from "../lib/work";
  import {
    batchPurposeBadge,
    batchPurposeOptions,
    isBatchForSale,
    type BatchPurpose,
  } from "../lib/batchPurpose";
  import { lineAmount, seedOnly } from "../lib/sowing";
  import { untrack, onMount } from "svelte";
  import { api } from "../api/client";
  import { formatNumber, i18n } from "../lib/i18n";
  import { expectLoaded } from "../lib/loadState";
  import { createLoader } from "../lib/loader.svelte";
  import ListToolbar from "./ListToolbar.svelte";
  import LoadError from "./LoadError.svelte";
  import PageHeader from "./PageHeader.svelte";
  import ShowMore from "./ShowMore.svelte";
  import Loading from "./work/Loading.svelte";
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
  import { growingPlaces, insideName, rowsByPlace } from "../lib/placeTotals";
  import {
    findPlaceByCode,
    isPlaceCode,
    withEverythingInside,
    type Place,
  } from "../lib/places";
  import { normalizeTrayCode } from "../lib/search";
  import { signal } from "../lib/feedback";
  import { helpCopy } from "../lib/helpCopy";
  import { plantName } from "../lib/work";
  import type { Column } from "../lib/table";
  import DataTable from "./DataTable.svelte";
  import Camera from "./work/Camera.svelte";
  import PlantThumb from "./work/PlantThumb.svelte";
  import ManyTrays from "./work/ManyTrays.svelte";
  import ScanInput from "./work/ScanInput.svelte";

  let {
    initialStage = null,
    initialPlaceId = null,
    fromPlaceId = null,
    startWith,
    onOpen,
    onBack,
    onLabels,
    onNewBatch,
    onTreatmentDone,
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
    /** Returns to Record work once a treatment started from + New -> Treatment has finished. */
    onTreatmentDone?: (
      message: string,
      recorded: { eventId: string; containerId: string; labelCode: string }[],
    ) => void;
  } = $props();

  type TraySort = "oldest" | "newest" | "plant" | "most";
  const pageSize = 25;

  // Choosing several trays to work on at once, instead of opening one.
  let choosing = $state(untrack(() => startWith === "treat"));
  let filtersOpen = $state(false);
  let chosen = $state<Record<string, string>>({});
  let notice = $state("");
  let lastBulkRecorded = $state<
    { eventId: string; containerId: string; labelCode: string }[]
  >([]);
  let undoingBulk = $state(false);
  // While work is being recorded on the chosen trays, the choice stays as it is.
  let recording = $state(false);
  let scanCode = $state("");
  let camera = $state(false);
  let scanStatus = $state("");
  let scanProblem = $state("");
  let showAllTreatmentPlaces = $state(false);
  const cameraAvailable =
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia);
  const screenWork = useScreenWork();
  const treatmentMode = $derived(startWith === "treat" && choosing);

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

  async function finished(
    message: string,
    recorded?: { eventId: string; containerId: string; labelCode: string }[],
  ) {
    if (startWith === "treat" && onTreatmentDone) {
      onTreatmentDone(message, recorded ?? []);
      return;
    }
    notice = message;
    lastBulkRecorded = recorded ?? [];
    chosen = {};
    choosing = false;
    await load();
  }

  async function undoBulk() {
    if (undoingBulk || lastBulkRecorded.length === 0) return;
    undoingBulk = true;
    problem = "";
    const items = [...lastBulkRecorded].reverse();
    const remaining: typeof lastBulkRecorded = [];
    let firstProblem = "";

    for (const item of items) {
      const outcome = await screenWork.undo(
        item.eventId,
        i18n.t(i18n.m.tray.production.undoWorkOn, { code: item.labelCode }),
        item.containerId,
      );
      if (!screenWork.isOpen()) return;
      const alreadyDone =
        outcome.kind === "refused" && outcome.problem === "AlreadyCorrected";
      if (!isRecorded(outcome) && !alreadyDone) {
        remaining.push(item);
        firstProblem = firstProblem || undoProblem(outcome);
      }
    }

    undoingBulk = false;
    lastBulkRecorded = remaining.reverse();
    let keepProblem = "";
    if (lastBulkRecorded.length === 0) {
      notice = i18n.plural(i18n.m.tray.production.undidBulkAll, items.length);
    } else {
      const doneCount = items.length - lastBulkRecorded.length;
      const reason = firstProblem || i18n.m.tray.production.someCouldntUndo;
      keepProblem = i18n.plural(
        i18n.m.tray.production.undoLeftSummary,
        lastBulkRecorded.length,
        { reason },
      );
      if (doneCount > 0) {
        notice = i18n.plural(
          i18n.m.tray.production.undidBulkPartial,
          doneCount,
        );
      }
    }
    await load();
    if (keepProblem) {
      problem = keepProblem;
    }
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
    // A treatment can cover several places, so the trays already chosen stay chosen while the next ones are found.
    if (!treatmentMode) chosen = {};
    requestedPlaceId = id;
  }
  let supplier = $state("");
  let purpose = $state<"" | BatchPurpose>("");
  let sortBy = $state<TraySort>("oldest");
  let shownLimit = $state(pageSize);

  $effect(() => {
    void text;
    void stage;
    void placeId;
    void supplier;
    void purpose;
    void sortBy;
    shownLimit = pageSize;
  });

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
    {
      label: i18n.m.tray.production.columns.label,
      value: (row) => row.labelCode,
      nowrap: true,
    },
    {
      label: i18n.m.tray.production.columns.plant,
      value: (row) => plantName(row.commonName, row.variety),
      thumb: (row) => (row.hasPhoto ? plantThumbUrl(row.plantId) : null),
    },
    {
      label: i18n.m.tray.production.columns.plants,
      value: (row) => Number(row.quantity),
      text: (row) =>
        row.notCounted
          ? seedOnly(row.sown)
          : formatNumber(Number(row.quantity), i18n.locale),
      numeric: true,
    },
    {
      label: i18n.m.tray.production.columns.stage,
      value: (row) => stageLabel(row.stage),
      pill: true,
    },
    ...(hasNonSaleRows
      ? [
          {
            label: i18n.m.tray.production.columns.purpose,
            value: (row: ProductionRow) => batchPurposeBadge(row.purpose) ?? "",
            pill: true,
          },
        ]
      : []),
    {
      label: i18n.m.tray.production.columns.days,
      value: (row) => daysAt(row.stageSince),
      numeric: true,
    },
    { label: i18n.m.tray.production.columns.place, value: placeName },
    {
      label: i18n.m.tray.production.columns.pot,
      value: (row) => row.potSizeName,
    },
    {
      label: i18n.m.tray.production.columns.supplier,
      value: (row) => row.supplierName,
    },
  ]);

  const place = $derived(placesById.get(placeId));
  const fromPlace = $derived(placesById.get(fromPlaceId ?? ""));

  function placeName(row: ProductionRow) {
    if (!place) return row.locationName;
    if (row.locationId === place.id) return i18n.m.tray.production.here;
    return insideName(row.locationId, place, placesById) ?? row.locationName;
  }
  const placeChoices = $derived(growingPlaces(places, rows, placeId));

  // Benches and growing areas with active trays, for quick one-tap selection in Record a treatment.
  const treatmentPlaces = $derived.by(() => {
    const inside = rowsByPlace(places, rows);
    const allGrowing = growingPlaces(places, rows, "");
    const nonSite = allGrowing.filter(
      (choice) => placesById.get(choice.id)?.kind !== "Site",
    );
    const list = nonSite.length > 0 ? nonSite : allGrowing;
    return list
      .map((choice) => {
        const traysById: Record<string, string> = {};
        for (const row of inside.get(choice.id) ?? []) {
          traysById[row.containerId] = row.labelCode;
        }
        return {
          id: choice.id,
          label: choice.label,
          trays: Object.entries(traysById),
        };
      })
      .filter((entry) => entry.trays.length > 0);
  });

  const visibleTreatmentPlaces = $derived(
    showAllTreatmentPlaces ? treatmentPlaces : treatmentPlaces.slice(0, 8),
  );

  const suggestedTreatmentAreas = $derived.by(() => {
    const chosenIds = new Set(Object.keys(chosen));
    if (chosenIds.size === 0) return [] as string[];
    const seen: Record<string, true> = {};
    const names: string[] = [];
    for (const row of rows) {
      if (!chosenIds.has(row.containerId)) continue;
      const name = row.locationName?.trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;
      names.push(name);
    }
    return names;
  });

  function isPlaceFullyChosen(trays: [string, string][]): boolean {
    return trays.length > 0 && trays.every(([id]) => Boolean(chosen[id]));
  }

  function toggleTreatmentPlace(entry: {
    id: string;
    label: string;
    trays: [string, string][];
  }) {
    if (recording) return;
    scanProblem = "";
    const next = { ...chosen };
    if (isPlaceFullyChosen(entry.trays)) {
      for (const [id] of entry.trays) {
        delete next[id];
      }
      scanStatus = "";
    } else {
      let added = 0;
      for (const [id, labelCode] of entry.trays) {
        if (!next[id]) {
          next[id] = labelCode;
          added += 1;
        }
      }
      scanStatus =
        added > 0
          ? i18n.plural(i18n.m.tray.production.treatmentAddedPlace, added, {
              place: entry.label,
            })
          : i18n.plural(
              i18n.m.tray.production.treatmentPlaceAlreadyChosen,
              entry.trays.length,
              { place: entry.label },
            );
    }
    chosen = next;
  }

  function scanForTreatment(raw: string) {
    if (recording) return;
    const value = raw.trim();
    if (!value) return;
    scanCode = "";
    scanStatus = "";
    scanProblem = "";

    if (isPlaceCode(value)) {
      const matchedPlace = findPlaceByCode(value, places);
      if (!matchedPlace) {
        scanProblem = i18n.t(i18n.m.tray.production.treatmentPlaceNotFound, {
          code: value,
        });
        signal(false);
        return;
      }
      const within = withEverythingInside(matchedPlace.id, places);
      const matchedTrays: Record<string, string> = {};
      for (const row of rows) {
        if (row.locationId && within.has(row.locationId)) {
          matchedTrays[row.containerId] = row.labelCode;
        }
      }
      const entries = Object.entries(matchedTrays);
      const placeLabel = matchedPlace.path || matchedPlace.name;
      if (entries.length === 0) {
        scanProblem = i18n.t(i18n.m.tray.production.treatmentPlaceEmpty, {
          place: placeLabel,
        });
        signal(false);
        return;
      }
      const next = { ...chosen };
      let added = 0;
      for (const [id, labelCode] of entries) {
        if (!next[id]) {
          next[id] = labelCode;
          added += 1;
        }
      }
      chosen = next;
      scanStatus =
        added > 0
          ? i18n.plural(i18n.m.tray.production.treatmentAddedPlace, added, {
              place: placeLabel,
            })
          : i18n.plural(
              i18n.m.tray.production.treatmentPlaceAlreadyChosen,
              entries.length,
              { place: placeLabel },
            );
      signal(true);
      return;
    }

    const normalized = (normalizeTrayCode(value) ?? value).toUpperCase();
    const match = rows.find(
      (row) => row.labelCode.toUpperCase() === normalized,
    );
    if (!match) {
      scanProblem = i18n.t(i18n.m.tray.production.treatmentTrayNotFound, {
        code: value,
      });
      signal(false);
      return;
    }
    if (chosen[match.containerId]) {
      scanStatus = i18n.t(i18n.m.tray.production.treatmentTrayAlreadyChosen, {
        code: match.labelCode,
      });
    } else {
      chosen = { ...chosen, [match.containerId]: match.labelCode };
      scanStatus = i18n.t(i18n.m.tray.production.treatmentAddedTray, {
        code: match.labelCode,
      });
    }
    signal(true);
  }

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
  const filteredStage = $derived(
    stage ? matching.filter((row) => row.stage === stage) : matching,
  );
  const shown = $derived.by(() => {
    const list = oldestFirst(filteredStage);
    if (sortBy === "newest") return [...list].reverse();
    if (sortBy === "plant") {
      return [...list].sort((a, b) =>
        plantName(a.commonName, a.variety).localeCompare(
          plantName(b.commonName, b.variety),
          i18n.bcp47,
        ),
      );
    }
    if (sortBy === "most") {
      return [...list].sort((a, b) => Number(b.quantity) - Number(a.quantity));
    }
    return list;
  });
  const visibleShown = $derived(shown.slice(0, shownLimit));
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
  const activeFilterCount = $derived(
    (stage ? 1 : 0) +
      (placeId ? 1 : 0) +
      (supplier ? 1 : 0) +
      (purpose ? 1 : 0),
  );

  const sortOptions = $derived([
    { value: "oldest", label: i18n.m.tray.production.sortOldest },
    { value: "newest", label: i18n.m.tray.production.sortNewest },
    { value: "plant", label: i18n.m.tray.production.sortPlant },
    { value: "most", label: i18n.m.tray.production.sortMost },
  ]);

  const loader = createLoader(i18n.m.tray.production.loadFailed);

  async function load(reset = false) {
    problem = "";
    await loader.run(
      async () => {
        const [production, locations] = await Promise.all([
          api.GET("/api/production"),
          api.GET("/api/locations"),
        ]);
        rows = expectLoaded(production, i18n.m.tray.production.loadFailed);
        if (locations.response.ok && locations.data) {
          places = locations.data;
          placesLoaded = true;
        } else {
          places = [];
          placesLoaded = false;
        }
        if (unavailablePlace) chosen = {};

        // Without the places there's no telling what's inside the chosen one, so a partial list must say so.
        if (placeId && !placesLoaded) {
          problem = i18n.m.tray.production.placesLoadProblem;
        }
      },
      { failedMessage: i18n.m.tray.production.loadFailed, reset },
    );
    loaded = loader.loaded;
  }

  onMount(() => void load());
  describePage(() => ({
    page: i18n.m.tray.production.heading,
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
      {fromPlaceId
        ? i18n.t(i18n.m.tray.production.backToPlace, {
            place: fromPlace?.name ?? i18n.m.tray.production.thePlace,
          })
        : treatmentMode
          ? i18n.m.tray.production.backToRecordWork
          : i18n.m.tray.production.backToProduction}
    </button>
  </div>

  <!-- Draw header actions in their final position from first paint so nothing jumps when trays load. -->
  <PageHeader
    title={treatmentMode
      ? i18n.m.tray.production.treatmentHeading
      : i18n.m.tray.production.heading}
    actionLabel={!treatmentMode && !loader.failed
      ? i18n.m.tray.production.startNewBatch
      : ""}
    actionDisabled={!loader.loaded}
    onAction={onNewBatch}
  >
    {#snippet extra()}
      {#if !loader.failed}
        {#if treatmentMode}
          <button
            type="button"
            class="secondary"
            disabled={!loader.loaded || recording}
            onclick={chooseShown}
          >
            {i18n.t(i18n.m.tray.production.chooseAllShown, {
              count: formatNumber(shownContainers.size, i18n.locale),
            })}
          </button>
          <button
            type="button"
            class="secondary"
            disabled={recording}
            onclick={onBack}
          >
            {i18n.m.common.cancel}
          </button>
        {:else}
          <button
            type="button"
            class="secondary"
            aria-pressed={choosing}
            disabled={!loader.loaded || recording}
            onclick={() => {
              choosing = !choosing;
              chosen = {};
              notice = "";
              lastBulkRecorded = [];
            }}
          >
            {choosing
              ? i18n.m.tray.production.stopChoosing
              : i18n.m.tray.production.chooseSeveral}
          </button>
          {#if choosing}
            <button
              type="button"
              class="secondary"
              disabled={!loader.loaded || recording}
              onclick={chooseShown}
            >
              {i18n.t(i18n.m.tray.production.chooseAllShown, {
                count: formatNumber(shownContainers.size, i18n.locale),
              })}
            </button>
          {/if}
        {/if}
      {/if}
    {/snippet}
  </PageHeader>

  {#if !treatmentMode}
    <HubNav page="production" />
  {/if}
  {#if loader.loading}
    <Loading text={i18n.m.tray.production.loadingTrays} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if unavailablePlace}
      <p role="status">{i18n.m.tray.production.unavailablePlace}</p>
    {/if}
    {#if notice}
      <div class="card done row" role="status">
        <span class="grow">{notice}</span>
        {#if lastBulkRecorded.length > 0}
          <button
            type="button"
            class="secondary"
            disabled={undoingBulk}
            onclick={() => void undoBulk()}
          >
            <Undo2 size={16} aria-hidden="true" />
            {i18n.plural(
              i18n.m.tray.production.undoBulkButton,
              lastBulkRecorded.length,
            )}
          </button>
        {/if}
      </div>
    {/if}
    {#if treatmentMode}
      <p class="muted">{i18n.m.tray.production.treatmentHint}</p>
      {#if rows.length > 0}
        <section
          class="card treatment-quick-pick"
          aria-label={i18n.m.tray.production.treatmentHeading}
        >
          <div class="treatment-scan-col stack tight">
            {#if camera}
              <Camera
                continuous
                onScan={(code) => scanForTreatment(code)}
                onCancel={() => (camera = false)}
              />
            {:else}
              <ScanInput
                bind:value={scanCode}
                inputId="treatment-scan-input"
                label={i18n.m.tray.production.treatmentScanLabel}
                placeholder={i18n.m.tray.production.treatmentScanPlaceholder}
                touchPlaceholder="C000012"
                submitLabel={i18n.m.tray.production.treatmentScanAdd}
                {cameraAvailable}
                cameraTooltip={helpCopy.home.camera}
                busy={recording}
                submitDisabled={!scanCode.trim()}
                onSubmit={(code) => scanForTreatment(code)}
                onCamera={() => (camera = true)}
              />
            {/if}
            {#if scanProblem}
              <p class="problem" role="alert">{scanProblem}</p>
            {:else if scanStatus}
              <p class="muted" role="status">{scanStatus}</p>
            {/if}
          </div>

          {#if treatmentPlaces.length > 0}
            <div class="treatment-places-col stack tight">
              <span class="field-caption">
                {i18n.m.tray.production.treatmentByPlaceHeading}
              </span>
              <div class="choice-row treatment-place-choices">
                {#each visibleTreatmentPlaces as entry (entry.id)}
                  <button
                    type="button"
                    class="secondary"
                    disabled={recording}
                    aria-pressed={isPlaceFullyChosen(entry.trays)}
                    onclick={() => toggleTreatmentPlace(entry)}
                  >
                    {i18n.t(i18n.m.tray.production.treatmentPlaceChip, {
                      place: entry.label,
                      count: formatNumber(entry.trays.length, i18n.locale),
                    })}
                  </button>
                {/each}
              </div>
              {#if treatmentPlaces.length > 8}
                <div>
                  <button
                    type="button"
                    class="link-button"
                    onclick={() =>
                      (showAllTreatmentPlaces = !showAllTreatmentPlaces)}
                  >
                    {showAllTreatmentPlaces
                      ? i18n.m.tray.production.treatmentShowFewerPlaces
                      : i18n.t(i18n.m.tray.production.treatmentShowAllPlaces, {
                          count: formatNumber(
                            treatmentPlaces.length,
                            i18n.locale,
                          ),
                        })}
                  </button>
                </div>
              {/if}
            </div>
          {/if}
        </section>
      {/if}
    {:else if choosing}
      <p class="muted">{i18n.m.tray.production.choosingHint}</p>
    {/if}

    <ListToolbar
      bind:query={text}
      bind:filtersOpen
      bind:sortValue={sortBy}
      searchLabel={i18n.m.tray.production.findTrayLabel}
      searchPlaceholder={i18n.m.tray.production.findTrayPlaceholder}
      {activeFilterCount}
      {sortOptions}
      sortLabel={i18n.m.tray.production.orderTraysLabel}
      controlsId="trays-filters-panel"
    >
      {#snippet filters()}
        <div class="trays-filters stack">
          <div class="trays-select-row">
            <label>
              <span class="tray-filter-label">
                {i18n.m.tray.production.columns.place}
              </span>
              <select
                disabled={recording}
                bind:value={() => placeId, choosePlace}
              >
                <option value="">{i18n.m.tray.production.allPlaces}</option>
                {#each placeChoices as choice (choice.id)}
                  <option value={choice.id}>{choice.label}</option>
                {/each}
              </select>
            </label>
            <label>
              <span class="tray-filter-label">
                {i18n.m.tray.production.columns.supplier}
              </span>
              <select bind:value={supplier}>
                <option value="">{i18n.m.tray.production.allSuppliers}</option>
                {#each suppliers as name (name)}<option value={name}>
                    {name}
                  </option>{/each}
              </select>
            </label>
            <label>
              <span class="tray-filter-label">
                {i18n.m.tray.production.columns.purpose}
              </span>
              <select bind:value={purpose}>
                <option value="">{i18n.m.tray.production.allPurposes}</option>
                {#each batchPurposeOptions as option (option.value)}
                  <option value={option.value}>{option.shortLabel}</option>
                {/each}
              </select>
            </label>
          </div>

          <div
            class="chips trays-stage-chips"
            role="group"
            aria-label={i18n.m.tray.production.stageGroupAria}
          >
            <button
              aria-pressed={stage === null}
              onclick={() => (stage = null)}
            >
              {i18n.m.tray.production.allStages}
              <span class="chip-count">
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
        </div>
      {/snippet}
    </ListToolbar>

    {#if loaded && shown.length === 0 && !problem}
      <p class="note-empty muted">
        {rows.length === 0
          ? i18n.m.tray.production.emptyNothingGrowing
          : i18n.m.tray.production.emptyNoMatch}
      </p>
    {/if}

    {#if shown.length > 0}
      <div class="wide-only production-table">
        <DataTable
          rows={shown}
          {columns}
          key={(row) => `${row.containerId}/${row.batchId}`}
          caption={i18n.m.tray.production.tableCaption}
          onSelect={tap}
          chosen={choosing ? (row) => !!chosen[row.containerId] : undefined}
          choosingDisabled={recording}
          limit={shownLimit}
        />
      </div>
    {/if}

    <div class="narrow-only">
      <div class="card-grid">
        {#each visibleShown as row (`${row.containerId}/${row.batchId}`)}
          <button
            class="plant-card production-row"
            class:chosen={!!chosen[row.containerId]}
            aria-pressed={choosing ? !!chosen[row.containerId] : undefined}
            disabled={recording}
            onclick={() => tap(row)}
          >
            {#if choosing}
              <span class="choose-mark" aria-hidden="true">
                {#if chosen[row.containerId]}<Check size={18} />{/if}
              </span>
            {/if}
            <PlantThumb
              url={row.hasPhoto ? plantThumbUrl(row.plantId) : null}
            />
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

    <ShowMore
      shown={visibleShown.length}
      total={shown.length}
      noun={i18n.m.tray.production.traysNoun}
      onMore={() => (shownLimit += pageSize)}
      onAll={() => (shownLimit = shown.length)}
    />

    {#if choosing && chosenTrays.length > 0}
      <ManyTrays
        trays={chosenTrays}
        {startWith}
        suggestedAreas={suggestedTreatmentAreas}
        bind:busy={recording}
        onDone={finished}
        {onLabels}
        onClear={() => {
          chosen = {};
          scanStatus = "";
          scanProblem = "";
        }}
        onKeepOnly={(ids) => {
          chosen = Object.fromEntries(
            Object.entries(chosen).filter(([id]) => ids.includes(id)),
          );
          void load();
        }}
      />
    {/if}
  {/if}
</main>

<style>
  .treatment-quick-pick {
    display: grid;
    gap: 1rem;
  }

  .treatment-scan-col p {
    margin: 0;
  }

  .treatment-place-choices {
    margin-top: 0;
  }

  .treatment-place-choices button[aria-pressed="true"] {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 14%, var(--surface));
    color: var(--primary);
  }

  @media (min-width: 900px) {
    .treatment-quick-pick {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
      align-items: start;
      gap: 1.25rem;
    }
  }

  .trays-filters {
    width: 100%;
    gap: 0.55rem;
  }

  .trays-select-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: 0.5rem;
    width: 100%;
  }

  @media (min-width: 900px) {
    .trays-filters {
      display: contents;
    }

    .trays-select-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      width: auto;
      flex: 1 1 auto;
    }

    .trays-select-row label {
      position: relative;
      flex: 0 1 11.5rem;
      min-width: 8.5rem;
      margin: 0;
    }

    .trays-select-row select {
      min-height: var(--target);
    }

    .tray-filter-label {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: 0;
      border: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .trays-stage-chips {
      flex: 1 0 100%;
    }
  }
</style>
