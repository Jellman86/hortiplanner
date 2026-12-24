<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Lock from "@lucide/svelte/icons/lock";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import { onDestroy, onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    describeMargins,
    kindsOfLabel,
    largestSize,
    normalizeFieldOrder,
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
    kindsInUse,
    labelStocks,
    printers,
    printProblems,
    type LabelStockDetails,
    type PrinterDetails,
  } from "../../lib/printing";
  import { attempt, type Schemas } from "../../lib/types";
  import LabelCanvasEditor from "./LabelCanvasEditor.svelte";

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
  /** How saving went, shown beside the button that did it. */
  let saved = $state<{ ok: boolean; message: string } | null>(null);
  let picture = $state("");
  let testLabel = $state("");
  let previewing = $state(false);
  let testingPrinter = $state(false);
  let testResult = $state<{ ok: boolean; message: string } | null>(null);
  let ownSize = $state<Record<string, boolean>>({});
  let marginsOpen = $state<Record<string, boolean>>({});

  const kindsShown = $derived(
    kindsOfLabel.filter((item) =>
      kindsInUse().some((used) => used.kind === item.kind),
    ),
  );
  const style = $derived(styles[kind]);
  const about = $derived(kindsOfLabel.find((item) => item.kind === kind)!);
  const allowsSafeMargins = $derived(about.allowsSafeMargins !== false);
  const linkedStock = $derived(
    style?.stockId
      ? (stocks.find((item) => item.id === style.stockId) ?? null)
      : null,
  );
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
    await attempt(
      async () => {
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
        saved = response.ok
          ? {
              ok: true,
              message: `Your ${about.label.toLowerCase()} layout is saved. New labels use it now.`,
            }
          : {
              ok: false,
              message: `Please check the size. It can be ${smallestSize} to ${largestSize} mm each way, with at least 15 × 15 mm left to print on.`,
            };

        if (response.ok) {
          styles[kind] = payload;
          kept[kind] = structuredClone($state.snapshot(payload)) as LabelStyle;
          forgetLabelStyles();
        }
      },
      (message) => (saved = message ? { ok: false, message } : null),
    );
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
        body: { kind, alignmentGrid: false, useLoadedStock: false },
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
    }
  }

  function updateReorderableOrder(nextVisible: LabelFieldKey[]) {
    const rest = fieldOrder.filter((key) => !nextVisible.includes(key));
    styles[kind] = { ...style, fieldOrder: [...nextVisible, ...rest] };
  }

  function flipTipSide() {
    styles[kind] = {
      ...style,
      unprintableLeftMm: margins.right,
      unprintableRightMm: margins.left,
    };
  }

  function toggleField(key: LabelFieldKey, checked: boolean) {
    if (key === "botanical")
      styles[kind] = { ...style, showBotanical: checked };
    if (key === "care") styles[kind] = { ...style, showCare: checked };
    if (key === "price") styles[kind] = { ...style, showPrice: checked };
    if (key === "nursery")
      styles[kind] = { ...style, showNurseryName: checked };
  }
</script>

<main class="page-wide">
  <h1>Labels</h1>
  <p class="muted">
    Choose the size of each kind of label and what's on it. Every label printed
    after you save uses the change.
  </p>
  <button class="link-button" onclick={onPrinters}>
    <ArrowRight size={16} aria-hidden="true" />Go to Printers
  </button>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <section class="stack">
    <div class="segmented label-kinds" role="group" aria-label="Which label">
      {#each kindsShown as item (item.kind)}
        <button
          class:secondary={kind !== item.kind}
          aria-pressed={kind === item.kind}
          onclick={() => {
            kind = item.kind;
            testResult = null;
            saved = null;
          }}
        >
          {item.label}
        </button>
      {/each}
    </div>

    {#if style}
      <div class="label-editor">
        <div class="form-card stack">
          <h2 class="form-heading">{about.label}</h2>
          <p class="muted">{about.use}</p>

          {#if stocks.length > 0}
            <label>
              Label roll
              <select
                value={style.stockId ?? ""}
                onchange={(e) => applyStockRoll(e.currentTarget.value)}
              >
                <option value="">No roll, choose a size instead</option>
                {#each stocks as roll (roll.id)}
                  <option value={roll.id}>
                    {roll.name}
                  </option>
                {/each}
              </select>
            </label>
          {/if}

          {#if linkedStock}
            <p class="muted">
              The size comes from the roll, so this label is {sizeLabel(size)}.
            </p>
          {:else}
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
          {/if}

          {#if allowsSafeMargins}
            <details
              open={marginsOpen[kind] ?? false}
              ontoggle={(e) => (marginsOpen[kind] = e.currentTarget.open)}
            >
              <summary>
                <span class="field-label">Margins</span>
                <span class="muted">{describeMargins(margins)}</span>
              </summary>
              <p class="muted">
                Leave the pointed end of a stick-in tag blank, so nothing is
                printed on the part that goes in the compost. These are in
                millimetres.
              </p>
              <div class="margin-grid">
                <label>
                  Left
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
                  Right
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

            {#if fixedSwitches.length > 0}
              <div class="stack tight">
                <p class="field-label" id="label-shows">
                  {reorderableOrder.length > 0 ? "Additional items" : "Show"}
                </p>
                <div
                  class="tick-row"
                  role="group"
                  aria-labelledby="label-shows"
                >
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
          {#if saved}
            <p
              class={saved.ok ? "card done" : "problem"}
              role={saved.ok ? "status" : "alert"}
            >
              {saved.message}
            </p>
          {/if}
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

        <LabelCanvasEditor
          {kind}
          labelTitle={about.label}
          {style}
          {size}
          {margins}
          {linkedStock}
          reorderableFields={about.reorderableFields ?? []}
          {fieldOrder}
          nurseryName={details?.name ?? ""}
          lockedNotice={about.lockedNotice ?? ""}
          {picture}
          {previewing}
          hasProblem={Boolean(advice.problem)}
          onReorder={updateReorderableOrder}
          onToggleField={toggleField}
          onFlipTip={allowsSafeMargins ? flipTipSide : undefined}
        />
      </div>
    {/if}
  </section>

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  /* A printer's name can be long, so on a phone each button takes a line rather than squeezing in beside another. */
  @container page (max-width: 30rem) {
    .label-editor .form-actions {
      flex-direction: column;
      align-items: stretch;
    }
  }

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
</style>
