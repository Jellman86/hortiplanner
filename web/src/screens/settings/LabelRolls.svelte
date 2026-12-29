<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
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
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import FormFooter from "../FormFooter.svelte";
  import PageHeader from "../PageHeader.svelte";
  import RollShape from "./RollShape.svelte";
  import { formatList, i18n } from "../../lib/i18n";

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

  const loader = createLoader(
    i18n.m.settings.labelRolls.labelRollsCouldntBeLoadedJust,
  );
  let stocks = $state<LabelStockDetails[]>([]);
  let printers = $state<PrinterDetails[]>([]);
  let problem = $state("");
  /** The roll being changed, "new" for one being added, or null with no form open. */
  let open = $state<string | null>(null);
  let addButton = $state<HTMLButtonElement | null>(null);
  let form = $state<LabelStockRequest>(blankStock());
  let presetId = $state<string | null>(null);
  let moreOpen = $state(false);
  let formProblem = $state("");
  let busy = $state(false);
  let formSessionSeq = 0;
  let activeFormSession = 0;
  /** What just happened, shown where it happened: beside a roll, or in the place of one that has gone. */
  let said = $state<{
    ok: boolean;
    message: string;
    id?: string;
    index?: number;
  } | null>(null);

  const presets = $derived(presetsToAdd(stocks));

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [stockRows, printerRows] = await Promise.all([
          api.GET("/api/label-stocks"),
          api.GET("/api/printers"),
        ]);
        stocks = expectLoaded(
          stockRows,
          i18n.m.settings.labelRolls.labelRollsCouldntBeLoadedJust,
        );
        printers = expectLoaded(
          printerRows,
          i18n.m.settings.labelRolls.labelRollsCouldntBeLoadedJust,
        );
        // A roll's name and size show wherever labels are printed.
        forgetLabelStocks();
        forgetPrinters();
      },
      { reset },
    );
  }

  onMount(() => {
    void load();
    return onStepChange(() => {
      const nextOpen = stepOf<string>("labelRollOpen");
      const session = stepOf<number>("labelRollSession");
      if (nextOpen) {
        if (activeFormSession > 0 && session === activeFormSession) {
          open = nextOpen;
        } else {
          history.back();
        }
      } else if (open !== null) {
        open = null;
        activeFormSession = 0;
        formProblem = "";
      }
    });
  });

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

  function closeForm() {
    const hadSession = stepOf<number>("labelRollSession") != null;
    const wasNew = open === "new";
    open = null;
    activeFormSession = 0;
    formProblem = "";
    if (hadSession) {
      replaceSteps({ labelRollOpen: null, labelRollSession: null });
    }
    if (wasNew) {
      void tick().then(() => {
        if (addButton?.isConnected && !addButton.hasAttribute("aria-hidden")) {
          addButton.focus();
        }
      });
    }
  }

  function startNew() {
    activeFormSession = ++formSessionSeq;
    open = "new";
    presetId = null;
    form = blankStock();
    moreOpen = false;
    pushSteps({ labelRollOpen: "new", labelRollSession: activeFormSession });
    void showForm();
  }

  function startEdit(stock: LabelStockDetails) {
    activeFormSession = ++formSessionSeq;
    open = stock.id;
    presetId = null;
    form = {
      ...$state.snapshot(stock),
      ribbonNote: stock.ribbonNote ?? "",
      notes: stock.notes ?? "",
    };
    // What this roll already says about itself is on show, not folded away.
    moreOpen =
      Boolean(stock.ribbonNote) ||
      stock.darkness != null ||
      stock.speedIps != null ||
      stock.coreMm != null;
    pushSteps({
      labelRollOpen: stock.id,
      labelRollSession: activeFormSession,
    });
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
          closeForm();
          await load();
          await sayBeside(
            id,
            editing
              ? i18n.t(i18n.m.settings.labelRolls.theChangesToAreSaved, {
                  name: body.name,
                })
              : i18n.t(i18n.m.settings.labelRolls.isAddedChooseItOnThe, {
                  name: body.name,
                }),
          );
        } else {
          formProblem =
            response.status === 409
              ? i18n.m.settings.labelRolls.youAlreadyHaveARollWith
              : i18n.m.settings.labelRolls.pleaseCheckTheSizesWidthAnd;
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
          ? i18n.t(i18n.m.settings.labelRolls.removeWillThenHaveNoRoll, {
              name: stock.name,
              holders,
            })
          : i18n.t(i18n.m.settings.labelRolls.remove, { name: stock.name }),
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
          said = {
            ok: true,
            message: i18n.t(i18n.m.settings.labelRolls.isRemoved, {
              name: stock.name,
            }),
            index,
          };
        } else {
          said = {
            ok: false,
            message: i18n.t(
              i18n.m.settings.labelRolls.couldntBeRemovedPleaseTryAgain,
              { name: stock.name },
            ),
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
    formatList(
      printers
        .filter((printer) => printer.loadedStockId === stockId)
        .map((printer) => printer.name),
      i18n.locale,
    );

  const details = (stock: LabelStockDetails) =>
    [
      numberOrNull(stock.darkness) !== null &&
        i18n.t(i18n.m.settings.labelRolls.darkness, {
          darkness: stock.darkness,
        }),
      numberOrNull(stock.speedIps) !== null &&
        i18n.t(i18n.m.settings.labelRolls.speedInchesASecond, {
          speedIps: stock.speedIps,
        }),
      numberOrNull(stock.coreMm) !== null &&
        i18n.t(i18n.m.settings.labelRolls.mmCore, { coreMm: stock.coreMm }),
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
      {name
        ? i18n.t(i18n.m.settings.labelRolls.change, { name })
        : i18n.m.settings.labelRolls.addARoll}
    </h2>

    {#if !name && presets.length > 0}
      <div class="stack tight">
        <p class="field-label" id="roll-presets">
          {i18n.m.settings.labelRolls.startFromARollWeAlready}
        </p>
        <p class="muted">
          {i18n.m.settings.labelRolls.choosingOneFillsInTheForm}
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
        {i18n.m.settings.labelRolls.rollName}
        <input
          bind:value={form.name}
          required
          maxlength="120"
          placeholder={i18n.m.settings.printing.bluepoint9825MmStickIn}
        />
      </label>
      <label>
        {i18n.m.settings.labelRolls.labelShape}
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
        {i18n.m.settings.labelRolls.widthAcrossTheRollMm}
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
        {i18n.m.settings.labelRolls.heightAlongTheRollMm}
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
      <legend class="field-label">
        {i18n.m.settings.labelRolls.edgesToLeaveBlankMm}
      </legend>
      <p class="muted">
        {i18n.m.settings.labelRolls.aStickInTagNeedsIts}
      </p>
      <div class="edge-grid">
        <label>
          {i18n.m.settings.labelRolls.left}
          <input
            type="number"
            min="0"
            max="150"
            inputmode="numeric"
            bind:value={form.unprintableLeftMm}
          />
        </label>
        <label>
          {i18n.m.settings.labelRolls.right}
          <input
            type="number"
            min="0"
            max="150"
            inputmode="numeric"
            bind:value={form.unprintableRightMm}
          />
        </label>
        <label>
          {i18n.m.settings.labelRolls.top}
          <input
            type="number"
            min="0"
            max="150"
            inputmode="numeric"
            bind:value={form.unprintableTopMm}
          />
        </label>
        <label>
          {i18n.m.settings.labelRolls.bottom}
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
        {i18n.m.settings.labelRolls.howThePrinterFindsEachLabel}
        <select
          value={form.mediaType ?? i18n.m.settings.labelRolls.gap}
          onchange={(e) =>
            (form.mediaType = e.currentTarget.value as PrinterMediaType)}
        >
          {#each Object.entries(mediaTypeLabels) as [value, label] (value)}
            <option {value}>{label}</option>
          {/each}
        </select>
      </label>
      <label>
        {i18n.m.settings.labelRolls.gapOrMarkSizeMm}
        <input
          type="number"
          step="0.5"
          min="0"
          max="25"
          bind:value={form.gapMm}
        />
      </label>
      <label>
        {i18n.m.settings.labelRolls.printMethod}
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
    </div>

    <!-- A mistake in a closed section can't be shown by the browser, so a mistake opens it. -->
    <details
      class="more"
      bind:open={moreOpen}
      oninvalidcapture={() => (moreOpen = true)}
    >
      <summary>{i18n.m.settings.labelRolls.moreAboutThisRollOptional}</summary>
      <div class="stack tight">
        <p class="muted">
          {i18n.m.settings.labelRolls.darknessSpeedAndCoreSizeAre}
        </p>
        <div class="field-grid">
          <label>
            {i18n.m.settings.labelRolls.ribbonToUseOptional}
            <input
              bind:value={form.ribbonNote}
              maxlength="200"
              placeholder={i18n.m.settings.labelRolls.resin110Mm300M}
            />
          </label>
          <label>
            {i18n.m.settings.labelRolls.darkness0To30Optional}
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
            {i18n.m.settings.labelRolls.speedInInchesASecond1}
            <input
              type="number"
              min="1"
              max="12"
              inputmode="numeric"
              bind:value={form.speedIps}
              placeholder={i18n.m.settings.labelRolls.n3Or4}
            />
          </label>
          <label>
            {i18n.m.settings.labelRolls.coreSizeInMmOptional}
            <input
              type="number"
              min="10"
              max="100"
              inputmode="numeric"
              bind:value={form.coreMm}
              placeholder={i18n.m.settings.labelRolls.n76Or45}
            />
          </label>
        </div>
      </div>
    </details>

    <label>
      {i18n.m.settings.labelRolls.notesOptional}
      <textarea bind:value={form.notes} rows="2" maxlength="500"></textarea>
    </label>

    <FormFooter
      primaryLabel={name
        ? i18n.m.settings.labelRolls.saveTheRoll
        : i18n.m.settings.labelRolls.addTheRoll}
      primaryType="submit"
      saving={busy}
      cancelLabel={i18n.m.common.cancel}
      onCancel={closeForm}
      problem={formProblem}
    />
  </form>
{/snippet}

<main class="stack page-wide">
  <PageHeader
    title={i18n.m.settings.labelRolls.labelRolls}
    helpTopic={i18n.m.settings.labelRolls.labelRolls2}
    helpText={helpCopy.printing.stockRolls}
    actionLabel={!loader.failed ? i18n.m.settings.labelRolls.addARoll : ""}
    actionDisabled={!loader.loaded}
    actionHidden={open !== null}
    bind:actionEl={addButton}
    onAction={startNew}
  />
  <p class="muted">
    {i18n.m.settings.labelRolls.keepTheRollsYouBuyHere}
  </p>
  <button type="button" class="link-button" onclick={onPrinters}>
    <ArrowRight size={16} aria-hidden="true" />
    {i18n.m.settings.labelRolls.goToPrinters}
  </button>

  {#if loader.loading}
    <Loading text={i18n.m.settings.labelRolls.loadingLabelRolls} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    {#if open === "new"}{@render rollForm("")}{/if}

    {#if stocks.length > 0}
      <ul
        class="card roll-list"
        aria-label={i18n.m.settings.labelRolls.yourLabelRolls}
      >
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
                    <span class="loaded-in">
                      {i18n.t(i18n.m.settings.labelRolls.loadedIn, { holders })}
                    </span>
                  {/if}
                </div>
                <div class="roll-actions">
                  <button
                    type="button"
                    class="small-button"
                    aria-label={i18n.t(i18n.m.settings.labelRolls.change, {
                      name: stock.name,
                    })}
                    disabled={busy}
                    onclick={() => startEdit(stock)}
                  >
                    <Pencil size={16} aria-hidden="true" />
                    {i18n.m.common.change}
                  </button>
                  <button
                    type="button"
                    class="small-button"
                    aria-label={i18n.t(i18n.m.settings.labelRolls.remove2, {
                      name: stock.name,
                    })}
                    disabled={busy}
                    onclick={() => remove(stock, index)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    {i18n.m.common.remove}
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
      {#if open !== "new"}
        <p class="note-empty muted">
          {i18n.m.settings.labelRolls.youHaventAddedAnyRollsYet}
        </p>
      {/if}
    {/if}
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  /* A label long enough to wrap keeps its box level with the others. */
  .field-grid {
    align-items: end;
  }

  .more summary {
    min-height: 2.75rem;
    padding-block: 0.6rem;
    font-weight: 600;
    cursor: pointer;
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
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.5rem), 1fr));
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

  @container page (min-width: 40rem) {
    .roll-row {
      grid-template-columns: auto minmax(0, 1fr) auto;
    }

    .roll-actions {
      grid-column: auto;
    }
  }
</style>
