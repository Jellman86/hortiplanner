<script lang="ts" module>
  export interface MoveManySummary {
    count: number;
    summary: string;
    eventIds: string[];
    movedItems?: { eventId: string; containerId: string }[];
    destinationId: string | null;
    destinationLabel: string | null;
    anyQueued: boolean;
  }
</script>

<script lang="ts">
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { i18n } from "../../lib/i18n";
  import { lineAmount } from "../../lib/sowing";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import FormFooter from "../FormFooter.svelte";
  import LoadError from "../LoadError.svelte";
  import PageHeader from "../PageHeader.svelte";
  import Loading from "./Loading.svelte";
  import ScanInput from "./ScanInput.svelte";
  import { rememberedContainer, rememberedPlaces } from "../../lib/offline";
  import {
    findPlaceByCode,
    isPlaceCode,
    trayPlaces,
    type Place,
  } from "../../lib/places";
  import { normalizeTrayCode } from "../../lib/search";
  import { useScreenWork } from "../../lib/screenWork";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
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
    containerId: string;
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
    isOwner = true,
    onFinished,
  }: {
    destination?: string | null;
    isOwner?: boolean;
    onFinished: (summary: MoveManySummary | null) => void;
  } = $props();

  const loader = createLoader(i18n.m.tray.moveMany.placesLoadFailed);
  let places = $state<Place[]>([]);
  let fromDevice = $state(false);
  // svelte-ignore state_referenced_locally
  let target = $state<string | null>(destination);
  let code = $state("");
  let problem = $state("");
  let notice = $state("");
  let busy = $state(false);
  let undoingId = $state<string | null>(null);
  const screenWork = useScreenWork();
  let moved = $state<MovedTray[]>([]);
  let scanBox = $state<HTMLInputElement | null>(null);
  let camera = $state(false);
  const cameraAvailable = !!navigator.mediaDevices?.getUserMedia;

  const options = $derived(trayPlaces(places));
  const chosen = $derived(options.find((option) => option.id === target));
  const summaryHeading = $derived.by(() => {
    const count = moved.length;
    const destinations = new Set(moved.map((item) => item.destinationId));
    if (destinations.size === 1) {
      return i18n.plural(i18n.m.tray.moveMany.movedToSummary, count, {
        place: moved[0].destinationLabel,
      });
    }
    return i18n.plural(i18n.m.tray.moveMany.movedSummary, count);
  });

  async function loadPlaces(reset = false) {
    fromDevice = false;
    await loader.run(
      async () => {
        try {
          places = expectLoaded(
            await withTimeout(lookupTimeoutMs, (signal) =>
              api.GET("/api/locations", { signal }),
            ),
            i18n.m.tray.moveMany.placesLoadFailed,
          );
        } catch (error) {
          const cached = rememberedPlaces() as Place[];
          if (cached.length > 0) {
            places = cached;
            fromDevice = true;
            return;
          }
          throw error;
        }
      },
      { failedMessage: i18n.m.tray.moveMany.placesLoadFailed, reset },
    );

    if (loader.loaded) {
      await tick();
      scanBox?.focus();
    }
  }

  onMount(() => void loadPlaces());

  async function findTray(
    label: string,
  ): Promise<
    | { kind: "found"; tray: Schemas["ContainerResponse"] }
    | { kind: "notFound" }
    | { kind: "failed" }
  > {
    try {
      const res = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/containers/by-label/{label}", {
          params: { path: { label } },
          signal,
        }),
      );
      if (res.response.ok && res.data) {
        return { kind: "found", tray: res.data };
      }
      if (res.response.status === 404) {
        return { kind: "notFound" };
      }
      const cached = rememberedContainer(label);
      return cached ? { kind: "found", tray: cached } : { kind: "failed" };
    } catch {
      const cached = rememberedContainer(label);
      return cached ? { kind: "found", tray: cached } : { kind: "failed" };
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

  function submitScan(value: string) {
    code = "";
    void take(value, "input");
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
        problem = i18n.t(i18n.m.home.banners.noPlaceLabel, { code: label });
      } else if (place.kind === "Site") {
        problem = i18n.t(i18n.m.tray.view.siteScanError, { name: place.name });
      } else {
        target = place.id;
      }

      return !!place && place.kind !== "Site";
    }

    if (!chosen) {
      problem = i18n.m.tray.moveMany.choosePlaceFirst;
      return false;
    }

    const lookupLabel = normalizeTrayCode(label) ?? label;
    const found = await findTray(lookupLabel);

    if (found.kind === "failed") {
      problem = i18n.t(i18n.m.tray.moveMany.couldntCheck, { label });
      return false;
    }

    if (found.kind === "notFound") {
      problem = i18n.t(i18n.m.tray.moveMany.noTrayLabel, { code: label });
      return false;
    }

    const tray = found.tray;

    const lastMove = moved.find(
      (item) => item.label.toUpperCase() === tray.labelCode.toUpperCase(),
    );
    const currentLocationId = lastMove?.destinationId ?? tray.locationId;
    if (currentLocationId === chosen.id) {
      notice = i18n.t(i18n.m.tray.moveMany.alreadyAt, {
        code: tray.labelCode,
        place: chosen.label,
      });
      return false;
    }

    const destinationId = chosen.id;
    const destinationLabel = chosen.label;
    const outcome = await screenWork.record(
      work.move(tray.id, { locationId: destinationId }),
      i18n.t(i18n.m.tray.move.done, {
        code: tray.labelCode,
        place: destinationLabel,
      }),
    );

    if (!screenWork.isOpen()) {
      return false;
    }

    if (!isRecorded(outcome)) {
      problem = outcomeProblem(outcome);
      return false;
    }

    moved = [
      {
        containerId: tray.id,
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
      const outcome = await screenWork.undo(
        item.eventId,
        i18n.t(i18n.m.tray.moveMany.undoDescription, {
          code: item.label,
          place: item.destinationLabel,
        }),
        item.containerId,
      );

      if (!screenWork.isOpen()) {
        return;
      }

      if (isRecorded(outcome)) {
        moved = moved.filter((entry) => entry.eventId !== item.eventId);
        notice = i18n.t(i18n.m.tray.moveMany.undidMove, {
          code: item.label,
          place: item.destinationLabel,
        });
      } else {
        problem = undoProblem(outcome);
      }
    } finally {
      undoingId = null;
    }
  }
  function finish() {
    if (moved.length === 0) {
      onFinished(null);
      return;
    }
    const destinations = new Set(moved.map((item) => item.destinationId));
    const single = destinations.size === 1;
    onFinished({
      count: moved.length,
      summary: single
        ? i18n.plural(i18n.m.tray.moveMany.movedCountToSentence, moved.length, {
            place: moved[0].destinationLabel,
          })
        : i18n.plural(i18n.m.tray.moveMany.movedCountSentence, moved.length),
      eventIds: moved.map((item) => item.eventId),
      movedItems: moved.map((item) => ({
        eventId: item.eventId,
        containerId: item.containerId,
      })),
      destinationId: single ? moved[0].destinationId : null,
      destinationLabel: single ? moved[0].destinationLabel : null,
      anyQueued: moved.some((item) => item.queued),
    });
  }
</script>

<main>
  <PageHeader title={i18n.m.tray.moveMany.heading} />

  {#if loader.loading}
    <Loading text={i18n.m.tray.moveMany.loadingPlaces} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void loadPlaces(true)} />
  {:else if options.length === 0}
    <div class="card stack tight">
      <p>
        {#if isOwner}
          {i18n.m.tray.moveMany.noPlacesOwner}
        {:else}
          {i18n.m.tray.moveMany.noPlacesStaff}
        {/if}
      </p>
    </div>
  {:else}
    {#if fromDevice}
      <p class="muted">{i18n.m.tray.moveMany.fromDeviceNotice}</p>
    {/if}

    <label>
      {i18n.m.tray.moveMany.goingTo}
      <select
        bind:value={target}
        onchange={() => {
          problem = "";
          notice = "";
        }}
      >
        <option value={null}>{i18n.m.tray.moveMany.choosePlaceholder}</option>
        {#each options as option (option.id)}
          <option value={option.id}>{option.label}</option>
        {/each}
      </select>
    </label>

    {#if camera}
      <Camera
        continuous
        onScan={(scannedCode) => void take(scannedCode, "camera")}
        onCancel={() => (camera = false)}
      />
    {:else}
      <ScanInput
        bind:value={code}
        bind:input={scanBox}
        inputId="move-many-scan"
        label={chosen
          ? i18n.t(i18n.m.tray.moveMany.scanEachTray, {
              place: chosen.label,
            })
          : i18n.m.tray.moveMany.scanPlaceOrTray}
        placeholder={i18n.m.tray.moveMany.trayOrPlacePlaceholder}
        touchPlaceholder="C000012"
        submitLabel={i18n.m.tray.moveMany.moveIt}
        {cameraAvailable}
        {busy}
        submitDisabled={!code.trim()}
        onSubmit={submitScan}
        onCamera={() => (camera = true)}
      />
    {/if}

    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if notice}<p class="card notice" role="status">{notice}</p>{/if}

    {#if moved.length > 0}
      <ol class="timeline">
        {#each moved as item (item.eventId)}
          <li>
            <span class="timeline-what">{item.label}: {item.what}</span>
            <span class="muted credit">
              {item.queued
                ? i18n.t(i18n.m.tray.moveMany.queuedItem, {
                    place: item.destinationLabel,
                  })
                : i18n.t(i18n.m.tray.moveMany.movedItem, {
                    place: item.destinationLabel,
                  })}
            </span>
            <button
              type="button"
              class="link-button"
              disabled={busy || undoingId !== null}
              onclick={() => void undoMove(item)}
            >
              <Undo2 size={16} aria-hidden="true" />
              {i18n.m.common.undo}
            </button>
          </li>
        {/each}
      </ol>
    {/if}
  {/if}

  <!-- Stays in view however many trays have been scanned, and says what's happening without pushing the list about. -->
  <FormFooter
    primaryLabel={moved.length > 0 ? i18n.m.tray.moveMany.finishedMoving : ""}
    onPrimary={finish}
    secondaryLabel={moved.length > 0 ? "" : i18n.m.tray.moveMany.finishedMoving}
    onSecondary={finish}
    status={busy
      ? i18n.m.common.saving
      : moved.length > 0
        ? summaryHeading
        : ""}
    quiet={options.length === 0}
  />
</main>
