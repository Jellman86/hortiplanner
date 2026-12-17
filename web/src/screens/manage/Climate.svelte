<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import HubNav from "../HubNav.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Droplets from "@lucide/svelte/icons/droplets";
  import Thermometer from "@lucide/svelte/icons/thermometer";
  import { onMount } from "svelte";
  import { aboutPlace, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { api } from "../../api/client";
  import {
    climateDays,
    degrees,
    percent,
    readingAge,
    type HourPoint,
  } from "../../lib/climate";
  import { dayLabel } from "../../lib/dates";
  import { attempt, type Schemas } from "../../lib/types";
  import ClimateChart from "./ClimateChart.svelte";

  // How warm and damp each place with a sensor is, now and over the last days.
  let {
    onBack,
    onAsk,
  }: {
    onBack: () => void;
    /** Asks Ask Hortiplanner about a place, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
  } = $props();

  type Place = Schemas["PlaceClimate"];

  const spans = [
    { days: 1, label: "Today" },
    { days: 7, label: "7 days" },
    { days: 31, label: "31 days" },
  ];

  let places = $state<Place[]>([]);
  let loaded = $state(false);
  let opened = $state<Place | null>(null);

  crumbs(() => (opened ? [{ label: opened.place }] : []));
  let days = $state(7);
  let history = $state<Schemas["PlaceClimateHistory"] | null>(null);
  let problem = $state("");

  let now = $state(new Date());
  const setProblem = (message: string) => (problem = message);

  onMount(() => {
    const refresh = () =>
      void attempt(async () => {
        now = new Date();
        places = (await api.GET("/api/climate")).data ?? [];
        loaded = true;
      }, setProblem);
    const visible = () => {
      if (!document.hidden) refresh();
    };
    refresh();
    const timer = setInterval(refresh, 180_000);
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  });

  $effect(() => {
    const place = opened;
    const span = days;
    void now;
    let current = true;
    history = null;

    if (place) {
      void attempt(
        async () => {
          const result =
            (
              await api.GET("/api/climate/{locationId}", {
                params: {
                  path: { locationId: place.locationId },
                  query: { days: span },
                },
              })
            ).data ?? null;
          if (current) history = result;
        },
        (message) => {
          if (current) setProblem(message);
        },
      );
    }
    return () => {
      current = false;
    };
  });

  const hours = $derived(history?.hours ?? []);
  const temperature = $derived<HourPoint[]>(
    hours
      .filter((hour) => hour.temperature != null)
      .map((hour) => ({
        at: new Date(hour.hour).getTime() + 1_800_000,
        value: Number(hour.temperature),
        low: Number(hour.lowestTemperature),
        high: Number(hour.highestTemperature),
      })),
  );
  const humidity = $derived<HourPoint[]>(
    hours
      .filter((hour) => hour.humidity != null)
      .map((hour) => ({
        at: new Date(hour.hour).getTime() + 1_800_000,
        value: Number(hour.humidity),
      })),
  );
  const since = $derived(history ? new Date(history.since).getTime() : 0);
  const table = $derived(climateDays(hours));
  const subject = $derived(
    opened
      ? aboutPlace(
          opened.locationId,
          opened.place.split(", ").at(-1) ?? opened.place,
        )
      : null,
  );
  describePage(() => ({
    page: subject?.title ?? "Climate",
    about: subject,
    showing: null,
  }));
</script>

{#if opened}
  {@const place = opened}
  <main>
    <div class="detail-top">
      <button
        type="button"
        class="secondary detail-back"
        onclick={() => (opened = null)}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to climate
      </button>
    </div>
    <h1>{place.place}</h1>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <div class="segmented" role="group" aria-label="How far back">
      {#each spans as span (span.days)}
        <button
          class={days === span.days ? "" : "secondary"}
          aria-pressed={days === span.days}
          onclick={() => (days = span.days)}
        >
          {span.label}
        </button>
      {/each}
    </div>
    {#if history}
      <div class="card stack">
        <ClimateChart
          title="Temperature"
          points={temperature}
          {since}
          until={now.getTime()}
          format={(value) =>
            `${Number.isInteger(value) ? value : value.toFixed(1)}°`}
          colour="var(--chart-warm)"
        />
        <ClimateChart
          title="Humidity"
          points={humidity}
          {since}
          until={now.getTime()}
          format={(value) => `${Math.round(value)}%`}
          colour="var(--chart-cool)"
        />
        <p class="muted">
          The line is each hour's average; the shading runs from the hour's
          lowest to its highest. A gap means nothing was heard then.
        </p>
      </div>
      {#if table.length > 0}
        <details class="card">
          <summary>Day by day</summary>
          <div class="table-wrap">
            <table class="climate-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Lowest</th>
                  <th>Highest</th>
                  <th>Humidity</th>
                </tr>
              </thead>
              <tbody>
                {#each table as row (row.day)}
                  <tr>
                    <td>{dayLabel(row.day, now)}</td>
                    <td>{degrees(row.lowest)}</td>
                    <td>{degrees(row.highest)}</td>
                    <td>{percent(row.humidity)}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </details>
      {/if}
      <!-- Named as on its own page, without the places it sits in. -->
      <AskAboutButton about={subject!} {onAsk} />
    {:else}
      <p class="muted">Loading…</p>
    {/if}
  </main>
{:else}
  <main>
    <h1>Climate</h1>
    <HubNav page="climate" />
    <p class="muted">
      This shows how warm and damp each place is, from the readings its sensors
      send in. The owner adds sensors under Settings, Sensors.
    </p>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if loaded && places.length === 0}
      <p class="note-empty muted">There are no sensors yet.</p>
    {/if}
    <div class="stack">
      {#each places as place (place.locationId)}
        {@const age = place.latest
          ? readingAge(place.latest.takenAt, now)
          : null}
        <button class="climate-card" onclick={() => (opened = place)}>
          <strong class="climate-place">{place.place}</strong>
          {#if place.latest}
            <span class="climate-now">
              <span>
                <Thermometer size={20} />
                <strong>{degrees(place.latest.temperature)}</strong>
              </span>
              <span>
                <Droplets size={20} />
                <strong>{percent(place.latest.humidity)}</strong>
              </span>
            </span>
            {#if place.today}
              <span class="muted">
                Today {degrees(place.today.lowestTemperature)} to {degrees(
                  place.today.highestTemperature,
                )}
              </span>
            {/if}
            <span class={age?.stale ? "problem" : "muted"}>
              {age?.stale ? "The last reading was" : "Read"}
              {age?.words}
            </span>
          {:else}
            <span class="muted">There are no readings yet.</span>
          {/if}
        </button>
      {/each}
    </div>
    <button class="back" onclick={onBack}>Back</button>
  </main>
{/if}
