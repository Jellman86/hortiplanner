<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import { rememberedPlaces } from "../../lib/offline";
  import { trayPlaces, type Place } from "../../lib/places";
  import { useScreenWork } from "../../lib/screenWork";
  import type { Schemas } from "../../lib/types";
  import { isRecorded, outcomeProblem, work } from "../../lib/work";

  // Where a batch's trays are, with a move for each, so a batch can be moved from Edit batch as well as from its
  // tray. A move is recorded straight away, like Move on the tray, not with the batch's other changes.
  let { batchId }: { batchId: string } = $props();

  type Tray = Pick<
    Schemas["ProductionRow"],
    "containerId" | "labelCode" | "locationId" | "locationName"
  >;

  let trays = $state<Tray[]>([]);
  let places = $state<{ id: string; label: string }[]>([]);
  let moving = $state<string | null>(null);
  let destination = $state("");
  let busy = $state(false);
  const screenWork = useScreenWork();
  let message = $state("");
  let problem = $state("");

  const placeName = (tray: Tray) =>
    places.find((place) => place.id === tray.locationId)?.label ??
    tray.locationName ??
    i18n.m.work.batchWhere.noPlaceRecorded;

  async function loadTrays() {
    const { data, response } = await api.GET("/api/production");
    if (!response.ok || !data) {
      problem = i18n.m.work.batchWhere.loadFailed;
      return;
    }
    const rows = data;

    // One entry per tray, however many lines of this batch it holds.
    trays = rows.filter(
      (row, index) =>
        row.batchId === batchId &&
        rows.findIndex(
          (other) =>
            other.batchId === batchId && other.containerId === row.containerId,
        ) === index,
    );
  }

  onMount(async () => {
    try {
      const { data, response } = await api.GET("/api/locations");
      if (response.ok && data) {
        places = trayPlaces(data as Place[]);
      } else {
        places = trayPlaces(rememberedPlaces() as Place[]);
        problem = i18n.m.work.batchWhere.placesFromDevice;
      }
      await loadTrays();
    } catch {
      places = trayPlaces(rememberedPlaces() as Place[]);
    }
  });

  async function move(tray: Tray) {
    const place = places.find((item) => item.id === destination);

    if (!place) {
      problem = i18n.m.work.batchWhere.chooseDestination;
      return;
    }

    busy = true;
    problem = "";
    const outcome = await screenWork.record(
      work.move(tray.containerId, { locationId: place.id }),
      i18n.t(i18n.m.work.batchWhere.movedWaiting, {
        code: tray.labelCode,
        place: place.label,
      }),
    );
    busy = false;

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      message = i18n.t(i18n.m.work.batchWhere.movedDone, {
        code: tray.labelCode,
        place: place.label,
      });
      moving = null;
      destination = "";

      try {
        await loadTrays();
      } catch {
        // The move is saved; the list catches up when there's a signal.
      }
    } else {
      problem = outcomeProblem(outcome);
    }
  }
</script>

{#if trays.length > 0 || problem}
  <section class="stack tight" aria-labelledby="batch-where">
    <h2 class="form-heading" id="batch-where">
      {i18n.m.work.batchWhere.heading}
    </h2>
    {#if message}<p class="card done" role="status">{message}</p>{/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if trays.length > 0}
      <ul class="plain-list stack tight">
        {#each trays as tray (tray.containerId)}
          <li class="card stack tight">
            <span><strong>{tray.labelCode}</strong> · {placeName(tray)}</span>
            {#if moving === tray.containerId}
              <label>
                {i18n.m.work.batchWhere.moveToLabel}
                <select bind:value={destination}>
                  <option value="">
                    {i18n.m.work.batchWhere.choosePlaceholder}
                  </option>
                  {#each places.filter((place) => place.id !== tray.locationId) as place (place.id)}
                    <option value={place.id}>{place.label}</option>
                  {/each}
                </select>
              </label>
              <div class="row">
                <button
                  type="button"
                  disabled={busy || !destination}
                  onclick={() => move(tray)}
                >
                  {i18n.m.work.batchWhere.moveIt}
                </button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => {
                    moving = null;
                    destination = "";
                    problem = "";
                  }}
                >
                  {i18n.m.common.cancel}
                </button>
              </div>
            {:else}
              <button
                type="button"
                class="secondary"
                onclick={() => {
                  moving = tray.containerId;
                  destination = "";
                  message = "";
                }}
              >
                {i18n.m.work.batchWhere.move}
              </button>
            {/if}
          </li>
        {/each}
      </ul>
      <p class="muted">{i18n.m.work.batchWhere.savedStraightAway}</p>
    {/if}
  </section>
{/if}
