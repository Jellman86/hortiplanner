<script lang="ts">
  import CameraIcon from "@lucide/svelte/icons/camera";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { onMount, untrack } from "svelte";
  import { api } from "../../api/client";
  import {
    benchCheckResult,
    saveBenchChecks,
    unexplained,
    type BenchCheck,
  } from "../../lib/benchHealth";
  import { listWords } from "../../lib/familyTree";
  import {
    checkablePlaces,
    checkSummary,
    coveredBy,
    traysInPlaces,
  } from "../../lib/healthCheck";
  import { findPlaceByCode, type Place } from "../../lib/places";
  import type { ProductionRow } from "../../lib/production";
  import {
    focusHeading,
    onStepChange,
    pushStep,
    stepOf,
  } from "../../lib/steps";
  import type { Schemas } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import HelpTip from "../HelpTip.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import BenchHealthList from "./BenchHealthList.svelte";
  import Camera from "./Camera.svelte";

  let {
    placeIds,
    onDone,
    onCancel,
  }: {
    placeIds?: string[];
    onDone: (message: string) => void;
    onCancel: () => void;
  } = $props();

  const titles = [
    "Where are you checking?",
    "What did you find?",
    "Check and save",
  ];
  const initial = untrack(() => (placeIds?.length ? 2 : 1));
  let step = $state(initial);
  let furthest = $state(initial);
  let places = $state<Place[]>([]);
  let rows = $state<ProductionRow[]>([]);
  let selected = $state<string[]>(untrack(() => [...(placeIds ?? [])]));
  let checks = $state<BenchCheck[]>([]);
  let loaded = $state(false);
  let loadFailed = $state(false);
  let query = $state("");
  let code = $state("");
  let camera = $state(false);
  let problem = $state("");
  let busy = $state(false);
  let attempted = $state(false);
  let saved = $state({ trays: 0, minor: 0, held: 0 });
  const pending: Record<string, Schemas["PlantHealthRequest"]> = {};

  const options = $derived(checkablePlaces(places, rows));
  const filtered = $derived(
    options.filter(({ place }) =>
      (place.path ?? place.name)
        .toLocaleLowerCase("en-GB")
        .includes(query.trim().toLocaleLowerCase("en-GB")),
    ),
  );
  const groups = $derived(traysInPlaces(selected, places, rows));
  const trayCount = $derived(
    groups.reduce((count, group) => count + group.trays.length, 0),
  );
  const names = $derived(
    listWords(
      places
        .filter(
          (place) =>
            selected.includes(place.id) &&
            !coveredBy(place.id, selected, places),
        )
        .map((place) => place.name),
    ),
  );
  const count = $derived(
    `${checks.length} ${checks.length === 1 ? "tray" : "trays"}`,
  );
  const reporting = $derived(
    checks.filter((check) => check.outcome === "Suspected").length,
  );

  async function load() {
    loadFailed = false;
    try {
      const [locations, production] = await Promise.all([
        api.GET("/api/locations"),
        api.GET("/api/production"),
      ]);
      if (!locations.response.ok || !production.response.ok) {
        loadFailed = true;
        return;
      }
      places = (locations.data ?? []).filter((place) => !place.archived);
      rows = production.data ?? [];
      if (initial === 2) prepare();
      loaded = true;
    } catch {
      loadFailed = true;
    }
  }

  onMount(() => {
    void load();
    return onStepChange(() => {
      if (!busy && !attempted) {
        const kept = stepOf<number>("healthStep") ?? initial;
        step = Math.min(kept, furthest);
        problem = "";
        camera = false;
      }
    });
  });

  function prepare() {
    const previous = new Map(checks.map((check) => [check.id, check]));
    checks = groups.flatMap(({ placeName, trays }) =>
      trays.map(
        (tray) =>
          previous.get(tray.id) ?? {
            ...tray,
            placeName,
            outcome: "Clear",
            findings: "",
            problem: "",
          },
      ),
    );
  }

  function choose(id: string, checked: boolean) {
    selected = checked
      ? [...new Set([...selected, id])]
      : selected.filter((item) => item !== id);
    furthest = 1;
    problem = "";
  }

  function scan(value: string) {
    camera = false;
    const place = findPlaceByCode(value, places);
    if (!place || !options.some((item) => item.place.id === place.id)) {
      problem =
        "We couldn't find a place with trays for that label. Check the label or choose a place below.";
      return;
    }
    if (!coveredBy(place.id, selected, places)) choose(place.id, true);
    code = "";
    query = "";
  }

  function visit(next: number) {
    step = next;
    furthest = Math.max(furthest, next);
    problem = "";
    camera = false;
    pushStep("healthStep", next);
    window.scrollTo(0, 0);
    void focusHeading();
  }

  function next() {
    if (step === 1) {
      prepare();
      visit(2);
      return;
    }
    const missing = unexplained(checks);
    for (const check of checks) {
      check.problem = missing.includes(check)
        ? "Please write down what you found on this tray."
        : "";
    }
    if (missing.length) {
      problem = `Please write down what you found on ${listWords(missing.map((check) => check.labelCode))}.`;
      return;
    }
    visit(3);
  }

  async function save() {
    if (busy || checks.length === 0) return;
    busy = true;
    attempted = true;
    problem = "";
    const result = await saveBenchChecks(
      checks,
      pending,
      async (id, body) =>
        (
          await api.POST("/api/containers/{id}/plant-health", {
            params: { path: { id } },
            body,
          })
        ).response,
    );
    saved.trays += result.trays;
    saved.minor += result.minor;
    saved.held += result.held;
    const done = new Set(result.done);
    checks = checks.filter((check) => !done.has(check.id));
    busy = false;
    const message = benchCheckResult(saved, checks.length);
    if (checks.length) problem = message;
    else onDone(message);
  }
</script>

{#snippet aphaNotice()}
  <div class="card notice stack">
    <p>
      {reporting === 1 ? "The tray" : `The ${reporting} trays`} you are reporting
      will go on a plant health hold. Keep the plants isolated. Do not move, sell
      or treat them. Report what you found to APHA straight away on 0300 1000 313.
    </p>
    <a
      class="small-button"
      href="https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease"
      target="_blank"
      rel="noopener"
      ><ExternalLink size={16} aria-hidden="true" />Go to APHA reporting
      guidance</a
    >
  </div>
{/snippet}

<main class="stack health-wizard">
  <div class="health-heading">
    <h1>{titles[step - 1]}</h1>
    <HelpTip
      topic="the plant health check"
      text={helpCopy.terms.healthCheckWizard}
    />
  </div>
  <WizardSteps
    steps={titles}
    current={step}
    {busy}
    canVisit={(target) => !attempted && target < step}
    onSelect={visit}
  />

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if loadFailed}
    <p class="problem" role="alert">
      The places and trays couldn't be loaded. Check your signal and try again.
    </p>
    <div><button class="secondary" onclick={load}>Try again</button></div>
  {:else if !loaded}
    <p class="muted" role="status">We're looking up the places and trays.</p>
  {:else if step === 1}
    {#if options.length === 0}
      <p class="card muted">There are no places with trays to check.</p>
    {:else}
      <form
        class="card scan-place"
        onsubmit={(event) => {
          event.preventDefault();
          scan(code);
        }}
      >
        <label
          >Scan a place's label <input
            bind:value={code}
            autocomplete="off"
            autocapitalize="characters"
          /></label
        >
        <button type="submit" class="secondary" disabled={!code.trim()}
          >Add this place</button
        >
        {#if typeof navigator.mediaDevices?.getUserMedia === "function"}
          <button
            type="button"
            class="secondary"
            onclick={() => (camera = true)}
            ><CameraIcon size={16} aria-hidden="true" />Use camera</button
          >
        {/if}
      </form>
      {#if camera}<Camera
          onScan={scan}
          onCancel={() => (camera = false)}
        />{/if}
      <label>Find a place <input type="search" bind:value={query} /></label>
      <fieldset class="place-options">
        <legend class="visually-hidden">Places with trays</legend>
        {#each filtered as { place, depth, trays } (place.id)}
          {@const parent = coveredBy(place.id, selected, places)}
          <label class="card place-option" style:--depth={Math.min(depth, 3)}>
            <input
              type="checkbox"
              checked={!!parent || selected.includes(place.id)}
              disabled={!!parent}
              onchange={(event) =>
                choose(place.id, event.currentTarget.checked)}
            />
            <span
              ><strong>{place.name}</strong>
              {#if place.path && place.path !== place.name}<small
                  class="muted"
                  aria-hidden="true">{place.path}</small
                >{/if}
              {#if parent}<small class="muted"
                  >Included with {parent.name}.</small
                >{/if}
            </span>
            <small class="muted">{trays} {trays === 1 ? "tray" : "trays"}</small
            >
          </label>
        {:else}
          <p class="muted">No place matches “{query.trim()}”.</p>
        {/each}
      </fieldset>
    {/if}
  {:else if step === 2}
    {#if checks.length}
      <p>Checking {names}.</p>
      <p class="muted">
        A tray already on a plant health hold stays on hold until the owner
        records the inspector’s clearance on that tray’s own page.
      </p>
      <BenchHealthList {checks} />
      {#if reporting}{@render aphaNotice()}{/if}
    {:else}
      <p class="card muted">
        There are no trays to check in the chosen places.
      </p>
    {/if}
  {:else}
    <p class="card check-summary">{checkSummary(checks)}</p>
    {#if checks.some((check) => check.outcome !== "Clear" || check.problem)}
      <ul class="stack check-findings">
        {#each checks.filter((check) => check.outcome !== "Clear" || check.problem) as check (check.id)}
          <li class="card stack">
            <strong>{check.labelCode}</strong>
            {#if check.outcome !== "Clear"}<p>{check.findings}</p>{/if}
            {#if check.problem}<p class="problem">{check.problem}</p>{/if}
          </li>
        {/each}
      </ul>
    {/if}
    {#if reporting}{@render aphaNotice()}{/if}
  {/if}

  <div class="row wizard-actions">
    {#if loaded && step < 3}
      <button onclick={next} disabled={step === 1 ? !trayCount : !checks.length}
        >Next</button
      >
    {:else if loaded}
      <button onclick={save} disabled={busy || !checks.length}
        >Save the check for {count}</button
      >
    {/if}
    <button class="secondary" onclick={onCancel} disabled={busy}>Cancel</button>
    {#if step === 1 && trayCount}
      <span role="status"
        >You're checking {trayCount} {trayCount === 1 ? "tray" : "trays"}.</span
      >
    {:else if busy}
      <span role="status">We're saving the check.</span>
    {/if}
  </div>
</main>

<style>
  .health-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem;
  }
  .health-heading h1 {
    margin: 0;
  }
  .health-heading :global(button) {
    min-width: 44px;
    min-height: 44px;
  }
  .health-wizard {
    overflow-wrap: anywhere;
  }
  .health-wizard button,
  .health-wizard :global(.wizard-stepper-chip),
  .health-wizard a {
    min-height: 44px;
  }
  .scan-place {
    display: flex;
    align-items: end;
    flex-wrap: wrap;
    gap: 0.65rem;
  }
  .scan-place label {
    flex: 1 1 14rem;
  }
  .place-options {
    display: grid;
    gap: 0.45rem;
    padding: 0;
    border: 0;
    min-inline-size: 0;
  }
  .place-option {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.7rem;
    min-height: 44px;
    margin-inline-start: calc(var(--depth) * 0.75rem);
    padding: 0.65rem 0.8rem;
    cursor: pointer;
  }
  .place-option span {
    display: grid;
    gap: 0.2rem;
  }
  .place-option input {
    width: 1.15rem;
    height: 1.15rem;
    margin: 0;
  }
  .place-option:has(input:checked) {
    border-color: var(--primary);
  }
  .check-summary {
    font-weight: 650;
  }
  .check-findings {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .wizard-actions {
    align-items: center;
    flex-wrap: wrap;
  }
</style>
