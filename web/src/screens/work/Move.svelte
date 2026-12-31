<script lang="ts">
  import { rememberedPlaces, rememberPlaces } from "../../lib/offline";
  import { i18n } from "../../lib/i18n";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import type { Schemas } from "../../lib/types";
  import {
    findPlaceByCode,
    isPlaceCode,
    trayPlaces,
    type Place,
  } from "../../lib/places";
  import { isoDay } from "../../lib/days";
  import { isRecorded, outcomeProblem, work } from "../../lib/work";
  import { signal } from "../../lib/feedback";
  import LoadError from "../LoadError.svelte";
  import FormFooter from "../FormFooter.svelte";
  import ActionFrame from "./ActionFrame.svelte";
  import Camera from "./Camera.svelte";
  import ScanInput from "./ScanInput.svelte";

  let {
    container,
    health = null,
    isOwner = false,
    when,
    workDay,
    onChangeDay,
    onDone,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    health?: Schemas["PlantHealthStatus"] | null;
    isOwner?: boolean;
    /** When the work was done, if not just now. */
    when?: string;
    workDay?: string;
    onChangeDay?: (day: string) => void;
    onDone: (message: string, eventId: string) => void;
    onCancel: () => void;
  } = $props();

  let all = $state<Place[]>([]);
  let places = $state<{ id: string; label: string }[]>([]);
  let placesFromDevice = $state(false);
  let placesFailed = $state(false);
  let code = $state("");
  // A long list is quicker to narrow down than to scroll. The scan box still has the keyboard to begin with.
  const fewEnough = 8;
  let query = $state("");
  const shownPlaces = $derived.by(() => {
    const words = query.trim().toLocaleLowerCase(i18n.locale);
    return words
      ? places.filter((place) =>
          place.label.toLocaleLowerCase(i18n.locale).includes(words),
        )
      : places;
  });
  let scanBox = $state<HTMLInputElement | null>(null);
  let camera = $state(false);
  const cameraAvailable = !!navigator.mediaDevices?.getUserMedia;
  let problem = $state("");
  let busy = $state(false);
  let inspectorOrdered = $state(false);
  let inspectorWho = $state("");
  let inspectorOn = $state(isoDay(new Date()));
  let inspectorNote = $state("");
  const needsInspector = $derived(Boolean(health?.onHold));
  const inspectorReady = $derived(
    !needsInspector ||
      (isOwner &&
        inspectorOrdered &&
        inspectorWho.trim().length > 0 &&
        inspectorNote.trim().length > 0 &&
        inspectorOn.length > 0),
  );
  const screenWork = useScreenWork();

  async function loadPlaces() {
    placesFromDevice = false;
    placesFailed = false;
    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/locations", { signal }),
      );
      if (response.ok && Array.isArray(data)) {
        rememberPlaces(data);
        all = data;
      } else {
        const saved = rememberedPlaces() as Place[];
        all = saved;
        if (saved.length > 0) {
          placesFromDevice = true;
        } else {
          placesFailed = true;
        }
      }
    } catch {
      const saved = rememberedPlaces() as Place[];
      all = saved;
      if (saved.length > 0) {
        placesFromDevice = true;
      } else {
        placesFailed = true;
      }
    }

    places = trayPlaces(all).filter(
      (place) => place.id !== container.locationId,
    );
  }

  onMount(async () => {
    await loadPlaces();

    // Ready for a USB scanner straight away.
    scanBox?.focus();
  });

  async function move(place: { id: string; label: string }) {
    if (needsInspector && !inspectorReady) {
      problem = i18n.m.tray.move.confirmInspectorFirst;
      return;
    }

    busy = true;
    problem = "";
    const baseDescription = i18n.t(i18n.m.tray.move.done, {
      code: container.labelCode,
      place: place.label,
    });
    const description = workDay
      ? withRecordedDay(baseDescription, workDay)
      : baseDescription;
    const inspectorInstruction = needsInspector
      ? {
          who: inspectorWho.trim(),
          instructedOn: inspectorOn,
          note: inspectorNote.trim(),
        }
      : undefined;
    const outcome = await screenWork.record(
      work.move(
        container.id,
        {
          locationId: place.id,
          ...(inspectorInstruction ? { inspectorInstruction } : {}),
        },
        when,
      ),
      description,
    );
    busy = false;

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      onDone(description, outcome.eventId);
    } else {
      problem = outcomeProblem(outcome);
    }
  }

  function submitScan(value: string) {
    take(value);
    code = "";
  }

  function take(label: string) {
    const place = isPlaceCode(label) ? findPlaceByCode(label, all) : undefined;
    const option = places.find((item) => item.id === place?.id);
    signal(!!option);

    if (option) {
      void move(option);
    } else if (place && place.id === container.locationId) {
      problem = i18n.t(i18n.m.tray.view.alreadyOnPlace, {
        code: container.labelCode,
        place: place.path,
      });
    } else if (place?.kind === "Site") {
      problem = i18n.t(i18n.m.tray.view.siteScanError, { name: place.name });
    } else {
      problem = i18n.m.tray.move.notAPlace;
    }
  }
</script>

<ActionFrame
  title={i18n.m.tray.move.title}
  {problem}
  {onCancel}
  {container}
  {busy}
  {when}
  {workDay}
  {onChangeDay}
  hideBack
>
  {#if needsInspector && isOwner}
    <div class="card notice stack">
      <p>
        {#each i18n.parts( i18n.m.tray.move.holdNotice, { lead: i18n.m.tray.move.holdLead } ) as part, index (index)}{#if part.key}<strong>
              {part.text}
            </strong>{:else}{part.text}{/if}{/each}
      </p>
      <label class="tick">
        <input type="checkbox" bind:checked={inspectorOrdered} />
        {i18n.m.tray.move.inspectorOrderedCheckbox}
      </label>
      {#if inspectorOrdered}
        <div class="field-row">
          <label>
            {i18n.m.tray.move.inspectorNameLabel}
            <input
              bind:value={inspectorWho}
              required
              maxlength="120"
              placeholder={i18n.m.tray.move.inspectorNamePlaceholder}
            />
          </label>
          <label>
            {i18n.m.tray.move.inspectorDateLabel}
            <input
              type="date"
              bind:value={inspectorOn}
              max={isoDay(new Date())}
              required
            />
          </label>
        </div>
        <label>
          {i18n.m.tray.move.inspectorNoteLabel}
          <input
            bind:value={inspectorNote}
            required
            maxlength="500"
            placeholder={i18n.m.tray.move.inspectorNotePlaceholder}
          />
        </label>
      {/if}
    </div>
  {/if}
  {#if camera}
    <Camera
      continuous
      onScan={(scannedCode) => take(scannedCode)}
      onCancel={() => (camera = false)}
    />
  {:else}
    <ScanInput
      bind:value={code}
      bind:input={scanBox}
      inputId="move-place-scan"
      label={i18n.m.tray.move.scanLabel}
      placeholder={i18n.m.tray.move.placeCodePlaceholder}
      touchPlaceholder="P0003"
      submitLabel={i18n.m.tray.move.moveHereButton}
      {cameraAvailable}
      busy={busy || !inspectorReady}
      submitDisabled={!code.trim()}
      onSubmit={submitScan}
      onCamera={() => (camera = true)}
    />
  {/if}
  {#if placesFailed}
    <LoadError
      message={i18n.m.tray.move.placesLoadFailed}
      onRetry={() => void loadPlaces()}
    />
  {:else if placesFromDevice}
    <LoadError
      message={i18n.m.tray.move.placesFromDevice}
      onRetry={() => void loadPlaces()}
    />
  {/if}
  <p class="muted">{i18n.m.tray.move.orChoose}</p>
  {#if !busy && needsInspector && !inspectorReady}
    <p class="muted">{i18n.m.tray.move.inspectorPendingHint}</p>
  {/if}
  {#if places.length > fewEnough}
    <label class="narrow">
      {i18n.m.work.healthCheck.findPlaceLabel}
      <input
        type="search"
        autocomplete="off"
        bind:value={query}
        placeholder={i18n.m.work.healthCheck.placeNamePlaceholder}
      />
    </label>
  {/if}
  <div class="stack choices">
    {#each shownPlaces as place (place.id)}
      <button
        class="secondary"
        disabled={busy || !inspectorReady}
        onclick={() => move(place)}
      >
        {place.label}
      </button>
    {:else}
      {#if query.trim()}
        <p class="muted note-empty" role="status">
          {i18n.t(i18n.m.work.healthCheck.noMatchingPlace, {
            query: query.trim(),
          })}
        </p>
      {/if}
    {/each}
  </div>
  <FormFooter cancelLabel={i18n.m.common.cancel} {onCancel} quiet />
</ActionFrame>
