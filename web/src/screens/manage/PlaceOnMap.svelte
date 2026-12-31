<script lang="ts">
  import LocateFixed from "@lucide/svelte/icons/locate-fixed";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import type * as Leaflet from "leaflet";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    alwaysNamed,
    corners,
    geocodeAddress,
    outlineStyle,
    postcodeIn,
    type Point,
  } from "../../lib/placeMap";
  import { kindLabel, type Place, type PlaceKind } from "../../lib/places";
  import { attempt } from "../../lib/types";
  import { loadLeaflet, openPlaceMap } from "../../lib/placeMapView";
  import { registerReopenPrompt } from "../../lib/appUpdate.svelte";
  import { classifyChunkLoadFailure, reopenForUpdate } from "../../lib/lazy";
  import { i18n } from "../../lib/i18n";

  // One place's outline on a satellite picture, or on the nursery's own picture of itself: find the address, then
  // tap the place's corners. The places already drawn show faintly around it, so a greenhouse can be put beside the
  // others. Used when adding a place and from the place itself.
  let {
    place,
    places,
    onSaved,
    onSkip,
    skipLabel = i18n.m.places.placeOnMap.skipTheMap,
  }: {
    place: {
      id: string;
      name: string;
      kind: PlaceKind;
      parentId: string | null;
    };
    places: Place[];
    onSaved: () => void;
    onSkip: () => void;
    skipLabel?: string;
  } = $props();

  type Mode = "drawing" | "drawn" | "editing";

  let box = $state<HTMLDivElement | null>(null);
  let mode = $state<Mode>("drawing");
  let drawnCorners = $state(0);
  let search = $state("");
  let problem = $state("");
  let staleChunk = $state(false);
  let reopening = $state(false);
  let reopenFailed = $state(false);
  let busy = $state(false);
  let ready = $state(false);
  let satellite = $state(true);
  let key = $state<string | null>(null);
  let onPicture = $state(false);
  // Converts between what's kept and the screen's map; the same until a picture is shown.
  let toMap = (point: Point): Point => point;
  let fromMap = (point: Point): Point => point;

  let L: typeof Leaflet;
  let map: Leaflet.Map | null = null;
  let others: Leaflet.FeatureGroup | null = null;
  // Plain, not reactive: Leaflet owns it.
  let shape: Leaflet.Polygon | null = null;
  let lookupController: AbortController | null = null;
  const postcodeTimeoutMs = 10_000;

  const setProblem = (message: string) => (problem = message);

  async function handleReopen() {
    if (reopening) {
      return;
    }
    reopening = true;
    reopenFailed = false;
    problem = i18n.m.common.lazy.fetchingUpdate;
    const result = await reopenForUpdate();
    if (!result.ok) {
      reopening = false;
      reopenFailed = true;
      problem = i18n.m.common.lazy.reopenFailed;
    }
  }

  $effect(() => {
    if (staleChunk) {
      return registerReopenPrompt();
    }
  });

  function startDrawing() {
    if (!map) {
      return;
    }

    shape?.remove();
    shape = null;
    mode = "drawing";
    drawnCorners = 0;
    problem = "";
    map.pm.enableDraw("Polygon", {
      allowSelfIntersection: false,
      snappable: true,
      snapDistance: matchMedia("(pointer: coarse)").matches ? 24 : 16,
      tooltips: false,
      templineStyle: { color: "#ffffff" },
      hintlineStyle: { color: "#ffffff", dashArray: "5 5" },
      pathOptions: outlineStyle(place.kind, true),
    });
  }

  function undoLastCorner() {
    const polygon = map?.pm.Draw.Polygon as unknown as {
      _markers?: unknown[];
      _removeLastVertex?: () => void;
    };
    const count = polygon?._markers?.length ?? drawnCorners;
    if (count <= 0) {
      return;
    }
    if (count === 1) {
      // Geoman's _removeLastVertex disables draw mode on the last remaining corner, so reset drawing instead.
      startDrawing();
      return;
    }
    polygon?._removeLastVertex?.();
  }

  function finishDrawing() {
    // Geoman finishes when the first corner is tapped again; this does the same from a button.
    const polygon = map?.pm.Draw.Polygon as unknown as {
      _finishShape?: () => void;
    };
    polygon._finishShape?.();
  }

  function startEditing() {
    if (!shape) {
      return;
    }

    mode = "editing";
    shape.pm.enable({ allowSelfIntersection: false, snappable: true });
  }

  const save = () =>
    attempt(async () => {
      if (!shape) {
        problem = i18n.m.places.placeOnMap.tapThePlacesCornersFirst;
        return;
      }

      shape.pm.disable();
      const points = corners(
        (shape.getLatLngs() as Leaflet.LatLng[][])[0] ?? [],
      ).map(fromMap);
      busy = true;

      try {
        const { response } = await api.PUT("/api/locations/{id}/outline", {
          params: { path: { id: place.id } },
          body: { points, onPicture },
        });

        if (response.ok) {
          onSaved();
        } else {
          mode = "drawn";
          problem = i18n.m.places.placeOnMap.thatOutlineCouldntBeSavedIt;
        }
      } finally {
        busy = false;
      }
    }, setProblem);

  const find = (event?: SubmitEvent) => {
    event?.preventDefault();

    return attempt(async () => {
      const wanted = search.trim();

      if (!wanted || !map) {
        return;
      }

      problem = "";
      const code = postcodeIn(wanted);
      let found: Point | null = null;

      // A whole address needs the map key's address search; a postcode alone works without one.
      if (key && (!code || wanted.length > code.length + 2)) {
        found = await geocodeAddress(wanted, key);
      }

      if (!found && code) {
        // postcodes.io is free and open (Open Government Licence), and only told the postcode.
        lookupController?.abort();
        const controller = new AbortController();
        lookupController = controller;
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, postcodeTimeoutMs);

        try {
          const response = await fetch(
            `https://api.postcodes.io/postcodes/${encodeURIComponent(code)}`,
            { signal: controller.signal },
          );
          const result = response.ok
            ? (
                (await response.json()) as {
                  result?: { latitude: number; longitude: number };
                }
              ).result
            : undefined;
          found = result ? [result.latitude, result.longitude] : null;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            if (!timedOut) {
              return;
            }
          } else {
            throw err;
          }
        } finally {
          clearTimeout(timer);
          if (lookupController === controller) {
            lookupController = null;
          }
        }
      }

      if (found) {
        map.setView(found, 19);
        showMap();
      } else {
        problem = key
          ? i18n.t(i18n.m.places.placeOnMap.weCouldntFindTryThePostcode, {
              wanted,
            })
          : i18n.t(i18n.m.places.placeOnMap.weCouldntFindTryAPostcode, {
              wanted,
            });
      }
    }, setProblem);
  };

  /** Once it shows the right spot, a phone goes to the map, past the search for a postcode. A desk has both in view. */
  function showMap() {
    if (window.matchMedia("(max-width: 899.98px)").matches) {
      box?.scrollIntoView({ block: "start" });
    }
  }

  function whereIAm() {
    map?.locate({ setView: true, maxZoom: 19, enableHighAccuracy: true });
  }

  /** The places already drawn, faint and untappable, for something to line the new one up against. */
  function drawOthers(outlines: Record<string, Point[]>) {
    for (const other of places) {
      const points = outlines[other.id];

      if (!points || other.id === place.id) {
        continue;
      }

      const layer = L.polygon(points.map(toMap), {
        ...outlineStyle(other.kind),
        interactive: false,
        fillOpacity: 0.08,
      });
      // Names go in as text, never as markup.
      const label = document.createElement("span");
      label.textContent = other.name;
      layer.bindTooltip(label, {
        permanent: alwaysNamed(other.kind),
        direction: "center",
        className: "place-map-label",
      });
      layer.addTo(others!);
    }
  }

  // The drawing tool's corner handles are buttons with no name. They're named as they appear, so a screen reader
  // says what they are: a corner, or the spot between two where a corner can be added.
  function nameCorners(root: HTMLElement) {
    const name = () => {
      // The dot that follows the pointer while drawing is only a picture, never something to press.
      for (const cursor of root.querySelectorAll<HTMLElement>(
        ".cursor-marker:not([aria-hidden])",
      )) {
        cursor.setAttribute("aria-hidden", "true");
        cursor.tabIndex = -1;
      }

      for (const handle of root.querySelectorAll<HTMLElement>(
        ".leaflet-marker-icon[role=button]:not(.cursor-marker):not([aria-label])",
      )) {
        const label = handle.classList.contains("marker-icon-middle")
          ? i18n.m.places.placeOnMap.addACornerHere
          : i18n.m.places.placeOnMap.cornerOfTheOutline;
        handle.setAttribute("aria-label", label);
        handle.title = label;
      }
    };
    const watcher = new MutationObserver(name);
    watcher.observe(root, { childList: true, subtree: true });
    return () => watcher.disconnect();
  }

  onMount(() => {
    // The button that opens this is well down a place's page, and this one starts with what's being drawn.
    window.scrollTo(0, 0);
    let stopped = false;
    let stopNaming: (() => void) | undefined;

    void attempt(async () => {
      try {
        L = await loadLeaflet(true);
      } catch (err) {
        const reason = await classifyChunkLoadFailure(err);
        if (stopped) {
          return;
        }
        if (reason === "stale") {
          staleChunk = true;
          problem = i18n.m.common.lazy.staleChunk;
        } else {
          problem = i18n.m.places.placeOnMap.theMapCouldntBeLoadedJust;
        }
        return;
      }

      if (stopped || !box) {
        return;
      }

      const { data, response } = await api.GET("/api/locations/map");
      if (!response.ok || !data) {
        problem = i18n.m.places.placeOnMap.theMapCouldntBeLoadedJust;
        return;
      }
      const outlines: Record<string, Point[]> = Object.fromEntries(
        (data.outlines ?? []).map((outline) => [
          outline.id,
          outline.points as Point[],
        ]),
      );
      key = data?.imageryKey ?? null;
      const view = await openPlaceMap(L, box, data ?? {});
      map = view.map;
      stopNaming = nameCorners(box);
      onPicture = view.onPicture;
      satellite = view.satellite;
      toMap = view.toMap;
      fromMap = view.fromMap;

      if (stopped) {
        return;
      }

      others = L.featureGroup().addTo(map);
      drawOthers(outlines);

      map.on("locationerror", () => {
        problem = i18n.m.places.placeOnMap.thisDeviceDidntSayWhereIt;
      });

      map.on("locationfound", showMap);

      map.on("pm:drawstart", (event) => {
        drawnCorners = 0;
        const working = (event as unknown as { workingLayer?: Leaflet.Layer })
          .workingLayer;
        working?.on("pm:vertexadded", () => {
          drawnCorners += 1;
        });
        working?.on("pm:vertexremoved", () => {
          drawnCorners = Math.max(0, drawnCorners - 1);
        });
      });

      map.on("pm:create", (event) => {
        shape = event.layer as Leaflet.Polygon;
        shape.setStyle(outlineStyle(place.kind, true));
        drawnCorners = 0;
        mode = "drawn";
      });

      // Start where it makes most sense: this place, then the place it's in, then everything drawn, then the
      // nursery's own postcode.
      const own = outlines[place.id];
      const around = place.parentId ? outlines[place.parentId] : undefined;

      if (own) {
        shape = L.polygon(own.map(toMap), outlineStyle(place.kind, true)).addTo(
          map,
        );
        map.fitBounds(shape.getBounds(), { padding: [48, 48], maxZoom: 21 });
        mode = "drawn";
      } else if (around) {
        map.fitBounds(L.polygon(around.map(toMap)).getBounds(), {
          padding: [24, 24],
          maxZoom: 20,
        });
      } else if (onPicture) {
        // The whole picture is already in view.
      } else if (others.getLayers().length > 0) {
        map.fitBounds(others.getBounds(), { padding: [24, 24], maxZoom: 20 });
      } else {
        const { data: details, response: nurseryRes } = await api.GET(
          "/api/settings/nursery",
        );
        const ours = nurseryRes.ok ? postcodeIn(details?.address) : undefined;

        if (ours && !search) {
          search = details?.address?.replace(/\s*\n\s*/g, ", ") ?? ours;
          await find();
        }
      }

      if (!own) {
        startDrawing();
      }

      // Unless they've already moved down the page themselves.
      if (
        (own || around || onPicture || others.getLayers().length > 0) &&
        window.scrollY === 0
      ) {
        showMap();
      }

      ready = true;
    }, setProblem);

    return () => {
      stopped = true;
      lookupController?.abort();
      lookupController = null;
      stopNaming?.();
      // Stopped first: removing a map mid-animation makes Leaflet throw.
      map?.stop();
      map?.off();
      map?.remove();
      map = null;
    };
  });
</script>

<!-- In the order it's done: find the spot, draw on the map, then finish. A desk puts the map beside the rest. -->
<div class="place-map">
  <section class="form-card stack place-map-find">
    <div class="stack tight">
      <h2 class="form-heading">
        {i18n.t(i18n.m.places.placeOnMap.whereIs, { name: place.name })}
      </h2>
      <p class="muted">{kindLabel(place.kind)}</p>
    </div>
    {#if onPicture}
      <p class="muted">
        {i18n.m.places.placeOnMap.thisIsTheNurserysOwnPicture}
      </p>
    {:else}
      <form class="row" onsubmit={find}>
        <label class="grow">
          {key
            ? i18n.m.places.placeOnMap.findTheAddressOrPostcode
            : i18n.m.places.placeOnMap.findAPostcode}
          <input bind:value={search} autocomplete="street-address" />
        </label>
        <button type="submit" class="secondary">
          {i18n.m.places.placeOnMap.findIt}
        </button>
      </form>
      <button type="button" class="link-button" onclick={whereIAm}>
        <LocateFixed size={16} aria-hidden="true" />{i18n.m.places.placeOnMap
          .goToWhereIAm}
      </button>
    {/if}
  </section>

  <div
    class="place-map-canvas"
    bind:this={box}
    role="application"
    aria-label={i18n.t(i18n.m.places.placeOnMap.mapForDrawing, {
      name: place.name,
    })}
  ></div>

  <section class="form-card stack place-map-draw">
    <!-- On a phone this stays in reach at the foot of the screen, so putting a corner right never means scrolling past
         a map that takes every swipe. -->
    <div class="stack place-map-bar">
      {#if problem}
        <p class="problem" role="alert">{problem}</p>
        {#if staleChunk}
          <button type="button" disabled={reopening} onclick={handleReopen}>
            {#if reopening}
              {i18n.m.common.lazy.fetchingUpdate}
            {:else if reopenFailed}
              {i18n.m.common.tryAgain}
            {:else}
              {i18n.m.places.placeMiniMap.reopenHortiplanner}
            {/if}
          </button>
        {/if}
      {/if}

      {#if mode === "drawing"}
        <p>
          {i18n.t(i18n.m.places.placeOnMap.zoomInThenTapEachCorner, {
            name: place.name,
          })}
        </p>
        <div class="row">
          <button type="button" disabled={!ready} onclick={finishDrawing}>
            {i18n.m.places.placeOnMap.finish}
          </button>
          <button
            type="button"
            class="secondary"
            disabled={!ready || drawnCorners === 0}
            onclick={undoLastCorner}
          >
            <Undo2 size={16} aria-hidden="true" />{i18n.m.places.placeOnMap
              .undoLastCorner}
          </button>
        </div>
      {:else if mode === "editing"}
        <p>
          {i18n.m.places.placeOnMap.dragACornerToMoveIt}
        </p>
        <div class="row">
          <button type="button" disabled={busy} onclick={save}>
            {i18n.m.places.placeOnMap.saveTheOutline}
          </button>
        </div>
      {:else}
        <p>{i18n.m.places.placeOnMap.isThatTheRightShape}</p>
        <div class="row">
          <button type="button" disabled={busy} onclick={save}>
            {i18n.m.places.placeOnMap.saveTheOutline}
          </button>
          <button type="button" class="secondary" onclick={startEditing}>
            {i18n.m.places.placeOnMap.adjustCorners}
          </button>
        </div>
      {/if}
    </div>

    <div class="row place-map-rest">
      {#if mode === "drawing"}
        <button
          type="button"
          class="link-button"
          disabled={!ready}
          onclick={startDrawing}
        >
          {i18n.m.places.placeOnMap.startAgain}
        </button>
      {:else if mode === "drawn"}
        <button type="button" class="link-button" onclick={startDrawing}>
          <Pencil size={16} aria-hidden="true" />{i18n.m.places.placeOnMap
            .drawItAgain}
        </button>
      {/if}
      <button type="button" class="link-button" onclick={onSkip}>
        {skipLabel}
      </button>
    </div>
    {#if !satellite && !onPicture}
      <p class="muted">
        {i18n.m.places.placeOnMap.thisIsAStreetMapFor}
      </p>
    {/if}
  </section>
</div>
