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
    cellsPerTray = $bindable(null),
    complete = $bindable(true),
    plants = null,
  }: {
    trays: number;
    /** Null for seed trays. */
    cellsPerTray: number | null;
    /** Whether everything asked has an answer. */
    complete?: boolean;
    /** How many plants are going in, if known, to suggest how many trays. */
    plants?: number | null;
  } = $props();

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

  let modules = $state(cellsPerTray != null);
  let otherSize = $state(
    cellsPerTray != null &&
      !(commonCellSizes as readonly number[]).includes(cellsPerTray),
  );
  // Until the person sets the trays themselves, they follow the plants and the cells.
  let traysChosen = $state(false);

  $effect(() => {
    complete = !modules || cellsPerTray != null;
  });

  $effect(() => {
    const suggestion = suggestedTrays(plants, modules ? cellsPerTray : null);
    if (!traysChosen) trays = suggestion;
  });

  function chooseModules(value: boolean) {
    modules = value;
    if (value) {
      cellsPerTray ??= remembered();
      otherSize =
        cellsPerTray != null &&
        !(commonCellSizes as readonly number[]).includes(cellsPerTray);
    } else {
      cellsPerTray = null;
      otherSize = false;
    }
  }

  function chooseCells(value: number) {
    otherSize = false;
    cellsPerTray = value;
    remember(value);
  }

  function typedCells(event: Event) {
    const value = Math.round(
      Number((event.currentTarget as HTMLInputElement).value),
    );
    if (Number.isFinite(value) && value >= fewestCells && value <= mostCells) {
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
          aria-pressed={!otherSize && cellsPerTray === size}
          onclick={() => chooseCells(size)}>{size}</button
        >
      {/each}
      <button
        type="button"
        aria-pressed={otherSize}
        onclick={() => {
          otherSize = true;
          cellsPerTray = null;
        }}>Another size</button
      >
    </div>
    {#if otherSize}
      <label>
        Cells in each tray
        <input
          type="number"
          inputmode="numeric"
          min={fewestCells}
          max={mostCells}
          value={cellsPerTray ?? ""}
          oninput={typedCells}
        />
      </label>
    {/if}
    {#if cellsPerTray == null}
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
