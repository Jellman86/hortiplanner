<script lang="ts">
  import type * as Leaflet from "leaflet";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { alwaysNamed, outlineStyle, type Point } from "../../lib/placeMap";
  import { loadLeaflet, openPlaceMap } from "../../lib/placeMapView";
  import { registerReopenPrompt } from "../../lib/appUpdate.svelte";
  import { classifyChunkLoadFailure, reopenForUpdate } from "../../lib/lazy";
  import { withEverythingInside, type Place } from "../../lib/places";
  import { i18n } from "../../lib/i18n";

  // A place on its own page: its outline, with the places inside it faintly and named, and a way to draw or change it.
  let {
    place,
    places,
    onDraw,
  }: {
    place: Place;
    places: Place[];
    onDraw?: () => void;
  } = $props();

  let box = $state<HTMLDivElement | null>(null);
  let drawn = $state<boolean | null>(null);
  let mapFailed = $state(false);
  let staleChunk = $state(false);
  let reopening = $state(false);
  let reopenFailed = $state(false);
  let map: Leaflet.Map | null = null;

  async function handleReopen() {
    if (reopening) {
      return;
    }
    reopening = true;
    reopenFailed = false;
    const result = await reopenForUpdate();
    if (!result.ok) {
      reopening = false;
      reopenFailed = true;
    }
  }

  $effect(() => {
    if (staleChunk) {
      return registerReopenPrompt();
    }
  });

  onMount(() => {
    let stopped = false;

    void (async () => {
      try {
        const { data, response } = await api.GET("/api/locations/map");
        if (!response.ok || !data) {
          drawn = null;
          mapFailed = true;
          return;
        }
        const outlines: Record<string, Point[]> = Object.fromEntries(
          (data.outlines ?? []).map((outline) => [
            outline.id,
            outline.points as Point[],
          ]),
        );
        const own = outlines[place.id];
        drawn = !!own;

        if (!own || stopped) {
          return;
        }

        // The box only exists once it's known there's something to show.
        await tick();
        const L = await loadLeaflet(false);

        if (stopped || !box) {
          return;
        }

        const view = await openPlaceMap(L, box, data ?? {}, { quiet: true });
        map = view.map;
        const inside = withEverythingInside(place.id, places);

        for (const other of places) {
          const points = outlines[other.id];

          if (!points || other.id === place.id || !inside.has(other.id)) {
            continue;
          }

          const layer = L.polygon(points.map(view.toMap), {
            ...outlineStyle(other.kind),
            interactive: false,
          });
          // Names go in as text, never as markup.
          const label = document.createElement("span");
          label.textContent = other.name;
          layer.bindTooltip(label, {
            permanent: alwaysNamed(other.kind),
            direction: "center",
            className: "place-map-label",
          });
          layer.addTo(map);
        }

        const shape = L.polygon(
          own.map(view.toMap),
          outlineStyle(place.kind, true),
        ).addTo(map);
        map.fitBounds(shape.getBounds(), { padding: [24, 24], maxZoom: 20 });
      } catch (err) {
        // Without the map, the rest of the page still works.
        drawn = null;
        mapFailed = true;
        const reason = await classifyChunkLoadFailure(err);
        if (!stopped) {
          staleChunk = reason === "stale";
        }
      }
    })();

    return () => {
      stopped = true;
      // Stopped first: removing a map mid-animation makes Leaflet throw.
      map?.stop();
      map?.off();
      map?.remove();
      map = null;
    };
  });
</script>

{#if drawn === true}
  <figure class="place-mini-map card">
    <div
      class="place-mini-map-canvas"
      bind:this={box}
      role="group"
      aria-label={i18n.t(i18n.m.places.placeMiniMap.onTheMap, {
        name: place.name,
      })}
    ></div>
    {#if onDraw}
      <button class="secondary" onclick={onDraw}>
        {i18n.m.places.placeMiniMap.changeItOnTheMap}
      </button>
    {/if}
  </figure>
{:else if staleChunk}
  <div class="card stack tight" role="alert">
    <p>
      {#if reopening}
        {i18n.m.common.lazy.fetchingUpdate}
      {:else if reopenFailed}
        {i18n.m.common.lazy.reopenFailed}
      {:else}
        {i18n.m.common.lazy.staleChunk}
      {/if}
    </p>
    <div class="row">
      <button type="button" disabled={reopening} onclick={handleReopen}>
        {#if reopening}
          {i18n.m.common.lazy.fetchingUpdate}
        {:else if reopenFailed}
          {i18n.m.common.tryAgain}
        {:else}
          {i18n.m.places.placeMiniMap.reopenHortiplanner}
        {/if}
      </button>
    </div>
  </div>
{:else if mapFailed}
  <div class="card stack tight">
    <p class="muted">{i18n.m.places.placeMiniMap.theMapCouldntBeLoadedJust}</p>
  </div>
{:else if drawn === false && onDraw}
  <div class="card stack tight">
    <p class="muted">
      {i18n.t(i18n.m.places.placeMiniMap.isntOnTheMapYet, { name: place.name })}
    </p>
    <button class="secondary" onclick={onDraw}>
      {i18n.m.places.placeMiniMap.drawItOnTheMap}
    </button>
  </div>
{/if}
