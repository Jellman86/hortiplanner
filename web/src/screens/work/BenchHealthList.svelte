<script lang="ts">
  import {
    unexplained,
    type BenchCheck,
    type BenchChoice,
  } from "../../lib/benchHealth";
  import { i18n } from "../../lib/i18n";

  let { checks }: { checks: BenchCheck[] } = $props();
  // Trays arrive in the order their places are kept in, so each place's trays are already together.
  const groups = $derived(
    [...new Set(checks.map((check) => check.placeName))].map((place) => ({
      place,
      trays: checks.filter((check) => check.placeName === place),
    })),
  );

  const choices = $derived<{ outcome: BenchChoice; label: string }[]>([
    { outcome: "Clear", label: i18n.m.work.healthCheck.choices.Clear },
    {
      outcome: "MinorProblem",
      label: i18n.m.work.healthCheck.choices.MinorProblem,
    },
    {
      outcome: "Suspected",
      label: i18n.m.work.healthCheck.choices.Suspected,
    },
  ]);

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
    <legend class="visually-hidden">
      {i18n.m.work.healthCheck.everyTrayLegend}
    </legend>
    <span class="field-caption" id="bench-health-all-label">
      {i18n.m.work.healthCheck.everyTrayCaption}
    </span>
    <div
      class="segmented"
      role="group"
      aria-labelledby="bench-health-all-label"
    >
      {#each choices as choice (choice.outcome)}
        <button
          type="button"
          aria-pressed={allAre(choice.outcome)}
          onclick={() => markAll(choice.outcome)}
        >
          {choice.label}
        </button>
      {/each}
    </div>
    {#if needingNotes.length > 0}
      <label>
        {i18n.m.work.healthCheck.sharedNoteLabel}
        <textarea
          bind:value={sharedNote}
          maxlength="1000"
          placeholder={i18n.m.work.healthCheck.sharedNotePlaceholder}
        ></textarea>
      </label>
      <button
        type="button"
        class="secondary"
        disabled={!sharedNote.trim()}
        onclick={useSharedNote}
      >
        {i18n.plural(
          i18n.m.work.healthCheck.useSharedNoteButton,
          needingNotes.length,
        )}
      </button>
      {#if !sharedNote.trim()}
        <p class="muted">{i18n.m.work.healthCheck.typeNoteFirst}</p>
      {/if}
    {/if}
  </fieldset>

  <fieldset class="stack bench-health-trays">
    <legend class="visually-hidden">
      {i18n.m.work.healthCheck.eachTrayLegend}
    </legend>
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
            aria-label={i18n.t(i18n.m.work.healthCheck.trayGroupAria, {
              code: check.labelCode,
            })}
          >
            {#each choices as choice (choice.outcome)}
              <button
                type="button"
                aria-pressed={check.outcome === choice.outcome}
                onclick={() => (check.outcome = choice.outcome)}
              >
                {choice.label}
              </button>
            {/each}
          </div>
          {#if check.outcome !== "Clear"}
            <label>
              {i18n.t(i18n.m.work.healthCheck.whatDidYouSee, {
                code: check.labelCode,
              })}
              <textarea
                bind:value={check.findings}
                maxlength="1000"
                aria-invalid={check.problem ? "true" : undefined}
                placeholder={check.outcome === "MinorProblem"
                  ? i18n.m.work.healthCheck.minorPlaceholder
                  : i18n.m.work.healthCheck.suspectedPlaceholder}></textarea>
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

  @media (max-width: 39.99rem) {
    .segmented {
      grid-template-columns: minmax(0, 1fr);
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
