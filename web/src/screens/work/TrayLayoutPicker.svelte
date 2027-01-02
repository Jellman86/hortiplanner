<script lang="ts">
  // How the plants are laid out in trays: seed trays or module trays, the cells in each module tray, and how many trays.
  // Asked when a batch is started or plants are pricked out or potted on into a tray.
  import {
    cellsUsedLine,
    commonCellSizes,
    fewestCells,
    lastCellSize,
    mostCells,
    mostTrays,
    rememberCellSize,
    suggestedTrays,
    typedCellSize,
  } from "../../lib/trayLayout";
  import { helpCopy } from "../../lib/helpCopy";
  import { i18n } from "../../lib/i18n";
  import HelpTip from "../HelpTip.svelte";

  let {
    trays = $bindable(1),
    traysChosen = $bindable(false),
    modules = $bindable(false),
    customCellSize = $bindable(null),
    cellsPerTray = $bindable(null),
    complete = $bindable(true),
    plants = null,
    problemId,
    asked = false,
  }: {
    trays: number;
    /** Whether the person has overridden the tray suggestion. */
    traysChosen: boolean;
    modules: boolean;
    /** The typed answer, or null when Another size is not selected. */
    customCellSize: string | null;
    /** Null for seed trays. */
    cellsPerTray: number | null;
    /** Whether everything asked has an answer. */
    complete?: boolean;
    /** How many plants are going in, if known, to suggest how many trays. */
    plants?: number | null;
    /** The transfer can focus the unanswered question when Save, Add or Done is pressed. */
    problemId?: string;
    /** Done has been pressed, so a question still unanswered is now a problem rather than a hint. */
    asked?: boolean;
  } = $props();

  const id = $props.id();
  // With a count going into module trays, how many of their cells it fills.
  const used = $derived(
    modules ? cellsUsedLine(plants, trays, cellsPerTray) : null,
  );

  $effect(() => {
    complete = !modules || cellsPerTray != null;
  });

  $effect(() => {
    const suggestion = suggestedTrays(plants, modules ? cellsPerTray : null);
    if (!traysChosen) trays = suggestion;
  });

  function chooseModules(value: boolean) {
    if (modules === value) return;
    modules = value;
    cellsPerTray = value ? lastCellSize() : null;
    customCellSize = typedCellSize(cellsPerTray);
  }

  function chooseCells(value: number) {
    customCellSize = null;
    cellsPerTray = value;
    rememberCellSize(value);
  }

  function chooseCustomSize() {
    if (customCellSize != null) return;
    customCellSize = "";
    cellsPerTray = null;
  }

  function typedCells(event: Event) {
    const input = (event.currentTarget as HTMLInputElement).value;
    customCellSize = input;
    const value = Number(input);
    if (/^\d+$/.test(input) && value >= fewestCells && value <= mostCells) {
      cellsPerTray = value;
      rememberCellSize(value);
    } else {
      cellsPerTray = null;
    }
  }

  function setTrays(value: number) {
    traysChosen = true;
    trays = Math.min(mostTrays, Math.max(0.5, value));
  }

  function asHalves(value: number): string {
    const whole = Math.floor(value);
    if (whole === 0) return "½";
    return `${whole}${value !== whole ? "½" : ""}`;
  }
</script>

{#snippet cellsHint(words: string)}
  {#if asked}
    <p class="hint missing" role="alert" id={`${id}-cell-size`}>{words}</p>
  {:else}
    <p class="muted hint" id={`${id}-cell-size`}>{words}</p>
  {/if}
{/snippet}

<div class="layout-picker">
  <div class="question">
    <span class="question-text" id={`${id}-sort`}>
      {i18n.m.work.trayLayoutPicker.whatSort}
    </span>
    <HelpTip
      topic={i18n.m.work.trayLayoutPicker.helpTopic}
      text={helpCopy.terms.trayLayout}
    />
  </div>
  <div class="segmented two" role="group" aria-labelledby={`${id}-sort`}>
    <button
      type="button"
      aria-pressed={!modules}
      onclick={() => chooseModules(false)}
    >
      {i18n.m.work.trayLayoutPicker.seedTrays}
    </button>
    <button
      type="button"
      aria-pressed={modules}
      onclick={() => chooseModules(true)}
    >
      {i18n.m.work.trayLayoutPicker.moduleTrays}
    </button>
  </div>

  {#if modules}
    <div class="question">
      <span class="question-text" id={`${id}-cells`}>
        {i18n.m.work.trayLayoutPicker.howManyCells}
      </span>
    </div>
    <div
      class="chips"
      role="group"
      aria-label={i18n.m.work.trayLayoutPicker.cellsInEachTray}
      id={cellsPerTray == null && customCellSize == null
        ? problemId
        : undefined}
      aria-describedby={cellsPerTray == null && customCellSize == null
        ? `${id}-cell-size`
        : undefined}
    >
      {#each commonCellSizes as size (size)}
        <button
          type="button"
          aria-pressed={customCellSize == null && cellsPerTray === size}
          onclick={() => chooseCells(size)}
        >
          {size}
        </button>
      {/each}
      <button
        type="button"
        class="wide"
        aria-pressed={customCellSize != null}
        onclick={chooseCustomSize}
      >
        {i18n.m.work.trayLayoutPicker.anotherSize}
      </button>
    </div>
    {#if customCellSize != null}
      <label class="custom-size">
        {i18n.m.work.trayLayoutPicker.cellsInEachTray}
        <input
          id={cellsPerTray == null ? problemId : undefined}
          inputmode="numeric"
          value={customCellSize}
          aria-invalid={cellsPerTray == null}
          aria-describedby={cellsPerTray == null
            ? `${id}-cell-size`
            : undefined}
          oninput={typedCells}
        />
      </label>
      {#if cellsPerTray == null}
        {@render cellsHint(i18n.m.work.trayLayoutPicker.cellsHintRange)}
      {/if}
    {:else if cellsPerTray == null}
      {@render cellsHint(i18n.m.work.trayLayoutPicker.cellsHintChoose)}
    {/if}
  {/if}

  <div class="question">
    <span class="question-text" id={`${id}-trays`}>
      {i18n.m.work.trayLayoutPicker.howManyTrays}
    </span>
  </div>
  <div
    class="tray-count"
    role="group"
    aria-label={i18n.m.work.trayLayoutPicker.adjustTraysAria}
    id={used && !used.fits ? problemId : undefined}
    aria-describedby={used ? `${id}-used` : undefined}
  >
    <button
      type="button"
      class="secondary"
      aria-label={i18n.m.work.trayLayoutPicker.halfTrayFewerAria}
      disabled={trays <= 0.5}
      onclick={() => setTrays(trays - 0.5)}
    >
      −½
    </button>
    <output
      class="tray-count-value"
      aria-live="polite"
      aria-labelledby={`${id}-trays`}
      data-testid="trays"
    >
      {asHalves(trays)}
    </output>
    <button
      type="button"
      class="secondary"
      aria-label={i18n.m.work.trayLayoutPicker.halfTrayMoreAria}
      disabled={trays >= mostTrays}
      onclick={() => setTrays(trays + 0.5)}
    >
      +½
    </button>
  </div>
  <div
    class="chips"
    role="group"
    aria-label={i18n.m.work.trayLayoutPicker.howManyTrays}
  >
    {#each [0.5, 1, 1.5, 2, 3, 4] as preset (preset)}
      <button
        type="button"
        aria-pressed={trays === preset}
        onclick={() => setTrays(preset)}
      >
        {asHalves(preset)}
      </button>
    {/each}
  </div>
  <!-- Always in the page, so a screen reader announces the line as it changes. -->
  <div aria-live="polite">
    {#if used}
      <p id={`${id}-used`} class="cells-used" class:over={!used.fits}>
        {used.text}
      </p>
    {/if}
  </div>
</div>

<style>
  /* Its own grid, so it reads as one block of questions wherever it sits. */
  .layout-picker {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.6rem;
    min-width: 0;
  }

  .question {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin-top: 0.4rem;
  }

  .question:first-child {
    margin-top: 0;
  }

  /* Asked in the same weight as the form's other questions, such as "Going into". */
  .question-text {
    font-weight: 600;
  }

  /* Small numbers sit several to a row rather than one huge button each. */
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .chips button {
    flex: 0 0 auto;
    min-width: 3.4rem;
    min-height: 2.75rem;
    padding-inline: 0.7rem;
    font-variant-numeric: tabular-nums;
  }

  .chips button.wide {
    padding-inline: 1rem;
  }

  .cells-used {
    margin: 0.15rem 0 0;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius);
    background: var(--accent-surface);
    color: var(--accent-text);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .cells-used.over {
    border: 1px solid color-mix(in srgb, var(--warning) 36%, var(--line));
    background: color-mix(in srgb, var(--warning) 8%, var(--surface));
    color: var(--warning);
  }

  .custom-size input {
    max-width: 10rem;
  }

  .hint {
    margin: 0;
  }

  .missing {
    color: var(--warning);
    font-weight: 600;
  }

  .tray-count {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .tray-count button {
    min-width: 3.4rem;
    min-height: 2.75rem;
  }

  .tray-count-value {
    min-width: 3ch;
    font-size: 1.9rem;
    font-weight: 700;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
</style>
