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
  import { onMount } from "svelte";
  import FileUp from "@lucide/svelte/icons/file-up";
  import Paperclip from "@lucide/svelte/icons/paperclip";
  import Eraser from "@lucide/svelte/icons/eraser";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import ReadingProgress from "../ReadingProgress.svelte";
  import {
    draftFormLines,
    readNotes,
    unsureSentence,
  } from "../../lib/invoiceDraft";
  import { readInvoice as sendInvoice } from "../../lib/upload";
  import { stageSentence, type ReadingState } from "../../lib/readingProgress";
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
  } from "../../lib/purchaseVat";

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
    isPlants: boolean;
    /** Why a line read from an invoice is in doubt, or null. */
    unsureReason: string | null;
  }

  const today = () => isoDay(new Date());
  // Until the rates are fetched, a new item starts at the usual standard rate.
  let standardRate = $state(20);
  let reducedRate = $state(5);
  // Null while fetching; false when the rates couldn't be fetched, so the VAT is typed in by hand.
  let ratesKnown = $state<boolean | null>(null);

  const emptyLine = (): FormLine => ({
    key: crypto.randomUUID(),
    replacesLineId: null,
    batchCount: 0,
    description: "",
    quantity: "",
    net: "",
    vatRate: standardRate,
    // The VAT is worked out from the rate until the person types their own figure in.
    vat: "",
    vatTyped: false,
    isPlants: true,
    unsureReason: null,
  });

  let purchases = $state<Schemas["PurchaseResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let editing = $state<Schemas["PurchaseResponse"] | null>(null);
  let panelOpen = $state(false);
  let supplierId = $state("");
  let purchasedOn = $state(today());
  let reference = $state("");
  let lines = $state<FormLine[]>([emptyLine()]);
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
  let stopReading: AbortController | null = null;
  // The note after reading an invoice, a sentence or two to each paragraph.
  let readNote = $state<string[]>([]);
  // What the invoice filled in, so "Clear the form" keeps only what the person chose themselves.
  let filledFromInvoice = $state(false);
  let readSupplierId: string | null = null;
  let readDate: string | null = null;

  const maxInvoiceBytes = 10 * 1024 * 1024;

  /** Fills the form from a supplier's PDF or photographed invoice, for a person to check before saving. */
  const readInvoice = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > maxInvoiceBytes) {
      input.value = "";
      readNote = [
        stageSentence({ stage: "Failed", percent: null, reason: "TooLarge" }),
      ];
      return;
    }

    return attempt(async () => {
      const controller = new AbortController();
      stopReading = controller;
      readNote = [];

      try {
        const result = await sendInvoice(
          file,
          (state) => (progress = state),
          controller.signal,
        );
        input.value = "";

        if (result.kind === "cancelled") {
          readNote = [stageSentence({ stage: "Cancelled", percent: null })];
          return;
        }

        if (result.kind === "failed") {
          readNote = [
            stageSentence({
              stage: "Failed",
              percent: null,
              reason: result.reason ?? null,
            }),
          ];
          return;
        }

        fillFromDraft(result.draft);
      } finally {
        progress = null;
        stopReading = null;
      }
    }, setProblem);
  };

  function fillFromDraft(draft: Schemas["InvoiceDraft"]) {
    const rates = {
      standard: standardRate,
      reduced: reducedRate,
      known: ratesKnown !== false,
    };
    const supplier = suppliers.find((option) => option.id === draft.supplierId);
    reference = draft.reference ?? reference;
    purchasedOn = draft.date ?? purchasedOn;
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
    }

    filledFromInvoice = true;
    readNote = readNotes(draft, rates, supplier?.name ?? null);
  }

  /** Empties the form after an invoice filled it in, keeping the supplier and date only if the person chose them. */
  function clearForm() {
    if (supplierId === readSupplierId) {
      supplierId = "";
    }

    if (purchasedOn === readDate) {
      purchasedOn = today();
    }

    reference = "";
    lines = [emptyLine()];
    readNote = [];
    filledFromInvoice = false;
    readSupplierId = null;
    readDate = null;
    problem = "";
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

  /** The standard and reduced rates set under Settings, which a new item starts at. */
  async function loadRates() {
    try {
      const { data } = await api.GET("/api/settings/vat-rates");

      if (!data) {
        ratesKnown = false;
        return;
      }

      const untouched =
        !editing && lines.every((line) => line.net.trim() === "");
      standardRate = Number(data.standard);
      reducedRate = Number(data.reduced);
      ratesKnown = true;

      // Lines started before the rates arrived move to them, as long as nothing has been typed yet.
      if (untouched) {
        lines = lines.map((line) => ({ ...line, vatRate: standardRate }));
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
    editing = null;
    requestId = crypto.randomUUID();
    supplierId = "";
    purchasedOn = today();
    reference = "";
    readNote = [];
    filledFromInvoice = false;
    lines = [emptyLine()];
    problem = "";
  }

  function editPurchase(purchase: Schemas["PurchaseResponse"]) {
    editing = purchase;
    requestId = crypto.randomUUID();
    supplierId = purchase.supplierId;
    purchasedOn = purchase.purchasedOn;
    reference = purchase.reference ?? "";
    readNote = [];
    filledFromInvoice = false;
    problem = "";
    const matchedVat = matchPurchaseVatRates(
      purchase.lines,
      standardRate,
      reducedRate,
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
      isPlants: line.isPlants !== false,
      unsureReason: null,
    }));
    panelOpen = true;
    void showForm();
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    if (busy) return;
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
                  isPlants: line.isPlants,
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
                isPlants: line.isPlants,
              })),
            },
          });

          if (response.ok) {
            requestId = crypto.randomUUID();
            reference = "";
            lines = [emptyLine()];
            readNote = [];
            filledFromInvoice = false;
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
        <form class="form-card stack" onsubmit={save} data-edit-form>
          <h2 class="form-heading">
            {editing ? "Change this purchase" : "Add a purchase"}
          </h2>
          {#if editing}
            <p class="muted">
              Whether it's been paid, and any receipts, stay with this purchase
              when you save your changes.
            </p>
          {/if}
          <label>
            Supplier
            <select bind:value={supplierId} required disabled={headerLocked}>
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
            bind:value={purchasedOn}
            label="Date"
            disabled={headerLocked}
          />
          {#if headerLocked}
            <p class="muted">
              {totalBatches === 1
                ? "A batch has already been started from this purchase, so the supplier and date can't be changed."
                : "Batches have already been started from this purchase, so the supplier and date can't be changed."}
            </p>
          {/if}
          {#if !editing}
            {#if progress}
              <ReadingProgress
                stage={progress.stage}
                percent={progress.percent}
                page={progress.page ?? null}
                pages={progress.pages ?? null}
                onCancel={() => stopReading?.abort()}
              />
            {:else}
              <label class="file-link">
                <FileUp size={16} aria-hidden="true" />
                <span>Fill in from an invoice PDF or photo</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onchange={readInvoice}
                />
              </label>
            {/if}
            {#if readNote.length > 0}
              <div class="read-note muted" role="status">
                {#each readNote as sentence, index (index)}<p>
                    {sentence}
                  </p>{/each}
              </div>
            {/if}
            {#if filledFromInvoice && !progress}
              <button type="button" class="secondary" onclick={clearForm}
                ><Eraser size={16} aria-hidden="true" />Clear the form</button
              >
            {/if}
          {/if}
          <label>Invoice reference <input bind:value={reference} /></label>

          {#each lines as line, index (line.key)}
            <div class="card">
              <label
                >Item <input bind:value={line.description} required /></label
              >
              {#if line.unsureReason}
                <p class="unsure-note">
                  <TriangleAlert size={16} aria-hidden="true" />
                  <span>{unsureSentence(line.unsureReason)}</span>
                </p>
              {/if}
              <div class="segmented two" role="group" aria-label="What it is">
                <button
                  type="button"
                  aria-pressed={line.isPlants}
                  disabled={line.batchCount > 0 && !line.isPlants}
                  onclick={() => (line.isPlants = true)}>Plants</button
                >
                <button
                  type="button"
                  aria-pressed={!line.isPlants}
                  disabled={line.batchCount > 0}
                  onclick={() => {
                    if (line.batchCount === 0) line.isPlants = false;
                  }}>Compost, pots and other things</button
                >
              </div>
              <label
                >Quantity <input
                  bind:value={line.quantity}
                  inputmode="numeric"
                /></label
              >
              <label
                >Cost before VAT (£) <input
                  bind:value={line.net}
                  inputmode="decimal"
                  required
                /></label
              >
              <div class="purchase-vat">
                {#if ratesKnown !== false}
                  <label>
                    VAT rate
                    <select
                      value={line.vatRate}
                      onchange={(event) => {
                        line.vatRate = Number(event.currentTarget.value);
                        // A new rate means the VAT is worked out again.
                        line.vatTyped = false;
                      }}
                    >
                      {#each purchaseRates(standardRate, reducedRate) as rate (rate)}<option
                          value={rate}>{rate}%</option
                        >{/each}
                    </select>
                  </label>
                {/if}
                <label
                  >VAT (£) <input
                    value={vats[index]}
                    oninput={(event) => {
                      line.vat = event.currentTarget.value;
                      line.vatTyped = true;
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
                    ? "A batch was started from this item, so it stays as plants and can't be removed."
                    : `${line.batchCount} batches were started from this item, so it stays as plants and can't be removed.`}
                </p>
              {/if}
            </div>
          {/each}

          {#if ratesKnown === false}
            <p class="muted" role="status">
              The VAT rates couldn't be fetched just now, so please type in the
              VAT for each item.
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
                VAT: {money(sums.vat.reduce((sum, rate) => sum + rate.vat, 0))}
              </p>
            {:else}
              {#each sums.vat as rate (rate.rate)}<p>
                  VAT at {rate.rate}%: {money(rate.vat)}
                </p>{/each}
            {/if}
            <strong>Total with VAT: {money(sums.total)}</strong>
            {#if ratesKnown}
              <p class="muted">
                The VAT on each item is worked out from its rate, so that it
                adds up to the VAT on the total, as most invoices show it. If a
                figure doesn't match the invoice, you can type the right one in.
              </p>
            {/if}
          </div>
          <div class="form-actions">
            <button type="submit" disabled={busy}
              >{editing ? "Save changes" : "Save purchase"}</button
            >
            {#if editing}
              <button
                type="button"
                class="secondary"
                disabled={busy}
                onclick={reset}>Cancel</button
              >
            {/if}
          </div>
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
                {#if line.isPlants === false}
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
                            {#if line.isPlants === false}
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

  .read-note {
    display: grid;
    gap: 0.35rem;
  }

  .read-note p {
    margin: 0;
  }

  /* An item read from an invoice that didn't add up says what to check. */
  .unsure-note {
    display: flex;
    gap: 0.4rem;
    align-items: flex-start;
    margin: 0;
    color: var(--warning);
  }

  .unsure-note :global(svg) {
    flex: none;
    margin-top: 0.15rem;
  }
</style>
