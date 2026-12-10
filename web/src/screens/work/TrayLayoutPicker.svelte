<script lang="ts">
  // How the plants are laid out in trays: seed trays or module trays, the cells in each module tray, and how many trays.
  // Asked when a batch is started or plants are pricked out or potted on into a tray.
  import {
    commonCellSizes,
    fewestCells,
    mostCells,
    mostTrays,
    suggestedTrays,
  } from "../../lib/trayLayout";
  import { helpCopy } from "../../lib/helpCopy";
  import HelpTip from "../HelpTip.svelte";

  let {
    trays = $bindable(1),
    traysChosen = $bindable(false),
    modules = $bindable(false),
    customCellSize = $bindable(null),
    cellsPerTray = $bindable(null),
    complete = $bindable(true),
    plants = null,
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
  } = $props();

  const id = $props.id();
  const rememberedKey = "hortiplanner.cellsPerTray";

  function remembered(): number | null {
    try {
      const value = Number(localStorage.getItem(rememberedKey));
      return Number.isInteger(value) &&
        value >= fewestCells &&
        value <= mostCells
        ? value
        : null;
    } catch {
      return null;
    }
  }

  function remember(value: number) {
    try {
      localStorage.setItem(rememberedKey, String(value));
    } catch {
      // Remembering is only a convenience.
    }
  }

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
    cellsPerTray = value ? remembered() : null;
    customCellSize =
      cellsPerTray != null &&
      !(commonCellSizes as readonly number[]).includes(cellsPerTray)
        ? String(cellsPerTray)
        : null;
  }

  function chooseCells(value: number) {
    customCellSize = null;
    cellsPerTray = value;
    remember(value);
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
      remember(value);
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

<div class="stack tray-layout">
  <div class="heading-with-help">
    <p>What sort of trays?</p>
    <HelpTip topic="seed and module trays" text={helpCopy.terms.trayLayout} />
  </div>
  <div class="segmented" role="group" aria-label="What sort of trays">
    <button
      type="button"
      aria-pressed={!modules}
      onclick={() => chooseModules(false)}>Seed trays</button
    >
    <button
      type="button"
      aria-pressed={modules}
      onclick={() => chooseModules(true)}>Module trays</button
    >
  </div>

  {#if modules}
    <p>How many cells does each tray have?</p>
    <div class="row wrap" role="group" aria-label="Cells in each tray">
      {#each commonCellSizes as size (size)}
        <button
          type="button"
          aria-pressed={customCellSize == null && cellsPerTray === size}
          onclick={() => chooseCells(size)}>{size}</button
        >
      {/each}
      <button
        type="button"
        aria-pressed={customCellSize != null}
        onclick={chooseCustomSize}>Another size</button
      >
    </div>
    {#if customCellSize != null}
      <label>
        Cells in each tray
        <input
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
        <p class="muted" id={`${id}-cell-size`}>
          Enter a whole number from 2 to 1,000.
        </p>
      {/if}
    {:else if cellsPerTray == null}
      <p class="muted">Choose how many cells each tray has.</p>
    {/if}
  {/if}

  <p>How many trays?</p>
  <div class="stepper">
    <p class="stepper-value" aria-live="polite" data-testid="trays">
      {asHalves(trays)}
    </p>
    <div class="stepper-buttons">
      <button
        type="button"
        class="secondary"
        aria-label="Half a tray fewer"
        disabled={trays <= 0.5}
        onclick={() => setTrays(trays - 0.5)}>−½</button
      >
      <button
        type="button"
        class="secondary"
        aria-label="Half a tray more"
        disabled={trays >= mostTrays}
        onclick={() => setTrays(trays + 0.5)}>+½</button
      >
    </div>
    <div class="row wrap" role="group" aria-label="How many trays">
      {#each [0.5, 1, 1.5, 2, 3, 4] as preset (preset)}
        <button type="button" class="secondary" onclick={() => setTrays(preset)}
          >{asHalves(preset)}</button
        >
      {/each}
    </div>
  </div>
</div>
