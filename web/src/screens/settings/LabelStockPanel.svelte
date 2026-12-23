<script lang="ts">
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Plus from "@lucide/svelte/icons/plus";
  import { api } from "../../api/client";
  import {
    describeStock,
    mediaTypeLabels,
    printMethodLabels,
    stockFormLabels,
    stockPresets,
    type LabelStockDetails,
    type LabelStockForm,
    type LabelStockRequest,
    type PrinterDetails,
    type PrinterMediaType,
    type PrinterPrintMethod,
  } from "../../lib/printing";
  import { attempt } from "../../lib/types";

  let {
    stocks,
    printers,
    onChanged,
    onLoadIntoPrinter,
    onDragStockStart,
    onDragEnd,
  }: {
    stocks: LabelStockDetails[];
    printers: PrinterDetails[];
    onChanged: (message: string) => Promise<void> | void;
    onLoadIntoPrinter: (printerId: string, stockId: string) => Promise<void>;
    onDragStockStart: (stockId: string) => void;
    onDragEnd: () => void;
  } = $props();

  const blankStock = (): LabelStockRequest => ({
    name: "",
    form: "SelfAdhesive",
    widthMm: 51,
    heightMm: 34,
    mediaType: "Gap",
    gapMm: 2,
    printMethod: "ThermalTransfer",
    coreMm: 45,
    ribbonNote: "110 mm × 300 m full resin (outside wound)",
    unprintableLeftMm: 0,
    unprintableRightMm: 0,
    unprintableTopMm: 0,
    unprintableBottomMm: 0,
    darkness: 18,
    speedIps: 4,
    notes: "",
  });

  let showForm = $state(false);
  let editingId = $state<string | null>(null);
  let form = $state<LabelStockRequest>(blankStock());
  let problem = $state("");
  let busy = $state(false);

  const presetAlreadyAdded = (name: string) =>
    stocks.some((item) => item.name.toLowerCase() === name.toLowerCase());

  async function addPreset(preset: (typeof stockPresets)[number]) {
    busy = true;
    problem = "";
    await attempt(
      async () => {
        const { response } = await api.POST("/api/label-stocks", {
          body: preset.stock,
        });
        if (response.ok) {
          await onChanged(`${preset.stock.name} added to your stock rolls.`);
        } else if (response.status === 409) {
          problem = `${preset.stock.name} is already in your stock rolls.`;
        } else {
          problem = "Could not add that stock roll preset.";
        }
      },
      (msg) => (problem = msg),
    );
    busy = false;
  }

  function startNew() {
    editingId = null;
    form = blankStock();
    showForm = true;
    problem = "";
  }

  function startEdit(stock: LabelStockDetails) {
    editingId = stock.id;
    form = {
      name: stock.name,
      form: stock.form,
      widthMm: stock.widthMm,
      heightMm: stock.heightMm,
      mediaType: stock.mediaType,
      gapMm: stock.gapMm,
      printMethod: stock.printMethod,
      coreMm: stock.coreMm ?? null,
      ribbonNote: stock.ribbonNote ?? "",
      unprintableLeftMm: stock.unprintableLeftMm,
      unprintableRightMm: stock.unprintableRightMm,
      unprintableTopMm: stock.unprintableTopMm,
      unprintableBottomMm: stock.unprintableBottomMm,
      darkness: stock.darkness ?? null,
      speedIps: stock.speedIps ?? null,
      notes: stock.notes ?? "",
    };
    showForm = true;
    problem = "";
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    busy = true;
    problem = "";

    await attempt(
      async () => {
        const body: LabelStockRequest = {
          ...$state.snapshot(form),
          name: form.name.trim(),
          widthMm: Number(form.widthMm),
          heightMm: Number(form.heightMm),
          gapMm: Number(form.gapMm ?? 2),
          coreMm:
            form.coreMm === null ||
            form.coreMm === undefined ||
            String(form.coreMm) === ""
              ? null
              : Number(form.coreMm),
          unprintableLeftMm: Number(form.unprintableLeftMm ?? 0),
          unprintableRightMm: Number(form.unprintableRightMm ?? 0),
          unprintableTopMm: Number(form.unprintableTopMm ?? 0),
          unprintableBottomMm: Number(form.unprintableBottomMm ?? 0),
          darkness:
            form.darkness === null ||
            form.darkness === undefined ||
            String(form.darkness) === ""
              ? null
              : Number(form.darkness),
          speedIps:
            form.speedIps === null ||
            form.speedIps === undefined ||
            String(form.speedIps) === ""
              ? null
              : Number(form.speedIps),
        };

        const { response } = editingId
          ? await api.PUT("/api/label-stocks/{id}", {
              params: { path: { id: editingId } },
              body,
            })
          : await api.POST("/api/label-stocks", { body });

        if (response.ok) {
          showForm = false;
          editingId = null;
          await onChanged(`${body.name} saved.`);
        } else if (response.status === 409) {
          problem = "There's already a stock roll with that name.";
        } else {
          problem =
            "Check the width, height (15 to 300 mm) and safe margins (must leave at least 15 × 15 mm printable).";
        }
      },
      (msg) => (problem = msg),
    );
    busy = false;
  }

  async function remove(stock: LabelStockDetails) {
    if (
      !confirm(
        `Remove ${stock.name}? Any printer currently set to it will simply clear its loaded roll.`,
      )
    ) {
      return;
    }

    await attempt(
      async () => {
        const { response } = await api.DELETE("/api/label-stocks/{id}", {
          params: { path: { id: stock.id } },
        });
        if (response.ok) {
          await onChanged(`${stock.name} removed.`);
        } else {
          problem = `Could not remove ${stock.name}.`;
        }
      },
      (msg) => (problem = msg),
    );
  }

  function loadedPrintersOf(stockId: string): PrinterDetails[] {
    return printers.filter((printer) => printer.loadedStockId === stockId);
  }
</script>

<section class="stack" aria-label="Label stock library">
  <div class="stock-head">
    <div>
      <h2>Label stock rolls</h2>
      <p class="muted">
        Add the rolls you buy (stick-in soil tags, waterproof pot stickers,
        bench cards). Drag any roll onto a printer card, or pick a printer
        below, to mark it as loaded.
      </p>
    </div>
    <button type="button" class="secondary" onclick={startNew}>
      <Plus size={16} aria-hidden="true" /> Add custom roll
    </button>
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <div class="quick-presets stack tight">
    <p class="field-label">One-tap nursery roll presets</p>
    <div class="preset-strip">
      {#each stockPresets as preset (preset.id)}
        {@const added = presetAlreadyAdded(preset.stock.name)}
        <button
          type="button"
          class="secondary preset-pill"
          disabled={busy || added}
          onclick={() => addPreset(preset)}
        >
          <span class="preset-pill-title">
            <Plus size={14} aria-hidden="true" />
            {preset.stock.name}{added ? " (added)" : ""}
          </span>
          <span class="muted preset-pill-summary">{preset.summary}</span>
        </button>
      {/each}
    </div>
  </div>

  {#if showForm}
    <form class="form-card stack" onsubmit={save}>
      <h3 class="form-heading">
        {editingId ? `Edit ${form.name || "stock roll"}` : "Add a stock roll"}
      </h3>
      <div class="field-grid">
        <label>
          Roll name
          <input
            bind:value={form.name}
            required
            placeholder="Bluepoint 98 × 25 mm stick-in tags"
          />
        </label>
        <label>
          Label shape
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
      </div>

      <div class="field-grid">
        <label>
          Width across roll (mm)
          <input
            type="number"
            min="15"
            max="300"
            bind:value={form.widthMm}
            required
          />
        </label>
        <label>
          Height along feed (mm)
          <input
            type="number"
            min="15"
            max="300"
            bind:value={form.heightMm}
            required
          />
        </label>
      </div>

      <div class="field-grid">
        <label>
          Media sensor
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
          Gap or mark (mm)
          <input
            type="number"
            step="0.5"
            min="0"
            max="25"
            bind:value={form.gapMm}
          />
        </label>
      </div>

      <div class="field-grid">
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
          Roll core (mm, optional)
          <input
            type="number"
            min="10"
            max="100"
            bind:value={form.coreMm}
            placeholder="76 or 45"
          />
        </label>
      </div>

      <fieldset class="stack tight">
        <legend class="field-label">
          Unprintable safe margins / soil-tip dead zone (mm)
        </legend>
        <p class="muted" style="margin: 0">
          For pointed stick-in tags (such as Bluepoint 98 × 25 mm), set 25 mm on
          whichever end carries the pointed tip so names and prices stay above
          the compost.
        </p>
        <div class="margin-grid">
          <label>
            Left (or left tip)
            <input
              type="number"
              min="0"
              max="150"
              bind:value={form.unprintableLeftMm}
            />
          </label>
          <label>
            Right (or right tip)
            <input
              type="number"
              min="0"
              max="150"
              bind:value={form.unprintableRightMm}
            />
          </label>
          <label>
            Top
            <input
              type="number"
              min="0"
              max="150"
              bind:value={form.unprintableTopMm}
            />
          </label>
          <label>
            Bottom
            <input
              type="number"
              min="0"
              max="150"
              bind:value={form.unprintableBottomMm}
            />
          </label>
        </div>
      </fieldset>

      <div class="field-grid">
        <label>
          Recommended darkness (0 to 30)
          <input
            type="number"
            min="0"
            max="30"
            bind:value={form.darkness}
            placeholder="20"
          />
        </label>
        <label>
          Recommended speed (ips, 1 to 12)
          <input
            type="number"
            min="1"
            max="12"
            bind:value={form.speedIps}
            placeholder="3 or 4"
          />
        </label>
      </div>

      <label>
        Ribbon note (optional)
        <input
          bind:value={form.ribbonNote}
          placeholder="110 mm × 300 m full resin (outside wound)"
        />
      </label>

      <label>
        Notes (optional)
        <textarea bind:value={form.notes} rows="2"></textarea>
      </label>

      <div class="row">
        <button type="submit" disabled={busy}>
          {editingId ? "Save roll" : "Add roll"}
        </button>
        <button
          type="button"
          class="secondary"
          onclick={() => (showForm = false)}
        >
          Cancel
        </button>
      </div>
    </form>
  {/if}

  {#if stocks.length > 0}
    <div class="stock-grid">
      {#each stocks as stock (stock.id)}
        {@const loadedOn = loadedPrintersOf(stock.id)}
        {@const leftTip = Number(stock.unprintableLeftMm ?? 0)}
        {@const rightTip = Number(stock.unprintableRightMm ?? 0)}
        <article class="card stack tight stock-card" aria-label={stock.name}>
          <div
            class="stock-card-top"
            role="group"
            draggable="true"
            ondragstart={(event) => {
              event.dataTransfer?.setData(
                "application/x-horti-stock",
                stock.id,
              );
              event.dataTransfer?.setData("text/plain", `stock:${stock.id}`);
              onDragStockStart(stock.id);
            }}
            ondragend={onDragEnd}
          >
            <span class="drag-handle" aria-hidden="true">
              <GripVertical size={16} />
            </span>
            <div class="stock-title">
              <strong>{stock.name}</strong>
              <span class="muted">{describeStock(stock)}</span>
            </div>
            <div
              class="mini-diagram"
              class:stick-in-right={stock.form === "StickIn" &&
                rightTip >= leftTip}
              class:stick-in-left={stock.form === "StickIn" &&
                leftTip > rightTip}
              aria-hidden="true"
            >
              {#if leftTip > 0}
                <span
                  class="mini-tip mini-tip-left"
                  style:width={`${Math.min(45, (leftTip / Math.max(1, Number(stock.widthMm))) * 100)}%`}
                ></span>
              {/if}
              <span class="mini-printable"></span>
              {#if rightTip > 0}
                <span
                  class="mini-tip mini-tip-right"
                  style:width={`${Math.min(45, (rightTip / Math.max(1, Number(stock.widthMm))) * 100)}%`}
                ></span>
              {/if}
            </div>
          </div>

          <div class="stock-meta muted">
            {#if stock.coreMm}<span>{stock.coreMm} mm core</span>{/if}
            {#if stock.darkness !== null && stock.darkness !== undefined}
              <span>Darkness {stock.darkness}</span>
            {/if}
            {#if stock.speedIps !== null && stock.speedIps !== undefined}
              <span>{stock.speedIps} ips</span>
            {/if}
            {#if stock.ribbonNote}<span>{stock.ribbonNote}</span>{/if}
          </div>

          {#if loadedOn.length > 0}
            <p class="loaded-pill">
              Loaded in {loadedOn.map((p) => p.name).join(", ")}
            </p>
          {/if}

          <div class="row stock-actions">
            {#if printers.length > 0}
              <label class="load-inline">
                <span class="visually-hidden">
                  Load {stock.name} into printer
                </span>
                <select
                  value=""
                  onchange={(e) => {
                    const pid = e.currentTarget.value;
                    if (pid) {
                      void onLoadIntoPrinter(pid, stock.id);
                      e.currentTarget.value = "";
                    }
                  }}
                >
                  <option value="">Load into printer…</option>
                  {#each printers as printer (printer.id)}
                    <option value={printer.id}>{printer.name}</option>
                  {/each}
                </select>
              </label>
            {/if}
            <button
              type="button"
              class="secondary small-button"
              onclick={() => startEdit(stock)}
            >
              Edit
            </button>
            <button
              type="button"
              class="secondary small-button"
              onclick={() => remove(stock)}
            >
              Remove
            </button>
          </div>
        </article>
      {/each}
    </div>
  {:else if !showForm}
    <p class="note-empty muted">
      No stock rolls saved yet. Tap a preset above (such as Bluepoint 98 × 25 mm
      stick-in tags or 51 × 34 mm pot stickers) to add your rolls in one click.
    </p>
  {/if}
</section>

<style>
  .stock-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .stock-head h2 {
    margin: 0 0 0.25rem;
  }

  .preset-strip {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
    gap: 0.5rem;
  }

  .preset-pill {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0.2rem;
    padding: 0.55rem 0.75rem;
    min-height: auto;
  }

  .preset-pill-title {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-weight: 600;
  }

  .preset-pill-summary {
    font-size: 0.82rem;
    font-weight: 400;
    line-height: 1.3;
  }

  .margin-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    gap: 0.5rem;
  }

  .stock-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(17rem, 100%), 1fr));
    gap: 0.75rem;
  }

  .stock-card-top {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: grab;
  }

  .stock-card-top:active {
    cursor: grabbing;
  }

  .drag-handle {
    color: var(--muted);
    flex-shrink: 0;
  }

  .stock-title {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
  }

  .mini-diagram {
    width: 3.6rem;
    height: 1.55rem;
    border: 1.5px solid var(--text);
    border-radius: 3px;
    display: flex;
    overflow: hidden;
    flex-shrink: 0;
    background: var(--paper);
  }

  .mini-diagram.stick-in-right {
    border-top-right-radius: 0.75rem;
    border-bottom-right-radius: 0.75rem;
  }

  .mini-diagram.stick-in-left {
    border-top-left-radius: 0.75rem;
    border-bottom-left-radius: 0.75rem;
  }

  .mini-printable {
    flex: 1;
  }

  .mini-tip {
    background: repeating-linear-gradient(
      -45deg,
      color-mix(in srgb, var(--warning) 26%, transparent),
      color-mix(in srgb, var(--warning) 26%, transparent) 3px,
      transparent 3px,
      transparent 6px
    );
  }

  .mini-tip-right {
    border-left: 1.5px dashed var(--warning);
  }

  .mini-tip-left {
    border-right: 1.5px dashed var(--warning);
  }

  .stock-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.75rem;
    font-size: 0.85rem;
  }

  .loaded-pill {
    margin: 0;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--accent);
  }

  .stock-actions {
    align-items: center;
    flex-wrap: wrap;
  }

  .load-inline {
    min-width: 10rem;
    flex: 1;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
