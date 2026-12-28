<script lang="ts">
  import { onMount } from "svelte";
  import { describePage } from "../../lib/pageContext.svelte";
  import Archive from "@lucide/svelte/icons/archive";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Pencil from "@lucide/svelte/icons/pencil";
  import { api } from "../../api/client";
  import LoadError from "../LoadError.svelte";
  import { dayLabel } from "../../lib/dates";
  import { isOn } from "../../lib/features.svelte";
  import {
    purchaseItemSummary,
    purchaseTotal,
    type Purchase,
  } from "../../lib/purchases";
  import { aboutSupplier, type AskAbout } from "../../lib/assistant.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { money } from "../../lib/work";
  import AskAboutButton from "../AskAboutButton.svelte";
  import HelpTip from "../HelpTip.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";
  import { i18n } from "../../lib/i18n";

  type Supplier = Schemas["SupplierResponse"];

  let {
    supplier,
    logoCacheKey = 0,
    onBack,
    onEdit,
    onArchive,
    onOpenPurchase,
    onAsk,
  }: {
    supplier: Supplier;
    logoCacheKey?: number;
    onBack: () => void;
    onEdit: (supplier: Supplier) => void;
    onArchive: (supplier: Supplier) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onAsk?: (about: AskAbout) => void;
  } = $props();

  let purchases = $state<Purchase[]>([]);
  let loadingPurchases = $state(false);
  let loadProblem = $state("");
  let headingEl = $state<HTMLHeadingElement>();

  onMount(() => {
    headingEl?.focus({ preventScroll: true });
  });

  async function loadPurchases(supplierId: string) {
    if (!isOn("Purchases")) {
      purchases = [];
      return;
    }
    loadingPurchases = true;
    loadProblem = "";
    try {
      const { data, response } = await api.GET("/api/purchases", {
        params: { query: { supplierId } },
      });
      if (!response.ok || !data) {
        purchases = [];
        loadProblem =
          i18n.m.buying.supplierDetail.supplierInvoicesForThisSupplierCouldnt;
        return;
      }
      purchases = data;
    } finally {
      loadingPurchases = false;
    }
  }

  $effect(() => {
    const id = supplier.id;
    void attempt(
      () => loadPurchases(id),
      (message) => (loadProblem = message),
    );
  });
  const subject = $derived(aboutSupplier(supplier.id, supplier.name));
  describePage(() => ({ page: supplier.name, about: subject, showing: null }));
</script>

<div class="stack">
  <div class="detail-top">
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      {i18n.m.buying.supplierDetail.backToSuppliers}
    </button>
  </div>

  <header class="card stack supplier-header">
    <div class="supplier-head-row">
      <div class="supplier-identity">
        <SupplierBadge
          supplierId={supplier.id}
          name={supplier.name}
          hasLogo={supplier.hasLogo}
          cacheKey={logoCacheKey}
          size="lg"
        />
        <div class="supplier-title-copy">
          <h1 tabindex="-1" bind:this={headingEl}>{supplier.name}</h1>
          {#if supplier.supplies}
            <p class="muted">{supplier.supplies}</p>
          {/if}
        </div>
      </div>
      <div class="supplier-actions">
        <AskAboutButton about={subject} {onAsk} />
        <button
          type="button"
          class="secondary"
          onclick={() => onEdit(supplier)}
        >
          <Pencil size={16} aria-hidden="true" />
          {i18n.m.common.change}
        </button>
      </div>
    </div>

    <div class="supplier-facts">
      {#if supplier.totalSpend !== null && supplier.totalSpend !== undefined}
        <div>
          <span class="muted">{i18n.m.buying.supplierDetail.totalSpend}</span>
          <strong>{money(Number(supplier.totalSpend))}</strong>
        </div>
        <div>
          <span class="muted">
            {i18n.m.buying.purchases.supplierInvoices}
          </span>
          <strong>{supplier.purchaseCount ?? 0}</strong>
        </div>
        <div>
          <span class="muted">{i18n.m.buying.supplierDetail.lastInvoice}</span>
          <strong>
            {supplier.lastPurchaseOn
              ? dayLabel(supplier.lastPurchaseOn)
              : i18n.m.buying.supplierDetail.noneYet}
          </strong>
        </div>
      {/if}
      {#if supplier.typicalLeadTimeDays !== null && supplier.typicalLeadTimeDays !== undefined}
        <div>
          <span class="muted">
            {i18n.m.buying.supplierDetail.typicalLeadTime}
          </span>
          <strong>
            {i18n.plural(
              i18n.m.buying.supplierDetail.days,
              supplier.typicalLeadTimeDays,
            )}
          </strong>
        </div>
      {/if}
    </div>
  </header>

  <div class="supplier-details-grid">
    <section
      class="card stack"
      aria-label={i18n.m.buying.supplierDetail.contactDetailsAndRegistrations}
    >
      <h2>{i18n.m.buying.supplierDetail.details}</h2>
      <dl class="detail-dl">
        {#if supplier.contactName}
          <div>
            <dt>{i18n.m.buying.supplierDetail.contact}</dt>
            <dd>{supplier.contactName}</dd>
          </div>
        {/if}
        {#if supplier.phone}
          <div>
            <dt>{i18n.m.buying.supplierDetail.phone}</dt>
            <dd>{supplier.phone}</dd>
          </div>
        {/if}
        {#if supplier.email}
          <div>
            <dt>{i18n.m.buying.supplierDetail.email}</dt>
            <dd>{supplier.email}</dd>
          </div>
        {/if}
        {#if supplier.address}
          <div>
            <dt>{i18n.m.buying.supplierDetail.address}</dt>
            <dd class="preserve">{supplier.address}</dd>
          </div>
        {/if}
        {#if supplier.accountReference}
          <div>
            <dt>{i18n.m.buying.supplierDetail.accountReference}</dt>
            <dd>{supplier.accountReference}</dd>
          </div>
        {/if}
        {#if isOn("Passports") && supplier.passportRegistrationNumber}
          <div>
            <dt class="dt-with-help">
              <span>{i18n.m.buying.supplierDetail.passportRegistration}</span>
              <HelpTip
                topic={i18n.m.buying.supplierDetail
                  .supplierPassportRegistration}
                text={helpCopy.terms.passportRegistration}
              />
            </dt>
            <dd>{supplier.passportRegistrationNumber}</dd>
          </div>
        {/if}
        {#if supplier.otherRegistrations}
          <div>
            <dt class="dt-with-help">
              <span>
                {isOn("Passports")
                  ? i18n.m.buying.supplierDetail.otherRegistrationNumbers
                  : i18n.m.buying.supplierDetail.registrationNumbers}
              </span>
              <HelpTip
                topic={i18n.m.buying.supplierDetail
                  .supplierOtherRegistrationNumbers}
                text={helpCopy.terms.otherRegistrations}
              />
            </dt>
            <dd class="preserve">{supplier.otherRegistrations}</dd>
          </div>
        {/if}
        {#if supplier.notes}
          <div>
            <dt>{i18n.m.buying.supplierDetail.notes}</dt>
            <dd class="preserve">{supplier.notes}</dd>
          </div>
        {/if}
      </dl>
      {#if !supplier.contactName && !supplier.phone && !supplier.email && !supplier.address && !supplier.accountReference && !(isOn("Passports") && supplier.passportRegistrationNumber) && !supplier.otherRegistrations && !supplier.notes}
        <p class="muted">
          {i18n.m.buying.supplierDetail.noContactDetailsOrRegistrationNumbers}
        </p>
      {/if}
    </section>

    {#if isOn("Purchases")}
      <section
        class="card stack"
        aria-label={i18n.m.buying.supplierDetail
          .supplierInvoicesFromThisSupplier}
      >
        <h2>{i18n.m.buying.purchases.supplierInvoices}</h2>
        {#if loadProblem}
          <LoadError
            message={loadProblem}
            onRetry={() =>
              void attempt(
                () => loadPurchases(supplier.id),
                (message) => (loadProblem = message),
              )}
          />
        {:else if loadingPurchases}
          <p class="muted">
            {i18n.m.buying.purchases.loadingSupplierInvoices}
          </p>
        {:else if purchases.length === 0}
          <p class="muted">
            {i18n.m.buying.supplierDetail.noSupplierInvoicesHaveBeenRecorded}
          </p>
        {:else}
          <ul class="supplier-purchases">
            {#each purchases as purchase (purchase.id)}
              <li>
                <button
                  type="button"
                  class="supplier-purchase-btn"
                  onclick={() => onOpenPurchase?.(purchase.id)}
                >
                  <div class="sp-main">
                    <strong>{dayLabel(purchase.purchasedOn)}</strong>
                    {#if purchase.reference}
                      <span class="muted">· {purchase.reference}</span>
                    {/if}
                    <span class="muted sp-items">
                      {purchaseItemSummary(purchase.lines)}
                    </span>
                  </div>
                  <div class="sp-right">
                    <strong>{money(purchaseTotal(purchase))}</strong>
                    <span
                      class="status-pill"
                      class:paid={!!purchase.paidOn}
                      class:unpaid={!purchase.paidOn}
                    >
                      {purchase.paidOn
                        ? i18n.t(i18n.m.buying.supplierDetail.paid, {
                            paidOn: dayLabel(purchase.paidOn),
                          })
                        : i18n.m.buying.supplierDetail.notPaid}
                    </span>
                  </div>
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/if}
  </div>

  <section
    class="card stack tight"
    aria-label={i18n.m.buying.supplierDetail.archiveSupplier}
  >
    <h2>
      {i18n.t(i18n.m.buying.supplierDetail.noLongerBuyingFrom, {
        name: supplier.name,
      })}
    </h2>
    <p class="muted">
      {i18n.m.buying.supplierDetail.stoppingUseHidesThemFromNew}
    </p>
    <div>
      <button
        type="button"
        class="secondary destructive"
        aria-label={i18n.t(i18n.m.buying.supplierDetail.stopUsing, {
          name: supplier.name,
        })}
        onclick={() => onArchive(supplier)}
      >
        <Archive size={16} aria-hidden="true" />
        {i18n.m.buying.supplierDetail.stopUsing2}
      </button>
    </div>
  </section>
</div>

<style>
  .detail-top button {
    width: auto;
  }

  .supplier-head-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 1.25rem;
    align-items: center;
    justify-content: space-between;
  }

  .supplier-identity {
    display: flex;
    flex: 1 1 18rem;
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
    align-items: center;
    min-width: 0;
  }

  .supplier-title-copy {
    flex: 1 1 10rem;
    min-width: 0;
  }

  .supplier-title-copy h1 {
    margin: 0;
    font-size: min(1.5rem, 10.5vw);
    line-height: 1.2;
    overflow-wrap: anywhere;
  }

  .supplier-title-copy p {
    margin: 0.25rem 0 0;
    line-height: 1.35;
  }

  .supplier-actions {
    display: flex;
    flex: 0 1 auto;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    max-width: 100%;
    min-width: 0;
  }

  .supplier-actions :global(button) {
    width: auto;
    max-width: 100%;
  }

  .supplier-facts {
    display: flex;
    flex-wrap: wrap;
    gap: 0.85rem 1.75rem;
    padding-top: 0.8rem;
    border-top: 1px solid var(--line);
  }

  .supplier-facts > div {
    display: grid;
    gap: 0.15rem;
  }

  .supplier-facts .muted {
    font-size: 0.85rem;
  }

  .supplier-facts strong {
    font-variant-numeric: tabular-nums;
  }

  .supplier-details-grid {
    display: grid;
    gap: 1rem;
    align-items: start;
  }

  @media (min-width: 56rem) {
    .supplier-details-grid {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
    }
  }

  h2 {
    margin: 0;
    font-size: 1.1rem;
  }

  .detail-dl {
    display: grid;
    gap: 0.75rem;
    margin: 0;
  }

  .detail-dl > div {
    min-width: 0;
  }

  .detail-dl dt {
    color: var(--muted);
    font-size: 0.85rem;
    font-weight: 600;
  }

  .dt-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .detail-dl dd {
    margin: 0.15rem 0 0;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .preserve {
    white-space: pre-line;
  }

  .supplier-purchases {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .supplier-purchase-btn {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    color: inherit;
    text-align: left;
    font-weight: 400;
  }

  .supplier-purchase-btn:hover:not(:disabled) {
    border-color: var(--border);
    background: var(--surface);
    color: inherit;
    box-shadow: var(--shadow-lift);
  }

  .sp-main {
    display: flex;
    flex: 1 1 12rem;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: baseline;
    min-width: 0;
  }

  .sp-items {
    width: 100%;
    font-size: 0.88rem;
  }

  .sp-right {
    display: grid;
    gap: 0.25rem;
    justify-items: end;
    margin-left: auto;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    font-size: 0.78rem;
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
</style>
