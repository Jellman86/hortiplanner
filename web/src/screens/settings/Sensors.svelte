<script lang="ts">
  import Pencil from "@lucide/svelte/icons/pencil";
  import PageHeader from "../PageHeader.svelte";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { takeThere } from "../../lib/reveal";
  import { showForm } from "../../lib/showForm";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import CopyButton from "./CopyButton.svelte";
  import SaveResult from "./SaveResult.svelte";
  import { readingAge } from "../../lib/climate";
  import { attempt, type Schemas } from "../../lib/types";
  import { workPlaces } from "../../lib/work";
  import { i18n } from "../../lib/i18n";

  // Temperature and humidity sensors, each in a place with its own key. The key is shown once, with what to put
  // in Home Assistant, and can be replaced if it's lost or seen by someone else.
  let { onBack }: { onBack: () => void } = $props();

  const loader = createLoader(
    i18n.m.settings.sensors.sensorsCouldntBeLoadedJustNow,
  );
  let sensors = $state<Schemas["SensorSummary"][]>([]);
  let places = $state<{ id: string; label: string }[]>([]);
  let form = $state({ name: "", locationId: "" });
  let editing = $state<string | null>(null);
  let shown = $state<{ name: string; key: string } | null>(null);
  let problem = $state("");
  let saved = $state("");
  /** What went wrong with one sensor, said on its own card. */
  let cardProblem = $state<{ id: string; text: string } | null>(null);

  let now = $state(new Date());
  const setProblem = (message: string) => (problem = message);
  const setCardProblem = (id: string) => (text: string) => {
    cardProblem = text ? { id, text } : null;
  };
  const placeName = (id: string) =>
    places.find((place) => place.id === id)?.label ??
    i18n.m.settings.sensors.aPlaceNoLongerUsed;

  async function load(reset = false) {
    await loader.run(
      async () => {
        now = new Date();
        const [sensorsRes, locRes] = await Promise.all([
          api.GET("/api/sensors"),
          api.GET("/api/locations"),
        ]);
        sensors = expectLoaded(
          sensorsRes,
          i18n.m.settings.sensors.sensorsCouldntBeLoadedJustNow,
        );
        places = workPlaces(
          expectLoaded(
            locRes,
            i18n.m.settings.sensors.sensorsCouldntBeLoadedJustNow,
          ),
        );
      },
      { reset },
    );
  }

  onMount(() => {
    const visible = () => {
      if (!document.hidden) void load();
    };
    void load();
    const timer = setInterval(() => void load(), 180_000);
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  });

  function reset() {
    editing = null;
    form = { name: "", locationId: "" };
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      problem = "";
      saved = "";
      const changing = editing !== null;
      const body = { name: form.name.trim(), locationId: form.locationId };
      const name = body.name;

      if (editing) {
        const { response } = await api.PUT("/api/sensors/{id}", {
          params: { path: { id: editing } },
          body,
        });
        problem = response.ok
          ? ""
          : response.status === 409
            ? i18n.m.settings.sensors.anotherSensorAlreadyHasThatName
            : i18n.m.settings.sensors.giveTheSensorANameAnd;
      } else {
        const { data, response } = await api.POST("/api/sensors", { body });
        shown = data ? { name, key: data.key } : null;
        problem = data
          ? ""
          : response.status === 409
            ? i18n.m.settings.sensors.anotherSensorAlreadyHasThatName
            : i18n.m.settings.sensors.giveTheSensorANameAnd;
      }

      if (!problem) {
        // A new sensor's key says it was added; a changed one needs its own word.
        if (changing) saved = i18n.m.settings.assistantSettings.saved;
        reset();
        await load();
      }
    }, setProblem);
  };

  const newKey = (sensor: Schemas["SensorSummary"]) => {
    if (
      !confirm(
        i18n.t(i18n.m.settings.sensors.giveANewKeyTheOld, {
          name: sensor.name,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      cardProblem = null;
      const { data, response } = await api.POST("/api/sensors/{id}/new-key", {
        params: { path: { id: sensor.id } },
      });
      if (!response.ok || !data) {
        cardProblem = {
          id: sensor.id,
          text: i18n.m.settings.sensors.aNewKeyCouldntBeCreated,
        };
        return;
      }
      shown = { name: sensor.name, key: data.key };
    }, setCardProblem(sensor.id));
  };

  const stop = (sensor: Schemas["SensorSummary"]) => {
    if (
      !confirm(
        i18n.t(i18n.m.settings.sensors.stopUsingItsKeyStopsWorking, {
          name: sensor.name,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      cardProblem = null;
      const { response } = await api.POST("/api/sensors/{id}/stop", {
        params: { path: { id: sensor.id } },
      });
      if (!response.ok) {
        cardProblem = {
          id: sensor.id,
          text: i18n.m.settings.sensors.thatSensorCouldntBeStoppedJust,
        };
        return;
      }
      await load();
    }, setCardProblem(sensor.id));
  };

  const homeAssistant = (key: string) => `rest_command:
  hortiplanner_reading:
    url: ${location.origin}/api/sensor-readings
    method: post
    headers:
      authorization: "Bearer ${key}"
    content_type: application/json
    payload: >-
      {"temperature": {{ states('sensor.greenhouse_temperature') | float }},
       "humidity": {{ states('sensor.greenhouse_humidity') | float }}}

automation:
  - alias: Send greenhouse readings to Hortiplanner
    trigger:
      - platform: time_pattern
        minutes: "/5"
    action:
      - service: rest_command.hortiplanner_reading`;

  const example = $derived(i18n.m.settings.sensors.temperature185Humidity72);
</script>

<main>
  <PageHeader
    title={i18n.m.settings.sensors.sensors}
    subtitle={i18n.m.settings.sensors.temperatureAndHumiditySensorsSendReadings}
  />
  {#if loader.loading}
    <Loading text={i18n.m.settings.sensors.loadingSensors} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}

    {#if shown}
      {#key shown.key}
        <div
          class="card alert-card level-soon stack"
          role="status"
          use:takeThere
        >
          <h2 class="form-heading" tabindex="-1">
            {i18n.t(i18n.m.settings.sensors.theKeyFor, { name: shown.name })}
          </h2>
          <p>
            {i18n.m.settings.sensors.copyItNowItWontBe}
          </p>
          <code class="sensor-key">{shown.key}</code>
          <div class="row">
            <CopyButton
              text={shown.key}
              label={i18n.m.settings.sensors.copyTheKey}
              main
            />
            <button
              type="button"
              class="secondary"
              onclick={() => {
                shown = null;
                void attempt(load, setProblem);
              }}
            >
              {i18n.m.common.done}
            </button>
          </div>
          <details>
            <summary>{i18n.m.settings.sensors.forHomeAssistant}</summary>
            <p class="muted">
              {i18n.m.settings.sensors.putThisInConfigurationYamlChange}
            </p>
            <pre class="sensor-config">{homeAssistant(shown.key)}</pre>
            <div class="row">
              <CopyButton
                text={homeAssistant(shown.key)}
                label={i18n.m.settings.sensors.copyThis}
              />
            </div>
          </details>
          <p class="muted">
            {#each i18n.parts( i18n.m.settings.sensors.anythingElseSendsAPostTo, { example } ) as part, index (index)}{#if part.key === "example"}<code>
                  {part.text}
                </code>{:else}{part.text}{/if}{/each}
            {i18n.m.settings.sensors.itCanSendUpToOne}
          </p>
        </div>
      {/key}
    {/if}

    <div class="split">
      <section>
        <form class="form-card stack" onsubmit={save} data-edit-form>
          <h2 class="form-heading">
            {editing
              ? i18n.m.settings.sensors.changeTheSensor
              : i18n.m.settings.sensors.addASensor}
          </h2>
          <label>
            {i18n.m.settings.sensors.name}
            <input
              bind:value={form.name}
              required
              maxlength="100"
              placeholder={i18n.m.settings.sensors.greenhouse1Sensor}
            />
          </label>
          <label>
            {i18n.m.settings.sensors.place}
            <select bind:value={form.locationId} required>
              <option value="">{i18n.m.settings.sensors.choose}</option>
              {#each places as place (place.id)}
                <option value={place.id}>{place.label}</option>
              {/each}
            </select>
          </label>
          <div class="row">
            <button type="submit">
              {editing
                ? i18n.m.common.save
                : i18n.m.settings.sensors.addThisSensor}
            </button>
            {#if editing}
              <button type="button" class="secondary" onclick={reset}>
                {i18n.m.common.cancel}
              </button>
            {/if}
          </div>
          <SaveResult {problem} {saved} />
        </form>
      </section>

      <section class="stack">
        {#each sensors as sensor (sensor.id)}
          {@const age = sensor.lastReadingAt
            ? readingAge(sensor.lastReadingAt, now)
            : null}
          <div class="card stack tight">
            <strong>{sensor.name}</strong>
            <span>{placeName(sensor.locationId)}</span>
            <span class={age?.stale ? "problem" : "muted"}>
              {age
                ? i18n.t(i18n.m.settings.sensors.lastHeard, { age: age.words })
                : i18n.m.settings.sensors.notHeardFromYet}
            </span>
            <div class="row">
              <button
                class="link-button"
                onclick={() => {
                  editing = sensor.id;
                  form = { name: sensor.name, locationId: sensor.locationId };
                  problem = "";
                  saved = "";
                  void showForm();
                }}
              >
                <Pencil size={16} aria-hidden="true" />{i18n.m.common.change}
              </button>
              <button class="link-button" onclick={() => newKey(sensor)}>
                {i18n.m.settings.sensors.giveItANewKey}
              </button>
              <button
                class="link-button danger-link"
                onclick={() => stop(sensor)}
              >
                <Trash2 size={16} aria-hidden="true" />{i18n.m.settings.sensors
                  .stopUsing}
              </button>
            </div>
            {#if cardProblem?.id === sensor.id}
              <SaveResult problem={cardProblem.text} />
            {/if}
          </div>
        {:else}
          <p class="note-empty muted">
            {i18n.m.settings.sensors.thereAreNoSensorsYet}
          </p>
        {/each}
      </section>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
