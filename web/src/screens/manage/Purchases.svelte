<script lang="ts">
  import HubNav from "../HubNav.svelte";
  import FileDown from "@lucide/svelte/icons/file-down";
  import Coins from "@lucide/svelte/icons/coins";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { isoDay } from "../../lib/days";
  import DayPicker from "../DayPicker.svelte";
  import FormPanel from "../FormPanel.svelte";
  import { showForm } from "../../lib/showForm";
  import { onDestroy, onMount, tick } from "svelte";
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import Check from "@lucide/svelte/icons/check";
  import FileUp from "@lucide/svelte/icons/file-up";
  import Paperclip from "@lucide/svelte/icons/paperclip";
  import Eraser from "@lucide/svelte/icons/eraser";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import ReadingProgress from "../ReadingProgress.svelte";
  import {
    draftFormLines,
    invoiceTotalsSentence,
    liveOutcomeTone,
    nextUnsureIndex,
    readNotes,
    unsureCountSentence,
    unsureField,
    unsureSentence,
    type ReadNotice,
  } from "../../lib/invoiceDraft";
  import { readInvoice as sendInvoice } from "../../lib/upload";
  import {
    stageAnnouncement,
    stageKey,
    stageSentence,
    type ReadingState,
  } from "../../lib/readingProgress";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { money, type BatchPrefill } from "../../lib/work";
  import { correctionProblem } from "../../lib/purchaseCorrection";
  import {
    lineVat,
    matchPurchaseVatRates,
    purchaseRates,
    purchaseTotals,
    remapLineVatRates,
  } from "../../lib/purchaseVat";
  import { batchSourceFor, purchaseLineKinds } from "../../lib/purchaseLines";
  import {
    ratesOn,
    type RateChange,
    type VatRatePair,
  } from "../../lib/vatRates";

  let {
    onBack,
    onStartBatch,
  }: {
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
  } = $props();

  interface FormLine {
    key: string;
    replacesLineId: string | null;
    batchCount: number;
    description: string;
    quantity: string;
    net: string;
    vatRate: number;
    vat: string;
    vatTyped: boolean;
    kind: Schemas["PurchaseLineKind"];
    /** Why a line read from an invoice is in doubt, or null. */
    unsureReason: string | null;
  }

  const today = () => isoDay(new Date());
  // Until the rates are fetched, a new item starts at the usual standard rate.
  let fallbackRates = $state<VatRatePair>({ standard: 20, reduced: 5 });
  let rateChanges = $state<RateChange[]>([]);
  // Rates the server checked an invoice draft with, kept until the date changes or the form resets.
  let draftRates = $state<VatRatePair | null>(null);
  // Null while fetching; false when the rates couldn't be fetched, so the VAT is typed in by hand.
  let ratesKnown = $state<boolean | null>(null);

  let purchases = $state<Schemas["PurchaseResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let editing = $state<Schemas["PurchaseResponse"] | null>(null);
  let panelOpen = $state(false);
  let supplierId = $state("");
  let purchasedOn = $state(today());
  let reference = $state("");

  const formRates = $derived(
    draftRates ?? ratesOn(rateChanges, purchasedOn, fallbackRates),
  );

  const emptyLine = (vatRate = formRates.standard): FormLine => ({
    key: crypto.randomUUID(),
    replacesLineId: null,
    batchCount: 0,
    description: "",
    quantity: "",
    net: "",
    vatRate,
    // The VAT is worked out from the rate until the person types their own figure in.
    vat: "",
    vatTyped: false,
    kind: "Plants",
    unsureReason: null,
  });

  let lines = $state<FormLine[]>([emptyLine(20)]);
  const totalBatches = $derived(
    lines.reduce((sum, line) => sum + line.batchCount, 0),
  );
  const headerLocked = $derived(editing !== null && totalBatches > 0);
  // What each item's VAT box shows and what's saved: typed in, or worked out the way the invoice works it out.
  const vats = $derived(
    ratesKnown === false ? lines.map((line) => line.vat) : lineVat(lines),
  );
  const sums = $derived(
    purchaseTotals(
      lines.map((line, index) => ({
        ...line,
        vat: vats[index],
        vatTyped: true,
      })),
    ),
  );
  let requestId = crypto.randomUUID();
  let busy = $state(false);
  // How reading an invoice is going, or null when nothing is being read.
  let progress = $state<ReadingState | null>(null);
  const reading = $derived(progress !== null);
  let stopReading: AbortController | null = null;
  // Bumped whenever the form changes or tears down, so an in-flight read never touches another form.
  let readToken = 0;

  function cancelRead() {
    readToken += 1;
    const controller = stopReading;
    stopReading = null;
    progress = null;
    controller?.abort();
  }

  onDestroy(cancelRead);
  // Structured outcome card shown after reading, failing or stopping an invoice read.
  let readOutcome = $state<ReadNotice | null>(null);
  // Persistent live region text, updated only on stage changes, completion or stopping.
  let announcement = $state("");
  // What the invoice filled in, so "Clear the form" keeps only what the person chose themselves.
  let filledFromInvoice = $state(false);
  let invoiceTotals = $state<Schemas["InvoiceTotals"] | null>(null);
  let readSupplierId: string | null = null;
  let readDate: string | null = null;
  let lastJumpedKey: string | null = null;

  let formElement = $state<HTMLFormElement>();
  let invoiceInput = $state<HTMLInputElement>();
  let chooseInvoiceButton = $state<HTMLButtonElement>();
  let outcomeElement = $state<HTMLDivElement>();
  let supplierSelect = $state<HTMLSelectElement>();

  const unsureCount = $derived(
    lines.filter((line) => line.unsureReason !== null).length,
  );
  const unsureLine = $derived(unsureCountSentence(unsureCount));
  const outcomeTone = $derived(liveOutcomeTone(readOutcome, unsureCount));
  const totalVat = $derived(sums.vat.reduce((sum, rate) => sum + rate.vat, 0));
  const invoiceTotalsLine = $derived(
    filledFromInvoice
      ? invoiceTotalsSentence(invoiceTotals, sums.total, totalVat)
      : null,
  );
  const totalsMatch = $derived(
    invoiceTotalsLine === "This matches the invoice's total.",
  );

  const maxInvoiceBytes = 10 * 1024 * 1024;

  async function focusOutcome() {
    await tick();
    outcomeElement?.focus();
  }

  /** Scrolls to the next flagged item and focuses its field in doubt. */
  function goToNextUnsure() {
    const afterIndex = lastJumpedKey
      ? lines.findIndex((line) => line.key === lastJumpedKey)
      : -1;
    const nextIndex = nextUnsureIndex(
      lines,
      afterIndex >= 0 ? afterIndex : null,
    );

    if (nextIndex === null) {
      return;
    }

    const targetLine = lines[nextIndex];
    lastJumpedKey = targetLine.key;
    const card = formElement?.querySelector<HTMLElement>(
      `[data-line-key="${targetLine.key}"]`,
    );
    card?.scrollIntoView({ behavior: "smooth", block: "start" });
    const field = unsureField(targetLine.unsureReason, ratesKnown !== false);
    const input = field
      ? card?.querySelector<HTMLInputElement | HTMLSelectElement>(
          `[data-field="${field}"]`,
        )
      : null;
    input?.focus({ preventScroll: true });
  }

  /** Fills the form from a supplier's PDF or photographed invoice, for a person to check before saving. */
  const readInvoice = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (editing) {
      input.value = "";
      return;
    }

    if (file.size > maxInvoiceBytes) {
      input.value = "";
      readOutcome = {
        tone: "problem",
        summary: stageSentence({
          stage: "Failed",
          percent: null,
          reason: "TooLarge",
        }),
        toCheck: [],
        details: [],
        hasItems: false,
      };
      announcement = "";
      void focusOutcome();
      return;
    }

    cancelRead();
    const token = readToken;
    const stale = () => token !== readToken || editing !== null;

    return attempt(
      async () => {
        const controller = new AbortController();
        stopReading = controller;
        readOutcome = null;
        let lastStageKey = "";

        try {
          const result = await sendInvoice(
            file,
            (state) => {
              if (stale()) {
                return;
              }

              progress = state;
              const key = stageKey(state);

              if (key !== lastStageKey) {
                lastStageKey = key;
                announcement = stageAnnouncement(state);
              }
            },
            controller.signal,
          );

          if (stale()) {
            return;
          }

          input.value = "";
          progress = null;
          stopReading = null;

          if (result.kind === "cancelled") {
            const summary = stageSentence({
              stage: "Cancelled",
              percent: null,
            });
            readOutcome = {
              tone: "plain",
              summary,
              toCheck: [],
              details: [],
              hasItems: false,
            };
            announcement = summary;
            await tick();
            if (!stale()) {
              chooseInvoiceButton?.focus();
            }
            return;
          }

          if (result.kind === "failed") {
            readOutcome = {
              tone: "problem",
              summary: stageSentence({
                stage: "Failed",
                percent: null,
                reason: result.reason ?? null,
              }),
              toCheck: [],
              details: [],
              hasItems: false,
            };
            announcement = "";
            await focusOutcome();
            return;
          }

          fillFromDraft(result.draft);
          await focusOutcome();
        } finally {
          if (token === readToken) {
            progress = null;
            stopReading = null;
          }
        }
      },
      (message) => {
        if (!stale()) {
          setProblem(message);
        }
      },
    );
  };

  function fillFromDraft(draft: Schemas["InvoiceDraft"]) {
    const previousRates = formRates;
    const nextDate = draft.date ?? purchasedOn;
    const nextDraftRates =
      draft.vatRates != null
        ? {
            standard: Number(draft.vatRates.standard),
            reduced: Number(draft.vatRates.reduced),
          }
        : null;
    const effectiveRates =
      nextDraftRates ?? ratesOn(rateChanges, nextDate, fallbackRates);
    const rates = {
      standard: effectiveRates.standard,
      reduced: effectiveRates.reduced,
      known: ratesKnown !== false,
    };
    const supplier = suppliers.find((option) => option.id === draft.supplierId);
    reference = draft.reference ?? reference;
    purchasedOn = nextDate;
    draftRates = nextDraftRates;
    readDate = draft.date ?? null;

    if (supplier) {
      supplierId = supplier.id;
      readSupplierId = supplier.id;
    }

    if (draft.lines.length > 0) {
      lines = draftFormLines(draft, rates).map((line) => ({
        ...line,
        key: crypto.randomUUID(),
        replacesLineId: null,
        batchCount: 0,
      }));
    } else if (ratesKnown !== false) {
      lines = remapLineVatRates(lines, previousRates, effectiveRates);
    }

    filledFromInvoice =
      draft.lines.length > 0 ||
      Boolean(draft.reference || draft.date || supplier);
    invoiceTotals = draft.totals ?? null;
    lastJumpedKey = null;
    readOutcome = readNotes(draft, rates, supplier?.name ?? null);
    announcement = readOutcome.summary;
  }

  function changePurchasedOn(nextDay: string) {
    if (nextDay === purchasedOn) {
      return;
    }

    const previousRates = formRates;
    purchasedOn = nextDay;
    draftRates = null;
    const nextRates = ratesOn(rateChanges, nextDay, fallbackRates);

    if (ratesKnown !== false) {
      lines = remapLineVatRates(lines, previousRates, nextRates);
    }
  }

  /** Empties the form after an invoice filled it in, keeping the supplier and date only if the person chose them. */
  async function clearForm() {
    if (supplierId === readSupplierId) {
      supplierId = "";
    }

    if (purchasedOn === readDate) {
      purchasedOn = today();
    }

    draftRates = null;
    reference = "";
    lines = [emptyLine()];
    readOutcome = null;
    filledFromInvoice = false;
    invoiceTotals = null;
    readSupplierId = null;
    readDate = null;
    lastJumpedKey = null;
    announcement = "";
    problem = "";
    await tick();
    supplierSelect?.focus();
  }
  let problem = $state("");

  const setProblem = (message: string) => (problem = message);

  const owed = $derived(
    purchases
      .filter((purchase) => !purchase.paidOn)
      .reduce(
        (total, purchase) =>
          total + Number(purchase.netTotal) + Number(purchase.vatTotal),
        0,
      ),
  );

  /** The standard and reduced rates set under Settings, with their history so earlier dates get their own rates. */
  async function loadRates() {
    try {
      const { data } = await api.GET("/api/settings/vat-rates");

      if (!data) {
        ratesKnown = false;
        return;
      }

      const untouched =
        !editing && lines.every((line) => line.net.trim() === "");
      const previousRates = formRates;
      fallbackRates = {
        standard: Number(data.standard),
        reduced: Number(data.reduced),
      };
      rateChanges = data.changes ?? [];
      ratesKnown = true;

      // Lines started before the rates arrived move to them, as long as nothing has been typed yet.
      if (untouched) {
        lines = remapLineVatRates(lines, previousRates, formRates);
      }
    } catch {
      ratesKnown = false;
    }
  }

  async function load() {
    purchases = (await api.GET("/api/purchases")).data ?? [];
  }

  onMount(() =>
    attempt(async () => {
      await Promise.all([load(), loadRates()]);
      suppliers = (await api.GET("/api/suppliers")).data ?? [];
    }, setProblem),
  );

  function reset() {
    cancelRead();
    editing = null;
    requestId = crypto.randomUUID();
    supplierId = "";
    purchasedOn = today();
    draftRates = null;
    reference = "";
    readOutcome = null;
    filledFromInvoice = false;
    invoiceTotals = null;
    readSupplierId = null;
    readDate = null;
    lastJumpedKey = null;
    lines = [emptyLine()];
    problem = "";
  }

  function editPurchase(purchase: Schemas["PurchaseResponse"]) {
    cancelRead();
    editing = purchase;
    requestId = crypto.randomUUID();
    supplierId = purchase.supplierId;
    purchasedOn = purchase.purchasedOn;
    draftRates = null;
    reference = purchase.reference ?? "";
    readOutcome = null;
    filledFromInvoice = false;
    invoiceTotals = null;
    readSupplierId = null;
    readDate = null;
    lastJumpedKey = null;
    problem = "";
    const dayRates = ratesOn(rateChanges, purchase.purchasedOn, fallbackRates);
    const matchedVat = matchPurchaseVatRates(
      purchase.lines,
      dayRates.standard,
      dayRates.reduced,
      ratesKnown !== false,
    );
    lines = purchase.lines.map((line, index) => ({
      key: crypto.randomUUID(),
      replacesLineId: line.id,
      batchCount: Number(line.batchCount ?? 0),
      description: line.description,
      quantity: line.quantity == null ? "" : String(line.quantity),
      net: matchedVat[index].net,
      vatRate: matchedVat[index].vatRate,
      vat: matchedVat[index].vat,
      vatTyped: matchedVat[index].vatTyped,
      kind: line.kind,
      unsureReason: null,
    }));
    panelOpen = true;
    void showForm();
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    if (busy || reading) return;
    return attempt(async () => {
      busy = true;
      try {
        if (editing) {
          const { response, error } = await api.POST(
            "/api/purchases/{id}/correct",
            {
              params: { path: { id: editing.id } },
              body: {
                id: requestId,
                supplierId,
                purchasedOn,
                reference: optional(reference),
                notes: editing.notes ?? null,
                lines: lines.map((line, index) => ({
                  description: line.description,
                  quantity:
                    line.quantity.trim() === "" ? null : Number(line.quantity),
                  netCost: Number(line.net),
                  vat: Number(vats[index] || 0),
                  kind: line.kind,
                  replacesLineId: line.replacesLineId,
                })),
              },
            },
          );

          if (response.ok) {
            reset();
            await load();
          } else {
            const reason = (error as { reason?: string } | undefined)?.reason;
            problem = correctionProblem(response.status, reason);

            if (response.status === 404 || reason === "IdInUse") {
              await load();
            }
          }
        } else {
          const { response } = await api.POST("/api/purchases", {
            body: {
              id: requestId,
              supplierId,
              purchasedOn,
              reference: optional(reference),
              notes: null,
              lines: lines.map((line, index) => ({
                description: line.description,
                quantity:
                  line.quantity.trim() === "" ? null : Number(line.quantity),
                netCost: Number(line.net),
                vat: Number(vats[index] || 0),
                kind: line.kind,
              })),
            },
          });

          if (response.ok) {
            requestId = crypto.randomUUID();
            reference = "";
            draftRates = null;
            lines = [emptyLine()];
            readOutcome = null;
            filledFromInvoice = false;
            invoiceTotals = null;
            readSupplierId = null;
            readDate = null;
            lastJumpedKey = null;
            problem = "";
            await load();
          } else {
            problem = "Please check the supplier, date and amounts.";
          }
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  const setPaid = (id: string, paidOn: string | null) =>
    attempt(async () => {
      await api.POST("/api/purchases/{id}/paid", {
        params: { path: { id } },
        body: { paidOn },
      });
      await load();
    }, setProblem);

  const addReceipt = (purchaseId: string, event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    return attempt(async () => {
      const response = await fetch(`/api/purchases/${purchaseId}/receipts`, {
        method: "POST",
        body: file,
      });

      input.value = "";

      if (response.ok) {
        await load();
      } else {
        problem =
          response.status === 413
            ? "That file is bigger than 10 MB. Please choose a smaller one."
            : "Please choose a photo (JPEG or PNG) or a PDF.";
      }
    }, setProblem);
  };

  const voidPurchase = (purchase: Schemas["PurchaseResponse"]) => {
    if (!confirm(`Void this purchase from ${purchase.supplierName}?`)) {
      return;
    }

    return attempt(async () => {
      await api.POST("/api/purchases/{id}/void", {
        params: { path: { id: purchase.id } },
      });

      if (editing?.id === purchase.id) {
        reset();
      }

      await load();
    }, setProblem);
  };
</script>

<main>
  <h1>Purchases</h1>
  <HubNav page="purchases" />

  <div class="split wide-list">
    <section>
      <FormPanel
        label={editing ? "Change this purchase" : "Add a purchase"}
        bind:open={panelOpen}
      >
        <form
          bind:this={formElement}
          class="form-card stack"
          onsubmit={save}
          data-edit-form
        >
          <h2 class="form-heading">
            {editing ? "Change this purchase" : "Add a purchase"}
          </h2>
          <p class="visually-hidden" role="status">{announcement}</p>
          {#if editing}
            <p class="muted">
              Whether it's been paid, and any receipts, stay with this purchase
              when you save your changes.
            </p>
          {:else}
            <div class="invoice-reader stack tight">
              <input
                bind:this={invoiceInput}
                class="visually-hidden"
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                tabindex="-1"
                aria-hidden="true"
                onchange={readInvoice}
              />
              {#if progress}
                <ReadingProgress
                  stage={progress.stage}
                  percent={progress.percent}
                  page={progress.page ?? null}
                  pages={progress.pages ?? null}
                  onCancel={() => stopReading?.abort()}
                />
              {:else}
                <button
                  bind:this={chooseInvoiceButton}
                  type="button"
                  class="secondary"
                  disabled={busy}
                  onclick={() => invoiceInput?.click()}
                  ><FileUp size={18} aria-hidden="true" />Fill in from an
                  invoice</button
                >
                <p class="muted">
                  This works with a digital PDF, a scan or a photo of the
                  invoice.
                </p>
              {/if}
            </div>
            {#if !progress && readOutcome && outcomeTone}
              <div
                bind:this={outcomeElement}
                tabindex="-1"
                role={outcomeTone === "problem" ? "alert" : undefined}
                class="card read-notice"
                class:done={outcomeTone === "done"}
                class:caution={outcomeTone === "caution"}
                class:problem={outcomeTone === "problem"}
                class:notice={outcomeTone === "plain"}
              >
                <p>{readOutcome.summary}</p>
                {#if unsureLine}
                  <p class="unsure-count">{unsureLine}</p>
                  <div class="read-notice-actions">
                    <button
                      type="button"
                      class="secondary"
                      onclick={goToNextUnsure}
                      ><ArrowDown
                        size={16}
                        aria-hidden="true"
                      />{unsureCount === 1
                        ? "Go to the item to check"
                        : "Go to the next item to check"}</button
                    >
                  </div>
                {/if}
                {#each readOutcome.toCheck as sentence, index (index)}
                  <p>{sentence}</p>
                {/each}
                {#if readOutcome.details.length > 0}
                  <details class="read-details">
                    <summary>What was filled in</summary>
                    <div class="read-details-body">
                      {#each readOutcome.details as sentence, index (index)}
                        <p>{sentence}</p>
                      {/each}
                    </div>
                  </details>
                {/if}
                {#if filledFromInvoice}
                  <div class="read-notice-foot">
                    <button
                      type="button"
                      class="link-button"
                      onclick={clearForm}
                      ><Eraser size={16} aria-hidden="true" />Clear the form</button
                    >
                  </div>
                {/if}
              </div>
            {/if}
          {/if}

          <fieldset class="stack" disabled={reading}>
            <label>
              Supplier
              <select
                bind:this={supplierSelect}
                bind:value={supplierId}
                required
                disabled={headerLocked || reading}
              >
                <option value="">Choose…</option>
                {#if editing && !suppliers.some((supplier) => supplier.id === editing?.supplierId)}
                  <option value={editing.supplierId}
                    >{editing.supplierName}</option
                  >
                {/if}
                {#each suppliers as supplier (supplier.id)}
                  <option value={supplier.id}>{supplier.name}</option>
                {/each}
              </select>
            </label>
            <DayPicker
              bind:value={() => purchasedOn, changePurchasedOn}
              label="Date"
              disabled={headerLocked || reading}
            />
            {#if headerLocked}
              <p class="muted">
                {totalBatches === 1
                  ? "A batch has already been started from this purchase, so the supplier and date can't be changed."
                  : "Batches have already been started from this purchase, so the supplier and date can't be changed."}
              </p>
            {/if}
            <label>Invoice reference <input bind:value={reference} /></label>

            {#each lines as line, index (line.key)}
              {@const doubtField = unsureField(
                line.unsureReason,
                ratesKnown !== false,
              )}
              <div
                class="card purchase-item"
                class:unsure-card={!!line.unsureReason}
                data-line-key={line.key}
              >
                {#if lines.length > 1}
                  <h3 class="item-heading">
                    Item {index + 1} of {lines.length}
                  </h3>
                {/if}
                {#if line.unsureReason}
                  <div class="unsure-banner">
                    <p class="unsure-note">
                      <TriangleAlert size={16} aria-hidden="true" />
                      <span>{unsureSentence(line.unsureReason)}</span>
                    </p>
                    <button
                      type="button"
                      class="link-button"
                      onclick={() => (line.unsureReason = null)}
                      ><Check size={16} aria-hidden="true" />This item is right</button
                    >
                  </div>
                {/if}
                <label
                  >Item <input
                    data-field="description"
                    class:field-unsure={doubtField === "description"}
                    bind:value={line.description}
                    oninput={() => {
                      if (doubtField === "description") {
                        line.unsureReason = null;
                      }
                    }}
                    required
                  /></label
                >
                <div
                  class="segmented purchase-kind"
                  role="group"
                  aria-label="What it is"
                >
                  {#each purchaseLineKinds as kind (kind)}
                    <button
                      type="button"
                      aria-pressed={line.kind === kind}
                      disabled={reading ||
                        (kind === "Sundries" && line.batchCount > 0)}
                      onclick={() => (line.kind = kind)}>{kind}</button
                    >
                  {/each}
                </div>
                {#if line.kind === "Sundries"}
                  <p class="muted kind-hint">
                    Sundries cover compost, pots, carriage and other supplies
                    that don't become batches.
                  </p>
                {/if}
                <label
                  >Quantity <input
                    bind:value={line.quantity}
                    inputmode="numeric"
                  /></label
                >
                <label
                  >Cost before VAT (£) <input
                    data-field="net"
                    class:field-unsure={doubtField === "net"}
                    bind:value={line.net}
                    onfocus={(event) => {
                      if (
                        line.unsureReason === "NoAmount" &&
                        line.net === "0.00"
                      ) {
                        event.currentTarget.select();
                      }
                    }}
                    oninput={() => {
                      if (doubtField === "net") {
                        line.unsureReason = null;
                      }
                    }}
                    inputmode="decimal"
                    required
                  /></label
                >
                <div class="purchase-vat">
                  {#if ratesKnown !== false}
                    <label>
                      VAT rate
                      <select
                        data-field="vatRate"
                        class:field-unsure={doubtField === "vatRate"}
                        value={line.vatRate}
                        onchange={(event) => {
                          line.vatRate = Number(event.currentTarget.value);
                          // A new rate means the VAT is worked out again.
                          line.vatTyped = false;
                          if (doubtField === "vatRate") {
                            line.unsureReason = null;
                          }
                        }}
                      >
                        {#each purchaseRates(formRates.standard, formRates.reduced, line.vatRate) as rate (rate)}<option
                            value={rate}>{rate}%</option
                          >{/each}
                      </select>
                    </label>
                  {/if}
                  <label
                    >VAT (£) <input
                      data-field="vat"
                      class:field-unsure={doubtField === "vat"}
                      value={vats[index]}
                      oninput={(event) => {
                        line.vat = event.currentTarget.value;
                        line.vatTyped = true;
                        if (line.unsureReason === "VatUnclear") {
                          line.unsureReason = null;
                        }
                      }}
                      onblur={() => {
                        // A box left empty goes back to the VAT worked out for it.
                        if (ratesKnown !== false && line.vat.trim() === "") {
                          line.vatTyped = false;
                        }
                      }}
                      inputmode="decimal"
                    /></label
                  >
                </div>
                {#if lines.length > 1 && line.batchCount === 0}
                  <button
                    type="button"
                    class="link-button"
                    onclick={() =>
                      (lines = lines.filter((other) => other.key !== line.key))}
                    ><Trash2 size={16} aria-hidden="true" />Remove this item</button
                  >
                {/if}
                {#if line.batchCount > 0}
                  <p class="muted">
                    {line.batchCount === 1
                      ? "A batch was started from this item, so it stays as seed or plants and can't be removed."
                      : `${line.batchCount} batches were started from this item, so it stays as seed or plants and can't be removed.`}
                  </p>
                {/if}
              </div>
            {/each}

            {#if ratesKnown === false}
              <p class="muted">
                The VAT rates couldn't be fetched just now, so please type in
                the VAT for each item.
              </p>
            {/if}

            <button
              type="button"
              class="secondary"
              onclick={() => lines.push(emptyLine())}>Add another item</button
            >
            <div class="card purchase-sums">
              <p>Cost before VAT: {money(sums.net)}</p>
              {#if ratesKnown === false}
                <p>
                  VAT: {money(totalVat)}
                </p>
              {:else}
                {#each sums.vat as rate (rate.rate)}<p>
                    VAT at {rate.rate}%: {money(rate.vat)}
                  </p>{/each}
              {/if}
              <strong>Total with VAT: {money(sums.total)}</strong>
              {#if invoiceTotalsLine}
                <p
                  class:invoice-total-match={totalsMatch}
                  class:invoice-total-diff={!totalsMatch}
                >
                  {invoiceTotalsLine}
                </p>
              {/if}
              {#if ratesKnown}
                <p class="muted">
                  The VAT on each item is worked out from its rate, so that it
                  adds up to the VAT on the total, as most invoices show it. If
                  a figure doesn't match the invoice, you can type the right one
                  in.
                </p>
              {/if}
            </div>
            <div class="form-actions">
              <button type="submit" disabled={busy || reading}
                >{editing ? "Save changes" : "Save purchase"}</button
              >
              {#if editing}
                <button
                  type="button"
                  class="secondary"
                  disabled={busy || reading}
                  onclick={reset}>Cancel</button
                >
              {/if}
            </div>
          </fieldset>
        </form>
      </FormPanel>
    </section>

    <section>
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
      <p>
        <strong
          >{owed > 0
            ? `${money(owed)} is still owed to suppliers.`
            : "Nothing is owed to suppliers."}</strong
        >
      </p>

      <div class="narrow-only stack">
        {#each purchases as purchase (purchase.id)}
          <div class="card" class:changing={editing?.id === purchase.id}>
            <strong
              >{purchase.supplierName}: {money(
                Number(purchase.netTotal) + Number(purchase.vatTotal),
              )}</strong
            >
            <span
              >{dayLabel(purchase.purchasedOn)}{purchase.reference
                ? `, ${purchase.reference}`
                : ""}</span
            >
            <span
              >{purchase.paidOn
                ? `Paid ${dayLabel(purchase.paidOn)}`
                : "Not paid"}</span
            >
            {#each purchase.lines as line (line.id)}
              <div class="line">
                <span class="muted"
                  >{line.description}: {money(Number(line.netCost))} + VAT {money(
                    Number(line.vat),
                  )}</span
                >
                {#if line.kind === "Sundries"}
                  <!-- Sundries such as compost never become batches. -->
                {:else if Number(line.batchCount) > 0}
                  <span class="muted">Batch started</span>
                {:else}
                  <button
                    class="secondary"
                    onclick={() =>
                      onStartBatch({
                        supplierId: purchase.supplierId,
                        quantity: Number(line.quantity ?? 1),
                        purchaseLineId: line.id,
                        description: line.description,
                        receivedOn: purchase.purchasedOn,
                        source: batchSourceFor(line.kind),
                      })}>Start a batch</button
                  >
                {/if}
              </div>
            {/each}
            <div class="purchase-actions">
              {#if purchase.paidOn}
                <button
                  class="link-button"
                  onclick={() => setPaid(purchase.id, null)}
                  ><Coins size={16} aria-hidden="true" />Mark as not paid</button
                >
              {:else}
                <button
                  class="link-button"
                  onclick={() => setPaid(purchase.id, today())}
                  ><Coins size={16} aria-hidden="true" />Mark paid</button
                >
              {/if}
              {#each purchase.receiptIds as receipt, index (receipt)}
                <a
                  class="small-button"
                  href="/api/purchases/receipts/{receipt}"
                  target="_blank"
                  rel="noopener"
                  ><FileDown size={16} aria-hidden="true" /> Receipt {index +
                    1}</a
                >
              {/each}
              <label class="file-link">
                <Paperclip size={16} aria-hidden="true" />
                Add a receipt
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onchange={(event) => addReceipt(purchase.id, event)}
                />
              </label>
              <button class="link-button" onclick={() => editPurchase(purchase)}
                ><Pencil size={16} aria-hidden="true" />Change</button
              >
              <button
                class="link-button danger-link"
                onclick={() => voidPurchase(purchase)}
                ><Trash2 size={16} aria-hidden="true" />Void</button
              >
            </div>
          </div>
        {:else}
          <p class="note-empty muted">No purchases have been recorded yet.</p>
        {/each}
      </div>
      <div class="wide-only">
        {#if purchases.length > 0}
          <div class="table-wrap">
            <table class="data-table purchases-table">
              <caption class="visually-hidden">Purchases</caption>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">Supplier</th>
                  <th scope="col">What</th>
                  <th scope="col" class="numeric">Total</th>
                  <th scope="col">Paid</th>
                  <th scope="col"
                    ><span class="visually-hidden">Actions</span></th
                  >
                </tr>
              </thead>
              <tbody>
                {#each purchases as purchase (purchase.id)}
                  <tr class:changing={editing?.id === purchase.id}>
                    <td class="nowrap">{dayLabel(purchase.purchasedOn)}</td>
                    <td>
                      {purchase.supplierName}
                      {#if purchase.reference}<span class="muted cell-note"
                          >{purchase.reference}</span
                        >{/if}
                    </td>
                    <td>
                      <ul class="cell-lines">
                        {#each purchase.lines as line (line.id)}
                          <li>
                            <span
                              >{line.description}
                              <span class="muted"
                                >{money(Number(line.netCost))} + VAT {money(
                                  Number(line.vat),
                                )}</span
                              ></span
                            >
                            {#if line.kind === "Sundries"}
                              <!-- Sundries such as compost never become batches. -->
                            {:else if Number(line.batchCount) > 0}
                              <span class="muted">Batch started</span>
                            {:else}
                              <button
                                class="link-button"
                                onclick={() =>
                                  onStartBatch({
                                    supplierId: purchase.supplierId,
                                    quantity: Number(line.quantity ?? 1),
                                    purchaseLineId: line.id,
                                    description: line.description,
                                    receivedOn: purchase.purchasedOn,
                                    source: batchSourceFor(line.kind),
                                  })}>Start a batch</button
                              >
                            {/if}
                          </li>
                        {/each}
                      </ul>
                    </td>
                    <td class="numeric"
                      >{money(
                        Number(purchase.netTotal) + Number(purchase.vatTotal),
                      )}</td
                    >
                    <td class="nowrap"
                      >{purchase.paidOn
                        ? dayLabel(purchase.paidOn)
                        : "Not paid"}</td
                    >
                    <td>
                      <div class="cell-actions">
                        {#if purchase.paidOn}
                          <button
                            class="link-button"
                            onclick={() => setPaid(purchase.id, null)}
                            ><Coins size={16} aria-hidden="true" />Mark as not
                            paid</button
                          >
                        {:else}
                          <button
                            class="link-button"
                            onclick={() => setPaid(purchase.id, today())}
                            ><Coins size={16} aria-hidden="true" />Mark paid</button
                          >
                        {/if}
                        {#each purchase.receiptIds as receipt, index (receipt)}
                          <a
                            class="small-button"
                            href="/api/purchases/receipts/{receipt}"
                            target="_blank"
                            rel="noopener"
                            ><FileDown size={16} aria-hidden="true" /> Receipt {index +
                              1}</a
                          >
                        {/each}
                        <label class="file-link">
                          <Paperclip size={16} aria-hidden="true" />
                          Add a receipt
                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            onchange={(event) => addReceipt(purchase.id, event)}
                          />
                        </label>
                        <button
                          class="link-button"
                          onclick={() => editPurchase(purchase)}
                          ><Pencil size={16} aria-hidden="true" />Change</button
                        >
                        <button
                          class="link-button danger-link"
                          onclick={() => voidPurchase(purchase)}
                          ><Trash2 size={16} aria-hidden="true" />Void</button
                        >
                      </div>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {:else}
          <p class="note-empty muted">No purchases have been recorded yet.</p>
        {/if}
      </div>
    </section>
  </div>

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  /* The rate and the VAT it comes to, side by side at every width: the rate is said as the invoice prints it. */
  .purchase-vat {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    align-items: end;
  }

  .purchase-vat label {
    min-width: 0;
  }

  .purchase-item {
    scroll-margin-top: calc(var(--topbar-height, 3.5rem) + 1rem);
    scroll-margin-bottom: calc(5rem + env(safe-area-inset-bottom));
  }

  .purchase-item :is(input, select) {
    width: 100%;
    min-width: 0;
  }

  /* Give the longer non-plants button room to wrap neatly without hyphenating in a narrow desk column. */
  /* Seed, Plants and Sundries, three equal buttons on one row even on a phone. */
  .segmented.purchase-kind {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.35rem;
  }

  .kind-hint {
    margin: 0;
  }

  .segmented.purchase-kind button {
    /* Narrow sides, so "Sundries" stays on one line even in the desk's form column. */
    padding: 0.4rem 0.25rem;
    line-height: 1.25;
    hyphens: none;
  }

  .item-heading {
    margin: 0;
    color: var(--muted);
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 700;
  }

  /* The purchase being changed stands out in the list, so it's clear which one the form is for. */
  .card.changing,
  tr.changing > :global(td) {
    background: var(--accent-surface);
  }

  .card.changing {
    border-color: var(--accent);
  }

  tr.changing > :global(td:first-child) {
    box-shadow: inset 3px 0 0 var(--accent);
  }

  .purchase-sums {
    display: grid;
    gap: 0.25rem;
  }

  .purchase-sums p {
    margin: 0;
  }

  .invoice-total-match {
    color: var(--success);
    font-weight: 600;
  }

  .invoice-total-diff {
    color: var(--warning);
    font-weight: 600;
  }

  .read-notice {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    scroll-margin-top: calc(var(--topbar-height, 3.5rem) + 1rem);
    scroll-margin-bottom: calc(5rem + env(safe-area-inset-bottom));
  }

  .read-notice.caution {
    color: var(--text);
    font-weight: 400;
  }

  .read-notice:focus:not(:focus-visible) {
    outline: none;
  }

  .read-notice:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }

  .read-notice p {
    margin: 0;
  }

  .unsure-count {
    font-weight: 600;
  }

  .read-notice-actions,
  .read-notice-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .read-notice-actions button {
    padding: 0.45rem 0.8rem;
    line-height: 1.25;
  }

  .read-notice-foot {
    padding-top: 0.25rem;
  }

  .read-details summary {
    cursor: pointer;
    font-weight: 600;
    color: var(--primary);
  }

  .read-details-body {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    margin-top: 0.4rem;
  }

  /* Flagged items get an amber left edge and faint amber surface, with the note at the top. */
  .card.unsure-card {
    border-color: color-mix(in srgb, var(--warning) 35%, var(--line));
    border-left: 4px solid var(--warning);
    background: color-mix(in srgb, var(--warning) 9%, var(--surface));
  }

  .unsure-banner {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    padding-bottom: 0.35rem;
    border-bottom: 1px solid color-mix(in srgb, var(--warning) 25%, var(--line));
  }

  .unsure-note {
    display: flex;
    gap: 0.4rem;
    align-items: flex-start;
    margin: 0;
    color: var(--text);
    font-weight: 600;
  }

  .unsure-note :global(svg) {
    flex: none;
    margin-top: 0.15rem;
    color: var(--warning);
  }

  .purchase-item :is(input, select).field-unsure {
    border-color: var(--warning);
    box-shadow: inset 0 0 0 1px var(--warning);
  }
</style>
