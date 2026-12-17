<script lang="ts">
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { lineAmount } from "../../lib/sowing";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { rememberedContainer, rememberedPlaces } from "../../lib/offline";
  import {
    findPlaceByCode,
    isPlaceCode,
    trayPlaces,
    type Place,
  } from "../../lib/places";
  import { recordWork } from "../../lib/queue";
  import type { Schemas } from "../../lib/types";
  import { signal } from "../../lib/feedback";
  import {
    isRecorded,
    outcomeProblem,
    plantName,
    undoProblem,
    work,
  } from "../../lib/work";
  import Camera from "./Camera.svelte";

  interface MovedTray {
    label: string;
    what: string;
    eventId: string;
    destinationId: string;
    destinationLabel: string;
    queued: boolean;
  }

  // Choose the place once, then scan tray after tray.
  let {
    destination = null,
    onFinished,
  }: { destination?: string | null; onFinished: () => void } = $props();

  let places = $state<Place[]>([]);
  // svelte-ignore state_referenced_locally
  let target = $state<string | null>(destination);
  let code = $state("");
  let problem = $state("");
  let notice = $state("");
  let busy = $state(false);
  let undoingId = $state<string | null>(null);
  let moved = $state<MovedTray[]>([]);
  let scanBox = $state<HTMLInputElement | null>(null);
  let camera = $state(false);
  const cameraAvailable = !!navigator.mediaDevices?.getUserMedia;

  const options = $derived(trayPlaces(places));
  const chosen = $derived(options.find((option) => option.id === target));
  const summaryHeading = $derived.by(() => {
    const count = moved.length;
    const trays = count === 1 ? "1 tray" : `${count} trays`;
    const destinations = new Set(moved.map((item) => item.destinationId));
    if (destinations.size === 1) {
      return `Moved ${trays} to ${moved[0].destinationLabel}`;
    }
    return `Moved ${trays}`;
  });

  onMount(async () => {
    try {
      places = (await api.GET("/api/locations")).data ?? [];
    } catch {
      places = rememberedPlaces() as Place[];
    }

    await tick();
    scanBox?.focus();
  });

  async function findTray(label: string) {
    try {
      const { data } = await api.GET("/api/containers/by-label/{label}", {
        params: { path: { label } },
      });
      return data ?? null;
    } catch {
      return rememberedContainer(label);
    }
  }

  function describe(tray: Schemas["ContainerResponse"]) {
    return tray.contents
      .map(
        (line) =>
          `${lineAmount(line)} ${plantName(line.commonName, line.variety)}`,
      )
      .join(", ");
  }

  function scanned(event: SubmitEvent) {
    event.preventDefault();
    const label = code.trim();
    code = "";
    void take(label, "input");
  }

  /** One scanned label, from the scanner box or the camera. Only refocus the box after typed or USB scans. */
  async function take(label: string, source: "input" | "camera") {
    if (busy || undoingId) {
      return;
    }

    problem = "";
    notice = "";

    if (!label) {
      return;
    }

    try {
      busy = true;
      const ok = await moveOne(label);
      signal(ok);
    } finally {
      busy = false;
      if (source === "input") {
        await tick();
        scanBox?.focus();
      }
    }
  }

  async function moveOne(label: string): Promise<boolean> {
    // Scanning a place's label chooses it, at any point.
    if (isPlaceCode(label)) {
      const place = findPlaceByCode(label, places);

      if (!place) {
        problem = `No place has the label ${label}.`;
      } else if (place.kind === "Site") {
        problem = `${place.name} is a whole site. Scan a bench or bed in it.`;
      } else {
        target = place.id;
      }

      return !!place && place.kind !== "Site";
    }

    if (!chosen) {
      problem = "Choose or scan where they're going first.";
      return false;
    }

    const tray = await findTray(label);

    if (!tray) {
      problem = `No tray has the label ${label}.`;
      return false;
    }

    const lastMove = moved.find(
      (item) => item.label.toUpperCase() === tray.labelCode.toUpperCase(),
    );
    const currentLocationId = lastMove?.destinationId ?? tray.locationId;
    if (currentLocationId === chosen.id) {
      notice = `${tray.labelCode} is already at ${chosen.label}.`;
      return false;
    }

    const destinationId = chosen.id;
    const destinationLabel = chosen.label;
    const outcome = await recordWork(
      work.move(tray.id, { locationId: destinationId }),
    );

    if (!isRecorded(outcome)) {
      problem = outcomeProblem(outcome);
      return false;
    }

    moved = [
      {
        label: tray.labelCode,
        what: describe(tray),
        eventId: outcome.eventId,
        destinationId,
        destinationLabel,
        queued: outcome.kind === "queued",
      },
      ...moved,
    ];
    return true;
  }

  async function undoMove(item: MovedTray) {
    if (busy || undoingId) {
      return;
    }

    problem = "";
    notice = "";
    undoingId = item.eventId;

    try {
      const outcome = await recordWork(work.undo(item.eventId));

      if (isRecorded(outcome)) {
        moved = moved.filter((entry) => entry.eventId !== item.eventId);
        notice = `Undid moving ${item.label} to ${item.destinationLabel}.`;
      } else {
        problem = undoProblem(outcome);
      }
    } finally {
      undoingId = null;
    }
  }
</script>

<main>
  <h1>Move several</h1>

  <label>
    Going to
    <select bind:value={target}>
      <option value={null}>Choose, or scan the place's label…</option>
      {#each options as option (option.id)}
        <option value={option.id}>{option.label}</option>
      {/each}
    </select>
  </label>

  <form class="stack" onsubmit={scanned}>
    <label>
      {chosen ? `Scan each tray going to ${chosen.label}` : "Scan a label"}
      <input
        bind:this={scanBox}
        bind:value={code}
        autocomplete="off"
        autocapitalize="characters"
        disabled={busy}
      />
    </label>
    <button type="submit" disabled={busy}>Move it</button>
  </form>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if notice}<p class="card notice" role="status">{notice}</p>{/if}

  {#if moved.length > 0}
    <p class="card done" role="status">
      <strong class="done-heading">
        {summaryHeading}
      </strong>
    </p>
    <ol class="timeline">
      {#each moved as item (item.eventId)}
        <li>
          <span class="timeline-what">{item.label}: {item.what}</span>
          <span class="muted credit">
            {item.queued
              ? `Going to ${item.destinationLabel} · saved on this device for now`
              : `Moved to ${item.destinationLabel}`}
          </span>
          <button
            type="button"
            class="link-button"
            disabled={busy || undoingId !== null}
            onclick={() => void undoMove(item)}
          >
            <Undo2 size={16} aria-hidden="true" /> Undo
          </button>
        </li>
      {/each}
    </ol>
  {/if}

  {#if camera}
    <Camera
      continuous
      onScan={(scannedCode) => void take(scannedCode, "camera")}
      onCancel={() => (camera = false)}
    />
  {:else if cameraAvailable}
    <button type="button" class="secondary" onclick={() => (camera = true)}>
      Use camera
    </button>
  {/if}

  <button type="button" class="secondary" onclick={onFinished}>
    Finished moving
  </button>
</main>
