<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { onDestroy, onMount, tick, untrack } from "svelte";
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
    duePlaces,
    placeLabels,
    traysInPlaces,
    type CheckablePlace,
  } from "../../lib/healthCheck";
  import { findPlaceByCode, type Place } from "../../lib/places";
  import type { ProductionRow } from "../../lib/production";
  import { focusHeading, onStepChange } from "../../lib/steps";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import type { Schemas } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { i18n } from "../../lib/i18n";
  import FormFooter from "../FormFooter.svelte";
  import HelpTip from "../HelpTip.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import BenchHealthList from "./BenchHealthList.svelte";
  import Camera from "./Camera.svelte";
  import ScanInput from "./ScanInput.svelte";

  let {
    placeIds,
    isOwner = true,
    onDone,
    onDoneAfterLeaving,
    onCancel,
  }: {
    placeIds?: string[];
    isOwner?: boolean;
    onDone: (message: string) => void;
    /** The last trays finished saving after the person opened something else. `unsaved` if any of them didn't. */
    onDoneAfterLeaving?: (message: string, unsaved: boolean) => void;
    onCancel: () => void;
  } = $props();

  const titles = $derived([
    i18n.m.work.healthCheck.titles.step1,
    i18n.m.work.healthCheck.titles.step2,
    i18n.m.work.healthCheck.titles.step3,
  ]);
  const initial = untrack(() => (placeIds?.length ? 2 : 1));
  const healthHistory = createWizardHistory<number>({
    stepKey: "healthStep",
    trailKey: "healthTrail",
    initialStep: initial,
  });
  let step = $state(initial);
  let furthest = $state(initial);
  let places = $state<Place[]>([]);
  let rows = $state<ProductionRow[]>([]);
  let dueNow = $state<Schemas["StaffDuePlace"][]>([]);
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
  let lookedAtPlants = $state(false);
  let saved = $state({ trays: 0, minor: 0, held: 0 });
  // Each tray is saved on its own, so on a weak signal the person may have moved on before the last one.
  let gone = false;
  onDestroy(() => (gone = true));
  const pending: Record<string, Schemas["PlantHealthRequest"]> = {};

  const options = $derived(checkablePlaces(places, rows));
  const matching = ({ place }: CheckablePlace) =>
    (place.path ?? place.name)
      .toLocaleLowerCase("en-GB")
      .includes(query.trim().toLocaleLowerCase("en-GB"));
  const due = $derived(duePlaces(options, dueNow));
  const dueIds = $derived(due.map(({ place }) => place.id));
  const everyDueTicked = $derived(dueIds.every((id) => selected.includes(id)));
  const dueShown = $derived(due.filter(matching));
  const others = $derived(
    options.filter((item) => !dueIds.includes(item.place.id) && matching(item)),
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
  const selectedWholeSite = $derived(
    places.some(
      (place) => selected.includes(place.id) && place.kind === "Site",
    ),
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
      const [locations, production, health] = await Promise.all([
        api.GET("/api/locations"),
        api.GET("/api/production"),
        // Only says which places to mark as due, so the check goes ahead without it.
        api.GET("/api/staff-home-health").catch(() => null),
      ]);
      if (!locations.response.ok || !production.response.ok) {
        loadFailed = true;
        return;
      }
      places = (locations.data ?? []).filter((place) => !place.archived);
      rows = production.data ?? [];
      dueNow = health?.response.ok ? (health.data?.duePlaces ?? []) : [];
      if (initial === 2) prepare();
      else if (selected.length === 0) selected = [...dueIds];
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
    healthHistory.start(initial, false);
    void load();
    return onStepChange(() => {
      if (!busy && !attempted) {
        const kept = healthHistory.readStep(initial);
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

  function tickDue() {
    selected = everyDueTicked
      ? selected.filter((id) => !dueIds.includes(id))
      : [...new Set([...selected, ...dueIds])];
    furthest = 1;
    problem = "";
    confirmingCancel = false;
  }

  function scan(value: string) {
    camera = false;
    const place = findPlaceByCode(value, places);
    if (!place || !options.some((item) => item.place.id === place.id)) {
      problem = i18n.m.work.healthCheck.scanNotFound;
      return;
    }
    if (!coveredBy(place.id, selected, places)) choose(place.id, true);
    code = "";
    query = "";
  }

  function visit(next: number) {
    const previous = step;
    furthest = Math.max(furthest, next);
    problem = "";
    camera = false;
    confirmingCancel = false;
    if (next < 3) {
      lookedAtPlants = false;
    }
    const mode = healthHistory.jumpTo(next, previous);
    if (mode !== "history") {
      step = next;
    }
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
        ? i18n.m.work.healthCheck.missingNoteOnTray
        : "";
    }
    if (missing.length) {
      problem = i18n.t(i18n.m.work.healthCheck.missingNotesSummary, {
        trays: listWords(missing.map((check) => check.labelCode)),
      });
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
    if (busy || checks.length === 0 || !lookedAtPlants) return;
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
    const message = benchCheckResult(saved, checks.length, isOwner);
    if (gone) onDoneAfterLeaving?.(message, checks.length > 0);
    else if (checks.length) {
      problem = message;
      window.scrollTo(0, 0);
    } else onDone(message);
  }
</script>

{#snippet aphaNotice()}
  <div class="card caution stack report-notice">
    {#if isOwner}
      <p>{i18n.plural(i18n.m.work.healthCheck.aphaOwnerNotice, reporting)}</p>
      <a
        class="small-button"
        href="https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease"
        target="_blank"
        rel="noopener"
      >
        <ExternalLink size={16} aria-hidden="true" />
        {i18n.m.work.healthCheck.aphaGuidanceLink}
      </a>
    {:else}
      <p>{i18n.plural(i18n.m.work.healthCheck.aphaStaffNotice, reporting)}</p>
    {/if}
  </div>
{/snippet}

{#snippet placeOption({ place, depth, trays }: CheckablePlace, isDue: boolean)}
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
      onchange={(event) => choose(place.id, event.currentTarget.checked)}
    />
    <span>
      <strong>{place.name}</strong>
      {#if parent}<small>
          {i18n.t(i18n.m.work.healthCheck.includedWithParent, {
            parent: parent.name,
          })}
        </small>
      {:else if within}<small>
          {i18n.t(i18n.m.work.healthCheck.inParent, { parent: within })}
        </small>{/if}
    </span>
    <small>
      {isDue
        ? i18n.plural(i18n.m.work.healthCheck.traysDue, trays)
        : i18n.plural(i18n.m.work.healthCheck.traysCount, trays)}
    </small>
  </label>
{/snippet}

<main class="stack health-wizard">
  <div class="health-heading">
    <h1>{titles[step - 1]}</h1>
    <HelpTip
      topic={i18n.m.work.healthCheck.helpTopic}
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
    <p class="problem" role="alert">{i18n.m.work.healthCheck.loadFailed}</p>
    <div>
      <button class="secondary" onclick={load}>{i18n.m.common.tryAgain}</button>
    </div>
  {:else if !loaded}
    <p class="muted" role="status">{i18n.m.work.healthCheck.loading}</p>
  {:else if step === 1}
    {#if options.length === 0}
      <p class="muted note-empty">
        {i18n.m.work.healthCheck.noPlacesWithTrays}
      </p>
    {:else}
      <p>{i18n.m.work.healthCheck.choosePlacesIntro}</p>
      {#if selectedWholeSite}
        <p class="card caution" role="status">
          {i18n.m.work.healthCheck.wholeSiteWarning}
        </p>
      {/if}
      {#if dueShown.length > 0}
        <fieldset class="place-options">
          <legend class="visually-hidden">
            {i18n.m.work.healthCheck.dueHeading}
          </legend>
          <div class="due-heading">
            <!-- The group's legend says this to a screen reader. -->
            <span class="places-heading" aria-hidden="true">
              {i18n.m.work.healthCheck.dueHeading}
            </span>
            {#if due.length > 1}
              <button type="button" class="small-button" onclick={tickDue}>
                {everyDueTicked
                  ? i18n.m.work.healthCheck.untickAllDue
                  : i18n.m.work.healthCheck.tickAllDue}
              </button>
            {/if}
          </div>
          {#each dueShown as item (item.place.id)}
            {@render placeOption(item, true)}
          {/each}
        </fieldset>
      {/if}
      <div class="card find-places">
        {#if camera}
          <!-- One label closes it: the place is ticked in the list below. -->
          <Camera continuous onScan={scan} onCancel={() => (camera = false)} />
        {:else}
          <ScanInput
            bind:value={code}
            inputId="health-place-code"
            label={i18n.m.work.healthCheck.scanPlaceLabel}
            placeholder={i18n.m.work.healthCheck.placeCodePlaceholder}
            touchPlaceholder="P0003"
            submitLabel={i18n.m.work.healthCheck.addPlaceButton}
            submitDisabled={!code.trim()}
            cameraTooltip={helpCopy.home.camera}
            onSubmit={(value) => scan(value)}
            onCamera={() => (camera = true)}
          />
        {/if}
        <label>
          {i18n.m.work.healthCheck.findPlaceLabel}
          <input
            type="search"
            bind:value={query}
            placeholder={i18n.m.work.healthCheck.placeNamePlaceholder}
          />
        </label>
      </div>
      {#if others.length > 0 || dueShown.length === 0}
        <fieldset class="place-options">
          <legend class="visually-hidden">
            {dueShown.length > 0
              ? i18n.m.work.healthCheck.otherPlacesHeading
              : i18n.m.work.healthCheck.placesLegend}
          </legend>
          {#if dueShown.length > 0}
            <span class="places-heading" aria-hidden="true">
              {i18n.m.work.healthCheck.otherPlacesHeading}
            </span>
          {/if}
          {#each others as item (item.place.id)}
            {@render placeOption(item, false)}
          {:else}
            <p class="muted note-empty">
              {i18n.t(i18n.m.work.healthCheck.noMatchingPlace, {
                query: query.trim(),
              })}
            </p>
          {/each}
        </fieldset>
      {/if}
    {/if}
  {:else if step === 2}
    {#if checks.length}
      <p>
        {i18n.plural(i18n.m.work.healthCheck.checkingInPlaces, checks.length, {
          places: names,
        })}
      </p>
      <p class="muted">{i18n.m.work.healthCheck.existingHoldNote}</p>
      <details class="card stack tight">
        <summary>{i18n.m.work.healthCheck.guideSummary}</summary>
        <p class="muted">{i18n.m.work.healthCheck.guideBody}</p>
        <div class="health-guide-photos">
          <figure>
            <img
              src="/guides/xylella/oleander-leaf-scorch.jpg"
              alt={i18n.m.work.healthCheck.guideScorchAlt}
              loading="lazy"
            />
            <figcaption class="muted">
              {i18n.m.work.healthCheck.guideScorchCaption}
            </figcaption>
          </figure>
          <figure>
            <img
              src="/guides/xylella/olive-dieback.jpg"
              alt={i18n.m.work.healthCheck.guideDiebackAlt}
              loading="lazy"
            />
            <figcaption class="muted">
              {i18n.m.work.healthCheck.guideDiebackCaption}
            </figcaption>
          </figure>
          <figure>
            <img
              src="/guides/xylella/meadow-froghopper.jpg"
              alt={i18n.m.work.healthCheck.guideSpittlebugAlt}
              loading="lazy"
            />
            <figcaption class="muted">
              {i18n.m.work.healthCheck.guideSpittlebugCaption}
            </figcaption>
          </figure>
        </div>
      </details>
      <BenchHealthList {checks} />
      {#if reporting}{@render aphaNotice()}{/if}
    {:else}
      <p class="muted note-empty">{i18n.m.work.healthCheck.noTraysInChosen}</p>
    {/if}
  {:else}
    <div class="stack check-review">
      <section class="card" aria-label={i18n.m.work.healthCheck.reviewAria}>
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
                        ? i18n.m.work.healthCheck.suspectedLabel
                        : i18n.m.work.healthCheck.minorLabel}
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
      <label class="card tick">
        <input type="checkbox" bind:checked={lookedAtPlants} />
        {i18n.m.work.healthCheck.lookedAtPlantsCheckbox}
      </label>
      {#if reporting}{@render aphaNotice()}{/if}
    </div>
  {/if}

  <!-- Kept in view at the foot of the screen, as the list of places or trays above it can be long. -->
  {#snippet cancelConfirm()}
    <p role="alert">
      {hasRecordedFindings
        ? i18n.m.work.healthCheck.cancelWithFindings
        : i18n.m.work.healthCheck.cancelEmpty}
    </p>
    <div class="row">
      <button
        type="button"
        class="secondary"
        onclick={() => (confirmingCancel = false)}
      >
        {i18n.m.work.healthCheck.keepChecking}
      </button>
      <button type="button" class="danger" onclick={onCancel}>
        {i18n.m.work.healthCheck.discardCheck}
      </button>
    </div>
  {/snippet}

  <FormFooter
    primaryLabel={loaded && step === 1 && options.length
      ? i18n.m.common.next
      : loaded && step === 2
        ? i18n.m.common.next
        : loaded && step === 3
          ? i18n.plural(i18n.m.work.healthCheck.saveCheckButton, checks.length)
          : ""}
    primaryDisabled={step === 1
      ? !trayCount
      : step === 2
        ? !checks.length
        : busy || !checks.length || !lookedAtPlants}
    onPrimary={step === 3 ? save : next}
    backLabel={loaded && step > 1 && !attempted ? i18n.m.common.back : ""}
    backDisabled={busy}
    onBack={() => visit(step - 1)}
    cancelLabel={i18n.m.common.cancel}
    cancelDisabled={busy}
    onCancel={requestCancel}
    status={busy
      ? i18n.m.work.healthCheck.savingCheckStatus
      : loaded && step === 1 && options.length
        ? trayCount
          ? i18n.plural(i18n.m.work.healthCheck.checkingCountStatus, trayCount)
          : i18n.m.work.healthCheck.choosePlaceStatus
        : loaded && step === 3 && checks.length && !lookedAtPlants
          ? i18n.m.work.healthCheck.confirmLookedStatus
          : ""}
    quiet={!confirmingCancel && (!loaded || (step === 1 && !options.length))}
    narrow={step === 3}
    confirming={confirmingCancel ? cancelConfirm : undefined}
  />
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

  .place-options {
    display: grid;
    gap: 0.45rem;
  }

  .places-heading {
    font-family: var(--heading);
    font-size: 1.1rem;
    font-weight: 700;
    line-height: 1.2;
  }

  .due-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem 0.75rem;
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

  .check-review {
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

  .health-guide-photos {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
    gap: 0.6rem;
  }

  .health-guide-photos figure {
    margin: 0;
    display: grid;
    gap: 0.25rem;
  }

  .health-guide-photos img {
    width: 100%;
    height: 6rem;
    object-fit: cover;
    border-radius: 0.45rem;
  }

  .health-guide-photos figcaption {
    font-size: 0.8rem;
  }
</style>
