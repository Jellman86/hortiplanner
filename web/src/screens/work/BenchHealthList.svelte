<script lang="ts">
  import {
    unexplained,
    type BenchCheck,
    type BenchChoice,
  } from "../../lib/benchHealth";

  let { checks }: { checks: BenchCheck[] } = $props();
  // Trays arrive in the order their places are kept in, so each place's trays are already together.
  const groups = $derived(
    [...new Set(checks.map((check) => check.placeName))].map((place) => ({
      place,
      trays: checks.filter((check) => check.placeName === place),
    })),
  );

  const choices: { outcome: BenchChoice; label: string }[] = [
    { outcome: "Clear", label: "No concerns" },
    { outcome: "MinorProblem", label: "Minor problem" },
    { outcome: "Suspected", label: "I suspect a notifiable pest or disease" },
  ];

  let sharedNote = $state("");
  const needingNotes = $derived(unexplained(checks));
  const allAre = (outcome: BenchChoice) =>
    checks.length > 0 && checks.every((check) => check.outcome === outcome);

  function markAll(outcome: BenchChoice) {
    for (const check of checks) {
      check.outcome = outcome;
      check.problem = "";
    }
  }

  function useSharedNote() {
    const note = sharedNote.trim();
    if (!note) return;
    for (const check of needingNotes) {
      check.findings = note;
      check.problem = "";
    }
  }
</script>

<div class="stack">
  <fieldset class="card stack bench-health-all">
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

  <fieldset class="stack bench-health-trays">
    <legend class="visually-hidden">What you found on each tray</legend>
    {#each groups as { place, trays } (place)}
      <h2>{place}</h2>
      {#each trays as check (check.id)}
        <div
          class="card stack bench-health-tray"
          class:minor={check.outcome === "MinorProblem"}
          class:report={check.outcome === "Suspected"}
        >
          <div class="bench-health-names">
            <strong>{check.labelCode}</strong>
            {#each check.plants as plant (plant)}<span>{plant}</span>{/each}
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
    {/each}
  </fieldset>
</div>

<style>
  .segmented {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.25fr);
  }

  .segmented button {
    hyphens: none;
    overflow-wrap: anywhere;
    min-height: 44px;
  }

  /* On a phone the long answer takes a line of its own, rather than four short ones beside the other two. */
  @media (max-width: 39.99rem) {
    .segmented {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .segmented button:last-child {
      grid-column: 1 / -1;
    }
  }

  .bench-health-names {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .bench-health-names span {
    overflow-wrap: anywhere;
  }

  .bench-health-tray.minor {
    border-color: var(--badge-text);
  }

  .bench-health-tray.report {
    background: var(--callout-problem);
    border-color: var(--callout-problem-border);
  }
</style>
