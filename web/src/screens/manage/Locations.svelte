<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import HubNav from "../HubNav.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import FormPanel from "../FormPanel.svelte";
  import { onMount, untrack } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import PlaceList from "./PlaceList.svelte";
  import { cataloguePhotoUrl } from "../../lib/photo";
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
  import { helpCopy } from "../../lib/helpCopy";
  import type { AskAbout } from "../../lib/assistant.svelte";
  import PageHeader from "../PageHeader.svelte";
  import PlaceView from "../work/PlaceView.svelte";
  import AddPlaces from "./AddPlaces.svelte";
  import ArchivedEntries from "./ArchivedEntries.svelte";
  import PlaceOnMap from "./PlaceOnMap.svelte";
  import { i18n } from "../../lib/i18n";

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
    onSeeInProduction: (placeId: string, placeName?: string) => void;
  } = $props();

  let places = $state<Place[]>([]);
  // What's growing, for each place's totals. Until it arrives the list shows the places on their own.
  let rows = $state<ProductionRow[] | null>(null);
  let productionFailed = $state(false);
  let openId = $state<string | null>(untrack(() => placeId));
  let addOpen = $state(untrack(() => startNew));
  let addButton = $state<HTMLButtonElement | null>(null);
  let saved = $state("");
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
          { label: i18n.m.places.locations.onTheMap },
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
    void load();
  }

  const loader = createLoader(
    i18n.m.places.locations.thePlacesCouldntBeLoadedJust,
  );

  const nested = $derived(nestLocations(places));
  const trails = $derived(placeTrails(places));
  const growing = $derived(rows && rowsByPlace(places, rows));

  async function load(reset = false) {
    await loader.run(
      async () => {
        // The list doesn't wait for the totals, or go without its places if they can't be fetched.
        const [locationsRes, prodRes] = await Promise.all([
          api.GET("/api/locations"),
          api.GET("/api/production").catch(() => null),
        ]);
        const data = expectLoaded(
          locationsRes,
          i18n.m.places.locations.thePlacesCouldntBeLoadedJust,
        );
        places = data;
        rememberPlaces(data);
        productionFailed = !prodRes || !prodRes.response.ok;
        rows = prodRes?.response.ok ? (prodRes.data ?? null) : null;
      },
      { reset },
    );
  }

  onMount(() => void load());

  /** Said under the larger photos shown when pointing at a place. */
  function peekCaption(name: string, count: number): string {
    return count <= 4
      ? i18n.plural(i18n.m.places.locations.hasPhotos, count, { name })
      : i18n.plural(i18n.m.places.locations.hasPhotosTheseAreThe4, count, {
          name,
        });
  }
  describePage(() => ({ page: i18n.m.nav.pages.places, showing: null }));
</script>

{#if canManage && drawing}
  <main class="wide-map">
    <PageHeader title={i18n.m.places.locations.places} />
    <PlaceOnMap
      place={drawing}
      {places}
      onSaved={doneDrawing}
      onSkip={doneDrawing}
      skipLabel={backTo
        ? i18n.m.common.cancel
        : i18n.m.places.locations.skipTheMapForNow}
    />
  </main>
{:else if openId}
  {#key openId}
    <PlaceView
      placeId={openId}
      {canManage}
      backLabel={i18n.m.places.locations.backToPlaces}
      onDrawOnMap={canManage ? (place) => drawOnMap(place, openId) : undefined}
      onBack={() => {
        openId = null;
        void load();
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
                <span class="place-above">{above + " › "}</span>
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
              aria-label={i18n.plural(
                i18n.m.places.locations.photos,
                place.photoIds.length,
                { total: place.photoIds.length },
              )}
            >
              {#each stack as photoId, index (photoId)}
                <img
                  src={cataloguePhotoUrl(photoId, "Small")}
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
                      src={cataloguePhotoUrl(photoId, "Small")}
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
          ? i18n.m.places.locations.thereAreNoPlacesYetStart
          : i18n.m.places.locations.thereAreNoPlacesYetThe}
      </p>
    {/if}
    {#if canManage}
      <ArchivedEntries list="locations" onRestored={load} />
    {/if}
  {/snippet}

  <main class="page-wide">
    <PageHeader
      title={i18n.m.places.locations.places}
      helpTopic={i18n.m.places.locations.howPlacesAndBenchesFitTogether}
      helpText={helpCopy.terms.placeHierarchy}
      actionLabel={canManage && !loader.failed
        ? i18n.m.places.locations.addAPlace
        : ""}
      actionDisabled={!loader.loaded}
      actionHidden={canManage && addOpen}
      actionExpanded={canManage ? addOpen : undefined}
      bind:actionEl={addButton}
      onAction={() => (addOpen = true)}
    />
    <HubNav page="places" />

    {#if loader.loading}
      <Loading text={i18n.m.places.locations.loadingPlaces} />
    {:else if loader.failed}
      <LoadError message={loader.problem} onRetry={() => void load(true)} />
    {:else if canManage}
      {#if loader.reloadFailed}
        <LoadError message={loader.problem} onRetry={() => void load()} />
      {/if}
      {#if productionFailed}
        <LoadError
          message={i18n.m.places.locations.plantCountsForEachPlaceCouldnt}
          onRetry={() => void load()}
        />
      {/if}
      <FormPanel
        bind:open={addOpen}
        label={i18n.m.places.locations.addAPlace}
        hideTrigger
        returnFocusTo={addButton}
      >
        <div class="form-card stack">
          <h2 class="form-heading">{i18n.m.places.locations.addAPlace}</h2>
          <AddPlaces
            {places}
            onAdded={async (added) => {
              addOpen = false;
              saved = added
                ? i18n.t(i18n.m.places.locations.added, { name: added.name })
                : i18n.m.places.locations.addedTheNewPlaces;
              await load();

              // The map is the next step for a single new place.
              if (added && added.kind !== "SeedBox" && isOn("PlacesMap")) {
                drawOnMap(added, null);
              }
            }}
            onCancel={() => (addOpen = false)}
          />
        </div>
      </FormPanel>
      <section class="stack">
        {#if saved}<p class="card done" role="status">{saved}</p>{/if}
        {@render placesList()}
      </section>
    {:else}
      {#if loader.reloadFailed}
        <LoadError message={loader.problem} onRetry={() => void load()} />
      {/if}
      {#if productionFailed}
        <LoadError
          message={i18n.m.places.locations.plantCountsForEachPlaceCouldnt}
          onRetry={() => void load()}
        />
      {/if}
      <section class="stack">
        {@render placesList()}
      </section>
    {/if}

    <button class="back mobile-only" onclick={onBack}>
      {i18n.m.common.back}
    </button>
  </main>
{/if}

<style>
  .place-trail {
    overflow-wrap: anywhere;
  }

  /* A short name such as "Bay 1" goes onto the next line whole. */
  .place-trail strong {
    display: inline-block;
    max-width: 100%;
  }

  .place-above {
    color: var(--muted);
    font-size: 0.92rem;
  }
</style>
