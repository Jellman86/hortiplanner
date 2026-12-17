<script lang="ts">
  import Plus from "@lucide/svelte/icons/plus";
  import Search from "@lucide/svelte/icons/search";
  import { untrack, onMount } from "svelte";
  import { api } from "../../api/client";
  import { stopUsing } from "../../lib/archive";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { dayLabel } from "../../lib/dates";
  import { attempt, type Schemas } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { describePage } from "../../lib/pageContext.svelte";
  import { suppliersShowing } from "../../lib/pageShowing";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { money } from "../../lib/work";
  import HelpTip from "../HelpTip.svelte";
  import HubNav from "../HubNav.svelte";
  import ArchivedEntries from "./ArchivedEntries.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";
  import SupplierDetail from "./SupplierDetail.svelte";
  import SupplierWizard from "./SupplierWizard.svelte";

  type Supplier = Schemas["SupplierResponse"];

  let {
    startNew = false,
    supplierId = null,
    onBack,
    onOpenPurchase,
    onAsk,
  }: {
    startNew?: boolean;
    supplierId?: string | null;
    onBack: () => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onAsk?: (about: import("../../lib/assistant.svelte").AskAbout) => void;
  } = $props();

  let suppliers = $state<Supplier[]>([]);
  let view = $state<"list" | "wizard" | "detail">(
    untrack(() => (startNew ? "wizard" : "list")),
  );
  let selectedId = $state<string | null>(null);
  let editing = $state<Supplier | null>(null);
  let query = $state("");
  let problem = $state("");
  let logoCacheKey = $state(0);

  const setProblem = (message: string) => (problem = message);

  const selectedSupplier = $derived(
    selectedId
      ? (suppliers.find((supplier) => supplier.id === selectedId) ?? null)
      : null,
  );

  const filteredSuppliers = $derived.by(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return suppliers;
    return suppliers.filter(
      (supplier) =>
        supplier.name.toLowerCase().includes(needle) ||
        (supplier.supplies ?? "").toLowerCase().includes(needle) ||
        (supplier.passportRegistrationNumber ?? "")
          .toLowerCase()
          .includes(needle),
    );
  });

  crumbs(() => {
    if (view === "detail" && selectedSupplier) {
      return [{ label: selectedSupplier.name }];
    }
    if (view === "wizard") {
      return [{ label: editing ? `Change ${editing.name}` : "Add a supplier" }];
    }
    return [];
  });

  describePage(() => ({
    page: "Suppliers",
    showing: view === "list" ? suppliersShowing({ query }) : null,
  }));

  let lastLinkedSupplierId = "";
  $effect(() => {
    if (supplierId && supplierId !== lastLinkedSupplierId) {
      lastLinkedSupplierId = supplierId;
      selectedId = supplierId;
      view = "detail";
    }
  });

  async function load() {
    suppliers = (await api.GET("/api/suppliers")).data ?? [];
    if (
      view === "detail" &&
      selectedId &&
      !suppliers.some((item) => item.id === selectedId)
    ) {
      selectedId = null;
      view = "list";
    }
  }

  onMount(() => void attempt(load, setProblem));

  function openList() {
    editing = null;
    selectedId = null;
    view = "list";
    problem = "";
  }

  function openDetail(id: string) {
    editing = null;
    selectedId = id;
    view = "detail";
    problem = "";
  }

  function openAdd() {
    editing = null;
    view = "wizard";
    problem = "";
  }

  function openEdit(supplier: Supplier) {
    editing = supplier;
    selectedId = supplier.id;
    view = "wizard";
    problem = "";
  }

  async function handleSaved(savedId: string) {
    logoCacheKey += 1;
    editing = null;
    await load();
    if (suppliers.some((item) => item.id === savedId)) {
      selectedId = savedId;
      view = "detail";
    } else {
      view = "list";
    }
  }

  const archive = (supplier: Supplier) =>
    attempt(async () => {
      const outcome = await stopUsing("suppliers", supplier.id, supplier.name);
      if (outcome.status === "cancelled") {
        return;
      }
      if (outcome.status === "refused") {
        problem = outcome.reason;
        return;
      }
      problem = "";
      await load();
      if (selectedId === supplier.id) {
        openList();
      }
    }, setProblem);
</script>

<main>
  {#if view === "wizard"}
    <SupplierWizard
      {editing}
      onSaved={handleSaved}
      onCancel={() => {
        if (editing && selectedId) {
          openDetail(selectedId);
        } else {
          openList();
        }
      }}
    />
  {:else if view === "detail" && selectedSupplier}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <SupplierDetail
      supplier={selectedSupplier}
      {logoCacheKey}
      onBack={openList}
      onEdit={openEdit}
      onArchive={archive}
      {onOpenPurchase}
      {onAsk}
    />
  {:else}
    <div class="heading-with-help">
      <h1>Suppliers</h1>
      <HelpTip
        topic="supplier passport registration numbers"
        text={helpCopy.terms.passportRegistration}
      />
    </div>
    <HubNav page="suppliers" />

    <div class="stack">
      <div class="suppliers-hero card">
        <div class="suppliers-hero-copy">
          <strong>
            {suppliers.length === 0
              ? "No suppliers added yet."
              : `${suppliers.length} ${suppliers.length === 1 ? "supplier" : "suppliers"} in use.`}
          </strong>
          <p class="muted">
            Keep contact details, logos, passport registrations and purchase
            history together for each supplier.
          </p>
        </div>
        <button type="button" class="add-supplier-btn" onclick={openAdd}>
          <Plus size={18} aria-hidden="true" />
          Add a supplier
        </button>
      </div>

      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      {#if suppliers.length > 0}
        <label class="search-field">
          <span class="visually-hidden">Filter suppliers</span>
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            bind:value={query}
            placeholder="Search suppliers, what they supply or passport number..."
          />
        </label>
      {/if}

      {#if filteredSuppliers.length === 0}
        <p class="note-empty muted">
          {suppliers.length === 0
            ? "No suppliers have been added yet."
            : "No suppliers match that search."}
        </p>
      {:else}
        <div class="supplier-grid">
          {#each filteredSuppliers as supplier (supplier.id)}
            <button
              type="button"
              class="card supplier-card"
              onclick={() => openDetail(supplier.id)}
            >
              <div class="supplier-card-head">
                <SupplierBadge
                  supplierId={supplier.id}
                  name={supplier.name}
                  hasLogo={supplier.hasLogo}
                  cacheKey={logoCacheKey}
                  size="md"
                />
                <div class="supplier-card-title">
                  <strong class="supplier-card-name">{supplier.name}</strong>
                  {#if supplier.supplies}
                    <span class="muted supplier-card-supplies">
                      {supplier.supplies}
                    </span>
                  {/if}
                </div>
              </div>

              {#if supplier.passportRegistrationNumber || supplier.otherRegistrations}
                <div class="supplier-card-meta">
                  {#if supplier.passportRegistrationNumber}
                    <span
                      class="reg-pill"
                      use:tooltip={helpCopy.terms.passportRegistration}
                    >
                      Passport {supplier.passportRegistrationNumber}
                    </span>
                  {/if}
                  {#if supplier.otherRegistrations}
                    <span class="reg-other" title={supplier.otherRegistrations}>
                      {supplier.otherRegistrations}
                    </span>
                  {/if}
                </div>
              {/if}

              {#if supplier.totalSpend !== null && supplier.totalSpend !== undefined}
                {@const count = Number(supplier.purchaseCount ?? 0)}
                <div class="supplier-card-foot">
                  {#if count > 0}
                    <span class="muted supplier-card-last">
                      {supplier.lastPurchaseOn
                        ? `Last bought ${dayLabel(supplier.lastPurchaseOn)}`
                        : "Purchased"}
                    </span>
                    <span class="supplier-card-spend">
                      <strong>{money(Number(supplier.totalSpend))}</strong>
                      <span class="muted supplier-card-count">
                        {count === 1 ? "1 purchase" : `${count} purchases`}
                      </span>
                    </span>
                  {:else}
                    <span class="muted">No purchases yet</span>
                  {/if}
                </div>
              {/if}
            </button>
          {/each}
        </div>
      {/if}

      <ArchivedEntries list="suppliers" onRestored={load} />
    </div>

    <button class="back mobile-only" onclick={onBack}>Back</button>
  {/if}
</main>

<style>
  .heading-with-help {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .suppliers-hero {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    justify-content: space-between;
  }

  .suppliers-hero-copy {
    display: grid;
    gap: 0.2rem;
  }

  .suppliers-hero-copy p {
    margin: 0;
  }

  .add-supplier-btn {
    width: auto;
  }

  .search-field {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.55rem;
    width: 100%;
    max-width: 34rem;
    padding: 0 0.8rem;
    border: 1px solid color-mix(in srgb, var(--border) 72%, var(--line));
    border-radius: var(--radius);
    background: var(--surface);
    transition:
      border-color 0.12s ease,
      box-shadow 0.12s ease;
  }

  .search-field :global(svg) {
    flex: none;
    color: var(--muted);
    pointer-events: none;
  }

  .search-field:focus-within {
    border-color: var(--accent);
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }

  .search-field input {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 2.65rem;
    padding: 0.45rem 0;
    border: 0;
    background: transparent;
  }

  .search-field input:focus,
  .search-field input:focus-visible {
    outline: none;
  }

  .supplier-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
    gap: 0.9rem;
    align-items: stretch;
  }

  .supplier-card {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 0.7rem;
    width: 100%;
    height: 100%;
    padding: 1rem 1.05rem;
    border: 1px solid var(--line);
    border-radius: 0.8rem;
    background: var(--surface);
    color: var(--text);
    font-weight: 400;
    text-align: left;
    box-shadow: var(--shadow);
    cursor: pointer;
    transition:
      border-color 0.14s ease,
      box-shadow 0.14s ease,
      transform 0.14s ease;
  }

  .supplier-card:hover:not(:disabled) {
    border-color: var(--border);
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-lift);
    transform: translateY(-1px);
  }

  @media (prefers-reduced-motion: reduce) {
    .supplier-card {
      transition: none;
    }

    .supplier-card:hover:not(:disabled) {
      transform: none;
    }
  }

  .supplier-card-head {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    min-width: 0;
  }

  .supplier-card-title {
    display: grid;
    flex: 1 1 auto;
    gap: 0.15rem;
    min-width: 0;
  }

  .supplier-card-name {
    font-weight: 650;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }

  .supplier-card-supplies {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 0.88rem;
    line-height: 1.35;
  }

  .supplier-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
    min-width: 0;
  }

  .reg-pill {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    padding: 0.16rem 0.55rem;
    border: 1px solid var(--growing-border);
    border-radius: 999px;
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
    font-size: 0.78rem;
    font-weight: 600;
    line-height: 1.3;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .reg-other {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
    max-width: 100%;
    padding: 0.14rem 0.5rem;
    border: 1px solid var(--line);
    border-radius: 0.45rem;
    background: var(--surface-subtle);
    color: var(--muted);
    font-size: 0.78rem;
    line-height: 1.35;
    word-break: break-word;
  }

  .supplier-card-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.75rem;
    align-items: baseline;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 0.7rem;
    border-top: 1px solid var(--line);
    font-size: 0.88rem;
  }

  .supplier-card-last {
    min-width: 0;
  }

  .supplier-card-spend {
    display: inline-flex;
    gap: 0.45rem;
    align-items: baseline;
    margin-left: auto;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  .supplier-card-spend strong {
    color: var(--text);
    font-weight: 650;
  }

  .supplier-card-count {
    font-size: 0.8rem;
    font-weight: 400;
  }
</style>
