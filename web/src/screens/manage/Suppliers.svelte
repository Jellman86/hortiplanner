<script lang="ts">
  import { isOn } from "../../lib/features.svelte";
  import { untrack, onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { stopUsing } from "../../lib/archive";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { dayLabel } from "../../lib/dates";
  import { attempt, type Schemas } from "../../lib/types";
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { helpCopy } from "../../lib/helpCopy";
  import { describePage } from "../../lib/pageContext.svelte";
  import { suppliersShowing } from "../../lib/pageShowing";
  import { money } from "../../lib/work";
  import EmptyState from "../EmptyState.svelte";
  import HubNav from "../HubNav.svelte";
  import Truck from "@lucide/svelte/icons/truck";
  import ListToolbar from "../ListToolbar.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import ArchivedEntries from "./ArchivedEntries.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";
  import SupplierDetail from "./SupplierDetail.svelte";
  import SupplierWizard from "./SupplierWizard.svelte";
  import { i18n } from "../../lib/i18n";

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
  let shownCount = $state(25);
  let problem = $state("");
  let saved = $state("");
  let logoCacheKey = $state(0);
  let wizardSessionSeq = 0;
  let activeWizardSession = 0;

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
  const pagedSuppliers = $derived(filteredSuppliers.slice(0, shownCount));

  $effect(() => {
    void query;
    shownCount = 25;
  });

  crumbs(() => {
    if (view === "detail" && selectedSupplier) {
      return [{ label: selectedSupplier.name }];
    }
    if (view === "wizard") {
      return [
        {
          label: editing
            ? i18n.t(i18n.m.buying.suppliers.change, { name: editing.name })
            : i18n.m.buying.suppliers.addASupplier,
        },
      ];
    }
    return [];
  });

  describePage(() => ({
    page: i18n.m.nav.pages.suppliers,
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

  const loader = createLoader(
    i18n.m.buying.purchases.suppliersCouldntBeLoadedJustNow,
  );

  async function load(reset = false) {
    await loader.run(
      async () => {
        suppliers = expectLoaded(
          await api.GET("/api/suppliers"),
          i18n.m.buying.purchases.suppliersCouldntBeLoadedJustNow,
        );
        if (
          view === "detail" &&
          selectedId &&
          !suppliers.some((item) => item.id === selectedId)
        ) {
          selectedId = null;
          view = "list";
        }
      },
      { reset },
    );
  }

  onMount(() => {
    void load();
    if (startNew && view === "wizard") {
      activeWizardSession = ++wizardSessionSeq;
      replaceSteps({
        supplierView: "wizard",
        supplierStep: 1,
        supplierTrail: [1],
        supplierId: null,
        supplierWizardSession: activeWizardSession,
      });
    }
    return onStepChange(() => {
      const nextView = stepOf<"list" | "wizard" | "detail">("supplierView");
      const nextId = stepOf<string>("supplierId");
      const session = stepOf<number>("supplierWizardSession");

      if (nextView === "wizard") {
        if (activeWizardSession > 0 && session === activeWizardSession) {
          view = "wizard";
        } else {
          history.back();
        }
        return;
      }

      if (nextView === "detail" && nextId) {
        editing = null;
        selectedId = nextId;
        view = "detail";
        problem = "";
        return;
      }

      if (view !== "list") {
        editing = null;
        selectedId = null;
        activeWizardSession = 0;
        view = "list";
        problem = "";
      }
    });
  });

  function openList(syncHistory = true) {
    const hasStep = syncHistory && stepOf<string>("supplierView") !== null;
    editing = null;
    selectedId = null;
    activeWizardSession = 0;
    view = "list";
    problem = "";
    saved = "";
    if (hasStep) {
      replaceSteps({
        supplierView: null,
        supplierStep: null,
        supplierTrail: null,
        supplierId: null,
        supplierWizardSession: null,
      });
    }
  }

  function openDetail(id: string, push = true) {
    editing = null;
    selectedId = id;
    activeWizardSession = 0;
    view = "detail";
    problem = "";
    if (push) {
      pushSteps({
        supplierView: "detail",
        supplierStep: null,
        supplierTrail: null,
        supplierId: id,
        supplierWizardSession: null,
      });
    }
  }

  function openAdd() {
    editing = null;
    activeWizardSession = ++wizardSessionSeq;
    view = "wizard";
    problem = "";
    pushSteps({
      supplierView: "wizard",
      supplierStep: 1,
      supplierTrail: [1],
      supplierId: null,
      supplierWizardSession: activeWizardSession,
    });
  }

  function openEdit(supplier: Supplier) {
    editing = supplier;
    selectedId = supplier.id;
    activeWizardSession = ++wizardSessionSeq;
    view = "wizard";
    problem = "";
    pushSteps({
      supplierView: "wizard",
      supplierStep: 1,
      supplierTrail: [1],
      supplierId: supplier.id,
      supplierWizardSession: activeWizardSession,
    });
  }

  async function handleSaved(savedId: string) {
    const wasEditing = editing !== null;
    logoCacheKey += 1;
    editing = null;
    activeWizardSession = 0;
    await load();
    const match = suppliers.find((item) => item.id === savedId);
    saved = match
      ? wasEditing
        ? i18n.t(i18n.m.buying.suppliers.savedChangesTo, { name: match.name })
        : i18n.t(i18n.m.buying.suppliers.added, { name: match.name })
      : i18n.m.buying.suppliers.supplierSaved;
    if (match) {
      selectedId = savedId;
      view = "detail";
      replaceSteps({
        supplierView: "detail",
        supplierStep: null,
        supplierTrail: null,
        supplierId: savedId,
        supplierWizardSession: null,
      });
    } else {
      view = "list";
      replaceSteps({
        supplierView: null,
        supplierStep: null,
        supplierTrail: null,
        supplierId: null,
        supplierWizardSession: null,
      });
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

<main class="page-wide">
  {#if view === "wizard"}
    <SupplierWizard
      {editing}
      onSaved={handleSaved}
      onCancel={() => {
        if (editing && selectedId) {
          const targetId = selectedId;
          activeWizardSession = 0;
          openDetail(targetId, false);
          replaceSteps({
            supplierView: "detail",
            supplierStep: null,
            supplierTrail: null,
            supplierId: targetId,
            supplierWizardSession: null,
          });
        } else {
          openList();
        }
      }}
    />
  {:else if view === "detail" && selectedSupplier}
    {#if saved}<p class="card done" role="status">{saved}</p>{/if}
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
    <PageHeader
      title={i18n.m.buying.suppliers.suppliers}
      helpTopic={i18n.m.buying.suppliers.supplierPassportRegistrationNumbers}
      helpText={isOn("Passports")
        ? helpCopy.terms.passportRegistration
        : helpCopy.terms.otherRegistrations}
      actionLabel={!loader.failed ? i18n.m.buying.suppliers.addASupplier : ""}
      actionDisabled={!loader.loaded}
      onAction={openAdd}
    />
    <HubNav page="suppliers" />

    {#if loader.loading}
      <Loading text={i18n.m.buying.suppliers.loadingSuppliers} />
    {:else if loader.failed}
      <LoadError message={loader.problem} onRetry={() => void load(true)} />
    {:else}
      {#if loader.reloadFailed}
        <LoadError message={loader.problem} onRetry={() => void load()} />
      {/if}
      <div class="stack">
        {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

        {#if suppliers.length > 0}
          <ListToolbar
            bind:query
            searchLabel={i18n.m.buying.suppliers.filterSuppliers}
            searchPlaceholder={i18n.m.buying.suppliers.supplierOrPassport}
          />
        {/if}

        {#if suppliers.length === 0}
          <EmptyState
            icon={Truck}
            title={i18n.m.buying.suppliers.noSuppliersHaveBeenAddedYet}
          />
        {:else if filteredSuppliers.length === 0}
          <p class="note-empty muted">
            {i18n.m.buying.suppliers.noSuppliersMatchThatSearch}
          </p>
        {:else}
          <div class="supplier-grid">
            {#each pagedSuppliers as supplier (supplier.id)}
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

                {#if (isOn("Passports") && supplier.passportRegistrationNumber) || supplier.otherRegistrations}
                  <div class="supplier-card-meta">
                    {#if isOn("Passports") && supplier.passportRegistrationNumber}
                      <span class="reg-pill">
                        {i18n.t(i18n.m.buying.suppliers.passport, {
                          passportRegistrationNumber:
                            supplier.passportRegistrationNumber,
                        })}
                      </span>
                    {/if}
                    {#if supplier.otherRegistrations}
                      <span
                        class="reg-other"
                        title={supplier.otherRegistrations}
                      >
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
                          ? i18n.t(i18n.m.buying.suppliers.lastBought, {
                              lastPurchaseOn: dayLabel(supplier.lastPurchaseOn),
                            })
                          : i18n.m.buying.suppliers.purchased}
                      </span>
                      <span class="supplier-card-spend">
                        <strong>{money(Number(supplier.totalSpend))}</strong>
                        <span class="muted supplier-card-count">
                          {i18n.plural(
                            i18n.m.buying.suppliers.supplierInvoices,
                            count,
                          )}
                        </span>
                      </span>
                    {:else}
                      <span class="muted">
                        {i18n.m.buying.suppliers.noSupplierInvoicesYet}
                      </span>
                    {/if}
                  </div>
                {/if}
              </button>
            {/each}
          </div>
          <ShowMore
            total={filteredSuppliers.length}
            shown={pagedSuppliers.length}
            noun={i18n.m.buying.suppliers.suppliers2}
            onMore={() => (shownCount += 25)}
          />
        {/if}

        <ArchivedEntries list="suppliers" onRestored={load} />
      </div>
    {/if}

    <button class="back mobile-only" onclick={onBack}>
      {i18n.m.common.back}
    </button>
  {/if}
</main>

<style>
  .supplier-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
    gap: 0.75rem;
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
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.35rem 0.75rem;
    align-items: start;
    margin-top: auto;
    padding-top: 0.7rem;
    border-top: 1px solid var(--line);
    font-size: 0.88rem;
  }

  .supplier-card-last {
    min-width: 0;
  }

  .supplier-card-spend {
    display: grid;
    gap: 0.1rem;
    justify-items: end;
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
