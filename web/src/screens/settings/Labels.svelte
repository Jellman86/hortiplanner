<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import PageHeader from "../PageHeader.svelte";
  import Lock from "@lucide/svelte/icons/lock";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import { onDestroy, onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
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
    printProblems,
    type LabelStockDetails,
    type PrinterDetails,
  } from "../../lib/printing";
  import { attempt, type Schemas } from "../../lib/types";
  import FormFooter from "../FormFooter.svelte";
  import LabelCanvasEditor from "./LabelCanvasEditor.svelte";
  import { i18n } from "../../lib/i18n";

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
  let rollsOrPrintersFailed = $state(false);
  let kind = $state<LabelKind>("PlantLabel");
  let problem = $state("");
  /** How saving went, shown beside the button that did it. */
  let saved = $state<{ ok: boolean; message: string } | null>(null);
  let picture = $state("");
  let testLabel = $state("");
  let previewing = $state(false);
  let previewProblem = $state("");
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

  const loader = createLoader(
    i18n.m.settings.labels.labelStylesCouldntBeLoadedJust,
  );

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [nurseryResp, stylesResp, stockResp, printerResp] =
          await Promise.all([
            api.GET("/api/settings/nursery"),
            api.GET("/api/settings/labels"),
            api.GET("/api/label-stocks").catch(() => null),
            api.GET("/api/printers").catch(() => null),
          ]);
        details = expectLoaded(
          nurseryResp,
          i18n.m.settings.labels.labelStylesCouldntBeLoadedJust,
        );
        styles = expectLoaded(
          stylesResp,
          i18n.m.settings.labels.labelStylesCouldntBeLoadedJust,
        ) as Record<string, LabelStyle>;
        kept = structuredClone($state.snapshot(styles));
        stocks = stockResp?.response.ok ? (stockResp.data ?? []) : [];
        printerList = printerResp?.response.ok ? (printerResp.data ?? []) : [];
        rollsOrPrintersFailed =
          !stockResp?.response.ok || !printerResp?.response.ok;
      },
      { reset },
    );
  }

  onMount(() => void load());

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

    const headers = { "Content-Type": "application/json" };
    const body = JSON.stringify(chosen);

    try {
      previewProblem = "";
      const [shown, printable] = await Promise.all([
        fetch(`/api/labels/preview/${which}?picture=true`, {
          method: "POST",
          headers,
          body,
        }),
        fetch(`/api/labels/preview/${which}`, {
          method: "POST",
          headers,
          body,
        }),
      ]);

      if (mine !== drawing) {
        return;
      }

      if (!shown.ok || !printable.ok) {
        previewProblem = i18n.m.settings.labels.theSampleLabelCouldntBeDrawn;
        return;
      }

      URL.revokeObjectURL(picture);
      URL.revokeObjectURL(testLabel);
      picture = URL.createObjectURL(await shown.blob());
      testLabel = URL.createObjectURL(await printable.blob());
    } catch {
      if (mine === drawing) {
        previewProblem = i18n.m.settings.labels.theSampleLabelCouldntBeDrawn2;
      }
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
              message: i18n.t(
                i18n.m.settings.labels.yourLayoutIsSavedNewLabels,
                { about: i18n.inSentence(about.label) },
              ),
            }
          : {
              ok: false,
              message: i18n.t(i18n.m.settings.labels.pleaseCheckTheSizeItCan, {
                smallestSize,
                largestSize,
              }),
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
            message: i18n.t(i18n.m.settings.labels.sampleSentTo, {
              about: i18n.inSentence(about.label),
              name: printer.name,
            }),
          }
        : {
            ok: false,
            message:
              printProblems[
                (error as { problem?: string } | undefined)?.problem ?? ""
              ] ?? i18n.m.settings.labels.thatDidntPrint,
          };
    } catch {
      testResult = {
        ok: false,
        message: i18n.m.settings.labels.couldNotReachTheServerTo,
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
  <PageHeader title={i18n.m.settings.labels.labels} />
  <p class="muted">
    {i18n.m.settings.labels.chooseTheSizeOfEachKind}
  </p>
  <button class="link-button" onclick={onPrinters}>
    <ArrowRight size={16} aria-hidden="true" />{i18n.m.settings.labels
      .goToPrinters}
  </button>
  {#if loader.loading}
    <Loading text={i18n.m.settings.labels.loadingLabelSettings} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if rollsOrPrintersFailed}
      <LoadError
        message={i18n.m.settings.labels.labelRollsOrPrintersCouldntBe}
        onRetry={() => void load()}
      />
    {/if}
    {#if previewProblem}<p class="problem" role="alert">
        {previewProblem}
      </p>{/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    <section class="stack">
      <div
        class="segmented label-kinds"
        role="group"
        aria-label={i18n.m.settings.labels.whichLabel}
      >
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
                {i18n.m.settings.labels.labelRoll}
                <select
                  value={style.stockId ?? ""}
                  onchange={(e) => applyStockRoll(e.currentTarget.value)}
                >
                  <option value="">
                    {i18n.m.settings.labels.noRollChooseASizeInstead}
                  </option>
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
                {i18n.t(i18n.m.settings.labels.theSizeComesFromTheRoll, {
                  size: sizeLabel(size),
                })}
              </p>
            {:else}
              <label>
                {i18n.m.settings.labels.labelSize}
                <select
                  value={custom ? "own" : sizeLabel(size)}
                  onchange={(event) => choosePreset(event.currentTarget.value)}
                >
                  {#each about.sizes as preset, index (sizeLabel(preset))}
                    <option value={sizeLabel(preset)}>
                      {preset.note
                        ? index === 0
                          ? i18n.t(i18n.m.settings.labels.suggested, {
                              preset: sizeLabel(preset),
                              note: preset.note,
                            })
                          : `${sizeLabel(preset)} (${preset.note})`
                        : index === 0
                          ? i18n.t(i18n.m.settings.labels.suggested2, {
                              preset: sizeLabel(preset),
                            })
                          : `${sizeLabel(preset)}`}
                    </option>
                  {/each}
                  <option value="own">
                    {i18n.m.settings.labels.anotherSize}
                  </option>
                </select>
              </label>

              {#if custom}
                <div class="field-grid">
                  <label>
                    {i18n.m.settings.labels.widthMm}
                    <input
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
                    {i18n.m.settings.labels.heightMm}
                    <input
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
                  {i18n.m.settings.labels.measureOneLabelNotTheBacking}
                </p>
              {/if}
            {/if}

            {#if allowsSafeMargins}
              <details
                open={marginsOpen[kind] ?? false}
                ontoggle={(e) => (marginsOpen[kind] = e.currentTarget.open)}
              >
                <summary>
                  <span class="field-label">
                    {i18n.m.settings.labels.margins}
                  </span>
                  <span class="muted">{describeMargins(margins)}</span>
                </summary>
                <p class="muted">
                  {i18n.m.settings.labels.leaveThePointedEndOfA}
                </p>
                <div class="margin-grid">
                  <label>
                    {i18n.m.settings.labels.left}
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
                    {i18n.m.settings.labels.right}
                    <input
                      type="number"
                      min="0"
                      max="150"
                      value={style.unprintableRightMm ?? 0}
                      oninput={(e) =>
                        (styles[kind] = {
                          ...style,
                          unprintableRightMm: Number(
                            e.currentTarget.value || 0,
                          ),
                        })}
                    />
                  </label>
                  <label>
                    {i18n.m.settings.labels.top}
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
                    {i18n.m.settings.labels.bottom}
                    <input
                      type="number"
                      min="0"
                      max="150"
                      value={style.unprintableBottomMm ?? 0}
                      oninput={(e) =>
                        (styles[kind] = {
                          ...style,
                          unprintableBottomMm: Number(
                            e.currentTarget.value || 0,
                          ),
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
                <p class="field-label" id="text-size">
                  {i18n.m.settings.labels.textSize}
                </p>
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
                  {i18n.m.settings.labels.aLongNameShrinksAutomaticallySo}
                </p>
              </div>

              {#if fixedSwitches.length > 0}
                <div class="stack tight">
                  <p class="field-label" id="label-shows">
                    {reorderableOrder.length > 0
                      ? i18n.m.settings.labels.additionalItems
                      : i18n.m.settings.labels.show}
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
                  {i18n.m.settings.labels.addALogoUnderNurseryDetails}
                </p>
                <button class="link-button" onclick={onNurseryDetails}>
                  <ArrowRight size={16} aria-hidden="true" />{i18n.m.settings
                    .labels.goToNurseryDetails}
                </button>
              {/if}
              {#if details && style.showNurseryName && !details.name}
                <p class="muted">
                  {i18n.m.settings.labels.fillInTheNurserysNameUnder}
                </p>
                <button class="link-button" onclick={onNurseryDetails}>
                  <ArrowRight size={16} aria-hidden="true" />{i18n.m.settings
                    .labels.goToNurseryDetails}
                </button>
              {/if}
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

        <FormFooter
          primaryLabel={i18n.t(i18n.m.settings.labels.save, {
            about: i18n.inSentence(about.label),
          })}
          primaryDisabled={!!advice.problem}
          onPrimary={() => void saveStyle()}
          status={changed
            ? i18n.m.settings.labels.thisIsntSavedYetSoLabels
            : ""}
        >
          {#snippet extra()}
            {#if matchingPrinters.length > 0 && !advice.problem}
              <button
                type="button"
                class="secondary"
                disabled={testingPrinter}
                onclick={() => void testOnPrinter(matchingPrinters[0])}
              >
                <PrinterIcon size={16} aria-hidden="true" />
                {testingPrinter
                  ? i18n.m.settings.labels.sending
                  : changed
                    ? i18n.t(i18n.m.settings.labels.saveAndTestOn, {
                        name: matchingPrinters[0].name,
                      })
                    : i18n.t(i18n.m.settings.labels.testOn, {
                        name: matchingPrinters[0].name,
                      })}
              </button>
            {/if}
            {#if testLabel && !advice.problem}
              <a
                class="button secondary"
                href={testLabel}
                target="_blank"
                rel="noopener"
              >
                {i18n.m.settings.labels.openTestPdf}
              </a>
            {/if}
          {/snippet}
        </FormFooter>
      {/if}
    </section>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .margin-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.5rem), 1fr));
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
