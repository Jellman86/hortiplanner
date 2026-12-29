<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import Archive from "@lucide/svelte/icons/archive";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
  import FolderInput from "@lucide/svelte/icons/folder-input";
  import Move from "@lucide/svelte/icons/move";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import Shapes from "@lucide/svelte/icons/shapes";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import PlaceList from "../manage/PlaceList.svelte";
  import PlaceMiniMap from "../manage/PlaceMiniMap.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import PrintButton from "../PrintButton.svelte";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { stopUsing } from "../../lib/archive";
  import { cataloguePhotoUrl } from "../../lib/photo";
  import {
    containersFigure,
    containersWords,
    cropsIn,
    formatCount,
    growingTotals,
    rowsByPlace,
    rowsIn,
  } from "../../lib/placeTotals";
  import {
    kindLabel,
    seedOnly,
    mayContain,
    placeKinds,
    possibleParents,
    byContainer,
    trayPlaces,
    withEverythingInside,
    type Place,
    type AddedPlace,
  } from "../../lib/places";
  import { useScreenWork } from "../../lib/screenWork";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import {
    rememberPlaces,
    rememberProduction,
    rememberedPlaces,
    rememberedProduction,
  } from "../../lib/offline";
  import { attempt, type Schemas } from "../../lib/types";
  import { isRecorded, undoProblem, work } from "../../lib/work";
  import AddPlaces from "../manage/AddPlaces.svelte";
  import EntryPhotos from "../manage/EntryPhotos.svelte";
  import { formatSeedRemaining, type SeedStockItem } from "../../lib/seedStock";
  import { seedThumb } from "../../lib/seedDisplay";
  import PlantThumb from "./PlantThumb.svelte";
  import CropCard from "./CropCard.svelte";
  import InsidePlaceCard from "./InsidePlaceCard.svelte";
  import Loading from "./Loading.svelte";
  import StageTotals from "./StageTotals.svelte";
  import {
    aboutPhoto,
    aboutPlace,
    type AskAbout,
  } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { i18n } from "../../lib/i18n";

  let {
    placeId,
    said,
    onCheckHealth,
    canManage = false,
    backLabel = i18n.m.common.back,
    onBack,
    onOpenTray,
    onOpenPlace,
    onOpenPlant,
    onMoveTraysHere,
    onSeeInProduction,
    onSeeSeed,
    onDrawOnMap,
    onAsk,
  }: {
    placeId: string;
    said?: string;
    onCheckHealth: (placeId: string) => void;
    /** Asks Ask Hortiplanner about this place or one of its photos, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    canManage?: boolean;
    backLabel?: string;
    /** Opens the map to draw a place, when the places map is on. */
    onDrawOnMap?: (place: AddedPlace) => void;
    onBack: () => void;
    onOpenTray: (label: string) => void;
    onOpenPlace: (id: string) => void;
    onOpenPlant: (plantId: string) => void;
    onMoveTraysHere: (id: string) => void;
    /** Opens Production showing only the crops in this place and the places inside it. */
    onSeeSeed: (placeId: string, seedStockId?: string) => void;
    onSeeInProduction: (placeId: string, placeName?: string) => void;
  } = $props();

  type Row = Schemas["ProductionRow"];

  let places = $state<Place[]>([]);
  let rows = $state<Row[]>([]);
  let loaded = $state(false);
  let fromDevice = $state(false);
  let problem = $state("");
  let message = $state("");
  let busy = $state(false);
  let task = $state<"move" | "moveAll" | "rename" | "kind" | "add" | null>(
    null,
  );
  let newKind = $state<Schemas["LocationKind"]>("Bench");
  let newName = $state("");
  let newParent = $state("");
  let destination = $state("");
  let seed = $state<SeedStockItem[] | null>(null);
  let renameInput = $state<HTMLInputElement | null>(null);
  let managePanel = $state<HTMLElement | null>(null);
  let problemBanner = $state<HTMLParagraphElement | null>(null);
  const place = $derived(places.find((item) => item.id === placeId));

  // The place and the places it sits in, each one tap away.
  crumbs(() => {
    const path: Place[] = [];
    let at = place;

    while (at && path.length < 20) {
      path.unshift(at);
      const parentId = at.parentId;
      at = parentId ? places.find((item) => item.id === parentId) : undefined;
    }

    return path.map((item) => ({
      label: item.name,
      go: item.id === placeId ? undefined : () => onOpenPlace(item.id),
    }));
  });
  const inside = $derived(
    places
      .filter((item) => item.parentId === placeId && !item.archived)
      .sort((a, b) => a.name.localeCompare(b.name, "en-GB", { numeric: true })),
  );
  const here = $derived(withEverythingInside(placeId, places));
  const placesById = $derived(new Map(places.map((item) => [item.id, item])));
  const growing = $derived(rowsIn(placeId, places, rows));
  const trays = $derived(byContainer(growing));
  const totals = $derived(growingTotals(growing));
  const containerFigure = $derived(containersFigure(growing));
  const crops = $derived(cropsIn(growing));
  // A busy place shows its biggest crops and places first; the rest wait behind a button, or in Production.
  const fewestCrops = 4;
  const fewestInside = 6;
  let allCrops = $state(false);
  let allInside = $state(false);
  const shownCrops = $derived(allCrops ? crops : crops.slice(0, fewestCrops));
  const shownInside = $derived(
    allInside ? inside : inside.slice(0, fewestInside),
  );
  const growingInside = $derived(rowsByPlace(places, rows));
  const photoId = $derived(place?.photoIds.at(-1));
  const destinations = $derived(
    trayPlaces(places).filter((option) => !here.has(option.id)),
  );

  const setProblem = (text: string) => {
    problem = text;
    if (text) {
      void tick().then(() =>
        problemBanner?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
      );
    }
  };

  async function toggleRename() {
    if (task === "rename") {
      task = null;
      problem = "";
      return;
    }

    problem = "";
    newName = place?.name ?? "";
    task = "rename";
    await tick();
    renameInput?.focus();
    renameInput?.select();
  }

  async function toggleManageTask(next: "move" | "kind" | "add") {
    if (task === next) {
      task = null;
      return;
    }

    problem = "";
    if (next === "move") {
      newParent = place?.parentId ?? "";
    } else if (next === "kind") {
      newKind = place?.kind ?? "Bench";
      newParent = place?.parentId ?? "";
    }
    task = next;
    await tick();
    managePanel?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    managePanel
      ?.querySelector<HTMLElement>("input, select, textarea")
      ?.focus({ preventScroll: true });
  }

  async function load() {
    let offlineFallback = false;

    try {
      const [locations, production] = await Promise.all([
        withTimeout(lookupTimeoutMs, (signal) =>
          api.GET("/api/locations", { signal }),
        ),
        withTimeout(lookupTimeoutMs, (signal) =>
          api.GET("/api/production", { signal }),
        ),
      ]);

      if (locations.response.ok && locations.data) {
        places = locations.data;
        rememberPlaces(locations.data);
      } else {
        places = rememberedPlaces();
        offlineFallback = true;
      }

      if (production.response.ok && production.data) {
        rows = production.data;
        rememberProduction(production.data);
      } else {
        rows = rememberedProduction();
        offlineFallback = true;
      }
    } catch {
      places = rememberedPlaces();
      rows = rememberedProduction();
      offlineFallback = true;
    }

    fromDevice = offlineFallback;
    loaded = true;

    if (place && seedOnly(place.kind)) {
      if (offlineFallback) {
        seed = null;
        return;
      }

      try {
        const { data, response } = await api.GET("/api/seed-stock", {
          params: { query: { locationId: placeId } },
        });
        seed =
          response.ok && data
            ? data.filter((item) => here.has(item.locationId ?? ""))
            : null;
        if (!response.ok || !seed)
          problem = i18n.m.places.placeView.theSeedHereCouldntBeLoaded;
      } catch {
        seed = null;
        fromDevice = true;
      }
    }
  }

  onMount(() => void attempt(load, setProblem));

  const rename = (event: SubmitEvent) => {
    event.preventDefault();
    if (busy || !place) {
      return;
    }

    const trimmed = newName.trim();
    if (!trimmed) {
      setProblem(i18n.m.places.placeView.pleaseEnterANameForThis);
      return;
    }

    return attempt(async () => {
      busy = true;
      try {
        const { response } = await api.PUT("/api/locations/{id}", {
          params: { path: { id: placeId } },
          body: { name: trimmed },
        });
        if (response.ok) {
          problem = "";
          task = null;
          lastMove = [];
          await load();
          message = i18n.t(i18n.m.places.placeView.renamedTo, { trimmed });
        } else {
          setProblem(
            response.status === 409
              ? i18n.m.places.addPlaces.theresAlreadyAPlaceWithThat
              : response.status === 403
                ? i18n.m.places.placeView.onlyTheNurseryOwnerCanRename
                : response.status === 400
                  ? i18n.m.places.placeView.pleaseEnterANameForThis
                  : i18n.m.places.placeView.thePlaceCouldntBeRenamedPlease,
          );
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  const moveInto = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      const { response } = await api.PUT("/api/locations/{id}/parent", {
        params: { path: { id: placeId } },
        body: { parentId: newParent },
      });
      setProblem(
        response.ok
          ? ""
          : response.status === 409
            ? i18n.m.places.addPlaces.theresAlreadyAPlaceWithThat
            : i18n.m.places.placeView.itCantGoThere,
      );
      task = response.ok ? null : task;
      await load();
    }, setProblem);
  };

  let lastMove = $state<
    { eventId: string; containerId: string; labelCode: string }[]
  >([]);
  const screenWork = useScreenWork();

  /** Moves every tray here, and in the places inside, to one other place, saying what didn't move. */
  async function moveEverything() {
    const target = destinations.find((option) => option.id === destination);

    if (
      !target ||
      !confirm(
        i18n.t(i18n.m.places.placeView.moveFromHereTo, {
          growing: containersWords(growing),
          target: target.label,
        }),
      )
    ) {
      return;
    }

    busy = true;
    const done: { eventId: string; containerId: string; labelCode: string }[] =
      [];
    const failedLabels: string[] = [];

    for (const lines of trays) {
      const outcome = await screenWork.record(
        work.move(lines[0].containerId, { locationId: target.id }),
        i18n.t(i18n.m.places.placeView.movedTo, {
          labelCode: lines[0].labelCode,
          target: target.label,
        }),
      );

      if (isRecorded(outcome)) {
        done.push({
          eventId: outcome.eventId,
          containerId: lines[0].containerId,
          labelCode: lines[0].labelCode,
        });
      } else {
        failedLabels.push(lines[0].labelCode);
      }
    }

    busy = false;
    if (!screenWork.isOpen()) {
      return;
    }
    task = null;
    lastMove = done;
    message = i18n.t(i18n.m.places.placeView.movedTo2, {
      count: done.length,
      target: target.label,
    });
    problem =
      failedLabels.length > 0
        ? i18n.t(i18n.m.places.placeView.theseDidntMove, {
            failedLabels: failedLabels.join(", "),
          })
        : "";
    await load();
  }

  async function undoMove() {
    busy = true;
    const remaining: {
      eventId: string;
      containerId: string;
      labelCode: string;
    }[] = [];
    let undoneCount = 0;
    let anyQueued = false;
    let firstReason = "";

    for (const entry of lastMove) {
      const outcome = await screenWork.undo(
        entry.eventId,
        i18n.t(i18n.m.places.placeView.undoMoving, {
          labelCode: entry.labelCode,
        }),
        entry.containerId,
      );
      if (isRecorded(outcome)) {
        undoneCount += 1;
        if (outcome.kind === "queued") {
          anyQueued = true;
        }
      } else {
        remaining.push(entry);
        if (!firstReason) {
          firstReason = undoProblem(outcome);
        }
      }
    }

    busy = false;
    if (!screenWork.isOpen()) {
      return;
    }
    lastMove = remaining;
    if (remaining.length === 0) {
      message = anyQueued
        ? i18n.t(i18n.m.places.placeView.undoSavedOnThisDeviceFor, {
            undoneCount,
          })
        : i18n.t(i18n.m.places.placeView.undoneMovedBack, { undoneCount });
      problem = "";
    } else {
      const notUndone = remaining.map((entry) => entry.labelCode).join(", ");
      message =
        undoneCount > 0
          ? anyQueued
            ? i18n.plural(
                i18n.m.places.placeView.undoSavedOnThisDeviceFor2,
                undoneCount,
              )
            : i18n.plural(i18n.m.places.placeView.undoneForTrays, undoneCount)
          : "";
      setProblem(
        i18n.t(i18n.m.places.placeView.couldntUndoMoving, {
          notUndone,
          firstReason,
        }),
      );
    }
    await load();
  }

  // A site stands on its own, so anything that isn't one needs a place to sit in when it has none yet.
  const needsParent = $derived(
    !!place && newKind !== "Site" && !place.parentId,
  );

  const parents = $derived(
    possibleParents(placeId, places).filter((p) =>
      mayContain(p.kind, task === "kind" ? newKind : (place?.kind ?? "Site")),
    ),
  );
  const parent = $derived(places.find((p) => p.id === place?.parentId));
  const kinds = $derived(
    placeKinds.filter(
      (k) => !parent || k.kind === "Site" || mayContain(parent.kind, k.kind),
    ),
  );

  // Plant passports count time under cover in a greenhouse, polytunnel or cold frame.
  // A place is under cover if it, or any place it sits inside, is one of these. So the change can affect places
  // inside this one too, through what they inherit.
  const covered = ["Greenhouse", "Polytunnel", "ColdFrame"];

  function underCover(
    id: string,
    changed: { id: string; kind: string; parentId: string | null } | null,
  ): boolean {
    let current: string | null = id;

    for (let depth = 0; current && depth < 12; depth++) {
      const at = places.find((item) => item.id === current);

      if (!at) {
        return false;
      }

      const kind = changed?.id === at.id ? changed.kind : at.kind;

      if (covered.includes(kind)) {
        return true;
      }

      current = changed?.id === at.id ? changed.parentId : at.parentId;
    }

    return false;
  }

  const coverChanges = $derived.by(() => {
    if (!place) {
      return false;
    }

    const proposed = {
      id: place.id,
      kind: newKind,
      parentId:
        newKind === "Site"
          ? null
          : needsParent
            ? newParent || null
            : place.parentId,
    };

    return [...withEverythingInside(place.id, places)].some(
      (id) => underCover(id, null) !== underCover(id, proposed),
    );
  });

  const changeKind = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      const { response, error } = await api.PUT("/api/locations/{id}/kind", {
        params: { path: { id: placeId } },
        body: { kind: newKind, parentId: needsParent ? newParent : null },
      });
      const reasons: Record<string, string> = {
        HasTrays: i18n.m.places.placeView.moveTheTraysOutFirstThey,
        HasSeedBoxes: i18n.m.places.placeView.moveTheSeedBoxesToAnother,
        HasOtherPlaces: i18n.m.places.placeView.onlySeedBoxesCanGoInside,
        HasSensors: i18n.m.places.placeView.moveTheSensorsOutOfThis,
        HasMotherPlants: i18n.m.places.placeView.moveTheMotherPlantsOutOf,
        HasJobs: i18n.m.places.placeView.moveTheRepeatingJobsToAnother,
        BoxNeedsSeedStore: i18n.m.places.placeView.chooseASeedStoreOrAnother,
        OnlySeedBoxes: i18n.m.places.placeView.onlySeedBoxesCanGoIn,
      };
      setProblem(
        response.ok
          ? ""
          : error?.problem && reasons[error.problem]
            ? reasons[error.problem]
            : response.status === 409
              ? i18n.m.places.addPlaces.theresAlreadyAPlaceWithThat
              : response.status === 400
                ? i18n.m.places.placeView.itCantGoThere
                : i18n.m.places.placeView.thatDidntSavePleaseTryAgain,
      );
      task = response.ok ? null : task;
      await load();
    }, setProblem);
  };

  const whyKept: Record<string, string> = {
    get HasPlaces() {
      return i18n.m.places.placeView.itHasPlacesInsideItPerhaps;
    },
    get HasWork() {
      return i18n.m.places.placeView.workHasBeenRecordedThereSo;
    },
    get HasSensors() {
      return i18n.m.places.placeView.aSensorIsOrWasThere;
    },
    get HasRecords() {
      return i18n.m.places.placeView.motherPlantsOrJobsReferTo;
    },
    get JustUsed() {
      return i18n.m.places.placeView.somethingHasJustBeenRecordedThere;
    },
  };

  // Only offered for a place that looks unused; the server still has the last word.
  const mightDelete = $derived(
    !!place && !place.lastUsedAt && inside.length === 0 && trays.length === 0,
  );

  const remove = () =>
    attempt(async () => {
      if (
        !place ||
        !confirm(
          i18n.t(i18n.m.places.placeView.deleteForGoodThisCantBe, {
            name: place.name,
          }),
        )
      ) {
        return;
      }

      const { response, error } = await api.DELETE("/api/locations/{id}", {
        params: { path: { id: place.id } },
      });

      if (response.ok) {
        onBack();
      } else {
        setProblem(
          whyKept[error?.problem ?? ""] ??
            i18n.m.places.placeView.itCouldntBeDeletedPleaseTry,
        );
      }
    }, setProblem);

  const retire = () =>
    attempt(async () => {
      if (!place) {
        return;
      }

      const outcome = await stopUsing("locations", place.id, place.name);

      if (outcome.status === "cancelled") {
        return;
      }

      if (outcome.status === "refused") {
        setProblem(outcome.reason);
      } else {
        onBack();
      }
    }, setProblem);
  const subject = $derived(place ? aboutPlace(place.id, place.name) : null);
  describePage(() => ({ page: place?.name, about: subject, showing: null }));
</script>

<main class="page-wide">
  <div class="detail-top">
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      {backLabel}
    </button>
  </div>
  {#if !loaded}
    <Loading text={i18n.m.places.placeView.openingThisPlace} />
  {:else if !place}
    <p class="problem" role="alert">
      {fromDevice
        ? i18n.m.places.placeView.theresNoConnectionAndThisPlace
        : i18n.m.places.placeView.thatPlaceCouldntBeFound}
    </p>
  {:else}
    <header class="place-title">
      {#if photoId}
        <img
          class="plant-thumb"
          src={cataloguePhotoUrl(photoId, "Small")}
          alt=""
          decoding="async"
        />
      {/if}
      <div class="plant-title">
        <h1>{place.name}</h1>
        <p class="muted">
          {place.path !== place.name
            ? i18n.t(i18n.m.places.placeView.in, {
                kind: kindLabel(place.kind),
                path: place.path.slice(0, place.path.lastIndexOf(",")),
              })
            : `${kindLabel(place.kind)}`} · {place.labelCode}
        </p>
      </div>
      {#if canManage}
        <button
          type="button"
          class="secondary place-rename-trigger"
          aria-expanded={task === "rename"}
          onclick={toggleRename}
        >
          <Pencil size={16} aria-hidden="true" />
          {i18n.m.places.placeView.rename}
        </button>
      {/if}
    </header>

    {#if fromDevice}
      <p class="muted" role="status">
        {i18n.m.places.placeView.showingWhatWasLastSavedOn}
      </p>
    {/if}
    {#if problem}
      <p class="problem" role="alert" bind:this={problemBanner}>{problem}</p>
    {/if}
    {#if canManage && task === "rename"}
      <form class="card stack place-rename-form" onsubmit={rename}>
        <label>
          {i18n.m.places.placeView.name}
          <input
            bind:this={renameInput}
            bind:value={newName}
            required
            disabled={busy}
            onkeydown={(event) => {
              if (event.key === "Escape") {
                task = null;
                problem = "";
              }
            }}
          />
        </label>
        <div class="row">
          <button
            type="submit"
            disabled={busy || !newName.trim() || newName.trim() === place.name}
          >
            {busy ? i18n.m.common.saving : i18n.m.common.save}
          </button>
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={() => {
              task = null;
              problem = "";
            }}
          >
            {i18n.m.common.cancel}
          </button>
        </div>
      </form>
    {/if}
    {#if message || said}
      <div class="card done" role="status">
        <strong class="done-heading">{message || said}</strong>
        {#if lastMove.length > 0}
          <button class="secondary" disabled={busy} onclick={undoMove}>
            {i18n.m.places.placeView.undoThisMove}
          </button>
        {/if}
      </div>
    {/if}

    <!-- On a phone: how much is growing, what you do here, what's growing and what's inside, then the map and photos,
         then changing the place. On a desk the actions, map, photos and changes sit beside what's here. -->
    <div class="place-page">
      {#if trays.length > 0}
        <section
          class="card place-summary"
          aria-label={i18n.m.places.placeView.whatsGrowingHereIncludingInThe}
        >
          <dl class="place-figures">
            <div>
              <dt>
                {i18n.plural(i18n.m.places.placeView.plants, totals.plants)}
              </dt>
              <dd>{formatCount(totals.plants)}</dd>
            </div>
            <div>
              <dt>{containerFigure.label}</dt>
              <dd>{formatCount(containerFigure.count)}</dd>
            </div>
            <div>
              <dt>
                {i18n.plural(i18n.m.places.placeView.crops, totals.crops)}
              </dt>
              <dd>{formatCount(totals.crops)}</dd>
            </div>
            <div>
              <dt>
                {i18n.plural(
                  i18n.m.places.placeView.placesInside,
                  inside.length,
                )}
              </dt>
              <dd>{formatCount(inside.length)}</dd>
            </div>
          </dl>
          <StageTotals
            rows={growing}
            label={i18n.m.places.placeView.plantsAtEachStage}
          />
          {#if totals.uncounted > 0}
            <p class="muted place-uncounted">
              {i18n.plural(
                i18n.m.places.placeView.traysHaventBeenCountedYetSo,
                totals.uncounted,
              )}
            </p>
          {/if}
        </section>
      {/if}
      <div class="stack fill place-page-actions">
        {#if trays.length > 0}
          <div class="place-buttons">
            {#if place.kind !== "Site"}
              <button onclick={() => onMoveTraysHere(placeId)}>
                <Move size={16} aria-hidden="true" />
                {i18n.m.places.placeView.moveTraysHere}
              </button>
            {/if}
            {#if isOn("Passports")}
              <button class="secondary" onclick={() => onCheckHealth(placeId)}>
                <ClipboardCheck size={16} aria-hidden="true" />
                {i18n.m.places.placeView.checkPlantHealthHere}
              </button>
            {/if}
            <button
              class="secondary"
              aria-expanded={task === "moveAll"}
              onclick={() => (task = task === "moveAll" ? null : "moveAll")}
            >
              <FolderInput size={16} aria-hidden="true" />
              {i18n.m.places.placeView.moveEverything}
            </button>
          </div>
        {/if}
        {#if task === "moveAll"}
          <div class="card stack">
            <label>
              {i18n.plural(i18n.m.places.placeView.moveAllTo, trays.length, {
                growing: containersWords(growing),
              })}
              <select bind:value={destination}>
                <option value="">{i18n.m.places.placeView.choose}</option>
                {#each destinations as option (option.id)}
                  <option value={option.id}>{option.label}</option>
                {/each}
              </select>
            </label>
            <button disabled={busy || !destination} onclick={moveEverything}>
              {i18n.plural(i18n.m.places.placeView.moveThem, trays.length)}
            </button>
          </div>
        {/if}
        <PrintButton
          href="/api/labels/places/{place.id}"
          label={i18n.m.places.placeView.printPlaceLabel}
        />
        <AskAboutButton about={subject!} {onAsk} />
      </div>
      <div class="place-page-main">
        {#if inside.length > 0}
          <section class="stack tight" aria-labelledby="place-inside">
            <h2 id="place-inside" class="form-heading">
              {i18n.plural(
                i18n.m.places.placeView.placesInside2,
                inside.length,
              )}
            </h2>
            <PlaceList
              {places}
              entries={shownInside.map((place) => ({ place }))}
              canManage={canManage && !fromDevice}
              onMoved={load}
              cards
            >
              {#snippet children(child)}
                <InsidePlaceCard
                  place={child}
                  rows={growingInside.get(child.id) ?? []}
                  onOpen={() => onOpenPlace(child.id)}
                />
              {/snippet}
            </PlaceList>
            {#if inside.length > fewestInside}
              <button
                class="secondary place-show-more"
                aria-expanded={allInside}
                onclick={() => (allInside = !allInside)}
              >
                {allInside
                  ? i18n.m.places.placeView.showFewerPlaces
                  : i18n.t(i18n.m.places.placeView.showAllPlaces, {
                      count: formatCount(inside.length),
                    })}
              </button>
            {/if}
          </section>
        {/if}

        {#if seedOnly(place.kind)}
          <section class="stack" aria-labelledby="seed-here">
            <div class="section-head">
              <h2 id="seed-here">{i18n.m.places.placeView.seedKeptHere}</h2>
              <button class="secondary" onclick={() => onSeeSeed(placeId)}>
                {i18n.m.places.placeView.openInSeedStore}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
            {#if seed}
              {#each seed as item (item.id)}
                <button
                  class="plant-card"
                  onclick={() => onSeeSeed(placeId, item.id)}
                >
                  <PlantThumb url={seedThumb(item)} />
                  <span class="plant-names">
                    <strong>{item.plantName ?? item.description}</strong>
                    <span>{item.locationPath ?? item.locationName}</span>
                    <span>
                      {formatSeedRemaining(
                        item.remainingAmount,
                        item.unit,
                        item.remainingUncertain,
                      )}
                    </span>
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              {:else}<p class="muted">
                  {i18n.m.places.placeView.thereIsNoSeedInStock}
                </p>{/each}
            {:else if fromDevice}
              <p class="muted">
                {i18n.m.places.placeView.seedStoreNeedsAConnectionTo}
              </p>
            {:else if !problem}<Loading
                text={i18n.m.places.placeView.lookingForSeedHere}
              />{/if}
          </section>
        {:else}
          <section class="stack" aria-labelledby="place-whats-here">
            <div class="section-head">
              <h2 id="place-whats-here">{i18n.m.places.placeView.whatsHere}</h2>
              {#if trays.length > 0}
                <button
                  class="secondary"
                  onclick={() => onSeeInProduction(placeId, place?.name)}
                >
                  {i18n.m.places.placeView.openInProduction}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              {/if}
            </div>
            {#if crops.length > 0}
              <div class="crop-grid">
                {#each shownCrops as crop (crop.plantId)}
                  <CropCard
                    {crop}
                    here={place}
                    places={placesById}
                    {onOpenPlant}
                    {onOpenTray}
                  />
                {/each}
              </div>
              {#if crops.length > fewestCrops}
                <div class="crops-more">
                  <p class="muted">
                    {allCrops
                      ? i18n.t(i18n.m.places.placeView.showingAllCrops, {
                          count: formatCount(crops.length),
                        })
                      : i18n.t(i18n.m.places.placeView.showingOfCrops, {
                          fewestCrops,
                          count: formatCount(crops.length),
                        })}
                  </p>
                  <button
                    class="secondary"
                    aria-expanded={allCrops}
                    onclick={() => (allCrops = !allCrops)}
                  >
                    {allCrops
                      ? i18n.m.places.placeView.showFewer
                      : i18n.m.places.placeView.showAllHere}
                  </button>
                </div>
              {/if}
            {:else}
              <div class="note-empty place-empty">
                <p class="muted">
                  {i18n.m.places.placeView.nothingIsGrowingHereAtThe}
                </p>
                {#if place.kind !== "Site"}
                  <button onclick={() => onMoveTraysHere(placeId)}>
                    <Move size={18} aria-hidden="true" />
                    {i18n.m.places.placeView.moveTraysHere}
                  </button>
                {/if}
              </div>
            {/if}
          </section>
        {/if}
      </div>

      <div class="place-page-media">
        {#if canManage && place.kind !== "SeedBox" && isOn("PlacesMap")}
          {#key place.id}
            <PlaceMiniMap
              {place}
              {places}
              onDraw={onDrawOnMap
                ? () =>
                    onDrawOnMap({
                      id: place!.id,
                      name: place!.name,
                      kind: place!.kind,
                      parentId: place!.parentId ?? null,
                    })
                : undefined}
            />
          {/key}
        {/if}
        <section
          class="stack tight"
          aria-label={i18n.m.places.placeView.photos}
        >
          {#if place.photoIds.length > 0}
            <h2 class="form-heading">{i18n.m.places.placeView.photos}</h2>
          {/if}
          <EntryPhotos
            entry="Location"
            id={place.id}
            photoIds={place.photoIds as string[]}
            gallery
            canRemove={canManage}
            onChanged={load}
            onProblem={setProblem}
            askAbout={(photoId) =>
              aboutPhoto(place!.name, {
                placeId: place!.id,
                placePhotoId: photoId,
                photoUrl: `/api/catalogue-photos/${photoId}`,
              })}
            askable={place.askablePhotoIds as string[]}
            {onAsk}
          />
        </section>
      </div>
      {#if canManage}
        <section class="place-page-manage stack">
          <h2 class="form-heading">
            {i18n.m.places.placeView.changeThisPlace}
          </h2>
          <div class="place-buttons">
            {#if place.kind !== "Site"}
              <button
                type="button"
                class="secondary"
                aria-expanded={task === "move"}
                onclick={() => toggleManageTask("move")}
              >
                <FolderInput size={16} aria-hidden="true" />
                {i18n.m.places.placeView.moveInto}
              </button>
            {/if}
            <button
              type="button"
              class="secondary"
              aria-expanded={task === "add"}
              onclick={() => toggleManageTask("add")}
            >
              <Plus size={16} aria-hidden="true" />
              {i18n.m.places.placeView.addInside}
            </button>
            <button
              type="button"
              class="secondary"
              aria-expanded={task === "kind"}
              onclick={() => toggleManageTask("kind")}
            >
              <Shapes size={16} aria-hidden="true" />
              {i18n.m.places.placeView.changeType}
            </button>
            <button type="button" class="secondary" onclick={retire}>
              <Archive size={16} aria-hidden="true" />
              {i18n.m.places.placeView.stopUsing}
            </button>
            {#if mightDelete}
              <button
                type="button"
                class="secondary destructive"
                onclick={remove}
              >
                <Trash2 size={16} aria-hidden="true" />
                {i18n.m.common.delete}
              </button>
            {/if}
          </div>
          {#if task === "kind"}
            <form
              class="card stack"
              bind:this={managePanel}
              onsubmit={changeKind}
            >
              <label>
                {i18n.m.places.placeView.type}
                <select bind:value={newKind}>
                  {#each kinds as option (option.kind)}
                    <option value={option.kind}>{option.label}</option>
                  {/each}
                </select>
              </label>
              {#if needsParent && parents.length === 0}
                <p class="muted">
                  {i18n.m.places.placeView.thereIsNowhereSuitableForThis}
                </p>
              {:else if needsParent}
                <label>
                  {i18n.m.places.placeView.putItInside}
                  <select bind:value={newParent} required>
                    <option value="" disabled>
                      {i18n.m.places.placeView.choose}
                    </option>
                    {#each parents as option (option.id)}
                      <option value={option.id}>{option.path}</option>
                    {/each}
                  </select>
                </label>
              {:else if newKind === "Site" && place.parentId}
                <p class="muted">
                  {i18n.m.places.placeView.aSiteStandsOnItsOwn}
                </p>
              {/if}
              <p class="muted">
                {i18n.m.places.placeView.itsLabelNumberStaysTheSame}
              </p>
              {#if coverChanges}
                <p class="muted">
                  {i18n.m.places.placeView.thisChangesWhetherTraysHereOr}
                </p>
              {/if}
              <div class="row">
                <button
                  type="submit"
                  disabled={newKind === place.kind ||
                    (needsParent && !parents.some((p) => p.id === newParent))}
                >
                  {i18n.m.common.save}
                </button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (task = null)}
                >
                  {i18n.m.common.cancel}
                </button>
              </div>
            </form>
          {:else if task === "move"}
            <form
              class="card stack"
              bind:this={managePanel}
              onsubmit={moveInto}
            >
              <label>
                {i18n.m.places.placeView.putItInside}
                <select bind:value={newParent} required>
                  {#each parents as option (option.id)}
                    <option value={option.id}>{option.path}</option>
                  {/each}
                </select>
              </label>
              <div class="row">
                <button type="submit">{i18n.m.places.placeView.moveIt}</button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (task = null)}
                >
                  {i18n.m.common.cancel}
                </button>
              </div>
            </form>
          {:else if task === "add"}
            <div class="card" bind:this={managePanel}>
              <AddPlaces
                {places}
                inside={place.id}
                onAdded={async (added) => {
                  task = null;
                  await load();

                  if (
                    added &&
                    added.kind !== "SeedBox" &&
                    onDrawOnMap &&
                    isOn("PlacesMap")
                  ) {
                    onDrawOnMap(added);
                  }
                }}
              />
            </div>
          {/if}
        </section>
      {/if}
    </div>
  {/if}
</main>
