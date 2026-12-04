<script lang="ts">
  import Plus from "@lucide/svelte/icons/plus";
  import Search from "@lucide/svelte/icons/search";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { stopUsing } from "../../lib/archive";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { dayLabel } from "../../lib/dates";
  import { attempt, type Schemas } from "../../lib/types";
  import { money } from "../../lib/work";
  import HubNav from "../HubNav.svelte";
  import ArchivedEntries from "./ArchivedEntries.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";
  import SupplierDetail from "./SupplierDetail.svelte";
  import SupplierWizard from "./SupplierWizard.svelte";

  type Supplier = Schemas["SupplierResponse"];

  let {
    supplierId = null,
    onBack,
    onOpenPurchase,
  }: {
    supplierId?: string | null;
    onBack: () => void;
    onOpenPurchase?: (purchaseId: string) => void;
  } = $props();

  let suppliers = $state<Supplier[]>([]);
  let view = $state<"list" | "wizard" | "detail">("list");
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
      return [
        { label: "Suppliers", go: openList },
        { label: selectedSupplier.name },
      ];
    }
    if (view === "wizard") {
      return [
        { label: "Suppliers", go: openList },
        { label: editing ? `Change ${editing.name}` : "Add a supplier" },
      ];
    }
    return [];
  });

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
      const failure = await stopUsing("suppliers", supplier.id, supplier.name);
      problem = failure ?? "";
      if (!failure) {
        await load();
        if (selectedId === supplier.id) {
          openList();
        }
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
    <SupplierDetail
      supplier={selectedSupplier}
      {logoCacheKey}
      onBack={openList}
      onEdit={openEdit}
      onArchive={archive}
      {onOpenPurchase}
    />
  {:else}
    <h1>Suppliers</h1>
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
            placeholder="Search by supplier name, what they supply or passport number…"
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
                  <strong>{supplier.name}</strong>
                  {#if supplier.supplies}
                    <span class="muted">{supplier.supplies}</span>
                  {/if}
                </div>
              </div>

              <div class="supplier-card-meta">
                {#if supplier.passportRegistrationNumber}
                  <span class="reg-pill">
                    Passport {supplier.passportRegistrationNumber}
                  </span>
                {/if}
                {#if supplier.otherRegistrations}
                  <span class="muted">{supplier.otherRegistrations}</span>
                {/if}
              </div>

              {#if supplier.totalSpend !== null && supplier.totalSpend !== undefined}
                <div class="supplier-card-stats">
                  <span class="muted">
                    {supplier.lastPurchaseOn
                      ? `Last bought ${dayLabel(supplier.lastPurchaseOn)}`
                      : "No purchases yet"}
                  </span>
                  <strong>
                    {money(Number(supplier.totalSpend))}
                    {#if Number(supplier.purchaseCount ?? 0) > 0}
                      <span class="muted stat-count"
                        >({supplier.purchaseCount})</span
                      >
                    {/if}
                  </strong>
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
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: center;
    max-width: 30rem;
  }

  .search-field :global(svg) {
    position: absolute;
    top: 50%;
    left: 0.75rem;
    transform: translateY(-50%);
    color: var(--muted);
    pointer-events: none;
  }

  .search-field input {
    width: 100%;
    padding-left: 2.25rem;
  }

  .supplier-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
    gap: 0.85rem;
  }

  .supplier-card {
    display: grid;
    gap: 0.65rem;
    align-content: start;
    width: 100%;
    text-align: left;
    color: inherit;
    font-weight: 400;
    cursor: pointer;
  }

  .supplier-card:hover {
    border-color: var(--primary);
  }

  .supplier-card-head {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .supplier-card-title {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
  }

  .supplier-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
  }

  .reg-pill {
    display: inline-flex;
    padding: 0.15rem 0.5rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--muted);
    font-size: 0.78rem;
    font-weight: 600;
  }

  .supplier-card-stats {
    display: flex;
    gap: 0.5rem;
    align-items: baseline;
    justify-content: space-between;
    padding-top: 0.55rem;
    border-top: 1px solid var(--line);
    font-size: 0.9rem;
  }

  .stat-count {
    font-weight: 400;
  }
</style>
