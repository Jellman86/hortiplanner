<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { helpCopy } from "../../lib/helpCopy";
  import {
    describeStock,
    forgetLabelStocks,
    forgetPrinters,
    mediaTypeLabels,
    numberOrNull,
    presetsToAdd,
    printMethodLabels,
    stockFormLabels,
    type LabelStockDetails,
    type LabelStockForm,
    type LabelStockRequest,
    type PrinterDetails,
    type PrinterMediaType,
    type PrinterPrintMethod,
    type StockPreset,
  } from "../../lib/printing";
  import { attempt } from "../../lib/types";
  import HelpTip from "../HelpTip.svelte";
  import RollShape from "./RollShape.svelte";

  let { onBack, onPrinters }: { onBack: () => void; onPrinters: () => void } =
    $props();

  const blankStock = (): LabelStockRequest => ({
    name: "",
    form: "SelfAdhesive",
    widthMm: 51,
    heightMm: 34,
    mediaType: "Gap",
    gapMm: 2,
    printMethod: "ThermalTransfer",
    coreMm: null,
    ribbonNote: "",
    unprintableLeftMm: 0,
    unprintableRightMm: 0,
    unprintableTopMm: 0,
    unprintableBottomMm: 0,
    darkness: null,
    speedIps: null,
    notes: "",
  });

  let stocks = $state<LabelStockDetails[]>([]);
  let printers = $state<PrinterDetails[]>([]);
  let loaded = $state(false);
  let problem = $state("");
  /** The roll being changed, "new" for one being added, or null with no form open. */
  let open = $state<string | null>(null);
  let form = $state<LabelStockRequest>(blankStock());
  let presetId = $state<string | null>(null);
  let formProblem = $state("");
  let busy = $state(false);
  /** What just happened, shown where it happened: beside a roll, or in the place of one that has gone. */
  let said = $state<{
    ok: boolean;
    message: string;
    id?: string;
    index?: number;
  } | null>(null);

  const presets = $derived(presetsToAdd(stocks));

  async function load() {
    const [stockRows, printerRows] = await Promise.all([
      api.GET("/api/label-stocks"),
      api.GET("/api/printers"),
    ]);
    stocks = stockRows.data ?? [];
    printers = printerRows.data ?? [];
    loaded = true;
    // A roll's name and size show wherever labels are printed.
    forgetLabelStocks();
    forgetPrinters();
  }

  onMount(() => void attempt(load, (message) => (problem = message)));

  async function showForm() {
    formProblem = "";
    said = null;
    await tick();
    const heading = document.getElementById("roll-form-heading");
    heading?.closest("form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    heading?.focus({ preventScroll: true });
  }

  function startNew() {
    open = "new";
    presetId = null;
    form = blankStock();
    void showForm();
  }

  function startEdit(stock: LabelStockDetails) {
    open = stock.id;
    presetId = null;
    form = {
      ...$state.snapshot(stock),
      ribbonNote: stock.ribbonNote ?? "",
      notes: stock.notes ?? "",
    };
    void showForm();
  }

  function choosePreset(preset: StockPreset) {
    presetId = preset.id;
    form = { ...blankStock(), ...preset.stock };
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    busy = true;
    const editing = open === "new" ? null : open;

    await attempt(
      async () => {
        const body: LabelStockRequest = {
          name: form.name.trim(),
          form: form.form,
          widthMm: Number(form.widthMm),
          heightMm: Number(form.heightMm),
          mediaType: form.mediaType,
          gapMm: Number(form.gapMm ?? 0),
          printMethod: form.printMethod,
          coreMm: numberOrNull(form.coreMm),
          ribbonNote: form.ribbonNote,
          unprintableLeftMm: Number(form.unprintableLeftMm ?? 0),
          unprintableRightMm: Number(form.unprintableRightMm ?? 0),
          unprintableTopMm: Number(form.unprintableTopMm ?? 0),
          unprintableBottomMm: Number(form.unprintableBottomMm ?? 0),
          darkness: numberOrNull(form.darkness),
          speedIps: numberOrNull(form.speedIps),
          notes: form.notes,
        };
        let id = editing;
        let response: Response;
        if (editing) {
          ({ response } = await api.PUT("/api/label-stocks/{id}", {
            params: { path: { id: editing } },
            body,
          }));
        } else {
          const added = await api.POST("/api/label-stocks", { body });
          response = added.response;
          id = added.data?.id ?? null;
        }

        if (response.ok) {
          open = null;
          await load();
          await sayBeside(
            id,
            editing
              ? `The changes to ${body.name} are saved.`
              : `${body.name} is added. Choose it on the printer's Adjust and test page when you load it.`,
          );
        } else {
          formProblem =
            response.status === 409
              ? "You already have a roll with that name. Please choose another."
              : "Please check the sizes. Width and height can be 15 to 300 mm, and the blank edges must leave at least 15 × 15 mm to print on.";
        }
      },
      (message) => (formProblem = message),
    );
    busy = false;
  }

  /** Says it beside the roll, and brings that roll into view, as a new one can land anywhere in the list. */
  async function sayBeside(id: string | null, message: string) {
    said = { ok: true, message, id: id ?? undefined };
    await tick();
    document
      .getElementById(`roll-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function remove(stock: LabelStockDetails, index: number) {
    const holders = loadedIn(stock.id);
    if (
      !confirm(
        holders
          ? `Remove ${stock.name}? ${holders} will then have no roll chosen.`
          : `Remove ${stock.name}?`,
      )
    ) {
      return;
    }

    busy = true;
    await attempt(
      async () => {
        const { response } = await api.DELETE("/api/label-stocks/{id}", {
          params: { path: { id: stock.id } },
        });
        if (response.ok) {
          await load();
          said = { ok: true, message: `${stock.name} is removed.`, index };
        } else {
          said = {
            ok: false,
            message: `${stock.name} couldn't be removed. Please try again.`,
            id: stock.id,
          };
        }
      },
      (message) => {
        if (message) said = { ok: false, message, id: stock.id };
      },
    );
    busy = false;
  }

  const loadedIn = (stockId: string) =>
    new Intl.ListFormat("en-GB", { type: "conjunction" }).format(
      printers
        .filter((printer) => printer.loadedStockId === stockId)
        .map((printer) => printer.name),
    );

  const details = (stock: LabelStockDetails) =>
    [
      numberOrNull(stock.darkness) !== null && `Darkness ${stock.darkness}`,
      numberOrNull(stock.speedIps) !== null &&
        `Speed ${stock.speedIps} inches a second`,
      numberOrNull(stock.coreMm) !== null && `${stock.coreMm} mm core`,
      stock.ribbonNote,
    ]
      .filter(Boolean)
      .join(" · ");
</script>

{#snippet note()}
  {#if said}
    <p
      class={said.ok ? "card done roll-said" : "problem roll-said"}
      role={said.ok ? "status" : "alert"}
    >
      {said.message}
    </p>
  {/if}
{/snippet}

{#snippet rollForm(name: string)}
  <form class="form-card stack roll-form" onsubmit={save}>
    <h2 class="form-heading" id="roll-form-heading" tabindex="-1">
      {name ? `Change ${name}` : "Add a roll"}
    </h2>

    {#if !name && presets.length > 0}
      <div class="stack tight">
        <p class="field-label" id="roll-presets">
          Start from a roll we already know
        </p>
        <p class="muted">
          Choosing one fills in the form below. You can change anything before
          you add it.
        </p>
        <div class="preset-list" role="group" aria-labelledby="roll-presets">
          {#each presets as preset (preset.id)}
            <button
              type="button"
              class="preset"
              aria-pressed={presetId === preset.id}
              onclick={() => choosePreset(preset)}
            >
              <RollShape stock={preset.stock} />
              <span class="preset-words">
                <strong>{preset.stock.name}</strong>
                <span>{preset.summary}</span>
              </span>
            </button>
          {/each}
        </div>
      </div>
    {/if}

    <div class="field-grid">
      <label>
        Roll name
        <input
          bind:value={form.name}
          required
          maxlength="120"
          placeholder="Bluepoint 98 × 25 mm stick-in tags"
        />
      </label>
      <label>
        Kind of label
        <select
          value={form.form}
          onchange={(e) =>
            (form.form = e.currentTarget.value as LabelStockForm)}
        >
          {#each Object.entries(stockFormLabels) as [value, label] (value)}
            <option {value}>{label}</option>
          {/each}
        </select>
      </label>
      <label>
        Width across the roll (mm)
        <input
          type="number"
          min="15"
          max="300"
          inputmode="numeric"
          bind:value={form.widthMm}
          required
        />
      </label>
      <label>
        Height along the roll (mm)
        <input
          type="number"
          min="15"
          max="300"
          inputmode="numeric"
          bind:value={form.heightMm}
          required
        />
      </label>
    </div>

    <fieldset class="stack tight">
      <legend class="field-label">Edges to leave blank (mm)</legend>
      <p class="muted">
        A stick-in tag needs its pointed end left blank, so the name and price
        stay above the compost. That's 25 mm on a Bluepoint 98 × 25 mm tag.
      </p>
      <div class="edge-grid">
        <label>
          Left
          <input
            type="number"
            min="0"
            max="150"
            inputmode="numeric"
            bind:value={form.unprintableLeftMm}
          />
        </label>
        <label>
          Right
          <input
            type="number"
            min="0"
            max="150"
            inputmode="numeric"
            bind:value={form.unprintableRightMm}
          />
        </label>
        <label>
          Top
          <input
            type="number"
            min="0"
            max="150"
            inputmode="numeric"
            bind:value={form.unprintableTopMm}
          />
        </label>
        <label>
          Bottom
          <input
            type="number"
            min="0"
            max="150"
            inputmode="numeric"
            bind:value={form.unprintableBottomMm}
          />
        </label>
      </div>
    </fieldset>

    <div class="field-grid">
      <label>
        How the printer finds each label
        <select
          value={form.mediaType ?? "Gap"}
          onchange={(e) =>
            (form.mediaType = e.currentTarget.value as PrinterMediaType)}
        >
          {#each Object.entries(mediaTypeLabels) as [value, label] (value)}
            <option {value}>{label}</option>
          {/each}
        </select>
      </label>
      <label>
        Gap or mark size (mm)
        <input
          type="number"
          step="0.5"
          min="0"
          max="25"
          bind:value={form.gapMm}
        />
      </label>
      <label>
        Print method
        <select
          value={form.printMethod ?? "ThermalTransfer"}
          onchange={(e) =>
            (form.printMethod = e.currentTarget.value as PrinterPrintMethod)}
        >
          {#each Object.entries(printMethodLabels) as [value, label] (value)}
            <option {value}>{label}</option>
          {/each}
        </select>
      </label>
      <label>
        Ribbon to use (optional)
        <input
          bind:value={form.ribbonNote}
          maxlength="200"
          placeholder="110 mm × 300 m full resin (outside wound)"
        />
      </label>
      <label>
        Darkness, 0 to 30 (optional)
        <input
          type="number"
          min="0"
          max="30"
          inputmode="numeric"
          bind:value={form.darkness}
          placeholder="20"
        />
      </label>
      <label>
        Speed in inches a second, 1 to 12 (optional)
        <input
          type="number"
          min="1"
          max="12"
          inputmode="numeric"
          bind:value={form.speedIps}
          placeholder="3 or 4"
        />
      </label>
      <label>
        Core size in mm (optional)
        <input
          type="number"
          min="10"
          max="100"
          inputmode="numeric"
          bind:value={form.coreMm}
          placeholder="76 or 45"
        />
      </label>
    </div>

    <label>
      Notes (optional)
      <textarea bind:value={form.notes} rows="2" maxlength="500"></textarea>
    </label>

    {#if formProblem}<p class="problem" role="alert">{formProblem}</p>{/if}
    <div class="form-actions">
      <button type="submit" disabled={busy}>
        {name ? "Save the roll" : "Add the roll"}
      </button>
      <button type="button" class="secondary" onclick={() => (open = null)}>
        Cancel
      </button>
    </div>
  </form>
{/snippet}

<main class="stack page-wide">
  <div class="title-row">
    <div class="heading">
      <h1>Label rolls</h1>
      <HelpTip topic="label rolls" text={helpCopy.printing.stockRolls} />
    </div>
    {#if open !== "new"}
      <button type="button" class="add-roll" onclick={startNew}>
        <Plus size={16} aria-hidden="true" /> Add a roll
      </button>
    {/if}
  </div>
  <p class="muted">
    Keep the rolls you buy here, so labels are drawn to fit them. When you load
    one, choose it on that printer's Adjust and test page.
  </p>
  <button type="button" class="link-button" onclick={onPrinters}>
    <ArrowRight size={16} aria-hidden="true" /> Go to Printers
  </button>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if open === "new"}{@render rollForm("")}{/if}

  {#if stocks.length > 0}
    <ul class="card roll-list" aria-label="Your label rolls">
      {#each stocks as stock, index (stock.id)}
        {@const holders = loadedIn(stock.id)}
        {#if said?.index === index}
          <li>{@render note()}</li>
        {/if}
        <li id="roll-{stock.id}">
          {#if open === stock.id}
            {@render rollForm(stock.name)}
          {:else}
            <div class="roll-row">
              <RollShape {stock} />
              <div class="roll-words">
                <strong>{stock.name}</strong>
                <span>{describeStock(stock)}</span>
                {#if details(stock)}
                  <span class="muted">{details(stock)}</span>
                {/if}
                {#if holders}
                  <span class="loaded-in">Loaded in {holders}</span>
                {/if}
              </div>
              <div class="roll-actions">
                <button
                  type="button"
                  class="small-button"
                  aria-label="Change {stock.name}"
                  disabled={busy}
                  onclick={() => startEdit(stock)}
                >
                  <Pencil size={16} aria-hidden="true" /> Change
                </button>
                <button
                  type="button"
                  class="small-button"
                  aria-label="Remove {stock.name}"
                  disabled={busy}
                  onclick={() => remove(stock, index)}
                >
                  <Trash2 size={16} aria-hidden="true" /> Remove
                </button>
              </div>
            </div>
            {#if said?.id === stock.id}{@render note()}{/if}
          {/if}
        </li>
      {/each}
      {#if said?.index !== undefined && said.index >= stocks.length}
        <li>{@render note()}</li>
      {/if}
    </ul>
  {:else}
    {#if said?.index !== undefined}{@render note()}{/if}
    {#if loaded && open !== "new"}
      <p class="note-empty muted">
        You haven't added any rolls yet. Choose Add a roll to start from a roll
        we already know, or to type in the sizes of your own.
      </p>
    {/if}
  {/if}

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  /* A label long enough to wrap keeps its box level with the others. */
  .field-grid {
    align-items: end;
  }

  .heading {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .preset-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
    gap: 0.5rem;
  }

  .preset {
    justify-content: flex-start;
    gap: 0.75rem;
    padding: 0.55rem 0.75rem;
    text-align: left;
  }

  .preset-words {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    font-size: 0.88rem;
    font-weight: 400;
    line-height: 1.3;
  }

  .edge-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr));
    gap: 0.75rem;
    max-width: 34rem;
  }

  .roll-list {
    gap: 0;
    margin: 0;
    padding: 0.25rem 1rem;
    list-style: none;
  }

  .roll-list > li {
    padding: 0.8rem 0;
  }

  .roll-list > li + li {
    border-top: 1px solid var(--line);
  }

  .roll-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.6rem 1rem;
    align-items: center;
  }

  .roll-words {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    font-size: 0.92rem;
  }

  .roll-words strong {
    font-size: 1rem;
  }

  .loaded-in {
    color: var(--success);
    font-weight: 600;
  }

  .roll-actions {
    display: flex;
    flex-wrap: wrap;
    grid-column: 1 / -1;
    gap: 0.5rem;
  }

  .roll-said {
    margin: 0.6rem 0 0;
  }

  .roll-form {
    scroll-margin-top: calc(
      var(--topbar-height) + env(safe-area-inset-top) + 1rem
    );
  }

  .roll-form h2:focus {
    outline: none;
  }

  .add-roll {
    flex: none;
  }

  @container page (min-width: 40rem) {
    .roll-row {
      grid-template-columns: auto minmax(0, 1fr) auto;
    }

    .roll-actions {
      grid-column: auto;
    }
  }
</style>
