<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import HubNav from "../HubNav.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import FormPanel from "../FormPanel.svelte";
  import { onMount, untrack } from "svelte";
  import { api } from "../../api/client";
  import PlaceList from "./PlaceList.svelte";
  import { rememberPlaces } from "../../lib/offline";
  import { nestLocations } from "../../lib/locations";
  import { rowsByPlace, totalsWords } from "../../lib/placeTotals";
  import {
    seedOnly,
    kindLabel,
    placeTrails,
    type AddedPlace,
    type Place,
  } from "../../lib/places";
  import type { ProductionRow } from "../../lib/production";
  import { attempt } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import type { AskAbout } from "../../lib/assistant.svelte";
  import HelpTip from "../HelpTip.svelte";
  import PlaceView from "../work/PlaceView.svelte";
  import AddPlaces from "./AddPlaces.svelte";
  import ArchivedEntries from "./ArchivedEntries.svelte";
  import PlaceOnMap from "./PlaceOnMap.svelte";

  let {
    canManage = true,
    startNew = false,
    placeId = null,
    onBack,
    onOpenTray,
    onOpenPlant,
    onMoveTraysHere,
    onSeeInProduction,
    onSeeSeed,
    onCheckHealth,
    onAsk,
  }: {
    canManage?: boolean;
    startNew?: boolean;
    /** A place to open straight away, such as the one Production was opened from. */
    placeId?: string | null;
    /** Asks Ask Hortiplanner about a place or one of its photos, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    onBack: () => void;
    onOpenTray: (label: string) => void;
    onCheckHealth: (id: string) => void;
    onOpenPlant: (plantId: string) => void;
    onMoveTraysHere: (id: string) => void;
    onSeeSeed: (placeId: string, seedStockId?: string) => void;
    onSeeInProduction: (placeId: string) => void;
  } = $props();

  let places = $state<Place[]>([]);
  // What's growing, for each place's totals. Until it arrives the list shows the places on their own.
  let rows = $state<ProductionRow[] | null>(null);
  let openId = $state<string | null>(untrack(() => placeId));
  // A place being drawn on the map, just added or opened from its own screen, and where to go back to after.
  let drawing = $state<AddedPlace | null>(null);
  let backTo = $state<string | null>(null);

  // A place being drawn adds itself to the trail; an open place adds its own.
  crumbs(() =>
    drawing
      ? [
          {
            label: drawing.name,
            go: backTo ? doneDrawing : undefined,
          },
          { label: "On the map" },
        ]
      : [],
  );

  function drawOnMap(place: AddedPlace, from: string | null) {
    backTo = from;
    openId = null;
    drawing = place;
  }

  function doneDrawing() {
    drawing = null;
    openId = backTo;
    backTo = null;
    void attempt(load, setProblem);
  }

  let problem = $state("");

  const nested = $derived(nestLocations(places));
  const trails = $derived(placeTrails(places));
  const growing = $derived(rows && rowsByPlace(places, rows));
  const setProblem = (message: string) => (problem = message);

  async function load() {
    // The list doesn't wait for the totals, or go without its places if they can't be fetched.
    const production = api.GET("/api/production").catch(() => null);
    const { data } = await api.GET("/api/locations");
    if (!data) {
      problem = "We couldn’t load the places. Please try again.";
      return;
    }
    places = data;
    rememberPlaces(data);
    rows = (await production)?.data ?? null;
  }

  onMount(() => void attempt(load, setProblem));

  /** Said under the larger photos shown when pointing at a place. */
  function peekCaption(name: string, count: number): string {
    return count === 1
      ? `${name} has 1 photo.`
      : count <= 4
        ? `${name} has ${count} photos.`
        : `${name} has ${count} photos. These are the 4 newest.`;
  }
  describePage(() => ({ page: "Places", showing: null }));
</script>

{#if canManage && drawing}
  <main class="wide-map">
    <h1>Places</h1>
    <PlaceOnMap
      place={drawing}
      {places}
      onSaved={doneDrawing}
      onSkip={doneDrawing}
      skipLabel={backTo ? "Cancel" : "Skip the map for now"}
    />
  </main>
{:else if openId}
  {#key openId}
    <PlaceView
      placeId={openId}
      {canManage}
      backLabel="Back to places"
      onDrawOnMap={canManage ? (place) => drawOnMap(place, openId) : undefined}
      onBack={() => {
        openId = null;
        void attempt(load, setProblem);
      }}
      {onOpenTray}
      onOpenPlace={(id) => (openId = id)}
      {onOpenPlant}
      {onMoveTraysHere}
      {onSeeInProduction}
      {onSeeSeed}
      {onCheckHealth}
      {onAsk}
    />
  {/key}
{:else}
  {#snippet placesList()}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    <PlaceList {places} entries={nested} {canManage} onMoved={load}>
      {#snippet children(place)}
        {@const here = growing?.get(place.id)}
        <button
          class="place-row"
          class:quiet={here?.length === 0}
          onclick={() => (openId = place.id)}
        >
          <span class="plant-names">
            <!-- Two tunnels can each have a Bench A, and on a phone the one above may have scrolled away. -->
            <span class="place-trail">
              {#each trails
                .get(place.id)
                ?.slice(0, -1) ?? [] as above, index (index)}
                <span class="place-above">{above} ›</span>
              {/each}
              <strong>{place.name}</strong>
            </span>
            <em>{kindLabel(place.kind)} · {place.labelCode}</em>
          </span>
          {#if here && !seedOnly(place.kind)}
            <span class="place-row-totals">{totalsWords(here)}</span>
          {/if}
          {#if place.photoIds.length > 0}
            {@const stack = place.photoIds.slice(-3).reverse()}
            {@const peek = place.photoIds.slice(-4).reverse()}
            <span
              class="photo-stack"
              style:--cards={stack.length}
              role="img"
              aria-label="{place.photoIds.length} photo{place.photoIds
                .length === 1
                ? ''
                : 's'}"
            >
              {#each stack as photoId, index (photoId)}
                <img
                  src="/api/catalogue-photos/{photoId}"
                  alt=""
                  loading="lazy"
                  style:--card={index}
                />
              {/each}
              {#if place.photoIds.length > stack.length}
                <span class="photo-stack-more">
                  +{place.photoIds.length - stack.length}
                </span>
              {/if}
              <!-- With a mouse, pointing at a place shows its newest photos larger. It repeats what the place's
                     own page shows, so it's hidden from screen readers, which hear how many photos there are. -->
              <span
                class="photo-peek"
                class:one={peek.length === 1}
                aria-hidden="true"
              >
                <span class="photo-peek-grid">
                  {#each peek as photoId (photoId)}
                    <img
                      src="/api/catalogue-photos/{photoId}"
                      alt=""
                      loading="lazy"
                    />
                  {/each}
                </span>
                <span class="photo-peek-caption">
                  {peekCaption(place.name, place.photoIds.length)}
                </span>
              </span>
            </span>
          {/if}
          <ChevronRight size={18} />
        </button>
      {/snippet}
    </PlaceList>
    {#if nested.length === 0}
      <p class="note-empty muted">
        {canManage
          ? "There are no places yet. Start with the site, such as the farm."
          : "There are no places yet. The owner can add them on this page."}
      </p>
    {/if}
    {#if canManage}
      <ArchivedEntries list="locations" onRestored={load} />
    {/if}
  {/snippet}

  <main class="page-wide">
    <div class="heading-with-help">
      <h1>Places</h1>
      <HelpTip
        topic="how places and benches fit together"
        text={helpCopy.terms.placeHierarchy}
      />
    </div>
    <HubNav page="places" />

    {#if canManage}
      <div class="split arrange-places">
        <section>
          <FormPanel label="Add a place" open={startNew}>
            <div class="form-card stack">
              <h2 class="form-heading">Add a place</h2>
              <AddPlaces
                {places}
                onAdded={async (added) => {
                  await load();

                  // The map is the next step for a single new place.
                  if (added && added.kind !== "SeedBox" && isOn("PlacesMap")) {
                    drawOnMap(added, null);
                  }
                }}
              />
            </div>
          </FormPanel>
        </section>
        <section>
          {@render placesList()}
        </section>
      </div>
    {:else}
      <section class="stack">
        {@render placesList()}
      </section>
    {/if}

    <button class="back mobile-only" onclick={onBack}>Back</button>
  </main>
{/if}

<style>
  @container page (min-width: 48rem) {
    :global(.with-sidebar) .split.arrange-places {
      display: grid;
      grid-template-columns: minmax(16rem, 27%) minmax(0, 1fr);
      gap: 1.5rem;
      align-items: start;
    }
  }

  .place-trail {
    overflow-wrap: anywhere;
  }

  .place-above {
    color: var(--muted);
    font-size: 0.92rem;
  }

  .heading-with-help {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
</style>
