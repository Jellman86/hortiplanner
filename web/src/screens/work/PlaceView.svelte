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
  import { recordWork } from "../../lib/queue";
  import {
    rememberPlaces,
    rememberProduction,
    rememberedPlaces,
    rememberedProduction,
  } from "../../lib/offline";
  import { attempt, type Schemas } from "../../lib/types";
  import { isRecorded, work } from "../../lib/work";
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

  let {
    placeId,
    said,
    onCheckHealth,
    canManage = false,
    backLabel = "Back",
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
    onSeeInProduction: (placeId: string) => void;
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
        api.GET("/api/locations"),
        api.GET("/api/production"),
      ]);

      if (locations.data) {
        places = locations.data;
        rememberPlaces(locations.data);
      } else {
        places = rememberedPlaces();
        offlineFallback = true;
      }

      if (production.data) {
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
        const { data } = await api.GET("/api/seed-stock", {
          params: { query: { locationId: placeId } },
        });
        seed = data?.filter((item) => here.has(item.locationId ?? "")) ?? null;
        if (!seed)
          problem = "The seed here couldn't be loaded. Please try again.";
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
      setProblem("Please enter a name for this place.");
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
          message = `Renamed to ${trimmed}.`;
        } else {
          setProblem(
            response.status === 409
              ? "There's already a place with that name there."
              : response.status === 403
                ? "Only the nursery owner can rename places."
                : response.status === 400
                  ? "Please enter a name for this place."
                  : "The place couldn't be renamed. Please try again.",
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
            ? "There's already a place with that name there."
            : "It can't go there.",
      );
      task = response.ok ? null : task;
      await load();
    }, setProblem);
  };

  let lastMove = $state<string[]>([]);

  /** Moves every tray here, and in the places inside, to one other place, saying what didn't move. */
  async function moveEverything() {
    const target = destinations.find((option) => option.id === destination);

    if (
      !target ||
      !confirm(`Move ${containersWords(growing)} from here to ${target.label}?`)
    ) {
      return;
    }

    busy = true;
    const done: string[] = [];
    const failedLabels: string[] = [];

    for (const lines of trays) {
      const outcome = await recordWork(
        work.move(lines[0].containerId, { locationId: target.id }),
      );

      if (isRecorded(outcome)) {
        done.push(outcome.eventId);
      } else {
        failedLabels.push(lines[0].labelCode);
      }
    }

    busy = false;
    task = null;
    lastMove = done;
    message = `Moved ${done.length} to ${target.label}.`;
    problem =
      failedLabels.length > 0
        ? `These didn't move: ${failedLabels.join(", ")}.`
        : "";
    await load();
  }

  async function undoMove() {
    busy = true;

    for (const eventId of lastMove) {
      await recordWork(work.undo(eventId));
    }

    busy = false;
    message = `Undone: ${lastMove.length} moved back.`;
    lastMove = [];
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
        HasTrays:
          "Move the trays out first. They can't stand on a site or in seed storage.",
        HasSeedBoxes: "Move the seed boxes to another store first.",
        HasOtherPlaces:
          "Only seed boxes can go inside a seed store or box. Move the other places first.",
        HasSensors: "Move the sensors out of this place first.",
        HasMotherPlants: "Move the mother plants out of this place first.",
        HasJobs: "Move the repeating jobs to another place first.",
        BoxNeedsSeedStore: "Choose a seed store or another seed box.",
        OnlySeedBoxes:
          "Only seed boxes can go in a seed store or another seed box.",
      };
      setProblem(
        response.ok
          ? ""
          : error?.problem && reasons[error.problem]
            ? reasons[error.problem]
            : response.status === 409
              ? "There's already a place with that name there."
              : response.status === 400
                ? "It can't go there."
                : "That didn't save. Please try again.",
      );
      task = response.ok ? null : task;
      await load();
    }, setProblem);
  };

  const whyKept: Record<string, string> = {
    HasPlaces:
      "It has places inside it, perhaps ones no longer used. Delete those first.",
    HasWork:
      "Work has been recorded there, so it's kept for the records. Mark it no longer used instead.",
    HasSensors:
      "A sensor is or was there, so it's kept for its readings. Mark it no longer used instead.",
    HasRecords:
      "Mother plants or jobs refer to it, so it's kept. Mark it no longer used instead.",
    JustUsed: "Something has just been recorded there, so it's kept.",
  };

  // Only offered for a place that looks unused; the server still has the last word.
  const mightDelete = $derived(
    !!place && !place.lastUsedAt && inside.length === 0 && trays.length === 0,
  );

  const remove = () =>
    attempt(async () => {
      if (
        !place ||
        !confirm(`Delete ${place.name} for good? This can't be undone.`)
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
            "It couldn't be deleted. Please try again.",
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
    <Loading text="Opening this place…" />
  {:else if !place}
    <p class="problem" role="alert">
      {fromDevice
        ? "There's no connection, and this place isn't saved on this device."
        : "That place couldn't be found."}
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
          {kindLabel(place.kind)}{place.path !== place.name
            ? ` in ${place.path.slice(0, place.path.lastIndexOf(","))}`
            : ""} · {place.labelCode}
        </p>
      </div>
      {#if canManage}
        <button
          type="button"
          class="secondary place-rename-trigger"
          aria-expanded={task === "rename"}
          onclick={toggleRename}
        >
          <Pencil size={16} aria-hidden="true" /> Rename
        </button>
      {/if}
    </header>

    {#if fromDevice}
      <p class="muted" role="status">
        Showing what was last saved on this device while you have no signal.
      </p>
    {/if}
    {#if problem}
      <p class="problem" role="alert" bind:this={problemBanner}>{problem}</p>
    {/if}
    {#if canManage && task === "rename"}
      <form class="card stack place-rename-form" onsubmit={rename}>
        <label>
          Name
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
            {busy ? "Saving…" : "Save"}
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
            Cancel
          </button>
        </div>
      </form>
    {/if}
    {#if message || said}
      <div class="card done" role="status">
        <strong class="done-heading">{message || said}</strong>
        {#if lastMove.length > 0}
          <button class="secondary" disabled={busy} onclick={undoMove}>
            Undo this move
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
          aria-label="What's growing here, including in the places inside"
        >
          <dl class="place-figures">
            <div>
              <dt>{totals.plants === 1 ? "Plant" : "Plants"}</dt>
              <dd>{formatCount(totals.plants)}</dd>
            </div>
            <div>
              <dt>{containerFigure.label}</dt>
              <dd>{formatCount(containerFigure.count)}</dd>
            </div>
            <div>
              <dt>{totals.crops === 1 ? "Crop" : "Crops"}</dt>
              <dd>{formatCount(totals.crops)}</dd>
            </div>
            <div>
              <dt>{inside.length === 1 ? "Place inside" : "Places inside"}</dt>
              <dd>{formatCount(inside.length)}</dd>
            </div>
          </dl>
          <StageTotals rows={growing} label="Plants at each stage" />
          {#if totals.uncounted > 0}
            <p class="muted place-uncounted">
              {totals.uncounted === 1
                ? "1 tray hasn't been counted yet, so its plants aren't in these figures."
                : `${formatCount(totals.uncounted)} trays haven't been counted yet, so their plants aren't in these figures.`}
            </p>
          {/if}
        </section>
      {/if}
      <div class="stack fill place-page-actions">
        {#if trays.length > 0}
          <div class="place-buttons">
            {#if place.kind !== "Site"}
              <button onclick={() => onMoveTraysHere(placeId)}>
                <Move size={16} aria-hidden="true" /> Move trays here
              </button>
            {/if}
            {#if isOn("Passports")}
              <button class="secondary" onclick={() => onCheckHealth(placeId)}>
                <ClipboardCheck size={16} aria-hidden="true" /> Check plant health
                here
              </button>
            {/if}
            <button
              class="secondary"
              aria-expanded={task === "moveAll"}
              onclick={() => (task = task === "moveAll" ? null : "moveAll")}
            >
              <FolderInput size={16} aria-hidden="true" /> Move everything…
            </button>
          </div>
        {/if}
        {#if task === "moveAll"}
          <div class="card stack">
            <label>
              Move {trays.length === 1 ? "the" : "all"}
              {containersWords(growing)} to
              <select bind:value={destination}>
                <option value="">Choose…</option>
                {#each destinations as option (option.id)}
                  <option value={option.id}>{option.label}</option>
                {/each}
              </select>
            </label>
            <button disabled={busy || !destination} onclick={moveEverything}>
              {trays.length === 1 ? "Move it" : "Move them"}
            </button>
          </div>
        {/if}
        <PrintButton
          href="/api/labels/places/{place.id}"
          label="Print place label"
        />
        <AskAboutButton about={subject!} {onAsk} />
      </div>
      <div class="place-page-main">
        {#if inside.length > 0}
          <section class="stack tight" aria-labelledby="place-inside">
            <h2 id="place-inside" class="form-heading">
              {inside.length === 1
                ? "1 place inside"
                : `${formatCount(inside.length)} places inside`}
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
                  ? "Show fewer places"
                  : `Show all ${formatCount(inside.length)} places`}
              </button>
            {/if}
          </section>
        {/if}

        {#if seedOnly(place.kind)}
          <section class="stack" aria-labelledby="seed-here">
            <div class="section-head">
              <h2 id="seed-here">Seed kept here</h2>
              <button class="secondary" onclick={() => onSeeSeed(placeId)}>
                Open in Seed store <ArrowRight size={16} aria-hidden="true" />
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
              {:else}<p class="muted">There is no seed in stock here.</p>{/each}
            {:else if fromDevice}
              <p class="muted">
                Seed stock needs a connection to load. Check back once you're in
                signal.
              </p>
            {:else if !problem}<Loading text="Looking for seed here…" />{/if}
          </section>
        {:else}
          <section class="stack" aria-labelledby="place-whats-here">
            <div class="section-head">
              <h2 id="place-whats-here">What's here</h2>
              {#if trays.length > 0}
                <button
                  class="secondary"
                  onclick={() => onSeeInProduction(placeId)}
                >
                  Open in Production <ArrowRight size={16} aria-hidden="true" />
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
                      ? `Showing all ${formatCount(crops.length)} crops.`
                      : `Showing ${fewestCrops} of ${formatCount(crops.length)} crops.`}
                  </p>
                  <button
                    class="secondary"
                    aria-expanded={allCrops}
                    onclick={() => (allCrops = !allCrops)}
                  >
                    {allCrops ? "Show fewer" : "Show all here"}
                  </button>
                </div>
              {/if}
            {:else}
              <div class="note-empty place-empty">
                <p class="muted">Nothing is growing here at the moment.</p>
                {#if place.kind !== "Site"}
                  <button onclick={() => onMoveTraysHere(placeId)}>
                    <Move size={18} aria-hidden="true" /> Move trays here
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
        <section class="stack tight" aria-label="Photos">
          {#if place.photoIds.length > 0}
            <h2 class="form-heading">Photos</h2>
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
          <h2 class="form-heading">Change this place</h2>
          <div class="place-buttons">
            {#if place.kind !== "Site"}
              <button
                type="button"
                class="secondary"
                aria-expanded={task === "move"}
                onclick={() => toggleManageTask("move")}
              >
                <FolderInput size={16} aria-hidden="true" /> Move into…
              </button>
            {/if}
            <button
              type="button"
              class="secondary"
              aria-expanded={task === "add"}
              onclick={() => toggleManageTask("add")}
            >
              <Plus size={16} aria-hidden="true" /> Add inside
            </button>
            <button
              type="button"
              class="secondary"
              aria-expanded={task === "kind"}
              onclick={() => toggleManageTask("kind")}
            >
              <Shapes size={16} aria-hidden="true" /> Change type
            </button>
            <button type="button" class="secondary" onclick={retire}>
              <Archive size={16} aria-hidden="true" /> Stop using
            </button>
            {#if mightDelete}
              <button
                type="button"
                class="secondary destructive"
                onclick={remove}
              >
                <Trash2 size={16} aria-hidden="true" /> Delete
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
                Type
                <select bind:value={newKind}>
                  {#each kinds as option (option.kind)}
                    <option value={option.kind}>{option.label}</option>
                  {/each}
                </select>
              </label>
              {#if needsParent && parents.length === 0}
                <p class="muted">
                  There is nowhere suitable for this place yet. Add a seed store
                  for a box or a site for other places.
                </p>
              {:else if needsParent}
                <label>
                  Put it inside
                  <select bind:value={newParent} required>
                    <option value="" disabled>Choose…</option>
                    {#each parents as option (option.id)}
                      <option value={option.id}>{option.path}</option>
                    {/each}
                  </select>
                </label>
              {:else if newKind === "Site" && place.parentId}
                <p class="muted">
                  A site stands on its own, so it will no longer sit inside
                  another place. What's inside it stays put.
                </p>
              {/if}
              <p class="muted">
                Its label number stays the same, so labels already printed still
                work.
              </p>
              {#if coverChanges}
                <p class="muted">
                  This changes whether trays here, or in places inside it, count
                  as under cover for plant passports.
                </p>
              {/if}
              <div class="row">
                <button
                  type="submit"
                  disabled={newKind === place.kind ||
                    (needsParent && !parents.some((p) => p.id === newParent))}
                >
                  Save
                </button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (task = null)}
                >
                  Cancel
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
                Put it inside
                <select bind:value={newParent} required>
                  {#each parents as option (option.id)}
                    <option value={option.id}>{option.path}</option>
                  {/each}
                </select>
              </label>
              <div class="row">
                <button type="submit">Move it</button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (task = null)}
                >
                  Cancel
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
