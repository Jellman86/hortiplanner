<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { untrack } from "svelte";
  import { api } from "../../api/client";
  import HelpTip from "../HelpTip.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import { benchCheckResult, type BenchChoice } from "../../lib/benchHealth";
  import type { Schemas } from "../../lib/types";

  // A plant health examination of every tray in one place at once. Each tray is its own examination, so a tray with
  // a problem can say so while the rest are recorded as clear.
  let {
    placeName,
    trays,
    onDone,
    onCancel,
  }: {
    placeName: string;
    trays: {
      id: string;
      labelCode: string;
      plants: string[];
      where?: string;
    }[];
    onDone: (message: string) => void;
    onCancel: () => void;
  } = $props();

  type Check = {
    id: string;
    labelCode: string;
    plants: string[];
    where?: string;
    outcome: BenchChoice;
    findings: string;
    problem: string;
  };

  const choices: { outcome: BenchChoice; label: string }[] = [
    { outcome: "Clear", label: "All clear" },
    { outcome: "MinorProblem", label: "Minor problem" },
    { outcome: "Suspected", label: "I suspect a notifiable pest or disease" },
  ];

  let checks = $state<Check[]>(
    untrack(() =>
      trays.map((tray) => ({
        ...tray,
        outcome: "Clear" as BenchChoice,
        findings: "",
        problem: "",
      })),
    ),
  );
  let busy = $state(false);
  let problem = $state("");
  // What has been saved over every attempt, so a retry can say what the whole check recorded.
  let saved = $state({ trays: 0, minor: 0, held: 0 });
  // Each tray keeps its examination's identity until its outcome or note changes, so a retry never records it twice.
  const pending: Record<string, Schemas["PlantHealthRequest"]> = {};

  const reporting = $derived(
    checks.filter((check) => check.outcome === "Suspected").length,
  );
  const count = $derived(
    `${checks.length} tray${checks.length === 1 ? "" : "s"}`,
  );
  // Setting every tray at once, then changing the odd ones out, is quicker on a bench where most trays share a finding.
  let sharedNote = $state("");
  const needingNotes = $derived(
    checks.filter(
      (check) => check.outcome !== "Clear" && !check.findings.trim(),
    ),
  );
  const allAre = (outcome: BenchChoice) =>
    checks.length > 0 && checks.every((check) => check.outcome === outcome);

  function markAll(outcome: BenchChoice) {
    for (const check of checks) {
      check.outcome = outcome;
      check.problem = "";
    }
    problem = "";
  }

  function useSharedNote() {
    const note = sharedNote.trim();
    if (!note) return;
    for (const check of needingNotes) {
      check.findings = note;
      check.problem = "";
    }
    problem = "";
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    const unexplained = checks.filter(
      (check) => check.outcome !== "Clear" && !check.findings.trim(),
    );
    for (const check of checks) {
      check.problem = unexplained.includes(check)
        ? "Please write down what you found on this tray."
        : "";
    }
    if (unexplained.length > 0) {
      problem = `Please write down what you found on ${unexplained.map((check) => check.labelCode).join(", ")}.`;
      return;
    }

    busy = true;
    problem = "";
    const done: string[] = [];

    for (const check of checks) {
      // An all-clear tray hides its note box, so a note left from an earlier choice isn't kept.
      const findings =
        check.outcome === "Clear" ? null : check.findings.trim() || null;
      let request = pending[check.id];
      if (
        request?.outcome !== check.outcome ||
        request?.findings !== findings
      ) {
        request = {
          eventId: crypto.randomUUID(),
          outcome: check.outcome,
          findings,
        };
        pending[check.id] = request;
      }

      try {
        const { response } = await api.POST(
          "/api/containers/{id}/plant-health",
          { params: { path: { id: check.id } }, body: request },
        );
        if (response.ok) {
          done.push(check.id);
          saved.trays += 1;
          if (check.outcome === "MinorProblem") saved.minor += 1;
          if (check.outcome === "Suspected") saved.held += 1;
        } else {
          check.problem =
            response.status === 404
              ? "This tray couldn’t be found. It may have been emptied or moved since the list opened."
              : "This tray’s examination couldn’t be saved. Please check the note and try again.";
        }
      } catch {
        check.problem =
          "There’s no connection, so this tray hasn’t been saved yet.";
      }
    }

    checks = checks.filter((check) => !done.includes(check.id));
    busy = false;

    const result = benchCheckResult(saved, checks.length);
    if (checks.length === 0) {
      onDone(result);
    } else {
      problem = result;
    }
  }
</script>

<section class="stack bench-health" aria-labelledby="bench-health-title">
  <div class="heading-with-help">
    <h2 id="bench-health-title">Plant health check: {placeName}</h2>
    <HelpTip
      topic="the bench plant health check"
      text={helpCopy.terms.benchHealthCheck}
    />
  </div>
  <p>
    Every tray starts as all clear. Save the check once you have entered what
    you found.
  </p>
  <p class="muted">
    A tray already on a plant health hold stays on hold until the owner records
    the inspector’s clearance on that tray’s own page.
  </p>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <form class="stack" onsubmit={save}>
    <fieldset class="card stack bench-health-all" disabled={busy}>
      <legend class="visually-hidden">Every tray at once</legend>
      <span class="field-caption" id="bench-health-all-label"
        >Give every tray the same answer, then change any that differ.</span
      >
      <div
        class="segmented"
        role="group"
        aria-labelledby="bench-health-all-label"
      >
        {#each choices as choice (choice.outcome)}
          <button
            type="button"
            aria-pressed={allAre(choice.outcome)}
            onclick={() => markAll(choice.outcome)}>{choice.label}</button
          >
        {/each}
      </div>
      {#if needingNotes.length > 0}
        <label>
          A note for every tray still without one
          <textarea
            bind:value={sharedNote}
            maxlength="1000"
            placeholder="For example, aphids seen across the bench"></textarea>
        </label>
        <button
          type="button"
          class="secondary"
          disabled={!sharedNote.trim()}
          onclick={useSharedNote}
          >Use this note on {needingNotes.length}
          {needingNotes.length === 1 ? "tray" : "trays"}</button
        >
      {/if}
    </fieldset>

    <fieldset class="stack bench-health-trays" disabled={busy}>
      <legend class="visually-hidden">What you found on each tray</legend>
      {#each checks as check (check.id)}
        <div
          class="card stack bench-health-tray"
          class:minor={check.outcome === "MinorProblem"}
          class:report={check.outcome === "Suspected"}
        >
          <div class="bench-health-names">
            <strong>{check.labelCode}</strong>
            {#each check.plants as plant (plant)}<span>{plant}</span>{/each}
            {#if check.where}<em>{check.where}</em>{/if}
          </div>
          <div
            class="segmented"
            role="group"
            aria-label="What you found on {check.labelCode}"
          >
            {#each choices as choice (choice.outcome)}
              <button
                type="button"
                aria-pressed={check.outcome === choice.outcome}
                onclick={() => (check.outcome = choice.outcome)}
                >{choice.label}</button
              >
            {/each}
          </div>
          {#if check.outcome !== "Clear"}
            <label>
              What did you see on {check.labelCode}?
              <textarea
                bind:value={check.findings}
                maxlength="1000"
                aria-invalid={check.problem ? "true" : undefined}
                placeholder={check.outcome === "MinorProblem"
                  ? "For example, aphids on the new growth"
                  : "For example, leaf scorch on the edges of several plants"}
              ></textarea>
            </label>
          {/if}
          {#if check.problem}<p class="problem">{check.problem}</p>{/if}
        </div>
      {/each}
    </fieldset>

    {#if reporting > 0}
      <div class="card notice stack">
        <p>
          {reporting === 1 ? "The tray" : `The ${reporting} trays`} you are reporting
          will go on a plant health hold. Keep the plants isolated. Do not move, sell
          or treat them. Report what you found to APHA straight away on 0300 1000
          313.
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
    {/if}

    <div class="row">
      <button type="submit" disabled={busy || checks.length === 0}
        >Save the check for {count}</button
      >
      <button type="button" class="secondary" disabled={busy} onclick={onCancel}
        >Cancel</button
      >
    </div>
    {#if busy}<p class="muted" role="status">Saving the check…</p>{/if}
  </form>
</section>

<style>
  .heading-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .heading-with-help h2 {
    margin: 0;
  }

  .segmented {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.25fr);
  }

  .segmented button {
    hyphens: none;
    overflow-wrap: normal;
  }

  .bench-health-names {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .bench-health-names em {
    color: var(--muted);
  }

  .bench-health-tray.minor {
    border-color: var(--badge-text);
  }

  .bench-health-tray.report {
    background: var(--callout-problem);
    border-color: var(--callout-problem-border);
  }
</style>
