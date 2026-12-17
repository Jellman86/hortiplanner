<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import CameraIcon from "@lucide/svelte/icons/camera";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { onMount, tick, untrack } from "svelte";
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
    placeLabels,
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
  import { tooltip } from "../../lib/tooltip.svelte";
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
  let confirmingCancel = $state(false);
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
  const labels = $derived(placeLabels(places));
  const names = $derived(
    listWords(
      places
        .filter(
          (place) =>
            selected.includes(place.id) &&
            !coveredBy(place.id, selected, places),
        )
        .map((place) => labels.get(place.id) ?? place.name),
    ),
  );
  const count = $derived(
    `${checks.length} ${checks.length === 1 ? "tray" : "trays"}`,
  );
  const problems = $derived(
    checks.filter((check) => check.outcome !== "Clear" || check.problem),
  );
  const reporting = $derived(
    checks.filter((check) => check.outcome === "Suspected").length,
  );
  const hasRecordedFindings = $derived(
    checks.some(
      (check) => check.outcome !== "Clear" || check.findings.trim().length > 0,
    ),
  );
  const needsCancelGuard = $derived(step > 1 || hasRecordedFindings);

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

  /** Where a place inside another one sits, without saying its own name again: "Greenhouse 2" for Bench 3. */
  function sitsIn(place: Place): string {
    const end = `, ${place.name}`;
    return place.path?.endsWith(end) ? place.path.slice(0, -end.length) : "";
  }

  onMount(() => {
    void load();
    return onStepChange(() => {
      if (!busy && !attempted) {
        const kept = stepOf<number>("healthStep") ?? initial;
        step = Math.min(kept, furthest);
        problem = "";
        camera = false;
        confirmingCancel = false;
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
    confirmingCancel = false;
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
    confirmingCancel = false;
    pushStep("healthStep", next);
    window.scrollTo(0, 0);
    void focusHeading();
  }

  function requestCancel() {
    if (busy) return;
    if (needsCancelGuard) {
      confirmingCancel = true;
      return;
    }
    onCancel();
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
      // Next is at the foot of what may be a long list, so go to the first tray that still needs a note.
      void tick().then(() =>
        document
          .querySelector<HTMLElement>(".health-wizard [aria-invalid='true']")
          ?.focus(),
      );
      return;
    }
    visit(3);
  }

  async function save() {
    if (busy || checks.length === 0) return;
    busy = true;
    attempted = true;
    confirmingCancel = false;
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
    if (checks.length) {
      problem = message;
      window.scrollTo(0, 0);
    } else onDone(message);
  }
</script>

{#snippet aphaNotice()}
  <div class="card caution stack report-notice">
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
    >
      <ExternalLink size={16} aria-hidden="true" />Go to APHA reporting guidance
    </a>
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
      <p class="muted note-empty">
        None of your places has any trays in it, so there's nothing to check
        yet. Move a tray to a place, then start the check again.
      </p>
    {:else}
      <p>
        Choose the places you're checking. Each one includes the trays in any
        places inside it.
      </p>
      <div class="card find-places">
        <form
          class="stack tight"
          onsubmit={(event) => {
            event.preventDefault();
            scan(code);
          }}
        >
          <label for="health-place-code">Scan a place's label</label>
          <div class="scan-row">
            <input
              id="health-place-code"
              bind:value={code}
              autocomplete="off"
              autocapitalize="characters"
              placeholder="Place code"
            />
            {#if typeof navigator.mediaDevices?.getUserMedia === "function"}
              <button
                type="button"
                class="secondary scan-camera"
                aria-label="Use camera"
                use:tooltip={helpCopy.home.camera}
                onclick={() => (camera = true)}
              >
                <CameraIcon size={20} aria-hidden="true" />
              </button>
            {/if}
            <button type="submit" class="secondary" disabled={!code.trim()}>
              Add this place
            </button>
          </div>
        </form>
        <label>
          No label? Find a place
          <input type="search" bind:value={query} placeholder="Place name" />
        </label>
      </div>
      {#if camera}<Camera
          onScan={scan}
          onCancel={() => (camera = false)}
        />{/if}
      <fieldset class="place-options">
        <legend class="visually-hidden">Places with trays</legend>
        {#each filtered as { place, depth, trays } (place.id)}
          {@const parent = coveredBy(place.id, selected, places)}
          {@const within = sitsIn(place)}
          <label
            class="card place-option"
            class:covered={!!parent}
            style:--depth={query.trim() ? 0 : Math.min(depth, 3)}
          >
            <input
              type="checkbox"
              checked={!!parent || selected.includes(place.id)}
              disabled={!!parent}
              onchange={(event) =>
                choose(place.id, event.currentTarget.checked)}
            />
            <span>
              <strong>{place.name}</strong>
              {#if parent}<small>Included with {parent.name}.</small>
              {:else if within}<small>In {within}</small>{/if}
            </span>
            <small>{trays} {trays === 1 ? "tray" : "trays"}</small>
          </label>
        {:else}
          <p class="muted note-empty">
            No place with trays matches “{query.trim()}”.
          </p>
        {/each}
      </fieldset>
    {/if}
  {:else if step === 2}
    {#if checks.length}
      <p>You're checking {count} in {names}.</p>
      <p class="muted">
        A tray already on a plant health hold stays on hold until the owner
        records the inspector’s clearance on that tray’s own page.
      </p>
      <BenchHealthList {checks} />
      {#if reporting}{@render aphaNotice()}{/if}
    {:else}
      <p class="muted note-empty">
        There are no trays to check in the chosen places.
      </p>
    {/if}
  {:else}
    <div class="stack check-review">
      <section class="card" aria-label="What you found">
        <p class="check-summary">{checkSummary(checks)}</p>
        {#if problems.length}
          <ul class="check-findings">
            {#each problems as check (check.id)}
              <li class:report={check.outcome === "Suspected"}>
                <strong>{check.labelCode}</strong>
                <span class="muted">{check.placeName}</span>
                {#if check.outcome !== "Clear"}
                  <span class="finding">
                    <b>
                      {check.outcome === "Suspected"
                        ? "Suspected notifiable pest or disease:"
                        : "Minor problem:"}
                    </b>
                    {check.findings}
                  </span>
                {/if}
                {#if check.problem}<span class="finding problem">
                    {check.problem}
                  </span>{/if}
              </li>
            {/each}
          </ul>
        {/if}
      </section>
      {#if reporting}{@render aphaNotice()}{/if}
    </div>
  {/if}

  <!-- Kept in view at the foot of the screen, as the list of places or trays above it can be long. -->
  <div
    class="card wizard-actions"
    class:review={step === 3}
    class:quiet={!confirmingCancel &&
      (!loaded || (step === 1 && !options.length))}
  >
    {#if confirmingCancel}
      <p role="alert">
        {hasRecordedFindings
          ? "If you leave now, the findings you've noted won't be saved. Discard this check?"
          : "Nothing has been saved yet. Leave this plant health check?"}
      </p>
      <div class="row">
        <button
          type="button"
          class="secondary"
          onclick={() => (confirmingCancel = false)}
        >
          Keep checking
        </button>
        <button type="button" class="danger" onclick={onCancel}>
          Discard check
        </button>
      </div>
    {:else}
      {#if busy}
        <p role="status">We're saving the check.</p>
      {:else if loaded && step === 1 && options.length}
        <p role="status">
          {trayCount
            ? `You're checking ${trayCount} ${trayCount === 1 ? "tray" : "trays"}.`
            : "Choose at least one place to carry on."}
        </p>
      {/if}
      <div class="row">
        {#if loaded && step === 1 && options.length}
          <button type="button" onclick={next} disabled={!trayCount}>
            Next
          </button>
        {:else if loaded && step === 2}
          <button type="button" onclick={next} disabled={!checks.length}>
            Next
          </button>
        {:else if loaded && step === 3}
          <button
            type="button"
            onclick={save}
            disabled={busy || !checks.length}
          >
            Save the check for {count}
          </button>
        {/if}
        {#if loaded && step > 1 && !attempted}
          <button
            type="button"
            class="secondary"
            onclick={() => visit(step - 1)}
            disabled={busy}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </button>
        {/if}
        <button
          type="button"
          class="secondary"
          onclick={requestCancel}
          disabled={busy}
        >
          Cancel
        </button>
      </div>
    {/if}
  </div>
</main>

<style>
  .health-heading {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  /* The longest question stays on one line beside its help, even on a narrow phone. */
  .health-heading h1 {
    min-width: 0;
    font-size: min(1.7rem, 6.9vw);
  }

  .health-wizard {
    overflow-wrap: anywhere;
  }

  .health-wizard button,
  .health-wizard :global(.wizard-stepper-chip),
  .health-wizard a {
    min-height: 44px;
  }

  /* Moving through the fields by keyboard never leaves one hidden behind the bar at the foot of the screen. */
  .health-wizard :global(:is(input, textarea, button)) {
    scroll-margin-block: 5rem 12rem;
  }

  .find-places {
    gap: 0.85rem;
  }

  .scan-row button[type="submit"] {
    flex: none;
    padding-inline: 0.8rem;
  }

  .place-options {
    display: grid;
    gap: 0.45rem;
  }

  .place-option {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.25rem;
    margin-inline-start: calc(var(--depth) * 1.25rem);
    padding: 0.55rem 0.85rem;
    cursor: pointer;
  }

  @media (max-width: 599px) {
    .place-option {
      margin-inline-start: calc(min(var(--depth, 0), 4) * 0.85rem);
    }
  }

  .place-option span {
    display: grid;
    gap: 0.1rem;
  }

  .place-option small {
    color: var(--muted);
    font-weight: 500;
  }

  .place-option input {
    width: 1.35rem;
    height: 1.35rem;
    min-height: 0;
    margin: 0;
    accent-color: var(--accent);
  }

  .place-option:hover:not(.covered),
  .place-option:has(input:checked:not(:disabled)) {
    border-color: var(--primary);
  }

  .place-option:has(input:checked) {
    background: color-mix(in srgb, var(--primary) 6%, var(--surface));
  }

  .place-option.covered {
    box-shadow: none;
    cursor: default;
  }

  .check-review,
  .wizard-actions.review {
    max-width: var(--page-focused);
  }

  .check-summary {
    font-weight: 650;
  }

  .check-findings {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .check-findings li {
    display: flex;
    flex-wrap: wrap;
    gap: 0.15rem 0.6rem;
    padding-block: 0.6rem;
    border-top: 1px solid var(--line);
  }

  .check-findings li:last-child {
    padding-block-end: 0;
  }

  .finding {
    flex-basis: 100%;
  }

  .report-notice p {
    font-weight: 400;
  }

  .wizard-actions {
    position: sticky;
    /* Above the phone's bottom bar; at the foot of the page on a desk. */
    bottom: calc(4.5rem + env(safe-area-inset-bottom));
    z-index: 6;
    padding: 0.7rem 0.8rem;
    box-shadow: var(--paper-edge);
  }

  .wizard-actions.quiet {
    position: static;
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
  }

  /* Cancel keeps to its own word beside the main button, and moves beneath it when that one's words need the width. */
  .wizard-actions .row > button {
    flex: 999 0 auto;
  }

  .wizard-actions .row > .secondary,
  .wizard-actions .row > .danger {
    flex: 1 0 auto;
  }

  .wizard-actions.quiet .row > .secondary {
    flex: 0 0 auto;
  }

  @media (min-width: 900px) {
    .wizard-actions {
      flex-direction: row-reverse;
      align-items: center;
      justify-content: flex-end;
      gap: 1rem;
      bottom: 1rem;
    }

    .wizard-actions .row > button,
    .wizard-actions .row > .secondary,
    .wizard-actions .row > .danger {
      flex: 0 0 auto;
    }
  }
</style>
