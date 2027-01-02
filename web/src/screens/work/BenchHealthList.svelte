<script lang="ts">
  import { tick, untrack } from "svelte";
  import Pencil from "@lucide/svelte/icons/pencil";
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
  let expandedIds = $state<Record<string, boolean>>({});
  const needingNotes = $derived(unexplained(checks));
  // One note for several trays is offered once two or more need one. A single tray has its own box, and this one, higher
  // up the page, would only be mistaken for it. Once offered it stays, or writing a tray's own note would move the page.
  let sharedNoteOffered = $state(untrack(() => unexplained(checks).length > 1));
  const allAre = (outcome: BenchChoice) =>
    checks.length > 0 && checks.every((check) => check.outcome === outcome);
  const allSameAnswer = $derived(
    checks.length > 0 &&
      checks.every((check) => check.outcome === checks[0].outcome),
  );

  function shortLabel(outcome: BenchChoice): string {
    return i18n.m.work.healthCheck.shortChoices[outcome];
  }

  function isExpanded(check: BenchCheck): boolean {
    return Boolean(expandedIds[check.id]) || Boolean(check.problem);
  }

  let list = $state<HTMLElement>();

  /** The button just pressed went away with its card, so a keyboard carries on from the tray's other one. */
  async function keepPlace(id: string) {
    await tick();
    list
      ?.querySelector<HTMLElement>(`[data-toggle="${CSS.escape(id)}"]`)
      ?.focus();
  }

  function openTray(id: string) {
    expandedIds = { ...expandedIds, [id]: true };
    void keepPlace(id);
  }

  function closeTray(id: string) {
    const next = { ...expandedIds };
    delete next[id];
    expandedIds = next;
    void keepPlace(id);
  }

  async function answer(
    check: BenchCheck,
    outcome: BenchChoice,
    button: HTMLElement,
  ) {
    const before = button.getBoundingClientRect().top;
    check.outcome = outcome;
    if (needingNotes.length > 1) sharedNoteOffered = true;
    if (outcome === "Clear" && check.problem) {
      // Open only because it needed a note, so it stays open until they press Done.
      expandedIds = { ...expandedIds, [check.id]: true };
      check.problem = "";
    }
    // The shared note opens above the trays, so the tray being answered is kept where it was on the screen.
    await tick();
    const moved = button.getBoundingClientRect().top - before;
    if (moved) window.scrollBy(0, moved);
  }

  function markAll(outcome: BenchChoice) {
    for (const check of checks) {
      check.outcome = outcome;
      check.problem = "";
    }
    sharedNoteOffered = needingNotes.length > 1;
    // Every tray now has the same answer, so collapse each tray back to one compact line.
    expandedIds = {};
  }

  function useSharedNote() {
    const note = sharedNote.trim();
    if (!note) return;
    for (const check of needingNotes) {
      check.findings = note;
      check.problem = "";
    }
    sharedNoteOffered = false;
    if (allSameAnswer) {
      expandedIds = {};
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
    {#if sharedNoteOffered}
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
        disabled={!sharedNote.trim() || needingNotes.length === 0}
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

  <fieldset class="stack bench-health-trays" bind:this={list}>
    <legend class="visually-hidden">
      {i18n.m.work.healthCheck.eachTrayLegend}
    </legend>
    {#each groups as { place, trays } (place)}
      <h2>{place}</h2>
      {#each trays as check (check.id)}
        {#if isExpanded(check)}
          <div
            class="card stack bench-health-tray"
            class:minor={check.outcome === "MinorProblem"}
            class:report={check.outcome === "Suspected"}
          >
            <div class="bench-health-tray-head">
              <div class="bench-health-names">
                <strong>{check.labelCode}</strong>
                {#each check.plants as plant (plant)}<span>{plant}</span>{/each}
              </div>
              {#if !check.problem}
                <button
                  type="button"
                  class="link-button bench-health-toggle"
                  data-toggle={check.id}
                  onclick={() => closeTray(check.id)}
                >
                  {i18n.m.common.done}
                </button>
              {/if}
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
                  onclick={(event) =>
                    answer(check, choice.outcome, event.currentTarget)}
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
        {:else}
          <div
            class="card bench-health-tray bench-health-compact"
            class:minor={check.outcome === "MinorProblem"}
            class:report={check.outcome === "Suspected"}
          >
            <div class="bench-health-line">
              <span class="bench-health-line-main">
                <strong>{check.labelCode}</strong>
                {#if check.plants.length > 0}
                  <span class="bench-health-line-plants">
                    {check.plants.join(", ")}
                  </span>
                {/if}
              </span>
              <span class="bench-health-line-meta">
                <span class="pill">{shortLabel(check.outcome)}</span>
                {#if check.outcome !== "Clear"}
                  <span class="muted bench-health-line-note">
                    {check.findings.trim() ||
                      i18n.m.work.healthCheck.needsNoteTag}
                  </span>
                {/if}
              </span>
            </div>
            <button
              type="button"
              class="link-button bench-health-toggle"
              data-toggle={check.id}
              aria-label={i18n.t(i18n.m.work.healthCheck.changeTrayAria, {
                code: check.labelCode,
              })}
              onclick={() => openTray(check.id)}
            >
              <Pencil size={15} aria-hidden="true" />
              {i18n.m.common.change}
            </button>
          </div>
        {/if}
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

  .bench-health-tray-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .bench-health-names {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
    flex: 1 1 auto;
  }

  .bench-health-names span {
    overflow-wrap: anywhere;
  }

  .bench-health-compact {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 0.75rem;
    padding: 0.55rem 0.85rem;
  }

  .bench-health-line {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.25rem 0.65rem;
    min-width: 0;
  }

  .bench-health-line-main {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.15rem 0.5rem;
    min-width: 0;
  }

  .bench-health-line-plants,
  .bench-health-line-note {
    overflow-wrap: anywhere;
  }

  .bench-health-line-meta {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.2rem 0.45rem;
    min-width: 0;
  }

  .bench-health-line-note {
    font-size: 0.88rem;
  }

  .bench-health-toggle {
    flex: 0 0 auto;
    align-self: center;
    white-space: nowrap;
  }

  .bench-health-tray.minor {
    border-color: var(--badge-text);
  }

  .bench-health-tray.report {
    background: var(--callout-problem);
    border-color: var(--callout-problem-border);
  }
</style>
