<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { seedPlaces } from "../../lib/places";
  import { describePage } from "../../lib/pageContext.svelte";
  import { purchasePage } from "../../lib/pageShowing";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Check from "@lucide/svelte/icons/check";
  import CircleSlash from "@lucide/svelte/icons/circle-slash";
  import Coins from "@lucide/svelte/icons/coins";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import FileDown from "@lucide/svelte/icons/file-down";
  import FileText from "@lucide/svelte/icons/file-text";
  import GitCommitVertical from "@lucide/svelte/icons/git-commit-vertical";
  import LayoutGrid from "@lucide/svelte/icons/layout-grid";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Paperclip from "@lucide/svelte/icons/paperclip";
  import Plus from "@lucide/svelte/icons/plus";
  import Pencil from "@lucide/svelte/icons/pencil";
  import ScanText from "@lucide/svelte/icons/scan-text";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { api } from "../../api/client";
  import {
    aboutPurchase,
    assistant,
    type AskAbout,
  } from "../../lib/assistant.svelte";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { cleanInvoiceDescriptionForPlantSearch } from "../../lib/lifecycleBench";
  import {
    buildSeedItemPlantDraft,
    type SeedLinePlantDraft,
  } from "../../lib/plantCreation";
  import { batchSourceFor } from "../../lib/purchaseLines";
  import {
    isImageReceipt,
    notForNurseryTotal,
    purchaseItemSummary,
    purchaseReceipts,
    purchaseTotal,
    type Purchase,
  } from "../../lib/purchases";
  import {
    formatSeedAmount,
    seedStockPrefill,
    type SeedStockItem,
  } from "../../lib/seedStock";
  import { listWords } from "../../lib/familyTree";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { sowByWords } from "../../lib/sowBy";
  import { helpCopy } from "../../lib/helpCopy";
  import { tabStrip } from "../../lib/tabStrip";
  import { attempt, type Schemas } from "../../lib/types";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import type { ReadEngine } from "../../lib/upload";
  import { money, plantName, type BatchPrefill } from "../../lib/work";
  import AskAboutButton from "../AskAboutButton.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import PotDelivery from "./PotDelivery.svelte";
  import QuickPlantCreateModal from "./QuickPlantCreateModal.svelte";
  import SupplyForm from "./SupplyForm.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";
  import { capitalFirst, i18n } from "../../lib/i18n";
  import { purchaseLineKindLabel } from "../../lib/purchaseLines";

  let {
    purchase,
    busy = false,
    problem = "",
    savedNotice = "",
    checkNewSeed = false,
    onBack,
    onOpenSupplier,
    onOpenSeedStock,
    onOpenLifecycle,
    onPurchaseChanged,
    onEdit,
    onSetPaid,
    onAddReceipt,
    onReadReceipt,
    onRemoveReceipt,
    onVoid,
    onStartBatch,
    onAsk,
  }: {
    purchase: Purchase;
    busy?: boolean;
    problem?: string;
    savedNotice?: string;
    checkNewSeed?: boolean;
    onBack: () => void;
    onOpenSupplier?: (supplierId: string) => void;
    onOpenSeedStock?: (seedStockId: string) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onPurchaseChanged?: () => Promise<void>;
    onEdit: (purchase: Purchase) => void;
    onSetPaid: (id: string, paidOn: string | null) => void;
    onAddReceipt: (id: string, event: Event) => void;
    onReadReceipt: (
      purchase: Purchase,
      receiptId: string,
      engine?: ReadEngine,
    ) => void;
    onRemoveReceipt: (purchaseId: string, receiptId: string) => void;
    onVoid: (purchase: Purchase, reason: string) => Promise<string | null>;
    onStartBatch: (prefill: BatchPrefill) => void;
    onAsk?: (about: AskAbout) => void;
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
  const notForNurseryGross = $derived(notForNurseryTotal(purchase.lines));
  const voided = $derived(purchase.voided);

  // Marking items as not for the nursery.
  let addingSupply = $state("");
  let potDelivery = $state(false);
  let lineBusy = $state(false);
  let lineProblem = $state("");

  const setNotForNursery = (lineId: string, notForNursery: boolean) =>
    attempt(
      async () => {
        lineBusy = true;
        lineProblem = "";
        try {
          const { response, error } = await api.POST(
            "/api/purchases/{id}/lines/{lineId}/not-for-nursery",
            {
              params: { path: { id: purchase.id, lineId } },
              body: { notForNursery },
            },
          );
          if (response.ok) {
            await onPurchaseChanged?.();
            await loadSeedStock();
          } else {
            const refused = error as { message?: string } | undefined;
            lineProblem =
              refused?.message ??
              i18n.m.buying.purchaseDetail.thatItemCouldntBeChangedJust;
          }
        } finally {
          lineBusy = false;
        }
      },
      (message) => (lineProblem = message),
    );

  // Voiding an invoice that was entered twice.
  let voidOpen = $state(false);
  let voidReason = $state("");
  let voidProblem = $state("");

  const confirmVoid = async (event: SubmitEvent) => {
    event.preventDefault();
    const reason = voidReason.trim();
    if (!reason) {
      voidProblem = i18n.m.buying.purchaseDetail.pleaseSayWhyThisInvoiceIs;
      return;
    }
    voidProblem = "";
    const refused = await onVoid(purchase, reason);
    if (refused) {
      voidProblem = refused;
    } else {
      voidOpen = false;
      voidReason = "";
    }
  };
  const summary = $derived(purchaseItemSummary(purchase.lines));

  // Seed stock linked to this purchase ("Check your new seed" & quick actions).
  type PurchaseTab = "overview" | "invoice" | "seed";
  let seedItems = $state<SeedStockItem[]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let locations = $state<Schemas["LocationResponse"][]>([]);
  let activeTab = $state<PurchaseTab>("overview");
  let lastPurchaseId = $state("");
  let sharedLocationId = $state("");
  let seedDrafts = $state<
    Record<string, { plantId: string; locationId: string }>
  >({});
  let seedBusy = $state(false);
  let seedNotice = $state("");
  let seedProblem = $state("");
  let createPlantSeedId = $state<string | null>(null);
  let createPlantInitial = $state<SeedLinePlantDraft>({
    commonName: "",
    variety: "",
    botanicalName: "",
    category: "",
    vatBand: "Standard",
  });

  function openCreatePlantForSeed(item: SeedStockItem) {
    createPlantSeedId = item.id;
    createPlantInitial = buildSeedItemPlantDraft(
      item.description,
      cleanInvoiceDescriptionForPlantSearch(item.description),
    );
  }

  function handleSeedPlantCreated(plant: Schemas["PlantResponse"]) {
    const targetId = createPlantSeedId;
    plants = [...plants.filter((p) => p.id !== plant.id), plant].sort((a, b) =>
      plantName(a.commonName, a.variety).localeCompare(
        plantName(b.commonName, b.variety),
        "en-GB",
      ),
    );
    if (targetId) {
      const targetItem = seedItems.find((item) => item.id === targetId);
      const current = seedDrafts[targetId] ?? {
        plantId: targetItem?.plantId ?? "",
        locationId: targetItem?.locationId ?? "",
      };
      seedDrafts = {
        ...seedDrafts,
        [targetId]: {
          ...current,
          plantId: plant.id,
        },
      };
    }
    createPlantSeedId = null;
  }

  const hasSeedLines = $derived(
    purchase.lines.some((line) => line.kind === "Seed"),
  );
  const stockByLine = $derived(
    new Map(
      seedItems
        .filter((item) => item.purchaseLineId)
        .map((item) => [item.purchaseLineId!, item]),
    ),
  );

  let seedLoadFailed = $state(false);
  let loadedSeedForPurchaseId = $state("");
  // Straight after a purchase with seed is saved, its new seed is the next thing to do. Until it has loaded the page
  // says so, rather than opening on Overview and changing under the person's finger.
  const waitingForNewSeed = $derived(
    checkNewSeed && hasSeedLines && loadedSeedForPurchaseId !== purchase.id,
  );
  let headingEl = $state<HTMLHeadingElement>();

  onMount(() => {
    headingEl?.focus({ preventScroll: true });
  });

  async function loadSeedStock() {
    if (!hasSeedLines) {
      seedItems = [];
      seedDrafts = {};
      seedProblem = "";
      seedLoadFailed = false;
      loadedSeedForPurchaseId = purchase.id;
      return;
    }
    if (loadedSeedForPurchaseId !== purchase.id) {
      seedItems = [];
      seedDrafts = {};
    }
    const targetPurchaseId = purchase.id;
    seedLoadFailed = false;
    const [stockRes, plantsRes, locationsRes] = await Promise.all([
      api
        .GET("/api/seed-stock", {
          params: {
            query: { purchaseId: targetPurchaseId, includeFinished: true },
          },
        })
        .catch(() => null),
      plants.length > 0
        ? Promise.resolve({ data: plants, response: { ok: true } })
        : api.GET("/api/plants").catch(() => null),
      locations.length > 0
        ? Promise.resolve({ data: locations, response: { ok: true } })
        : api.GET("/api/locations").catch(() => null),
    ]);
    if (purchase.id !== targetPurchaseId) return;
    loadedSeedForPurchaseId = targetPurchaseId;
    const missing: string[] = [];
    if (stockRes?.response.ok && stockRes.data) {
      seedItems = stockRes.data;
    } else {
      seedItems = [];
      seedDrafts = {};
      missing.push(i18n.m.buying.purchaseDetail.seedStore);
    }
    if (plantsRes?.response.ok && plantsRes.data) {
      plants = plantsRes.data;
    } else {
      missing.push(i18n.m.production.timeline.lookups.plants);
    }
    if (locationsRes?.response.ok && locationsRes.data) {
      locations = locationsRes.data;
    } else {
      missing.push(i18n.m.production.timeline.lookups.places);
    }
    seedLoadFailed = missing.length > 0;
    const listText = listWords(missing);
    seedProblem =
      missing.length > 0
        ? capitalFirst(
            i18n.t(
              i18n.m.buying.purchaseDetail.couldntBeLoadedForThisSupplier,
              {
                listText,
              },
            ),
          )
        : "";
    const nextDrafts: Record<string, { plantId: string; locationId: string }> =
      {};
    for (const item of seedItems) {
      nextDrafts[item.id] = {
        plantId: item.plantId ?? "",
        locationId: item.locationId ?? "",
      };
    }
    seedDrafts = nextDrafts;
  }

  $effect(() => {
    const id = purchase.id;
    const seeds = hasSeedLines;
    untrack(() => {
      if (id !== lastPurchaseId) {
        lastPurchaseId = id;
        selectedReceiptId = null;
        activeTab = "overview";
      }
      if (seeds) {
        void attempt(loadSeedStock, (message) => (seedProblem = message));
      } else {
        seedItems = [];
        seedDrafts = {};
        seedProblem = "";
        seedLoadFailed = false;
      }
    });
  });

  $effect(() => {
    if (checkNewSeed && seedItems.length > 0) {
      activeTab = "seed";
    } else if (activeTab === "seed" && seedItems.length === 0) {
      activeTab = "overview";
    }
  });

  function applySharedLocation() {
    if (!sharedLocationId) return;
    const next: Record<string, { plantId: string; locationId: string }> = {};
    for (const item of seedItems) {
      const current = seedDrafts[item.id] ?? {
        plantId: item.plantId ?? "",
        locationId: item.locationId ?? "",
      };
      next[item.id] = { ...current, locationId: sharedLocationId };
    }
    seedDrafts = next;
  }

  const saveSeedChecks = () =>
    attempt(
      async () => {
        seedBusy = true;
        seedProblem = "";
        seedNotice = "";
        try {
          for (const item of seedItems) {
            const draft = seedDrafts[item.id];
            if (!draft) continue;
            const nextPlant = draft.plantId || null;
            const nextLoc = draft.locationId || null;
            if (
              nextPlant === (item.plantId ?? null) &&
              nextLoc === (item.locationId ?? null)
            ) {
              continue;
            }
            const { response } = await api.PUT("/api/seed-stock/{id}", {
              params: { path: { id: item.id } },
              body: {
                description: item.description,
                unit: item.unit,
                initialAmount: item.initialAmount,
                plantId: nextPlant,
                supplierId: item.supplierId ?? null,
                locationId: nextLoc,
                seedsPerPacket: item.seedsPerPacket ?? null,
                packetSays: item.packetSays ?? null,
                sourceReference: item.sourceReference ?? null,
                sowBy: item.sowBy ?? null,
                originCountry: item.originCountry,
                supplierDocumentRef: item.supplierDocumentRef ?? null,
                notes: item.notes ?? null,
                ownSavedSeed: item.ownSavedSeed ?? false,
                parentBatchId: item.parentBatchId ?? null,
              },
            });
            if (!response.ok) {
              seedProblem =
                i18n.m.buying.purchaseDetail.oneOfTheSeedEntriesCouldnt;
              return;
            }
          }
          await loadSeedStock();
          seedNotice = i18n.m.buying.purchaseDetail.seedStoreDetailsUpdated;
          activeTab = "overview";
        } finally {
          seedBusy = false;
        }
      },
      (message) => (seedProblem = message),
    );

  const sowItemNow = (item: SeedStockItem) =>
    attempt(
      async () => {
        const draft = seedDrafts[item.id];
        const nextPlant = draft
          ? draft.plantId || null
          : (item.plantId ?? null);
        const nextLoc = draft
          ? draft.locationId || null
          : (item.locationId ?? null);
        if (
          nextPlant === (item.plantId ?? null) &&
          nextLoc === (item.locationId ?? null)
        ) {
          onStartBatch(seedStockPrefill(item));
          return;
        }
        seedBusy = true;
        seedProblem = "";
        try {
          const { response } = await api.PUT("/api/seed-stock/{id}", {
            params: { path: { id: item.id } },
            body: {
              description: item.description,
              unit: item.unit,
              initialAmount: item.initialAmount,
              plantId: nextPlant,
              supplierId: item.supplierId ?? null,
              locationId: nextLoc,
              seedsPerPacket: item.seedsPerPacket ?? null,
              packetSays: item.packetSays ?? null,
              sourceReference: item.sourceReference ?? null,
              sowBy: item.sowBy ?? null,
              originCountry: item.originCountry,
              supplierDocumentRef: item.supplierDocumentRef ?? null,
              notes: item.notes ?? null,
              ownSavedSeed: item.ownSavedSeed ?? false,
              parentBatchId: item.parentBatchId ?? null,
            },
          });
          if (!response.ok) {
            seedProblem =
              i18n.m.buying.purchaseDetail.theSeedDetailsCouldntBeSaved;
            return;
          }
          await loadSeedStock();
          const refreshed = seedItems.find((row) => row.id === item.id) ?? {
            ...item,
            plantId: nextPlant,
            locationId: nextLoc,
          };
          onStartBatch(seedStockPrefill(refreshed));
        } finally {
          seedBusy = false;
        }
      },
      (message) => (seedProblem = message),
    );

  const convertLegacyLine = (lineId: string) =>
    attempt(
      async () => {
        seedBusy = true;
        seedProblem = "";
        try {
          const { response } = await api.POST(
            "/api/seed-stock/from-purchase-line/{lineId}",
            { params: { path: { lineId } } },
          );
          if (response.ok) {
            await onPurchaseChanged?.();
            await loadSeedStock();
            activeTab = "seed";
            seedNotice = i18n.m.buying.purchaseDetail.addedToSeedStore;
          } else {
            seedProblem =
              i18n.m.buying.purchaseDetail.thisLineCouldntBeMovedInto;
          }
        } finally {
          seedBusy = false;
        }
      },
      (message) => (seedProblem = message),
    );
  const subject = $derived(
    aboutPurchase(
      purchase.id,
      `${purchase.supplierName} (${dayLabel(purchase.purchasedOn)})`,
    ),
  );
  describePage(() => ({
    screenKind: "PurchaseDetail",
    page: purchasePage(subject.title, assistant.canAskBusinessData),
    about: subject,
    showing: null,
  }));
</script>

<div class="purchase-detail stack">
  <div class="detail-top">
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      {i18n.m.buying.purchases.backToSupplierInvoices}
    </button>
    <AskAboutButton about={subject} {onAsk} />
  </div>

  {#if savedNotice}<p class="card done" role="status">{savedNotice}</p>{/if}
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
          <h1 tabindex="-1" bind:this={headingEl}>{purchase.supplierName}</h1>
          {#if voided}
            <span class="status-pill voided">
              {i18n.m.buying.purchaseDetail.voided}
            </span>
          {:else}
            <span
              class="status-pill"
              class:paid={!!purchase.paidOn}
              class:unpaid={!purchase.paidOn}
            >
              {purchase.paidOn
                ? i18n.t(i18n.m.buying.purchaseDetail.paid, {
                    paidOn: dayLabel(purchase.paidOn),
                  })
                : i18n.m.buying.purchaseDetail.notPaid}
            </span>
          {/if}
        </div>
        <p class="muted detail-subline">
          {dayLabel(purchase.purchasedOn)}
          {#if purchase.reference}· {purchase.reference}{/if}
          · {summary}
        </p>
      </div>
      <div class="detail-total">
        <span class="muted detail-total-label">
          {i18n.m.buying.purchaseDetail.totalWithVat}
        </span>
        <strong>{money(total)}</strong>
      </div>
    </div>

    <div class="detail-facts">
      <div>
        <span class="muted">{i18n.m.buying.purchaseDetail.costBeforeVat}</span>
        <strong>{money(Number(purchase.netTotal))}</strong>
      </div>
      <div>
        <span class="muted">{i18n.m.buying.purchaseDetail.vat}</span>
        <strong>{money(Number(purchase.vatTotal))}</strong>
      </div>
      {#if notForNurseryGross > 0}
        <div>
          <span class="muted">
            {i18n.m.buying.purchases.notForTheNursery}
          </span>
          <strong>{money(notForNurseryGross)}</strong>
        </div>
      {/if}
      {#if purchase.notes}
        <div class="detail-notes">
          <span class="muted">{i18n.m.buying.purchaseDetail.notes}</span>
          <span>{purchase.notes}</span>
        </div>
      {/if}
    </div>
    {#if voided}
      <p class="voided-banner" role="status">
        {#if purchase.voidedAt}
          {purchase.voidedByName
            ? i18n.t(i18n.m.buying.purchaseDetail.thisInvoiceWasVoidedOnBy, {
                isoDay: dayLabel(isoDay(new Date(purchase.voidedAt))),
                voidedByName: purchase.voidedByName,
              })
            : i18n.t(i18n.m.buying.purchaseDetail.thisInvoiceWasVoidedOn, {
                isoDay: dayLabel(isoDay(new Date(purchase.voidedAt))),
              })}
        {:else}
          {i18n.m.buying.purchaseDetail.thisInvoiceWasVoided}
        {/if}
        {#if purchase.voidReason}
          {i18n.t(i18n.m.buying.purchaseDetail.theReasonGivenWas, {
            voidReason: purchase.voidReason,
          })}
        {/if}
        {i18n.m.buying.purchaseDetail.itNoLongerCountsTowardsSpending}
      </p>
    {:else}
      <div class="detail-actions detail-header-actions">
        {#if purchase.paidOn}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={() => onSetPaid(purchase.id, null)}
          >
            <Coins size={16} aria-hidden="true" />
            {i18n.m.buying.invoices.markAsNotPaid}
          </button>
        {:else}
          <button
            type="button"
            disabled={busy}
            onclick={() => onSetPaid(purchase.id, today())}
          >
            <Coins size={16} aria-hidden="true" />
            {i18n.m.buying.purchaseDetail.markPaid}
          </button>
        {/if}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => onEdit(purchase)}
        >
          <Pencil size={16} aria-hidden="true" />
          {i18n.m.common.change}
        </button>
        {#if onOpenSupplier}
          <button
            type="button"
            class="secondary"
            onclick={() => onOpenSupplier(purchase.supplierId)}
          >
            {i18n.m.buying.purchaseDetail.openSupplier}
          </button>
        {/if}
      </div>
    {/if}
  </header>

  <div class="hub-nav-shell">
    <nav
      class="hub-nav purchase-tabs"
      aria-label={i18n.m.buying.purchaseDetail.supplierInvoiceSections}
      use:tabStrip={{ activeTab, seed: seedItems.length }}
    >
      <button
        type="button"
        aria-current={activeTab === "overview" && !waitingForNewSeed
          ? "page"
          : undefined}
        onclick={() => (activeTab = "overview")}
      >
        <LayoutGrid size={17} aria-hidden="true" />
        {i18n.m.buying.purchaseDetail.overview}
      </button>
      <button
        type="button"
        aria-current={activeTab === "invoice" ? "page" : undefined}
        onclick={() => (activeTab = "invoice")}
      >
        <FileText size={17} aria-hidden="true" />
        {receipts.length > 0
          ? i18n.t(i18n.m.buying.purchaseDetail.invoice, {
              count: receipts.length,
            })
          : i18n.m.buying.purchaseDetail.invoice2}
      </button>
      {#if seedItems.length > 0}
        <button
          type="button"
          aria-current={activeTab === "seed" ? "page" : undefined}
          onclick={() => (activeTab = "seed")}
        >
          <PackageOpen size={17} aria-hidden="true" />
          {i18n.t(i18n.m.buying.purchaseDetail.newSeed, {
            count: seedItems.length,
          })}
        </button>
      {/if}
    </nav>
  </div>

  {#if seedNotice}<p class="card done" role="status">{seedNotice}</p>{/if}
  {#if seedProblem && seedLoadFailed}
    <LoadError message={seedProblem} onRetry={() => void loadSeedStock()} />
  {:else if seedProblem}
    <p class="problem" role="alert">{seedProblem}</p>
  {/if}

  {#key activeTab}
    <div class="stack wizard-step">
      {#if waitingForNewSeed}
        <Loading text={i18n.m.common.loading} />
      {:else if activeTab === "seed" && seedItems.length > 0}
        <section
          class="card stack seed-check-card"
          aria-label={i18n.m.buying.purchaseDetail.checkYourNewSeed}
        >
          {#if checkNewSeed}
            <WizardSteps
              steps={[
                i18n.m.buying.purchases.invoiceAndDetails,
                i18n.m.buying.purchaseDetail.itemsAndCosts,
                i18n.m.buying.purchaseDetail.checkAndSave,
                i18n.m.buying.purchaseDetail.putNewSeedInSeedStore,
              ]}
              current={4}
              label={i18n.m.buying.purchases.supplierInvoiceSteps}
            />
          {/if}
          <div class="section-head">
            <h2>{i18n.m.buying.purchaseDetail.checkYourNewSeed}</h2>
            <span class="muted">
              {i18n.plural(
                i18n.m.buying.purchaseDetail.seedLinesAddedToSeedStore,
                seedItems.length,
              )}
            </span>
          </div>
          <p class="muted">
            {i18n.m.buying.purchaseDetail.chooseWhereThesePacketsAreKept}
          </p>

          {#if locations.length > 0}
            <div class="shared-place-row">
              <label class="grow">
                {i18n.m.buying.purchaseDetail.whereAreTheseKept}
                <select bind:value={sharedLocationId}>
                  <option value="">
                    {i18n.m.buying.purchaseDetail.chooseAStoragePlace}
                  </option>
                  {#each seedPlaces(locations) as loc (loc.id)}
                    <option value={loc.id}>{loc.path ?? loc.name}</option>
                  {/each}
                </select>
              </label>
              <button
                type="button"
                class="secondary inline-btn"
                disabled={!sharedLocationId}
                onclick={applySharedLocation}
              >
                {i18n.m.buying.purchaseDetail.applyToAll}
              </button>
            </div>
          {/if}

          <ul class="detail-lines">
            {#each seedItems as item (item.id)}
              {@const draft = seedDrafts[item.id] ?? {
                plantId: item.plantId ?? "",
                locationId: item.locationId ?? "",
              }}
              <li class="seed-check-row">
                <div class="seed-check-info">
                  <strong>{item.description}</strong>
                  <p class="muted line-meta">
                    {formatSeedAmount(item.initialAmount, item.unit)}
                    {#if item.seedsPerPacket}· {i18n.t(
                        i18n.m.buying.purchaseDetail.seedsPkt,
                        { seedsPerPacket: item.seedsPerPacket },
                      )}{/if}
                    {#if item.sowBy}· {i18n.t(
                        i18n.m.buying.purchaseDetail.sowBy,
                        { sowBy: sowByWords(item.sowBy) },
                      )}{/if}
                    {#if item.sourceReference}· {i18n.t(
                        i18n.m.buying.purchaseDetail.lot,
                        { sourceReference: item.sourceReference },
                      )}{/if}
                  </p>
                  {#if item.notes}
                    <p class="muted line-meta">{item.notes}</p>
                  {/if}
                </div>
                <div class="seed-check-fields">
                  <div class="seed-plant-picker">
                    <label>
                      {i18n.m.buying.purchaseDetail.plant}
                      <select
                        value={draft.plantId}
                        onchange={(e) => {
                          seedDrafts = {
                            ...seedDrafts,
                            [item.id]: {
                              ...draft,
                              plantId: e.currentTarget.value,
                            },
                          };
                        }}
                      >
                        <option value="">
                          {i18n.m.buying.purchaseDetail.notLinkedYet}
                        </option>
                        {#each plants as plant (plant.id)}
                          <option value={plant.id}>
                            {plantName(plant.commonName, plant.variety)}
                          </option>
                        {/each}
                      </select>
                    </label>
                    <button
                      type="button"
                      class="secondary inline-btn seed-create-plant-btn"
                      disabled={seedBusy}
                      onclick={() => openCreatePlantForSeed(item)}
                    >
                      <Plus size={16} aria-hidden="true" />
                      {i18n.m.buying.purchases.createNewPlant}
                    </button>
                  </div>
                  <label>
                    {i18n.m.buying.purchaseDetail.storedIn}
                    <select
                      value={draft.locationId}
                      onchange={(e) => {
                        seedDrafts = {
                          ...seedDrafts,
                          [item.id]: {
                            ...draft,
                            locationId: e.currentTarget.value,
                          },
                        };
                      }}
                    >
                      <option value="">
                        {i18n.m.buying.purchaseDetail.notSet}
                      </option>
                      {#each seedPlaces(locations) as loc (loc.id)}
                        <option value={loc.id}>{loc.path ?? loc.name}</option>
                      {/each}
                    </select>
                  </label>
                  <button
                    type="button"
                    class="secondary inline-btn"
                    disabled={seedBusy}
                    onclick={() => sowItemNow(item)}
                  >
                    <Sprout size={15} aria-hidden="true" />
                    {i18n.m.buying.purchaseDetail.sowNow}
                  </button>
                </div>
              </li>
            {/each}
          </ul>

          <div class="seed-check-actions">
            <button
              type="button"
              class="inline-btn"
              disabled={seedBusy}
              onclick={saveSeedChecks}
            >
              <Check size={16} aria-hidden="true" />
              {i18n.m.buying.purchaseDetail.saveSeedDetails}
            </button>
            <button
              type="button"
              class="secondary inline-btn"
              onclick={() => (activeTab = "overview")}
            >
              {i18n.m.buying.purchaseDetail.skipForNow}
            </button>
          </div>
        </section>
      {:else if activeTab === "invoice"}
        <section
          class="card stack receipt-panel"
          aria-label={i18n.m.buying.purchaseDetail.originalInvoice}
        >
          <div class="section-head">
            <h2>{i18n.m.buying.purchaseDetail.originalInvoice}</h2>
            <div class="receipt-head-actions">
              <label class="file-link">
                <Paperclip size={16} aria-hidden="true" />
                {i18n.m.buying.purchaseDetail.addAReceipt}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  disabled={busy}
                  onchange={(event) => onAddReceipt(purchase.id, event)}
                />
              </label>
              {#if activeReceipt}
                <button
                  type="button"
                  class="inline-btn"
                  disabled={busy}
                  onclick={() =>
                    onReadReceipt(purchase, activeReceipt.id, "local")}
                >
                  <ScanText size={16} aria-hidden="true" />
                  {i18n.m.buying.purchaseDetail.readThisInvoice}
                </button>
                {#if assistant.canAsk && (!isImageReceipt(activeReceipt) || assistant.readsImages)}
                  <button
                    type="button"
                    class="secondary inline-btn"
                    disabled={busy}
                    onclick={() =>
                      onReadReceipt(purchase, activeReceipt.id, "ai")}
                  >
                    <Sparkles size={16} aria-hidden="true" />
                    {i18n.m.buying.purchaseDetail.readWithAi}
                  </button>
                {/if}
                <a
                  class="small-button"
                  href="/api/purchases/receipts/{activeReceipt.id}?download=true"
                  download
                >
                  <FileDown size={16} aria-hidden="true" />
                  {i18n.m.buying.purchaseDetail.downloadTheInvoice}
                </a>
                <a
                  class="small-button"
                  href="/api/purchases/receipts/{activeReceipt.id}"
                  target="_blank"
                  rel="noopener"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  {i18n.m.buying.purchaseDetail.openFullScreen}
                </a>
                <button
                  type="button"
                  class="secondary destructive inline-btn"
                  disabled={busy}
                  onclick={() => onRemoveReceipt(purchase.id, activeReceipt.id)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  {i18n.m.buying.purchaseDetail.removeReceipt}
                </button>
              {/if}
            </div>
          </div>

          {#if activeReceipt && assistant.canAsk && (!isImageReceipt(activeReceipt) || assistant.readsImages)}
            <p class="muted">
              {i18n.m.buying.purchaseDetail.readThisInvoiceReadsTheFile}
            </p>
          {/if}

          {#if receipts.length > 1}
            <div
              class="receipt-tabs"
              role="tablist"
              aria-label={i18n.m.buying.purchaseDetail.savedReceipts}
            >
              {#each receipts as receipt, index (receipt.id)}
                <button
                  type="button"
                  role="tab"
                  class="secondary"
                  aria-selected={activeReceipt?.id === receipt.id}
                  onclick={() => (selectedReceiptId = receipt.id)}
                >
                  {i18n.t(i18n.m.buying.purchaseDetail.receipt, {
                    index: index + 1,
                  })}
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
                  alt={i18n.t(
                    i18n.m.buying.purchaseDetail.savedInvoiceOrReceiptFor,
                    { supplierName: purchase.supplierName },
                  )}
                />
              </div>
            {:else}
              <div class="receipt-pdf-actions">
                <a
                  class="small-button"
                  href="/api/purchases/receipts/{activeReceipt.id}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  {i18n.m.buying.purchaseDetail.openPdf}
                </a>
              </div>
              <iframe
                class="receipt-frame"
                src="/api/purchases/receipts/{activeReceipt.id}"
                title={i18n.t(i18n.m.buying.purchaseDetail.originalInvoiceFor, {
                  supplierName: purchase.supplierName,
                })}
              ></iframe>
            {/if}
          {:else}
            <div class="receipt-empty stack tight">
              <FileText size={28} aria-hidden="true" />
              <p class="muted">
                {i18n.m.buying.purchaseDetail.noInvoiceOrReceiptHasBeen}
              </p>
            </div>
          {/if}
        </section>
      {:else}
        <section
          class="card stack"
          aria-label={i18n.m.buying.purchaseDetail.itemsBought}
        >
          <div class="section-head">
            <h2>
              {i18n.t(i18n.m.buying.purchaseDetail.items, {
                count: purchase.lines.length,
              })}
            </h2>
            <span class="muted">{summary}</span>
          </div>

          <ul class="detail-lines">
            {#each purchase.lines as line (line.id)}
              <li class="detail-line">
                <div class="line-main">
                  <div class="line-title-row">
                    <strong>{line.description}</strong>
                    <span class="kind-pill kind-{line.kind.toLowerCase()}">
                      {purchaseLineKindLabel(line.kind)}
                    </span>
                    {#if line.notForNursery}
                      <span class="kind-pill not-for-nursery">
                        {i18n.m.buying.purchases.notForTheNursery}
                      </span>
                    {/if}
                  </div>
                  <p class="muted line-meta">
                    {line.quantity !== null && line.quantity !== undefined
                      ? i18n.t(i18n.m.buying.purchaseDetail.qtyVat, {
                          quantity: line.quantity,
                          netCost: money(Number(line.netCost)),
                          vat: money(Number(line.vat)),
                        })
                      : i18n.t(i18n.m.buying.purchaseDetail.vat2, {
                          netCost: money(Number(line.netCost)),
                          vat: money(Number(line.vat)),
                        })}
                    <strong class="line-gross">
                      ({money(Number(line.netCost) + Number(line.vat))})
                    </strong>
                  </p>
                </div>
                <div class="line-action">
                  {#if voided}
                    <span class="muted">
                      {i18n.m.buying.purchaseDetail.voided}
                    </span>
                  {:else if line.notForNursery}
                    <button
                      type="button"
                      class="secondary"
                      disabled={lineBusy}
                      onclick={() => setNotForNursery(line.id, false)}
                    >
                      <Undo2 size={16} aria-hidden="true" />
                      {i18n.m.buying.purchaseDetail.countForTheNursery}
                    </button>
                  {:else if line.stockPotSizeId}
                    <div class="line-action-group">
                      <span class="status-pill paid">
                        {line.potsReceived != null
                          ? i18n.t(i18n.m.buying.purchaseDetail.received, {
                              stockPotSizeName: line.stockPotSizeName,
                              potsReceived: line.potsReceived,
                            })
                          : i18n.t(i18n.m.buying.purchaseDetail.linked, {
                              stockPotSizeName: line.stockPotSizeName,
                            })}
                      </span>
                      <button
                        type="button"
                        class="secondary"
                        onclick={() => {
                          potDelivery = true;
                          addingSupply = line.id;
                        }}
                      >
                        <Undo2 size={16} aria-hidden="true" />
                        {i18n.m.buying.purchaseDetail.removePotLink}
                      </button>
                    </div>
                  {:else if line.kind === "Sundries" && line.inConsumables}
                    <span class="status-pill paid">
                      {i18n.m.buying.purchaseDetail.inConsumables}
                    </span>
                  {:else if line.kind === "Sundries"}
                    <div class="line-action-group">
                      <button
                        type="button"
                        class="secondary"
                        onclick={() => {
                          potDelivery = false;
                          addingSupply = line.id;
                        }}
                      >
                        <PackageOpen size={16} aria-hidden="true" />{i18n.m
                          .buying.purchaseDetail.addToConsumables}
                      </button>
                      <button
                        type="button"
                        class="secondary"
                        onclick={() => {
                          potDelivery = true;
                          addingSupply = line.id;
                        }}
                      >
                        <Plus size={16} aria-hidden="true" />
                        {i18n.m.buying.purchaseDetail.addToPotSizes}
                      </button>
                      <button
                        type="button"
                        class="secondary"
                        disabled={lineBusy}
                        onclick={() => setNotForNursery(line.id, true)}
                      >
                        <CircleSlash size={16} aria-hidden="true" />
                        {i18n.m.buying.purchases.notForTheNursery}
                      </button>
                    </div>
                  {:else if line.kind === "Seed" && line.seedStockId}
                    {@const stock = stockByLine.get(line.id)}
                    <div class="line-action-group">
                      {#if stock && (stock.status === "Held" || stock.status === "PartlySown")}
                        <button
                          type="button"
                          class="secondary"
                          onclick={() => onStartBatch(seedStockPrefill(stock))}
                        >
                          <Sprout size={16} aria-hidden="true" />
                          {i18n.m.buying.purchaseDetail.sowFromThis}
                        </button>
                      {/if}
                      {#if onOpenLifecycle && line.seedStockId}
                        <button
                          type="button"
                          class="secondary"
                          onclick={() =>
                            onOpenLifecycle({
                              kind: "seed-stock",
                              id: line.seedStockId!,
                            })}
                        >
                          <GitCommitVertical size={16} aria-hidden="true" />
                          {i18n.m.buying.purchaseDetail.seeHistory}
                        </button>
                      {/if}
                      {#if onOpenSeedStock}
                        <button
                          type="button"
                          class="secondary"
                          onclick={() => onOpenSeedStock(line.seedStockId!)}
                        >
                          <PackageOpen size={16} aria-hidden="true" />
                          {i18n.m.buying.purchaseDetail.seedStore}
                        </button>
                      {/if}
                      {#if !stock || stock.status === "Held"}
                        <button
                          type="button"
                          class="secondary"
                          disabled={lineBusy}
                          onclick={() => setNotForNursery(line.id, true)}
                        >
                          <CircleSlash size={16} aria-hidden="true" />
                          {i18n.m.buying.purchases.notForTheNursery}
                        </button>
                      {/if}
                    </div>
                  {:else if Number(line.batchCount) > 0}
                    <span class="status-pill paid">
                      {i18n.plural(
                        i18n.m.buying.purchaseDetail.batchesStarted,
                        Number(line.batchCount),
                      )}
                    </span>
                  {:else}
                    <div class="line-action-group">
                      {#if line.kind === "Seed"}
                        <button
                          type="button"
                          class="secondary"
                          disabled={seedBusy}
                          onclick={() => convertLegacyLine(line.id)}
                        >
                          <PackageOpen size={16} aria-hidden="true" />
                          {i18n.m.buying.purchaseDetail.addToSeedStore}
                        </button>
                      {/if}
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
                        {i18n.m.buying.purchaseDetail.startABatch}
                      </button>
                      <button
                        type="button"
                        class="secondary"
                        disabled={lineBusy}
                        onclick={() => setNotForNursery(line.id, true)}
                      >
                        <CircleSlash size={16} aria-hidden="true" />
                        {i18n.m.buying.purchases.notForTheNursery}
                      </button>
                    </div>
                  {/if}
                </div>
              </li>
              {#if addingSupply === line.id && !voided && !line.notForNursery}
                {@const StockForm = potDelivery ? PotDelivery : SupplyForm}
                <li>
                  <StockForm
                    {line}
                    onCancel={() => (addingSupply = "")}
                    onSaved={async () => {
                      addingSupply = "";
                      await onPurchaseChanged?.();
                    }}
                  />
                </li>
              {/if}
            {/each}
          </ul>
          {#if lineProblem}
            <p class="problem" role="alert">{lineProblem}</p>
          {/if}
        </section>

        {#if !voided}
          <div class="row">
            <button
              type="button"
              class="small-button"
              disabled={busy}
              aria-expanded={voidOpen}
              onclick={() => {
                voidOpen = !voidOpen;
                voidProblem = "";
              }}
            >
              <Trash2 size={16} aria-hidden="true" />
              {i18n.m.buying.purchaseDetail.voidADuplicate}
            </button>
          </div>
          {#if voidOpen}
            <form class="card stack void-panel" onsubmit={confirmVoid}>
              <h2>{i18n.m.buying.purchaseDetail.voidThisInvoice}</h2>
              <p class="muted">{helpCopy.terms.voidDuplicate}</p>
              <label>
                {i18n.m.buying.purchaseDetail.whyIsItBeingVoided}
                <input
                  bind:value={voidReason}
                  maxlength="500"
                  placeholder={i18n.m.buying.purchaseDetail
                    .forExampleItWasEnteredTwice}
                  required
                />
              </label>
              {#if voidProblem}
                <p class="problem" role="alert">{voidProblem}</p>
              {/if}
              <div class="void-actions">
                <button type="submit" class="danger" disabled={busy}>
                  <Trash2 size={16} aria-hidden="true" />
                  {i18n.m.buying.purchaseDetail.voidThisInvoice}
                </button>
                <button
                  type="button"
                  class="secondary"
                  disabled={busy}
                  onclick={() => {
                    voidOpen = false;
                    voidProblem = "";
                  }}
                >
                  {i18n.m.buying.purchaseDetail.keepIt}
                </button>
              </div>
            </form>
          {/if}
        {/if}
      {/if}
    </div>
  {/key}
</div>

<QuickPlantCreateModal
  open={createPlantSeedId !== null}
  initial={createPlantInitial}
  onCreated={handleSeedPlantCreated}
  onClose={() => (createPlantSeedId = null)}
/>

<style>
  .voided-banner {
    margin: 0;
    padding: 0.7rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .kind-pill.not-for-nursery {
    color: var(--muted);
  }

  .void-panel h2 {
    margin: 0;
    font-size: 1.05rem;
  }

  .void-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .status-pill.voided {
    color: var(--muted);
  }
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
    font-size: min(1.5rem, 10.5vw);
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

  @container page (max-width: 32rem) {
    .detail-total {
      justify-items: start;
      text-align: left;
    }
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
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .detail-header-actions {
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .detail-actions button {
    width: auto;
  }

  .receipt-head-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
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
    background: var(--surface-subtle);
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

  .line-action button,
  .inline-btn {
    width: auto;
  }

  .line-action-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
  }

  .seed-check-card {
    border-color: color-mix(in srgb, var(--primary) 35%, var(--line));
  }

  .shared-place-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: flex-end;
  }

  .seed-check-row {
    display: grid;
    gap: 0.6rem;
    padding: 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .seed-check-fields {
    display: grid;
    gap: 0.6rem;
    align-items: start;
  }

  .seed-plant-picker {
    display: grid;
    gap: 0.45rem;
  }

  .seed-create-plant-btn {
    justify-self: start;
  }

  @media (min-width: 44rem) {
    .seed-check-fields {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .seed-check-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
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

  .receipt-pdf-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .receipt-frame {
    width: 100%;
    height: 38rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .receipt-image-wrap {
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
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
