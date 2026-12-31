<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import EmptyState from "../EmptyState.svelte";
  import HubNav from "../HubNav.svelte";
  import PageHeader from "../PageHeader.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Droplets from "@lucide/svelte/icons/droplets";
  import Settings from "@lucide/svelte/icons/settings";
  import Thermometer from "@lucide/svelte/icons/thermometer";
  import { onMount } from "svelte";
  import { aboutPlace, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import {
    climateDays,
    degrees,
    percent,
    readingAge,
    type HourPoint,
  } from "../../lib/climate";
  import { dayLabel } from "../../lib/dates";
  import { type Schemas } from "../../lib/types";
  import ClimateChart from "./ClimateChart.svelte";
  import { i18n } from "../../lib/i18n";

  // How warm and damp each place with a sensor is, now and over the last days.
  let {
    onBack,
    onAsk,
    onOpenSensors,
  }: {
    onBack: () => void;
    /** Asks Ask Hortiplanner about a place, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    /** Opens Settings, Sensors for the owner. */
    onOpenSensors?: () => void;
  } = $props();

  type Place = Schemas["PlaceClimate"];

  const spans = [
    {
      days: 1,
      get label() {
        return i18n.m.places.climate.today;
      },
    },
    {
      days: 7,
      get label() {
        return i18n.m.places.climate.n7Days;
      },
    },
    {
      days: 31,
      get label() {
        return i18n.m.places.climate.n31Days;
      },
    },
  ];

  const loader = createLoader(
    i18n.m.places.climate.climateReadingsCouldntBeLoadedJust,
  );
  const historyLoader = createLoader(
    i18n.m.places.climate.climateHistoryCouldntBeLoadedJust,
  );
  let places = $state<Place[]>([]);
  let opened = $state<Place | null>(null);

  crumbs(() => (opened ? [{ label: opened.place }] : []));
  let days = $state(7);
  let history = $state<Schemas["PlaceClimateHistory"] | null>(null);
  let problem = $state("");

  let now = $state(new Date());

  async function refresh(reset = false) {
    await loader.run(
      async () => {
        now = new Date();
        places = expectLoaded(
          await api.GET("/api/climate"),
          i18n.m.places.climate.climateReadingsCouldntBeLoadedJust,
        );
      },
      { reset },
    );
  }

  async function loadHistory(place: Place, span: number) {
    history = null;
    await historyLoader.run(
      async () => {
        const result = expectLoaded(
          await api.GET("/api/climate/{locationId}", {
            params: {
              path: { locationId: place.locationId },
              query: { days: span },
            },
          }),
          i18n.m.places.climate.climateHistoryCouldntBeLoadedJust,
        );
        if (opened?.locationId === place.locationId && days === span) {
          history = result;
        }
      },
      { reset: true },
    );
  }

  onMount(() => {
    const visible = () => {
      if (!document.hidden) void refresh();
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 180_000);
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  });

  $effect(() => {
    const place = opened;
    const span = days;
    if (place) {
      void loadHistory(place, span);
    } else {
      history = null;
    }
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
    page: subject?.title ?? i18n.m.places.climate.climate,
    about: subject,
    showing: null,
  }));
</script>

{#if opened}
  {@const place = opened}
  <main class="page-wide">
    <div class="detail-top">
      <button
        type="button"
        class="secondary detail-back"
        onclick={() => (opened = null)}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {i18n.m.places.climate.backToClimate}
      </button>
    </div>
    <PageHeader title={place.place} />
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void refresh()} />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <div
      class="segmented"
      role="group"
      aria-label={i18n.m.places.climate.howFarBack}
    >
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
    {#if historyLoader.loading}
      <Loading text={i18n.m.places.climate.loadingClimateHistory} />
    {:else if historyLoader.failed}
      <LoadError
        message={historyLoader.problem}
        onRetry={() => void loadHistory(place, days)}
      />
    {:else if history}
      {#if historyLoader.reloadFailed}
        <LoadError
          message={historyLoader.problem}
          onRetry={() => void loadHistory(place, days)}
        />
      {/if}
      <div class="card stack">
        <ClimateChart
          title={i18n.m.places.climate.temperature}
          points={temperature}
          {since}
          until={now.getTime()}
          format={(value) =>
            `${Number.isInteger(value) ? value : value.toFixed(1)}°`}
          colour="var(--chart-warm)"
        />
        <ClimateChart
          title={i18n.m.places.climate.humidity}
          points={humidity}
          {since}
          until={now.getTime()}
          format={(value) => `${Math.round(value)}%`}
          colour="var(--chart-cool)"
        />
        <p class="muted">
          {i18n.m.places.climate.theLineIsEachHoursAverage}
        </p>
      </div>
      {#if table.length > 0}
        <details class="card day-table">
          <summary>{i18n.m.places.climate.dayByDay}</summary>
          <div class="table-wrap">
            <table class="climate-table">
              <thead>
                <tr>
                  <th>{i18n.m.places.climate.day}</th>
                  <th>{i18n.m.places.climate.lowest}</th>
                  <th>{i18n.m.places.climate.highest}</th>
                  <th>{i18n.m.places.climate.humidity}</th>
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
    {/if}
  </main>
{:else}
  <main class="page-wide">
    <PageHeader title={i18n.m.places.climate.climate}>
      {#snippet extra()}
        {#if onOpenSensors && places.length > 0}
          <button type="button" class="secondary" onclick={onOpenSensors}>
            <Settings size={16} aria-hidden="true" />
            {i18n.m.places.climate.manageSensors}
          </button>
        {/if}
      {/snippet}
    </PageHeader>
    <HubNav page="climate" />
    <p class="muted">
      {onOpenSensors
        ? i18n.m.places.climate.thisShowsHowWarmAndDampOwner
        : i18n.m.places.climate.thisShowsHowWarmAndDamp}
    </p>
    {#if loader.loading}
      <Loading text={i18n.m.places.climate.loadingClimateReadings} />
    {:else if loader.failed}
      <LoadError message={loader.problem} onRetry={() => void refresh(true)} />
    {:else}
      {#if loader.reloadFailed}
        <LoadError message={loader.problem} onRetry={() => void refresh()} />
      {/if}
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
      {#if places.length === 0}
        <EmptyState
          icon={Thermometer}
          title={i18n.m.places.climate.emptyTitle}
          body={onOpenSensors
            ? i18n.m.places.climate.emptyBodyOwner
            : i18n.m.places.climate.emptyBodyStaff}
          actionLabel={onOpenSensors ? i18n.m.places.climate.setUpSensors : ""}
          actionIcon={Settings}
          onAction={onOpenSensors}
        />
      {/if}
      <div class="card-grid">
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
                  {i18n.t(i18n.m.places.climate.todayTo, {
                    lowestTemperature: degrees(place.today.lowestTemperature),
                    highestTemperature: degrees(place.today.highestTemperature),
                  })}
                </span>
              {/if}
              <span class={age?.stale ? "problem" : "muted"}>
                {age?.stale
                  ? i18n.t(i18n.m.places.climate.theLastReadingWas, {
                      age: age.words,
                    })
                  : i18n.t(i18n.m.places.climate.read, { age: age?.words })}
              </span>
            {:else}
              <span class="muted">
                {i18n.m.places.climate.thereAreNoReadingsYet}
              </span>
            {/if}
          </button>
        {/each}
      </div>
    {/if}
    <button class="back" onclick={onBack}>{i18n.m.common.back}</button>
  </main>
{/if}
