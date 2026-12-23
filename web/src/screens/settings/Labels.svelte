<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Lock from "@lucide/svelte/icons/lock";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import { isOn } from "../../lib/features.svelte";
  import { onDestroy, onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    fieldLabels,
    kindsOfLabel,
    largestSize,
    moveField,
    normalizeFieldOrder,
    reorderField,
    sizeAdvice,
    sizeLabel,
    smallestSize,
    textSizes,
    type LabelFieldKey,
    type LabelKind,
    type LabelSize,
    type LabelStyle,
  } from "../../lib/labels";
  import {
    forgetLabelStyles,
    labelStocks,
    printers,
    printProblems,
    type LabelStockDetails,
    type PrinterDetails,
  } from "../../lib/printing";
  import { attempt, type Schemas } from "../../lib/types";

  let {
    onBack,
    onNurseryDetails,
    onPrinters,
  }: {
    onBack: () => void;
    onNurseryDetails: () => void;
    onPrinters: () => void;
  } = $props();

  let details = $state<Schemas["NurseryDetails"] | null>(null);
  let styles = $state<Record<string, LabelStyle>>({});
  let kept = $state<Record<string, LabelStyle>>({});
  let stocks = $state<LabelStockDetails[]>([]);
  let printerList = $state<PrinterDetails[]>([]);
  let kind = $state<LabelKind>("PlantLabel");
  let problem = $state("");
  let saved = $state("");
  let picture = $state("");
  let testLabel = $state("");
  let previewing = $state(false);
  let testingPrinter = $state(false);
  let testResult = $state<{ ok: boolean; message: string } | null>(null);
  let ownSize = $state<Record<string, boolean>>({});
  let marginsOpen = $state<Record<string, boolean>>({});
  let draggedField = $state<LabelFieldKey | null>(null);

  const style = $derived(styles[kind]);
  const about = $derived(kindsOfLabel.find((item) => item.kind === kind)!);
  const allowsSafeMargins = $derived(about.allowsSafeMargins !== false);
  const size = $derived<LabelSize>({
    width: Number(style?.widthMm),
    height: Number(style?.heightMm),
  });
  const margins = $derived(
    allowsSafeMargins
      ? {
          left: Number(style?.unprintableLeftMm ?? 0),
          right: Number(style?.unprintableRightMm ?? 0),
          top: Number(style?.unprintableTopMm ?? 0),
          bottom: Number(style?.unprintableBottomMm ?? 0),
        }
      : { left: 0, right: 0, top: 0, bottom: 0 },
  );
  const hasSafeZone = $derived(
    margins.left > 0 ||
      margins.right > 0 ||
      margins.top > 0 ||
      margins.bottom > 0,
  );
  const advice = $derived(sizeAdvice(size, margins));
  const isPreset = $derived(
    about.sizes.some(
      (item) => item.width === size.width && item.height === size.height,
    ),
  );
  const custom = $derived(ownSize[kind] || !isPreset);
  const changed = $derived(
    JSON.stringify(style) !== JSON.stringify(kept[kind]),
  );
  const fieldOrder = $derived(normalizeFieldOrder(style?.fieldOrder));
  const reorderableOrder = $derived(
    about.reorderableFields
      ? fieldOrder.filter((key) => about.reorderableFields!.includes(key))
      : [],
  );
  const fixedSwitches = $derived(
    about.reorderableFields
      ? about.switches.filter((item) => {
          const fieldKey: LabelFieldKey | null =
            item.key === "showBotanical"
              ? "botanical"
              : item.key === "showCare"
                ? "care"
                : item.key === "showPrice"
                  ? "price"
                  : item.key === "showNurseryName"
                    ? "nursery"
                    : null;
          return !fieldKey || !about.reorderableFields!.includes(fieldKey);
        })
      : about.switches,
  );
  const matchingPrinters = $derived(
    printerList.filter((printer) => printer.labels.includes(kind)),
  );
  const setProblem = (message: string) => (problem = message);

  async function load() {
    const [nurseryResp, stylesResp, stockRows, printerRows] = await Promise.all(
      [
        api.GET("/api/settings/nursery"),
        api.GET("/api/settings/labels"),
        labelStocks(),
        printers(),
      ],
    );
    details = nurseryResp.data ?? details;
    styles = (stylesResp.data ?? {}) as Record<string, LabelStyle>;
    kept = structuredClone($state.snapshot(styles));
    stocks = stockRows;
    printerList = printerRows;
    for (const [k, row] of Object.entries(styles)) {
      const hasAny =
        Number(row.unprintableLeftMm ?? 0) > 0 ||
        Number(row.unprintableRightMm ?? 0) > 0 ||
        Number(row.unprintableTopMm ?? 0) > 0 ||
        Number(row.unprintableBottomMm ?? 0) > 0;
      if (hasAny) {
        marginsOpen[k] = true;
      }
    }
  }

  onMount(() => void attempt(load, setProblem));

  onDestroy(() => {
    clearTimeout(timer);
    if (picture) URL.revokeObjectURL(picture);
    if (testLabel) URL.revokeObjectURL(testLabel);
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    const chosen = $state.snapshot(style);
    const which = kind;

    clearTimeout(timer);

    if (!chosen || advice.problem) {
      return;
    }

    timer = setTimeout(() => void draw(which, chosen as LabelStyle), 400);
  });

  let drawing = 0;
  async function draw(which: LabelKind, chosen: LabelStyle) {
    const mine = ++drawing;
    previewing = true;

    const sample = (query: string) =>
      fetch(`/api/labels/preview/${which}${query}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(chosen),
      });

    try {
      const [shown, printable] = await Promise.all([
        sample("?picture=true"),
        sample(""),
      ]);

      if (mine !== drawing || !shown.ok || !printable.ok) {
        return;
      }

      URL.revokeObjectURL(picture);
      URL.revokeObjectURL(testLabel);
      picture = URL.createObjectURL(await shown.blob());
      testLabel = URL.createObjectURL(await printable.blob());
    } finally {
      if (mine === drawing) {
        previewing = false;
      }
    }
  }

  async function saveStyle(): Promise<boolean> {
    let ok = false;
    await attempt(async () => {
      const payload = allowsSafeMargins
        ? style
        : {
            ...style,
            unprintableLeftMm: 0,
            unprintableRightMm: 0,
            unprintableTopMm: 0,
            unprintableBottomMm: 0,
          };
      const { response } = await api.PUT("/api/settings/labels/{kind}", {
        params: { path: { kind } },
        body: payload,
      });
      ok = response.ok;
      saved = response.ok ? `${about.label} saved. New labels use it now.` : "";
      problem = response.ok
        ? ""
        : `Sizes must be between ${smallestSize} and ${largestSize} mm, leaving at least 15 × 15 mm printable.`;

      if (response.ok) {
        styles[kind] = payload;
        kept[kind] = structuredClone($state.snapshot(payload)) as LabelStyle;
        forgetLabelStyles();
      }
    }, setProblem);
    return ok;
  }

  async function testOnPrinter(printer: PrinterDetails) {
    testingPrinter = true;
    testResult = null;
    try {
      if (changed) {
        const savedOk = await saveStyle();
        if (!savedOk) {
          return;
        }
      }
      const { response, error } = await api.POST("/api/printers/{id}/test", {
        params: { path: { id: printer.id } },
        body: { kind, alignmentGrid: false },
      });
      testResult = response.ok
        ? {
            ok: true,
            message: `Sample ${about.label.toLowerCase()} sent to ${printer.name}.`,
          }
        : {
            ok: false,
            message:
              printProblems[
                (error as { problem?: string } | undefined)?.problem ?? ""
              ] ?? "That didn't print.",
          };
    } catch {
      testResult = {
        ok: false,
        message:
          "Could not reach the server to test print. Check your connection and try again.",
      };
    } finally {
      testingPrinter = false;
    }
  }

  function applyStockRoll(stockId: string) {
    if (!stockId) {
      styles[kind] = { ...style, stockId: null };
      return;
    }

    const roll = stocks.find((item) => item.id === stockId);
    if (!roll) {
      return;
    }

    ownSize[kind] = false;
    const left = allowsSafeMargins ? Number(roll.unprintableLeftMm ?? 0) : 0;
    const right = allowsSafeMargins ? Number(roll.unprintableRightMm ?? 0) : 0;
    const top = allowsSafeMargins ? Number(roll.unprintableTopMm ?? 0) : 0;
    const bottom = allowsSafeMargins
      ? Number(roll.unprintableBottomMm ?? 0)
      : 0;
    styles[kind] = {
      ...style,
      stockId: roll.id,
      widthMm: roll.widthMm,
      heightMm: roll.heightMm,
      unprintableLeftMm: left,
      unprintableRightMm: right,
      unprintableTopMm: top,
      unprintableBottomMm: bottom,
    };
    if (left + right + top + bottom > 0) {
      marginsOpen[kind] = true;
    }
  }

  function choosePreset(value: string) {
    if (value === "own") {
      ownSize[kind] = true;
      return;
    }

    const preset = about.sizes.find((item) => sizeLabel(item) === value);
    if (preset) {
      ownSize[kind] = false;
      const left = allowsSafeMargins ? (preset.defaultMargins?.left ?? 0) : 0;
      const right = allowsSafeMargins ? (preset.defaultMargins?.right ?? 0) : 0;
      const top = allowsSafeMargins ? (preset.defaultMargins?.top ?? 0) : 0;
      const bottom = allowsSafeMargins
        ? (preset.defaultMargins?.bottom ?? 0)
        : 0;
      styles[kind] = {
        ...style,
        stockId: null,
        widthMm: preset.width,
        heightMm: preset.height,
        unprintableLeftMm: left,
        unprintableRightMm: right,
        unprintableTopMm: top,
        unprintableBottomMm: bottom,
      };
      if (left + right + top + bottom > 0) {
        marginsOpen[kind] = true;
      }
    }
  }

  function updateReorderableOrder(nextVisible: LabelFieldKey[]) {
    const rest = fieldOrder.filter((key) => !nextVisible.includes(key));
    styles[kind] = { ...style, fieldOrder: [...nextVisible, ...rest] };
  }

  function fieldEnabled(key: LabelFieldKey): boolean {
    if (key === "plant") return true;
    if (key === "botanical") return style.showBotanical;
    if (key === "care") return style.showCare;
    if (key === "price") return style.showPrice;
    return style.showNurseryName;
  }

  function toggleField(key: LabelFieldKey, checked: boolean) {
    if (key === "botanical")
      styles[kind] = { ...style, showBotanical: checked };
    if (key === "care") styles[kind] = { ...style, showCare: checked };
    if (key === "price") styles[kind] = { ...style, showPrice: checked };
    if (key === "nursery")
      styles[kind] = { ...style, showNurseryName: checked };
  }

  const pictureWidth = $derived(
    `min(100%, ${size.width * 3}mm, ${(24 * size.width) / size.height}rem)`,
  );
</script>

<main>
  <h1>Labels</h1>
  <p class="muted">
    Set the roll size, safe soil-tip margins and field order for each kind of
    label. Changes apply to every label printed after you save.
  </p>
  <button class="link-button" onclick={onPrinters}>
    <ArrowRight size={16} aria-hidden="true" />Go to Printers
  </button>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if saved}<p class="card done" role="status">{saved}</p>{/if}

  <section class="stack">
    <div class="segmented label-kinds" role="group" aria-label="Which label">
      {#each kindsOfLabel.filter((item) => (item.kind !== "PlantPassport" && item.kind !== "PackagePassport") || isOn("Passports")) as item (item.kind)}
        <button
          class:secondary={kind !== item.kind}
          aria-pressed={kind === item.kind}
          onclick={() => {
            kind = item.kind;
            testResult = null;
          }}
        >
          {item.label}
        </button>
      {/each}
    </div>

    {#if style}
      <div class="label-editor">
        <div class="form-card stack">
          <h3 class="form-heading">{about.label}</h3>
          <p class="muted">{about.use}</p>

          {#if stocks.length > 0}
            <label>
              Use a saved stock roll
              <select
                value={style.stockId ?? ""}
                onchange={(e) => applyStockRoll(e.currentTarget.value)}
              >
                <option value="">Choose a size manually</option>
                {#each stocks as roll (roll.id)}
                  <option value={roll.id}>
                    {roll.name} ({roll.widthMm} × {roll.heightMm} mm)
                  </option>
                {/each}
              </select>
            </label>
          {/if}

          <label>
            Label size
            <select
              value={custom ? "own" : sizeLabel(size)}
              onchange={(event) => choosePreset(event.currentTarget.value)}
            >
              {#each about.sizes as preset, index (sizeLabel(preset))}
                <option value={sizeLabel(preset)}>
                  {sizeLabel(preset)}{preset.note
                    ? ` (${preset.note}${index === 0 ? ", suggested" : ""})`
                    : index === 0
                      ? " (suggested)"
                      : ""}
                </option>
              {/each}
              <option value="own">Another size…</option>
            </select>
          </label>

          {#if custom}
            <div class="field-grid">
              <label>
                Width (mm) <input
                  type="number"
                  inputmode="numeric"
                  min={smallestSize}
                  max={largestSize}
                  value={style.widthMm}
                  onchange={(event) =>
                    (styles[kind] = {
                      ...style,
                      stockId: null,
                      widthMm: Number(event.currentTarget.value),
                    })}
                />
              </label>
              <label>
                Height (mm) <input
                  type="number"
                  inputmode="numeric"
                  min={smallestSize}
                  max={largestSize}
                  value={style.heightMm}
                  onchange={(event) =>
                    (styles[kind] = {
                      ...style,
                      stockId: null,
                      heightMm: Number(event.currentTarget.value),
                    })}
                />
              </label>
            </div>
            <p class="muted">
              Measure one label, not the backing paper. Width is across the
              roll.
            </p>
          {/if}

          {#if allowsSafeMargins}
            <details
              open={marginsOpen[kind] ?? false}
              ontoggle={(e) => (marginsOpen[kind] = e.currentTarget.open)}
            >
              <summary class="field-label">
                Soil-tip / unprintable safe margins (mm)
              </summary>
              <p class="muted">
                Keep ink off the pointed end of stick-in tags (for example, 25
                mm on whichever end carries the pointed tip of Bluepoint 98 × 25
                mm tags).
              </p>
              <div class="margin-grid">
                <label>
                  Left (or left tip)
                  <input
                    type="number"
                    min="0"
                    max="150"
                    value={style.unprintableLeftMm ?? 0}
                    oninput={(e) =>
                      (styles[kind] = {
                        ...style,
                        unprintableLeftMm: Number(e.currentTarget.value || 0),
                      })}
                  />
                </label>
                <label>
                  Right (or right tip)
                  <input
                    type="number"
                    min="0"
                    max="150"
                    value={style.unprintableRightMm ?? 0}
                    oninput={(e) =>
                      (styles[kind] = {
                        ...style,
                        unprintableRightMm: Number(e.currentTarget.value || 0),
                      })}
                  />
                </label>
                <label>
                  Top
                  <input
                    type="number"
                    min="0"
                    max="150"
                    value={style.unprintableTopMm ?? 0}
                    oninput={(e) =>
                      (styles[kind] = {
                        ...style,
                        unprintableTopMm: Number(e.currentTarget.value || 0),
                      })}
                  />
                </label>
                <label>
                  Bottom
                  <input
                    type="number"
                    min="0"
                    max="150"
                    value={style.unprintableBottomMm ?? 0}
                    oninput={(e) =>
                      (styles[kind] = {
                        ...style,
                        unprintableBottomMm: Number(e.currentTarget.value || 0),
                      })}
                  />
                </label>
              </div>
            </details>
          {/if}

          {#if advice.problem}
            <p class="problem" role="alert">{advice.problem}</p>
          {:else if advice.warning}
            <p class="caution" role="status">{advice.warning}</p>
          {/if}

          {#if about.lockedNotice}
            <p class="card muted locked-notice">
              <Lock size={16} aria-hidden="true" />
              <span>{about.lockedNotice}</span>
            </p>
          {:else}
            <div class="stack tight">
              <p class="field-label" id="text-size">Text size</p>
              <div class="segmented" role="group" aria-labelledby="text-size">
                {#each textSizes as item (item.layout)}
                  <button
                    class:secondary={style.layout !== item.layout}
                    aria-pressed={style.layout === item.layout}
                    onclick={() =>
                      (styles[kind] = { ...style, layout: item.layout })}
                  >
                    {item.label}
                  </button>
                {/each}
              </div>
              <p class="muted">
                A long name shrinks automatically so it never clips.
              </p>
            </div>

            {#if reorderableOrder.length > 0}
              <div class="stack tight">
                <p class="field-label" id="field-order-heading">
                  Fields and order (drag or use arrows to reorder)
                </p>
                <ul
                  class="field-order-list"
                  aria-labelledby="field-order-heading"
                >
                  {#each reorderableOrder as key, idx (key)}
                    <li
                      class="field-order-row"
                      draggable="true"
                      ondragstart={(event) => {
                        draggedField = key;
                        event.dataTransfer?.setData("text/plain", key);
                      }}
                      ondragover={(event) => event.preventDefault()}
                      ondrop={(event) => {
                        event.preventDefault();
                        if (draggedField) {
                          updateReorderableOrder(
                            reorderField(reorderableOrder, draggedField, key),
                          );
                          draggedField = null;
                        }
                      }}
                      ondragend={() => (draggedField = null)}
                    >
                      <span class="drag-handle" aria-hidden="true">
                        <GripVertical size={15} />
                      </span>
                      <label class="field-toggle">
                        <input
                          type="checkbox"
                          checked={fieldEnabled(key)}
                          disabled={key === "plant"}
                          onchange={(e) =>
                            toggleField(key, e.currentTarget.checked)}
                        />
                        <span>{fieldLabels[key]}</span>
                      </label>
                      <span class="row order-buttons">
                        <button
                          type="button"
                          class="secondary small-button icon-btn"
                          disabled={idx === 0}
                          aria-label="Move {fieldLabels[key]} up"
                          onclick={() =>
                            updateReorderableOrder(
                              moveField(reorderableOrder, key, -1),
                            )}
                        >
                          <ArrowUp size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          class="secondary small-button icon-btn"
                          disabled={idx === reorderableOrder.length - 1}
                          aria-label="Move {fieldLabels[key]} down"
                          onclick={() =>
                            updateReorderableOrder(
                              moveField(reorderableOrder, key, 1),
                            )}
                        >
                          <ArrowDown size={14} aria-hidden="true" />
                        </button>
                      </span>
                    </li>
                  {/each}
                </ul>
                {#if fixedSwitches.length > 0}
                  <div class="tick-row">
                    {#each fixedSwitches as item (item.key)}
                      <label class="tick">
                        <input
                          type="checkbox"
                          checked={style[item.key]}
                          onchange={(event) =>
                            (styles[kind] = {
                              ...style,
                              [item.key]: event.currentTarget.checked,
                            })}
                        />
                        {item.label}
                      </label>
                    {/each}
                  </div>
                {/if}
              </div>
            {:else if about.switches.length > 0}
              <div class="stack tight">
                <p class="field-label" id="label-shows">Show</p>
                <div
                  class="tick-row"
                  role="group"
                  aria-labelledby="label-shows"
                >
                  {#each about.switches as item (item.key)}
                    <label class="tick">
                      <input
                        type="checkbox"
                        checked={style[item.key]}
                        onchange={(event) =>
                          (styles[kind] = {
                            ...style,
                            [item.key]: event.currentTarget.checked,
                          })}
                      />
                      {item.label}
                    </label>
                  {/each}
                </div>
              </div>
            {/if}

            {#if details && style.showLogo && !details.hasLogo}
              <p class="muted">
                Add a logo under Nursery details for it to show on the label.
              </p>
              <button class="link-button" onclick={onNurseryDetails}>
                <ArrowRight size={16} aria-hidden="true" />Go to Nursery details
              </button>
            {/if}
            {#if details && style.showNurseryName && !details.name}
              <p class="muted">
                Fill in the nursery's name under Nursery details for it to show
                on the label.
              </p>
              <button class="link-button" onclick={onNurseryDetails}>
                <ArrowRight size={16} aria-hidden="true" />Go to Nursery details
              </button>
            {/if}
          {/if}

          <div class="form-actions">
            <button onclick={saveStyle} disabled={!!advice.problem}>
              Save {about.label.toLowerCase()}
            </button>
            {#if matchingPrinters.length > 0 && !advice.problem}
              <button
                type="button"
                class="secondary"
                disabled={testingPrinter}
                onclick={() => void testOnPrinter(matchingPrinters[0])}
              >
                <PrinterIcon size={16} aria-hidden="true" />
                {testingPrinter
                  ? "Sending…"
                  : changed
                    ? `Save and test on ${matchingPrinters[0].name}`
                    : `Test on ${matchingPrinters[0].name}`}
              </button>
            {/if}
            {#if testLabel && !advice.problem}
              <a
                class="button secondary"
                href={testLabel}
                target="_blank"
                rel="noopener"
              >
                Open test PDF
              </a>
            {/if}
          </div>
          {#if testResult}
            <p class={testResult.ok ? "muted" : "problem"} role="status">
              {testResult.message}
            </p>
          {/if}
          {#if changed}
            <p class="muted" role="status">
              This isn't saved yet, so labels print the old way until you save.
            </p>
          {/if}
        </div>

        <figure class="label-preview" aria-busy={previewing}>
          {#if picture && !advice.problem}
            <div class="preview-frame" style:width={pictureWidth}>
              <img
                src={picture}
                alt="A sample {about.label.toLowerCase()} as it will print"
              />
              {#if margins.right > 0}
                <div
                  class="safe-overlay safe-right"
                  style:width={`${(margins.right / size.width) * 100}%`}
                  aria-hidden="true"
                >
                  <span>Tip safe ({margins.right} mm)</span>
                </div>
              {/if}
              {#if margins.left > 0}
                <div
                  class="safe-overlay safe-left"
                  style:width={`${(margins.left / size.width) * 100}%`}
                  aria-hidden="true"
                >
                  <span>Safe ({margins.left} mm)</span>
                </div>
              {/if}
              {#if margins.top > 0}
                <div
                  class="safe-overlay safe-top"
                  style:height={`${(margins.top / size.height) * 100}%`}
                  aria-hidden="true"
                ></div>
              {/if}
              {#if margins.bottom > 0}
                <div
                  class="safe-overlay safe-bottom"
                  style:height={`${(margins.bottom / size.height) * 100}%`}
                  aria-hidden="true"
                ></div>
              {/if}
            </div>
            <figcaption class="muted">
              Sample {about.label.toLowerCase()}, {sizeLabel(size)} (shown larger
              than actual size).
              {#if hasSafeZone}
                Shaded edge stays blank for the soil tip.
              {/if}
            </figcaption>
          {:else if advice.problem}
            <p class="muted">Choose a valid size to see a sample.</p>
          {:else}
            <p class="muted">Drawing a sample…</p>
          {/if}
        </figure>
      </div>
    {/if}
  </section>

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  .margin-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr));
    gap: 0.5rem;
    margin-top: 0.45rem;
  }

  .locked-notice {
    display: flex;
    align-items: flex-start;
    gap: 0.55rem;
    margin: 0;
  }

  .field-order-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .field-order-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.6rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
    cursor: grab;
  }

  .field-order-row:active {
    cursor: grabbing;
  }

  .drag-handle {
    color: var(--muted);
    display: inline-flex;
  }

  .field-toggle {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    flex: 1;
    margin: 0;
    font-weight: 400;
  }

  .order-buttons {
    gap: 0.25rem;
  }

  .icon-btn {
    padding: 0.3rem 0.45rem;
    min-height: 2rem;
  }

  .preview-frame {
    position: relative;
    display: inline-block;
    max-width: 100%;
  }

  .preview-frame img {
    display: block;
    width: 100%;
    height: auto;
  }

  .safe-overlay {
    position: absolute;
    overflow: hidden;
    pointer-events: none;
    background: repeating-linear-gradient(
      -45deg,
      rgba(140, 90, 20, 0.14),
      rgba(140, 90, 20, 0.14) 5px,
      rgba(255, 255, 255, 0.2) 5px,
      rgba(255, 255, 255, 0.2) 10px
    );
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.72rem;
    font-weight: 600;
    color: #5c3b08;
    text-align: center;
    padding: 0.2rem;
  }

  .safe-right {
    top: 0;
    right: 0;
    bottom: 0;
    border-left: 2px dashed rgba(140, 90, 20, 0.7);
  }

  .safe-left {
    top: 0;
    left: 0;
    bottom: 0;
    border-right: 2px dashed rgba(140, 90, 20, 0.7);
  }

  .safe-top {
    top: 0;
    left: 0;
    right: 0;
    border-bottom: 2px dashed rgba(140, 90, 20, 0.7);
  }

  .safe-bottom {
    bottom: 0;
    left: 0;
    right: 0;
    border-top: 2px dashed rgba(140, 90, 20, 0.7);
  }
</style>
