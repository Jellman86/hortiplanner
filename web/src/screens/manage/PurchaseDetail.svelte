<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Coins from "@lucide/svelte/icons/coins";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import FileDown from "@lucide/svelte/icons/file-down";
  import FileText from "@lucide/svelte/icons/file-text";
  import Paperclip from "@lucide/svelte/icons/paperclip";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { batchSourceFor } from "../../lib/purchaseLines";
  import {
    isImageReceipt,
    purchaseItemSummary,
    purchaseReceipts,
    purchaseTotal,
    type Purchase,
  } from "../../lib/purchases";
  import { money, type BatchPrefill } from "../../lib/work";
  import SupplierBadge from "./SupplierBadge.svelte";

  let {
    purchase,
    busy = false,
    problem = "",
    onBack,
    onOpenSupplier,
    onEdit,
    onSetPaid,
    onAddReceipt,
    onVoid,
    onStartBatch,
  }: {
    purchase: Purchase;
    busy?: boolean;
    problem?: string;
    onBack: () => void;
    onOpenSupplier?: (supplierId: string) => void;
    onEdit: (purchase: Purchase) => void;
    onSetPaid: (id: string, paidOn: string | null) => void;
    onAddReceipt: (id: string, event: Event) => void;
    onVoid: (purchase: Purchase) => void;
    onStartBatch: (prefill: BatchPrefill) => void;
  } = $props();

  const today = () => isoDay(new Date());
  const receipts = $derived(purchaseReceipts(purchase));
  let selectedReceiptId = $state<string | null>(null);

  const activeReceipt = $derived(
    receipts.find((receipt) => receipt.id === selectedReceiptId) ??
      receipts[0] ??
      null,
  );
  const total = $derived(purchaseTotal(purchase));
  const summary = $derived(purchaseItemSummary(purchase.lines));
</script>

<div class="purchase-detail stack">
  <div class="detail-top">
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      Back to purchases
    </button>
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <header class="detail-header card">
    <div class="detail-title-row">
      <SupplierBadge
        supplierId={purchase.supplierId}
        name={purchase.supplierName}
        hasLogo={purchase.supplierHasLogo}
        size="lg"
      />
      <div class="detail-heading-text">
        <div class="detail-heading-line">
          <h1>{purchase.supplierName}</h1>
          <span
            class="status-pill"
            class:paid={!!purchase.paidOn}
            class:unpaid={!purchase.paidOn}
          >
            {purchase.paidOn ? `Paid ${dayLabel(purchase.paidOn)}` : "Not paid"}
          </span>
        </div>
        <p class="muted detail-subline">
          {dayLabel(purchase.purchasedOn)}
          {#if purchase.reference}· {purchase.reference}{/if}
          · {summary}
        </p>
      </div>
      <div class="detail-total">
        <span class="muted detail-total-label">Total with VAT</span>
        <strong>{money(total)}</strong>
      </div>
    </div>

    <div class="detail-facts">
      <div>
        <span class="muted">Cost before VAT</span>
        <strong>{money(Number(purchase.netTotal))}</strong>
      </div>
      <div>
        <span class="muted">VAT</span>
        <strong>{money(Number(purchase.vatTotal))}</strong>
      </div>
      {#if purchase.notes}
        <div class="detail-notes">
          <span class="muted">Notes</span>
          <span>{purchase.notes}</span>
        </div>
      {/if}
    </div>

    <div class="detail-actions">
      {#if purchase.paidOn}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => onSetPaid(purchase.id, null)}
        >
          <Coins size={16} aria-hidden="true" />
          Mark as not paid
        </button>
      {:else}
        <button
          type="button"
          disabled={busy}
          onclick={() => onSetPaid(purchase.id, today())}
        >
          <Coins size={16} aria-hidden="true" />
          Mark paid
        </button>
      {/if}
      <button
        type="button"
        class="secondary"
        disabled={busy}
        onclick={() => onEdit(purchase)}
      >
        <Pencil size={16} aria-hidden="true" />
        Change
      </button>
      <label class="file-link">
        <Paperclip size={16} aria-hidden="true" />
        Add a receipt
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          disabled={busy}
          onchange={(event) => onAddReceipt(purchase.id, event)}
        />
      </label>
      {#if activeReceipt}
        <a
          class="small-button"
          href="/api/purchases/receipts/{activeReceipt.id}?download=true"
          download
        >
          <FileDown size={16} aria-hidden="true" />
          Download the invoice
        </a>
      {/if}
      {#if onOpenSupplier}
        <button
          type="button"
          class="secondary"
          onclick={() => onOpenSupplier(purchase.supplierId)}
        >
          Open supplier
        </button>
      {/if}
      <button
        type="button"
        class="link-button danger-link"
        disabled={busy}
        onclick={() => onVoid(purchase)}
      >
        <Trash2 size={16} aria-hidden="true" />
        Void
      </button>
    </div>
  </header>

  <div class="detail-columns">
    <section class="card stack" aria-label="Items bought">
      <div class="section-head">
        <h2>Items ({purchase.lines.length})</h2>
        <span class="muted">{summary}</span>
      </div>

      <ul class="detail-lines">
        {#each purchase.lines as line (line.id)}
          <li class="detail-line">
            <div class="line-main">
              <div class="line-title-row">
                <strong>{line.description}</strong>
                <span class="kind-pill kind-{line.kind.toLowerCase()}"
                  >{line.kind}</span
                >
              </div>
              <p class="muted line-meta">
                {#if line.quantity !== null && line.quantity !== undefined}
                  Qty {line.quantity} ·
                {/if}
                {money(Number(line.netCost))} + VAT {money(Number(line.vat))}
                <strong class="line-gross"
                  >({money(Number(line.netCost) + Number(line.vat))})</strong
                >
              </p>
            </div>
            <div class="line-action">
              {#if line.kind === "Sundries"}
                <span class="muted">Supplies</span>
              {:else if Number(line.batchCount) > 0}
                <span class="status-pill paid">
                  {Number(line.batchCount) === 1
                    ? "Batch started"
                    : `${line.batchCount} batches started`}
                </span>
              {:else}
                <button
                  type="button"
                  class="secondary"
                  onclick={() =>
                    onStartBatch({
                      supplierId: purchase.supplierId,
                      quantity: Number(line.quantity ?? 1),
                      purchaseLineId: line.id,
                      description: line.description,
                      receivedOn: purchase.purchasedOn,
                      source: batchSourceFor(line.kind),
                    })}
                >
                  <Sprout size={16} aria-hidden="true" />
                  Start a batch
                </button>
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    </section>

    <section class="card stack receipt-panel" aria-label="Original invoice">
      <div class="section-head">
        <h2>Original invoice</h2>
        {#if activeReceipt}
          <a
            class="small-button"
            href="/api/purchases/receipts/{activeReceipt.id}"
            target="_blank"
            rel="noopener"
          >
            <ExternalLink size={16} aria-hidden="true" />
            Open full screen
          </a>
        {/if}
      </div>

      {#if receipts.length > 1}
        <div class="receipt-tabs" role="tablist" aria-label="Saved receipts">
          {#each receipts as receipt, index (receipt.id)}
            <button
              type="button"
              role="tab"
              class="secondary"
              aria-selected={activeReceipt?.id === receipt.id}
              onclick={() => (selectedReceiptId = receipt.id)}
            >
              Receipt {index + 1}
            </button>
          {/each}
        </div>
      {/if}

      {#if activeReceipt}
        {#if isImageReceipt(activeReceipt)}
          <div class="receipt-image-wrap">
            <img
              class="receipt-image"
              src="/api/purchases/receipts/{activeReceipt.id}"
              alt="Saved invoice or receipt for {purchase.supplierName}"
            />
          </div>
        {:else}
          <iframe
            class="receipt-frame"
            src="/api/purchases/receipts/{activeReceipt.id}"
            title="Original invoice for {purchase.supplierName}"
          ></iframe>
        {/if}
      {:else}
        <div class="receipt-empty stack tight">
          <FileText size={28} aria-hidden="true" />
          <p class="muted">
            No invoice or receipt has been saved for this purchase yet.
          </p>
          <label class="file-link">
            <Paperclip size={16} aria-hidden="true" />
            Add a receipt
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              disabled={busy}
              onchange={(event) => onAddReceipt(purchase.id, event)}
            />
          </label>
        </div>
      {/if}
    </section>
  </div>
</div>

<style>
  .detail-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .detail-back {
    width: auto;
  }

  .detail-header {
    display: grid;
    gap: 1rem;
  }

  .detail-title-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
  }

  .detail-heading-text {
    flex: 1 1 14rem;
    min-width: 0;
  }

  .detail-heading-line {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
  }

  .detail-heading-line h1 {
    margin: 0;
    font-size: 1.5rem;
  }

  .detail-subline {
    margin: 0.25rem 0 0;
  }

  .detail-total {
    display: grid;
    text-align: right;
  }

  .detail-total-label {
    font-size: 0.85rem;
  }

  .detail-total strong {
    font-size: 1.45rem;
  }

  .detail-facts {
    display: flex;
    flex-wrap: wrap;
    gap: 1.25rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .detail-facts > div {
    display: grid;
    gap: 0.15rem;
  }

  .detail-notes {
    flex: 1 1 16rem;
  }

  .detail-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .detail-actions button {
    width: auto;
  }

  .detail-columns {
    display: grid;
    gap: 1rem;
    align-items: start;
  }

  @media (min-width: 64rem) {
    .detail-columns {
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    }

    .receipt-panel {
      position: sticky;
      top: calc(var(--topbar-height, 3.5rem) + 1rem);
    }
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    justify-content: space-between;
  }

  .section-head h2 {
    margin: 0;
    font-size: 1.1rem;
  }

  .detail-lines {
    display: grid;
    gap: 0.65rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .detail-line {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--bg);
  }

  .line-main {
    flex: 1 1 14rem;
    min-width: 0;
  }

  .line-title-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    align-items: center;
  }

  .line-meta {
    margin: 0.25rem 0 0;
    font-size: 0.9rem;
  }

  .line-gross {
    color: var(--text);
  }

  .line-action button {
    width: auto;
  }

  .status-pill,
  .kind-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.18rem 0.55rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-pill.paid {
    border: 1px solid color-mix(in srgb, var(--success) 45%, var(--line));
    background: color-mix(in srgb, var(--success) 12%, var(--surface));
    color: var(--text);
  }

  .status-pill.unpaid {
    border: 1px solid color-mix(in srgb, var(--warning) 55%, var(--line));
    background: color-mix(in srgb, var(--warning) 14%, var(--surface));
    color: var(--text);
  }

  .kind-pill {
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--muted);
  }

  .kind-pill.kind-seed {
    border-color: color-mix(in srgb, var(--primary) 35%, var(--line));
    background: var(--accent-surface);
    color: var(--primary);
  }

  .receipt-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .receipt-tabs button {
    width: auto;
    padding: 0.35rem 0.75rem;
  }

  .receipt-tabs button[aria-selected="true"] {
    border-color: var(--primary);
    background: var(--accent-surface);
    color: var(--primary);
  }

  .receipt-frame {
    width: 100%;
    height: 38rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--bg);
  }

  .receipt-image-wrap {
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--bg);
  }

  .receipt-image {
    display: block;
    width: 100%;
    height: auto;
    max-height: 42rem;
    object-fit: contain;
  }

  .receipt-empty {
    align-items: center;
    padding: 2rem 1rem;
    border: 1px dashed var(--line);
    border-radius: var(--radius);
    text-align: center;
    color: var(--muted);
  }

  .receipt-empty p {
    margin: 0;
  }
</style>
