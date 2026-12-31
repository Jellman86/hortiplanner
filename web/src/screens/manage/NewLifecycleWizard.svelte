<script lang="ts">
  import { seedPlaces } from "../../lib/places";
  import FormFooter from "../FormFooter.svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import FileUp from "@lucide/svelte/icons/file-up";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Plus from "@lucide/svelte/icons/plus";
  import ScanText from "@lucide/svelte/icons/scan-text";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { onDestroy, onMount } from "svelte";
  import { api } from "../../api/client";
  import { assistant } from "../../lib/assistant.svelte";
  import { originCountries } from "../../lib/countries";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
  import { groupedLineWarning } from "../../lib/groupedLineWarning";
  import {
    draftFormLines,
    invoiceTotalsSentence,
    readNotes,
    unsureSentence,
    type ReadNotice,
  } from "../../lib/invoiceDraft";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import {
    purchaseLineKindLabel,
    purchaseLineKinds,
  } from "../../lib/purchaseLines";
  import {
    lineVat,
    pence,
    purchaseRates,
    purchaseTotals,
    remapLineVatRates,
  } from "../../lib/purchaseVat";
  import type { ReadingState } from "../../lib/readingProgress";
  import {
    formatSeedAmount,
    isActiveSeedStock,
    seedStockPrefill,
  } from "../../lib/seedStock";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { onStepChange, stepOf } from "../../lib/steps";
  import { listWords } from "../../lib/familyTree";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import LoadError from "../LoadError.svelte";
  import {
    prepareReceiptFile,
    readInvoice as sendInvoice,
    type ReadEngine,
  } from "../../lib/upload";
  import {
    ratesOn,
    type RateChange,
    type VatRatePair,
  } from "../../lib/vatRates";
  import { money, plantName, type BatchPrefill } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";
  import ReadingProgress from "../ReadingProgress.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import StartBatch from "../work/StartBatch.svelte";

  type OriginMode = "upload" | "existing" | "no-invoice";

  interface DraftLine {
    key: string;
    description: string;
    quantity: string;
    net: string;
    vatRate: number;
    vat: string;
    vatTyped: boolean;
    kind: Schemas["PurchaseLineKind"];
    unsureReason: string | null;
  }

  interface StockMatchDraft {
    stock: Schemas["SeedStockResponse"];
    plantId: string;
    archivedPlantName: string | null;
    locationId: string;
    lot: string;
    seedsPerPacket: string;
    sowBy: string;
    originCountry: string;
    addingPlant: boolean;
    newCommonName: string;
    newVariety: string;
    newBotanical: string;
  }

  let {
    isOwner = false,
    onCancel,
    onComplete,
  }: {
    isOwner?: boolean;
    onCancel: () => void;
    onComplete: (ref: LifecycleRef | null, notice: string) => Promise<void>;
  } = $props();

  const steps = $derived([
    i18n.m.production.newWizard.steps.origin,
    i18n.m.production.newWizard.steps.match,
    i18n.m.production.newWizard.steps.sowOrStore,
    i18n.m.production.newWizard.steps.batchPage,
  ]);

  const canUsePurchases = $derived(isOwner && isOn("Purchases"));

  let step = $state<1 | 2 | 3>(1);
  const wizardHistory = createWizardHistory<1 | 2 | 3>({
    stepKey: "lifecycleStep",
    trailKey: "lifecycleTrail",
    initialStep: 1,
  });

  function pushWizardStep(next: 1 | 2 | 3) {
    step = next;
    wizardHistory.push(next);
  }

  function jumpToWizardStep(target: 1 | 2 | 3) {
    const mode = wizardHistory.jumpTo(target, step);
    if (mode !== "history") {
      step = target;
    }
  }
  // svelte-ignore state_referenced_locally
  let originMode = $state<OriginMode>(
    isOwner && isOn("Purchases") ? "upload" : "no-invoice",
  );
  let problem = $state("");
  let notice = $state("");
  let busy = $state(false);
  let headingEl = $state<HTMLHeadingElement | null>(null);

  $effect(() => {
    if (!canUsePurchases && originMode !== "no-invoice") {
      originMode = "no-invoice";
    }
  });

  // Stable request IDs prevent duplicate records on network retry or accidental double-submit.
  const purchaseRequestId = crypto.randomUUID();
  const seedStockRequestId = crypto.randomUUID();
  let createdPurchaseId = $state<string | null>(null);
  let createdNoInvoiceStockId = $state<string | null>(null);
  const canReturnToStep1 = $derived(
    createdPurchaseId === null && createdNoInvoiceStockId === null,
  );

  // Reference lists & VAT rates
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let locations = $state<Schemas["LocationResponse"][]>([]);
  let existingPurchases = $state<Schemas["PurchaseResponse"][]>([]);
  let existingQuery = $state("");

  const today = () => isoDay(new Date());
  let fallbackRates = $state<VatRatePair>({ standard: 20, reduced: 5 });
  let rateChanges = $state<RateChange[]>([]);
  let draftRates = $state<VatRatePair | null>(null);
  let ratesKnown = $state<boolean | null>(null);

  // Step 1: Upload / manual invoice state
  let pendingFile = $state<File | null>(null);
  let reading = $state(false);
  let readingState = $state<ReadingState | null>(null);
  let readAbort: AbortController | null = null;
  let readToken = 0;
  let showInvoiceForm = $state(false);

  let supplierId = $state("");
  let newSupplierName = $state("");
  const initialDay = today();
  let purchasedOn = $state(initialDay);
  let lastPurchasedOn = initialDay;
  let skipNextDateRemap = false;
  let reference = $state("");
  let draftLines = $state<DraftLine[]>([makeEmptyLine("Seed", 0)]);
  let readOutcome = $state<ReadNotice | null>(null);
  let invoiceTotals = $state<Schemas["InvoiceTotals"] | null>(null);
  let savedPurchaseId = $state<string | null>(null);
  let savedPlantPrefills = $state<BatchPrefill[]>([]);
  let selectedPlantIndex = $state(0);

  // Step 1: No-invoice seed stock quick form
  let noInvoiceKind = $state<"seed" | "batch">("seed");
  let quickDesc = $state("");
  let quickUnit = $state<Schemas["SeedStockUnit"]>("Packets");
  let quickAmount = $state("1");
  let quickPlantId = $state("");
  let quickLot = $state("");
  let quickOrigin = $state("GB");

  // Step 2: Match plants & seed store state
  let stockDrafts = $state<StockMatchDraft[]>([]);

  // Step 3: Sow now state
  let sowingTarget = $state<BatchPrefill | null>(null);
  /** Whether this part of the wizard already ends with its own way out, so it isn't offered twice. */
  const stepHasItsOwnWayOut = $derived(
    step === 1
      ? createdPurchaseId !== null ||
          (originMode === "upload" && canUsePurchases && showInvoiceForm) ||
          (originMode === "no-invoice" && noInvoiceKind === "seed")
      : step === 2 || sowingTarget !== null,
  );
  let sowingLifecycleRef = $state<LifecycleRef | null>(null);
  let selectedStockIndex = $state(0);

  const canReadWithAi = $derived(assistant.canAsk);
  const formRates = $derived(
    draftRates ?? ratesOn(rateChanges, purchasedOn, fallbackRates),
  );
  const lineVats = $derived(
    ratesKnown === false
      ? draftLines.map((line) => line.vat)
      : lineVat(draftLines),
  );
  const vatPreview = $derived(
    purchaseTotals(
      draftLines.map((line, index) => ({
        net: line.net,
        vatRate: line.vatRate,
        vat: lineVats[index],
        vatTyped: true,
      })),
    ),
  );
  const vatTotalPreview = $derived(
    vatPreview.vat.reduce((sum, item) => sum + item.vat, 0),
  );
  const totalsCheckSentence = $derived(
    invoiceTotalsSentence(invoiceTotals, vatPreview.total, vatTotalPreview),
  );
  const selectedStockDraft = $derived(
    stockDrafts[selectedStockIndex] ?? stockDrafts[0] ?? null,
  );
  const selectedStockCanSow = $derived(
    selectedStockDraft !== null &&
      isActiveSeedStock(selectedStockDraft.stock) &&
      Number(selectedStockDraft.stock.remainingAmount) > 0,
  );

  // Remap untyped VAT rates when the invoice date changes manually.
  $effect(() => {
    const current = purchasedOn;
    if (current === lastPurchasedOn) return;
    const prevDate = lastPurchasedOn;
    lastPurchasedOn = current;
    if (skipNextDateRemap) {
      skipNextDateRemap = false;
      return;
    }
    const previousRates =
      draftRates ?? ratesOn(rateChanges, prevDate, fallbackRates);
    draftRates = null;
    const nextRates = ratesOn(rateChanges, current, fallbackRates);
    if (ratesKnown !== false) {
      draftLines = remapLineVatRates(draftLines, previousRates, nextRates);
    }
  });

  const filteredExisting = $derived.by(() => {
    const q = existingQuery.trim().toLowerCase();
    const active = existingPurchases.filter((p) => !p.voided);
    if (!q) return active.slice(0, 12);
    return active
      .filter((p) =>
        [
          p.supplierName,
          p.reference,
          p.purchasedOn,
          ...p.lines.map((l) => l.description),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 12);
  });

  function makeEmptyLine(
    kind: Schemas["PurchaseLineKind"] = "Seed",
    vatRate = 0,
  ): DraftLine {
    return {
      key: crypto.randomUUID(),
      description: "",
      quantity: "1",
      net: "",
      vatRate,
      vat: "",
      vatTyped: false,
      kind,
      unsureReason: null,
    };
  }

  function cancelRead() {
    readToken += 1;
    const controller = readAbort;
    readAbort = null;
    reading = false;
    readingState = null;
    controller?.abort();
  }

  let lookupsFailed = $state<
    Array<"suppliers" | "plants" | "places" | "supplierInvoices">
  >([]);

  async function loadVatRates() {
    if (!canUsePurchases) return;
    try {
      const { data, response } = await api.GET("/api/settings/vat-rates");
      if (!response.ok || !data) {
        ratesKnown = false;
        return;
      }
      const previousRates = formRates;
      fallbackRates = {
        standard: Number(data.standard),
        reduced: Number(data.reduced),
      };
      rateChanges = data.changes ?? [];
      ratesKnown = true;
      const untouched = draftLines.every((line) => line.net.trim() === "");
      if (untouched) {
        draftLines = remapLineVatRates(draftLines, previousRates, formRates);
      }
    } catch {
      ratesKnown = false;
    }
  }

  async function loadInitialLookups() {
    const [supRes, plantRes, locRes, purRes] = await Promise.all([
      api.GET("/api/suppliers").catch(() => null),
      api.GET("/api/plants").catch(() => null),
      api.GET("/api/locations").catch(() => null),
      canUsePurchases
        ? api.GET("/api/purchases").catch(() => null)
        : Promise.resolve({
            data: [] as Schemas["PurchaseResponse"][],
            response: { ok: true },
          }),
      loadVatRates(),
    ]);
    const missing: Array<
      "suppliers" | "plants" | "places" | "supplierInvoices"
    > = [];
    if (supRes?.response.ok && supRes.data) {
      suppliers = supRes.data.filter((s) => !s.archived);
    } else {
      missing.push("suppliers");
    }
    if (plantRes?.response.ok && plantRes.data) {
      plants = plantRes.data.filter((p) => !p.archived);
    } else {
      missing.push("plants");
    }
    if (locRes?.response.ok && locRes.data) {
      locations = locRes.data.filter((l) => !l.archived);
    } else {
      missing.push("places");
    }
    if (canUsePurchases) {
      if (purRes?.response.ok && purRes.data) {
        existingPurchases = purRes.data;
      } else {
        missing.push("supplierInvoices");
      }
    }
    lookupsFailed = missing;
  }

  onMount(() => {
    headingEl?.focus();
    void loadInitialLookups();
  });

  onMount(() =>
    onStepChange(() => {
      if (stepOf<string>("lifecycleView") !== "wizard") return;
      const kept = wizardHistory.readStep(1);
      if (kept === 1 && canReturnToStep1) {
        step = 1;
        sowingTarget = null;
        problem = "";
      } else if (kept === 2 && stockDrafts.length > 0) {
        step = 2;
        sowingTarget = null;
        problem = "";
      } else if (kept === 3) {
        step = 3;
      }
    }),
  );

  onDestroy(() => {
    cancelRead();
  });

  async function handleFileChosen(event: Event, engine: ReadEngine) {
    const input = event.currentTarget as HTMLInputElement;
    const raw = input.files?.[0];
    input.value = "";
    if (!raw) return;

    cancelRead();
    const token = readToken;
    const stale = () => token !== readToken;
    const controller = new AbortController();
    readAbort = controller;

    problem = "";
    notice = "";
    reading = true;
    readingState = { stage: "Sending", percent: null };

    try {
      const prepared = await prepareReceiptFile(raw);
      if (stale() || controller.signal.aborted) return;

      const result = await sendInvoice(
        prepared,
        (state) => {
          if (!stale()) readingState = state;
        },
        controller.signal,
        engine,
      );
      if (stale() || controller.signal.aborted) return;

      if (result.kind === "cancelled") return;
      if (result.kind === "failed") {
        if (!showInvoiceForm) {
          pendingFile = prepared;
          showInvoiceForm = true;
          problem =
            result.reason || i18n.m.production.newWizard.readFailedInitial;
        } else {
          problem =
            result.reason || i18n.m.production.newWizard.readFailedReplacement;
        }
        return;
      }

      const draft = result.draft;
      pendingFile = prepared;
      const nextDate = draft.date ?? today();
      const nextDraftRates =
        draft.vatRates != null
          ? {
              standard: Number(draft.vatRates.standard),
              reduced: Number(draft.vatRates.reduced),
            }
          : null;
      const effectiveRates =
        nextDraftRates ?? ratesOn(rateChanges, nextDate, fallbackRates);
      const readRates = {
        standard: effectiveRates.standard,
        reduced: effectiveRates.reduced,
        known: ratesKnown !== false,
      };

      // Reset every invoice field from the new draft so nothing leaks from an earlier invoice.
      if (nextDate !== purchasedOn) {
        skipNextDateRemap = true;
        purchasedOn = nextDate;
      }
      draftRates = nextDraftRates;
      reference = draft.reference ?? "";

      const matchedSupplier = draft.supplierId
        ? suppliers.find((s) => s.id === draft.supplierId)
        : undefined;
      if (matchedSupplier) {
        supplierId = matchedSupplier.id;
        newSupplierName = "";
      } else {
        supplierId = "";
        newSupplierName = draft.supplierName ?? "";
      }

      const mapped = draftFormLines(draft, readRates);
      draftLines =
        mapped.length > 0
          ? mapped.map((line) => ({
              key: crypto.randomUUID(),
              description: line.description,
              quantity: line.quantity,
              net: line.net,
              vatRate: line.vatRate,
              vat: line.vat,
              vatTyped: line.vatTyped,
              kind: line.kind,
              unsureReason: line.unsureReason,
            }))
          : [makeEmptyLine("Seed", 0)];
      invoiceTotals = draft.totals ?? null;
      readOutcome = readNotes(
        draft,
        readRates,
        matchedSupplier ? matchedSupplier.name : null,
      );
      showInvoiceForm = true;
      notice =
        readOutcome.tone === "done" && readOutcome.details.length === 0
          ? readOutcome.summary
          : "";
    } catch {
      if (stale() || controller.signal.aborted) return;
      if (!showInvoiceForm) {
        showInvoiceForm = true;
        problem = i18n.m.production.newWizard.readFailedExceptionInitial;
      } else {
        problem = i18n.m.production.newWizard.readFailedReplacement;
      }
    } finally {
      if (!stale()) {
        reading = false;
        readingState = null;
        readAbort = null;
      }
    }
  }

  function addDraftLine() {
    draftLines = [...draftLines, makeEmptyLine("Seed", 0)];
  }

  function removeDraftLine(key: string) {
    if (draftLines.length <= 1) return;
    draftLines = draftLines.filter((l) => l.key !== key);
  }

  function buildStockDrafts(
    stocks: Schemas["SeedStockResponse"][],
  ): StockMatchDraft[] {
    return stocks.map((stock) => {
      const hasPlant = !!stock.plantId;
      const plantIsActive =
        hasPlant && plants.some((p) => p.id === stock.plantId);
      return {
        stock,
        plantId: stock.plantId ?? "",
        archivedPlantName:
          hasPlant && !plantIsActive
            ? (stock.plantName ?? i18n.m.production.newWizard.archivedPlant)
            : null,
        locationId: stock.locationId ?? "",
        lot: stock.sourceReference ?? "",
        seedsPerPacket:
          stock.seedsPerPacket != null ? String(stock.seedsPerPacket) : "",
        sowBy: stock.sowBy ?? "",
        originCountry: stock.originCountry || "GB",
        addingPlant: false,
        newCommonName: "",
        newVariety: "",
        newBotanical: "",
      };
    });
  }

  async function retryLoadCreatedPurchase() {
    if (!createdPurchaseId || busy) return;
    problem = "";
    busy = true;
    try {
      await attempt(
        () => loadPurchaseIntoStep2(createdPurchaseId!, supplierId),
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveInvoiceAndAdvance(event: SubmitEvent) {
    event.preventDefault();
    if (reading || busy) return;
    if (createdPurchaseId) {
      await retryLoadCreatedPurchase();
      return;
    }
    problem = "";
    notice = "";

    const indexedLines = draftLines
      .map((line, index) => ({ line, vatText: lineVats[index] ?? "" }))
      .filter(({ line }) => line.description.trim() !== "");

    const w = i18n.m.production.newWizard;
    if (indexedLines.length === 0) {
      problem = w.needOneLineError;
      return;
    }

    const payloadLines: {
      description: string;
      quantity: number | null;
      netCost: number;
      vat: number;
      kind: Schemas["PurchaseLineKind"];
      notForNursery: boolean;
    }[] = [];

    for (const { line, vatText } of indexedLines) {
      const rawQty = line.quantity.trim();
      let qty: number | null = null;
      if (rawQty !== "") {
        const parsedQty = Number(rawQty);
        if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
          problem = i18n.t(w.invalidQuantityError, {
            description: line.description.trim(),
          });
          return;
        }
        qty = parsedQty;
      }

      const rawNet = line.net.trim();
      const netInPence = rawNet === "" ? 0 : pence(rawNet);
      if (netInPence === null || netInPence < 0) {
        problem = i18n.t(w.invalidNetError, {
          description: line.description.trim(),
        });
        return;
      }

      const rawVat = vatText.trim();
      const vatInPence = rawVat === "" ? 0 : pence(rawVat);
      if (vatInPence === null || vatInPence < 0) {
        problem = i18n.t(w.invalidVatError, {
          description: line.description.trim(),
        });
        return;
      }

      payloadLines.push({
        description: line.description.trim(),
        quantity: qty,
        netCost: netInPence / 100,
        vat: vatInPence / 100,
        kind: line.kind,
        notForNursery: false,
      });
    }

    busy = true;
    try {
      await attempt(
        async () => {
          let resolvedSupplierId = supplierId;
          if (!resolvedSupplierId) {
            const name = newSupplierName.trim();
            if (!name) {
              problem = w.needSupplierError;
              return;
            }
            const createdSup = await api.POST("/api/suppliers", {
              body: {
                name,
                contactName: null,
                phone: null,
                email: null,
                address: null,
                accountReference: null,
                supplies: payloadLines.some((l) => l.kind === "Seed")
                  ? "Seeds"
                  : "Plants",
                typicalLeadTimeDays: null,
                passportRegistrationNumber: null,
                notes: null,
              },
            });
            if (!createdSup.response.ok || !createdSup.data?.id) {
              problem = w.supplierAddFailed;
              return;
            }
            resolvedSupplierId = createdSup.data.id;
            supplierId = resolvedSupplierId;
            const supRefresh = await api.GET("/api/suppliers");
            if (supRefresh.response.ok && supRefresh.data) {
              suppliers = supRefresh.data.filter((s) => !s.archived);
            } else {
              lookupsFailed = [
                ...new Set([...lookupsFailed, "suppliers" as const]),
              ];
            }
          }

          const created = await api.POST("/api/purchases", {
            body: {
              id: purchaseRequestId,
              supplierId: resolvedSupplierId,
              purchasedOn,
              reference: optional(reference),
              notes: null,
              lines: payloadLines,
            },
          });
          if (!created.response.ok || !created.data?.id) {
            problem = w.invoiceSaveFailed;
            return;
          }

          const purchaseId = created.data.id;
          savedPurchaseId = purchaseId;
          createdPurchaseId = purchaseId;

          let receiptWarning = "";
          if (pendingFile) {
            try {
              const upload = await fetch(
                `/api/purchases/${purchaseId}/receipts`,
                {
                  method: "POST",
                  body: pendingFile,
                },
              );
              if (!upload.ok) {
                receiptWarning = w.receiptAttachFailed;
              }
            } catch {
              receiptWarning = w.receiptAttachFailed;
            }
          }

          await loadPurchaseIntoStep2(
            purchaseId,
            resolvedSupplierId,
            receiptWarning,
          );
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function pickExistingPurchase(purchase: Schemas["PurchaseResponse"]) {
    busy = true;
    problem = "";
    notice = "";
    try {
      await attempt(
        async () => {
          savedPurchaseId = purchase.id;
          await loadPurchaseIntoStep2(purchase.id, purchase.supplierId);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function loadPurchaseIntoStep2(
    purchaseId: string,
    supId: string,
    receiptWarning = "",
  ) {
    const w = i18n.m.production.newWizard;
    const [stocksRes, purchaseRes] = await Promise.all([
      api.GET("/api/seed-stock", { params: { query: { purchaseId } } }),
      api.GET("/api/purchases/{id}", { params: { path: { id: purchaseId } } }),
    ]);
    if (
      !stocksRes.response.ok ||
      !purchaseRes.response.ok ||
      !purchaseRes.data
    ) {
      problem = receiptWarning
        ? i18n.t(w.loadStep2AfterReceiptWarn, { warning: receiptWarning })
        : w.loadStep2Failed;
      return;
    }

    const stocks = stocksRes.data ?? [];
    const purchase = purchaseRes.data;
    const allPlantLines = (purchase.lines ?? []).filter(
      (l) => l.kind === "Plants",
    );
    const unstartedPlantLines = allPlantLines.filter(
      (l) => Number(l.batchCount ?? 0) === 0,
    );
    savedPlantPrefills = unstartedPlantLines.map((line) => ({
      supplierId: supId,
      purchaseLineId: line.id,
      quantity: Math.max(0, Math.round(Number(line.quantity ?? 0))),
      description: line.description,
      receivedOn: purchase?.purchasedOn,
      source: "BoughtIn",
      sourceReference: purchase?.reference ?? undefined,
    }));
    selectedPlantIndex = 0;

    if (receiptWarning) {
      problem = receiptWarning;
    }

    if (stocks.length > 0) {
      stockDrafts = buildStockDrafts(stocks);
      selectedStockIndex = 0;
      pushWizardStep(2);
      return;
    }

    if (savedPlantPrefills.length === 1) {
      stockDrafts = [];
      sowingTarget = savedPlantPrefills[0];
      sowingLifecycleRef = null;
      pushWizardStep(3);
      return;
    }

    if (savedPlantPrefills.length > 1) {
      stockDrafts = [];
      sowingTarget = null;
      sowingLifecycleRef = null;
      pushWizardStep(3);
      return;
    }

    if (allPlantLines.length > 0) {
      problem = receiptWarning || w.allPlantLinesStarted;
      return;
    }

    const doneMessage = receiptWarning
      ? i18n.t(w.invoiceSavedNoLinesAfterWarn, { warning: receiptWarning })
      : w.invoiceSavedNoLines;
    await onComplete(null, doneMessage);
  }

  async function createNoInvoiceSeedStock(event: SubmitEvent) {
    event.preventDefault();
    problem = "";
    const w = i18n.m.production.newWizard;

    // If this wizard already created the seed stock lot, reopen Step 2 without duplicating it.
    if (createdNoInvoiceStockId) {
      busy = true;
      try {
        await attempt(
          async () => {
            const detailRes = await api.GET("/api/seed-stock/{id}", {
              params: { path: { id: createdNoInvoiceStockId! } },
            });
            if (detailRes.response.ok && detailRes.data?.item) {
              stockDrafts = buildStockDrafts([detailRes.data.item]);
              selectedStockIndex = 0;
              pushWizardStep(2);
            } else {
              problem = w.seedReloadFailed;
            }
          },
          (msg) => (problem = msg),
        );
      } finally {
        busy = false;
      }
      return;
    }

    const amount = Number.parseFloat(quickAmount.trim());
    if (!quickDesc.trim()) {
      problem = w.describeSeedError;
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      problem = w.positiveAmountError;
      return;
    }

    busy = true;
    try {
      await attempt(
        async () => {
          const created = await api.POST("/api/seed-stock", {
            body: {
              id: seedStockRequestId,
              description: quickDesc.trim(),
              unit: quickUnit,
              initialAmount: amount,
              plantId: optional(quickPlantId),
              supplierId: null,
              locationId: null,
              seedsPerPacket: null,
              packetSays: null,
              sourceReference: optional(quickLot),
              sowBy: null,
              originCountry: quickOrigin || "GB",
              supplierDocumentRef: null,
              notes: null,
              ownSavedSeed: false,
            },
          });
          if (!created.response.ok || !created.data?.id) {
            problem = w.seedSaveFailed;
            return;
          }
          createdNoInvoiceStockId = created.data.id;
          const detailRes = await api.GET("/api/seed-stock/{id}", {
            params: { path: { id: created.data.id } },
          });
          if (detailRes.response.ok && detailRes.data?.item) {
            stockDrafts = buildStockDrafts([detailRes.data.item]);
            selectedStockIndex = 0;
            pushWizardStep(2);
          } else {
            await onComplete(
              { kind: "seed-stock", id: created.data.id },
              w.seedAddedNotice,
            );
          }
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  function startNoInvoiceBatch(source: Schemas["BatchSource"]) {
    problem = "";
    stockDrafts = [];
    savedPlantPrefills = [];
    sowingTarget = {
      supplierId: "",
      quantity: 0,
      description: "",
      source,
    };
    sowingLifecycleRef = null;
    pushWizardStep(3);
  }

  async function createInlinePlant(index: number) {
    const w = i18n.m.production.newWizard;
    const draft = stockDrafts[index];
    if (!draft.newCommonName.trim()) {
      problem = w.commonNameRequired;
      return;
    }
    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const res = await api.POST("/api/plants", {
            body: {
              commonName: draft.newCommonName.trim(),
              variety: optional(draft.newVariety),
              botanicalName: optional(draft.newBotanical),
              category: null,
              position: null,
              watering: null,
              hardiness: null,
              xylellaHost: null,
              protectedVariety: false,
              prices: null,
            },
          });
          if (!res.response.ok || !res.data?.id) {
            problem = w.plantAddFailed;
            return;
          }
          const refreshed = await api.GET("/api/plants");
          if (refreshed.response.ok && refreshed.data) {
            plants = refreshed.data.filter((p) => !p.archived);
          } else {
            lookupsFailed = [...new Set([...lookupsFailed, "plants" as const])];
          }
          draft.plantId = res.data.id;
          draft.addingPlant = false;
          draft.newCommonName = "";
          draft.newVariety = "";
          draft.newBotanical = "";
          notice = w.plantAddedAndMatched;
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveMatchesAndAdvance(event: SubmitEvent) {
    event.preventDefault();
    const w = i18n.m.production.newWizard;
    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          for (const draft of stockDrafts) {
            const s = draft.stock;
            const parsedPerPkt = draft.seedsPerPacket.trim()
              ? Number.parseInt(draft.seedsPerPacket.trim(), 10)
              : null;
            const res = await api.PUT("/api/seed-stock/{id}", {
              params: { path: { id: s.id } },
              body: {
                description: s.description,
                unit: s.unit,
                initialAmount: s.initialAmount,
                plantId: optional(draft.plantId),
                supplierId: s.supplierId ?? null,
                locationId: optional(draft.locationId),
                seedsPerPacket:
                  parsedPerPkt !== null &&
                  Number.isFinite(parsedPerPkt) &&
                  parsedPerPkt > 0
                    ? parsedPerPkt
                    : null,
                packetSays: s.packetSays ?? null,
                sourceReference: optional(draft.lot),
                sowBy: optional(draft.sowBy),
                originCountry: draft.originCountry || "GB",
                supplierDocumentRef: s.supplierDocumentRef ?? null,
                notes: s.notes ?? null,
                ownSavedSeed: s.ownSavedSeed ?? false,
                parentBatchId: s.parentBatchId ?? null,
              },
            });
            if (!res.response.ok) {
              problem = i18n.t(w.saveMatchFailed, {
                description: s.description,
              });
              return;
            }
            const updated = await api.GET("/api/seed-stock/{id}", {
              params: { path: { id: s.id } },
            });
            if (updated.response.ok && updated.data?.item) {
              draft.stock = updated.data.item;
            } else {
              problem = w.refreshMatchFailed;
              return;
            }
          }
          sowingTarget = null;
          pushWizardStep(3);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  function startSowingSelectedStock() {
    const draft = stockDrafts[selectedStockIndex] ?? stockDrafts[0];
    if (
      !draft ||
      !isActiveSeedStock(draft.stock) ||
      Number(draft.stock.remainingAmount) <= 0
    ) {
      return;
    }
    sowingLifecycleRef = { kind: "seed-stock", id: draft.stock.id };
    sowingTarget = seedStockPrefill(draft.stock);
  }

  function startSelectedPlantLine() {
    const target =
      savedPlantPrefills[selectedPlantIndex] ?? savedPlantPrefills[0];
    if (!target) return;
    sowingLifecycleRef = null;
    sowingTarget = target;
  }

  async function finishInSeedStore() {
    const target = stockDrafts[selectedStockIndex] ?? stockDrafts[0];
    const ref: LifecycleRef | null = target
      ? { kind: "seed-stock", id: target.stock.id }
      : null;
    await onComplete(
      ref,
      i18n.plural(
        i18n.m.production.newWizard.savedMultipleSeedPackets,
        Math.max(1, stockDrafts.length),
      ),
    );
  }

  async function handleStartBatchDone(message: string, batchId?: string) {
    const ref: LifecycleRef | null =
      sowingLifecycleRef ?? (batchId ? { kind: "batch", id: batchId } : null);
    await onComplete(ref, message);
  }
</script>

<section
  class="card stack new-lifecycle-wizard"
  aria-label={canUsePurchases
    ? i18n.m.production.lifecycles.addInvoiceOrSeed
    : i18n.m.production.lifecycles.addSeedOrBatch}
>
  <div class="wizard-intro">
    <h1 tabindex="-1" bind:this={headingEl}>
      {canUsePurchases
        ? i18n.m.production.lifecycles.addInvoiceOrSeed
        : i18n.m.production.lifecycles.addSeedOrBatch}
    </h1>
    <p class="muted">
      {#if canUsePurchases}
        {i18n.m.production.newWizard.introOwner}
      {:else}
        {i18n.m.production.newWizard.introStaff}
      {/if}
    </p>
  </div>

  <WizardSteps
    {steps}
    current={step}
    label={canUsePurchases
      ? i18n.m.production.newWizard.stepsLabelOwner
      : i18n.m.production.newWizard.stepsLabelStaff}
    {busy}
    canVisit={(n) => n < step && !sowingTarget && (n > 1 || canReturnToStep1)}
    onSelect={(n) => {
      if (n === 1 && canReturnToStep1) {
        jumpToWizardStep(1);
      }
      if (n === 2 && stockDrafts.length > 0) {
        jumpToWizardStep(2);
      }
    }}
  />

  {#if notice}
    <p class="status-banner" role="status">
      <Check size={16} aria-hidden="true" />
      <span>{notice}</span>
    </p>
  {/if}
  {#if lookupsFailed.length > 0}
    {@const missingText = listWords(
      lookupsFailed.map((key) => i18n.m.production.newWizard.lookups[key]),
    )}
    <LoadError
      message={i18n.plural(
        i18n.m.production.newWizard.lookups.loadFailed,
        lookupsFailed.length,
        { missing: `${missingText[0].toUpperCase()}${missingText.slice(1)}` },
      )}
      onRetry={() => void loadInitialLookups()}
    />
  {/if}
  {#if problem}
    <p class="error-banner" role="alert">{problem}</p>
  {/if}

  {#if step === 1}
    {#if createdPurchaseId}
      <div class="card stack saved-retry-card">
        <strong>{i18n.m.production.newWizard.invoiceSavedHeading}</strong>
        <p class="muted">
          {i18n.m.production.newWizard.invoiceSavedRetryBody}
        </p>
        <div class="row">
          <button
            type="button"
            disabled={busy}
            onclick={() => void retryLoadCreatedPurchase()}
          >
            {i18n.m.production.newWizard.retryLoadingStep2}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={onCancel}
          >
            {i18n.m.production.newWizard.backToProduction}
          </button>
        </div>
      </div>
    {:else}
      <!-- Staff have one way to start, so there is nothing to choose between. -->
      {#if canUsePurchases}
        <div
          class="origin-options"
          role="group"
          aria-label={i18n.m.production.newWizard.chooseHowToStartLabel}
        >
          <button
            type="button"
            class="secondary origin-option"
            aria-pressed={originMode === "upload"}
            onclick={() => (originMode = "upload")}
          >
            <FileUp size={18} aria-hidden="true" />
            <strong>{i18n.m.production.newWizard.uploadOptionTitle}</strong>
            <span class="muted">
              {i18n.m.production.newWizard.uploadOptionBody}
            </span>
          </button>
          <button
            type="button"
            class="secondary origin-option"
            aria-pressed={originMode === "existing"}
            onclick={() => (originMode = "existing")}
          >
            <PackageOpen size={18} aria-hidden="true" />
            <strong>{i18n.m.production.newWizard.existingOptionTitle}</strong>
            <span class="muted">
              {i18n.m.production.newWizard.existingOptionBody}
            </span>
          </button>
          <button
            type="button"
            class="secondary origin-option"
            aria-pressed={originMode === "no-invoice"}
            onclick={() => (originMode = "no-invoice")}
          >
            <Sprout size={18} aria-hidden="true" />
            <strong>{i18n.m.production.newWizard.noInvoiceOptionTitle}</strong>
            <span class="muted">
              {i18n.m.production.newWizard.noInvoiceOptionBody}
            </span>
          </button>
        </div>
      {/if}

      {#if originMode === "upload" && canUsePurchases}
        <div class="upload-dropzone stack">
          <div>
            <strong>{i18n.m.production.newWizard.uploadDropzoneTitle}</strong>
            <p class="muted">
              {i18n.m.production.newWizard.uploadDropzoneBody}
              {#if canReadWithAi}
                {i18n.m.production.newWizard.uploadDropzoneAiNote}
              {/if}
            </p>
          </div>
          <div class="row upload-actions">
            {#if canReadWithAi}
              <label class="button-like" class:primary-like={!showInvoiceForm}>
                <Sparkles size={16} aria-hidden="true" />
                <span>{i18n.m.production.newWizard.readWithAi}</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  class="visually-hidden"
                  disabled={reading || busy}
                  onchange={(e) => void handleFileChosen(e, "ai")}
                />
              </label>
            {/if}
            <label
              class="button-like"
              class:primary-like={!canReadWithAi && !showInvoiceForm}
            >
              <ScanText size={16} aria-hidden="true" />
              <span>
                {canReadWithAi
                  ? i18n.m.production.newWizard.readOnServer
                  : i18n.m.production.newWizard.uploadAndRead}
              </span>
              <input
                type="file"
                accept="application/pdf,image/*"
                class="visually-hidden"
                disabled={reading || busy}
                onchange={(e) => void handleFileChosen(e, "local")}
              />
            </label>
            <button
              type="button"
              class="secondary compact-btn"
              onclick={() => (showInvoiceForm = true)}
            >
              {i18n.m.production.newWizard.typeYourself}
            </button>
          </div>

          {#if reading && readingState}
            <ReadingProgress
              stage={readingState.stage}
              percent={readingState.percent}
              page={readingState.page}
              pages={readingState.pages}
              onCancel={cancelRead}
            />
          {/if}
        </div>

        {#if showInvoiceForm}
          {#if readOutcome && (readOutcome.toCheck.length > 0 || readOutcome.details.length > 0 || readOutcome.tone === "caution")}
            <div
              class="card stack"
              class:read-caution={readOutcome.toCheck.length > 0 ||
                readOutcome.tone === "caution"}
              class:read-details={readOutcome.toCheck.length === 0 &&
                readOutcome.tone !== "caution"}
              role="status"
            >
              <strong>{readOutcome.summary}</strong>
              {#if readOutcome.toCheck.length > 0}
                <ul class="read-check-list">
                  {#each readOutcome.toCheck as item (item)}
                    <li>{item}</li>
                  {/each}
                </ul>
              {/if}
              {#if readOutcome.details.length > 0}
                <ul class="read-check-list muted">
                  {#each readOutcome.details as item (item)}
                    <li>{item}</li>
                  {/each}
                </ul>
              {/if}
            </div>
          {/if}

          <form class="stack wizard-form" onsubmit={saveInvoiceAndAdvance}>
            <div class="wizard-field-grid">
              <label>
                {i18n.m.production.lifecycles.supplierHeading}
                <select bind:value={supplierId}>
                  <option value="">
                    {i18n.m.production.newWizard.newSupplierOption}
                  </option>
                  {#each suppliers as sup (sup.id)}
                    <option value={sup.id}>{sup.name}</option>
                  {/each}
                </select>
              </label>
              {#if !supplierId}
                <label>
                  {i18n.m.production.newWizard.newSupplierNameLabel}
                  <input
                    type="text"
                    bind:value={newSupplierName}
                    placeholder={i18n.m.production.newWizard
                      .newSupplierPlaceholder}
                    required
                  />
                </label>
              {/if}
              <div>
                <DayPicker
                  bind:value={purchasedOn}
                  label={i18n.m.production.newWizard.invoiceDateLabel}
                />
              </div>
              <label>
                {i18n.m.production.newWizard.invoiceReferenceLabel}
                <input
                  type="text"
                  bind:value={reference}
                  placeholder={i18n.m.production.newWizard
                    .invoiceReferencePlaceholder}
                />
              </label>
            </div>

            <div class="stack">
              <div class="row wizard-top">
                <strong>
                  {i18n.m.production.newWizard.invoiceLinesHeading}
                </strong>
                <button
                  type="button"
                  class="secondary compact-btn"
                  onclick={addDraftLine}
                >
                  <Plus size={14} aria-hidden="true" />
                  {i18n.m.production.newWizard.addLine}
                </button>
              </div>
              {#each draftLines as line, index (line.key)}
                {@const groupedWarning = groupedLineWarning(
                  line.description,
                  line.kind,
                )}
                <div class="card wizard-line-card">
                  <div class="wizard-line-grid">
                    <label class="span-wide">
                      {i18n.m.production.timeline.descriptionLabel}
                      <input
                        type="text"
                        bind:value={line.description}
                        placeholder={i18n.m.production.newWizard
                          .lineDescriptionPlaceholder}
                        required
                      />
                    </label>
                    <label>
                      {i18n.m.production.newWizard.kindLabel}
                      <select bind:value={line.kind}>
                        {#each purchaseLineKinds as kind (kind)}
                          <option value={kind}>
                            {purchaseLineKindLabel(kind)}
                          </option>
                        {/each}
                      </select>
                    </label>
                    <label>
                      {i18n.m.production.newWizard.qtyLabel}
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={line.quantity}
                      />
                    </label>
                    <label>
                      {i18n.m.production.newWizard.netPoundsLabel}
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={line.net}
                        placeholder="0.00"
                      />
                    </label>
                    {#if ratesKnown !== false}
                      <label>
                        {i18n.m.production.timeline.vatRateLabel}
                        <select
                          value={line.vatRate}
                          onchange={(event) => {
                            line.vatRate = Number(event.currentTarget.value);
                            line.vatTyped = false;
                          }}
                        >
                          {#each purchaseRates(formRates.standard, formRates.reduced, line.vatRate) as rate (rate)}
                            <option value={rate}>{rate}%</option>
                          {/each}
                        </select>
                      </label>
                    {/if}
                    <label>
                      {i18n.m.production.newWizard.vatPoundsLabel}
                      <input
                        type="text"
                        inputmode="decimal"
                        value={lineVats[index]}
                        oninput={(event) => {
                          line.vat = event.currentTarget.value;
                          line.vatTyped = true;
                        }}
                        onblur={() => {
                          if (ratesKnown !== false && line.vat.trim() === "") {
                            line.vatTyped = false;
                          }
                        }}
                        placeholder="0.00"
                      />
                    </label>
                  </div>
                  {#if groupedWarning}
                    <div class="grouped-line-warning" role="status">
                      <TriangleAlert size={16} aria-hidden="true" />
                      <span>{groupedWarning}</span>
                    </div>
                  {/if}
                  {#if line.unsureReason}
                    <p class="muted">{unsureSentence(line.unsureReason)}</p>
                  {/if}
                  {#if draftLines.length > 1}
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={() => removeDraftLine(line.key)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        {i18n.m.production.newWizard.removeLine}
                      </button>
                    </div>
                  {/if}
                </div>
              {/each}
            </div>

            <FormFooter
              primaryType="submit"
              primaryLabel={i18n.m.production.newWizard.saveAndContinue}
              primaryDisabled={busy || reading}
              cancelLabel={i18n.m.common.cancel}
              {onCancel}
              status={totalsCheckSentence
                ? i18n.t(i18n.m.production.newWizard.totalFooterWithCheck, {
                    total: money(vatPreview.total),
                    net: money(vatPreview.net),
                    vat: money(vatTotalPreview),
                    check: totalsCheckSentence,
                  })
                : i18n.t(i18n.m.production.newWizard.totalFooter, {
                    total: money(vatPreview.total),
                    net: money(vatPreview.net),
                    vat: money(vatTotalPreview),
                  })}
            />
          </form>
        {/if}
      {:else if originMode === "existing" && canUsePurchases}
        <div class="stack">
          <label>
            {i18n.m.production.newWizard.findExistingLabel}
            <input
              type="search"
              bind:value={existingQuery}
              placeholder={i18n.m.production.newWizard.findExistingPlaceholder}
            />
          </label>
          {#if filteredExisting.length === 0}
            <p class="muted">
              {i18n.m.production.newWizard.noMatchingInvoices}
            </p>
          {:else}
            <div class="stack existing-list">
              {#each filteredExisting as purchase (purchase.id)}
                <button
                  type="button"
                  class="secondary existing-row"
                  disabled={busy}
                  onclick={() => void pickExistingPurchase(purchase)}
                >
                  <div>
                    <strong>{purchase.supplierName}</strong>
                    <span class="muted">
                      {dayLabel(purchase.purchasedOn)}
                      {#if purchase.reference}
                        · {purchase.reference}{/if}
                      · {i18n.plural(
                        i18n.m.production.newWizard.invoiceLinesCount,
                        purchase.lines.length,
                      )}
                    </span>
                  </div>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              {/each}
            </div>
          {/if}
        </div>
      {:else}
        <div class="stack">
          <div class="segmented two start-choice">
            <button
              type="button"
              aria-pressed={noInvoiceKind === "seed"}
              onclick={() => (noInvoiceKind = "seed")}
            >
              {i18n.m.production.newWizard.addSeedToStoreBtn}
            </button>
            <button
              type="button"
              aria-pressed={noInvoiceKind === "batch"}
              onclick={() => (noInvoiceKind = "batch")}
            >
              {i18n.m.production.newWizard.startDirectlyBtn}
            </button>
          </div>

          {#if noInvoiceKind === "seed"}
            <form class="stack wizard-form" onsubmit={createNoInvoiceSeedStock}>
              <div class="wizard-field-grid">
                <label>
                  {i18n.m.production.newWizard.seedDescriptionLabel}
                  <input
                    type="text"
                    bind:value={quickDesc}
                    placeholder={i18n.m.production.newWizard
                      .seedDescriptionPlaceholder}
                    required
                  />
                </label>
                <label>
                  {i18n.m.production.newWizard.plantOptionalLabel}
                  <select bind:value={quickPlantId}>
                    <option value="">
                      {i18n.m.production.newWizard.matchInStep2}
                    </option>
                    {#each plants as plant (plant.id)}
                      <option value={plant.id}>
                        {plantName(plant.commonName, plant.variety)}
                      </option>
                    {/each}
                  </select>
                </label>
                <label>
                  {i18n.m.production.timeline.unitLabel}
                  <select bind:value={quickUnit}>
                    <option value="Packets">
                      {i18n.m.production.timeline.units.Packets}
                    </option>
                    <option value="Grams">
                      {i18n.m.production.timeline.units.Grams}
                    </option>
                    <option value="Seeds">
                      {i18n.m.production.timeline.units.Seeds}
                    </option>
                  </select>
                </label>
                <label>
                  {i18n.m.production.newWizard.amountLabel}
                  <input
                    type="text"
                    inputmode="decimal"
                    bind:value={quickAmount}
                    required
                  />
                </label>
              </div>
              <div class="wizard-field-grid">
                <div class="field-with-note">
                  <label>
                    {i18n.m.production.timeline.lotOrReferenceLabel}
                    <input
                      aria-describedby="quick-lot-note"
                      type="text"
                      bind:value={quickLot}
                    />
                  </label>
                  <p class="muted" id="quick-lot-note">
                    {i18n.m.production.newWizard.lotHelpNote}
                  </p>
                </div>
                <div class="field-with-note">
                  <label>
                    {i18n.m.production.timeline.countryOfOriginLabel}
                    <select
                      aria-describedby="quick-origin-note"
                      bind:value={quickOrigin}
                    >
                      {#each originCountries as country (country.code)}
                        <option value={country.code}>
                          {country.code} · {country.name}
                        </option>
                      {/each}
                    </select>
                  </label>
                  <p class="muted" id="quick-origin-note">
                    {i18n.m.production.newWizard.originHelpNote}
                  </p>
                </div>
              </div>
              <FormFooter
                primaryType="submit"
                primaryLabel={i18n.m.production.newWizard.saveAndContinue}
                primaryDisabled={busy}
                cancelLabel={i18n.m.common.cancel}
                {onCancel}
                status={canUsePurchases
                  ? i18n.m.production.newWizard.canLinkLaterNote
                  : i18n.m.production.newWizard.willBeSavedInSeedStore}
              />
            </form>
          {:else}
            <div class="origin-options">
              <button
                type="button"
                class="secondary origin-option"
                onclick={() => startNoInvoiceBatch("Cuttings")}
              >
                <strong>{i18n.m.production.newWizard.ownCuttingsTitle}</strong>
                <span class="muted">
                  {canUsePurchases
                    ? i18n.m.production.newWizard.ownCuttingsOwner
                    : i18n.m.production.newWizard.ownCuttingsStaff}
                </span>
              </button>
              <button
                type="button"
                class="secondary origin-option"
                onclick={() => startNoInvoiceBatch("SeedLot")}
              >
                <strong>
                  {i18n.m.production.newWizard.sowStraightAwayTitle}
                </strong>
                <span class="muted">
                  {canUsePurchases
                    ? i18n.m.production.newWizard.sowStraightAwayOwner
                    : i18n.m.production.newWizard.sowStraightAwayStaff}
                </span>
              </button>
              <button
                type="button"
                class="secondary origin-option"
                onclick={() => startNoInvoiceBatch("BoughtIn")}
              >
                <strong>{i18n.m.production.newWizard.boughtInTitle}</strong>
                <span class="muted">
                  {canUsePurchases
                    ? i18n.m.production.newWizard.boughtInOwner
                    : i18n.m.production.newWizard.boughtInStaff}
                </span>
              </button>
            </div>
          {/if}
        </div>
      {/if}
    {/if}
  {:else if step === 2}
    <form class="stack" onsubmit={saveMatchesAndAdvance}>
      <p class="muted">
        {i18n.m.production.newWizard.step2Intro}
      </p>

      {#each stockDrafts as draft, i (draft.stock.id)}
        <div class="card stack match-card">
          <div class="row wizard-top">
            <div>
              <strong>{draft.stock.description}</strong>
              <p class="muted">
                {formatSeedAmount(draft.stock.initialAmount, draft.stock.unit)}
                {#if draft.stock.supplierName}
                  · {draft.stock.supplierName}{/if}
                {#if canUsePurchases && draft.stock.netCost != null}
                  · {money(Number(draft.stock.netCost))}{/if}
              </p>
            </div>
            <span class="match-pill" class:matched={!!draft.plantId}>
              {draft.plantId
                ? i18n.m.production.newWizard.matched
                : i18n.m.production.newWizard.unmatched}
            </span>
          </div>

          <div class="wizard-field-grid">
            <label>
              {i18n.m.production.lifecycles.columns.plant}
              <select bind:value={draft.plantId}>
                <option value="">
                  {i18n.m.production.newWizard.notMatchedYet}
                </option>
                {#if draft.archivedPlantName && draft.stock.plantId}
                  <option value={draft.stock.plantId}>
                    {i18n.t(i18n.m.production.newWizard.archivedSuffix, {
                      name: draft.archivedPlantName,
                    })}
                  </option>
                {/if}
                {#each plants as plant (plant.id)}
                  <option value={plant.id}>
                    {plantName(plant.commonName, plant.variety)}
                  </option>
                {/each}
              </select>
            </label>
            <label>
              {i18n.m.production.timeline.storagePlaceLabel}
              <select bind:value={draft.locationId}>
                <option value="">{i18n.m.production.timeline.notSet}</option>
                {#each seedPlaces(locations) as loc (loc.id)}
                  <option value={loc.id}>{loc.name}</option>
                {/each}
              </select>
            </label>
            <label>
              {i18n.m.production.timeline.seedsPerPacketLabel}
              <input
                type="text"
                inputmode="numeric"
                bind:value={draft.seedsPerPacket}
              />
            </label>
            <label>
              {i18n.m.production.newWizard.sowByLabel}
              <input type="date" bind:value={draft.sowBy} />
            </label>
          </div>
          <div class="wizard-field-grid">
            <div class="field-with-note">
              <label>
                {i18n.m.production.timeline.lotOrReferenceLabel}
                <input
                  aria-describedby="lot-note-{draft.stock.id}"
                  type="text"
                  bind:value={draft.lot}
                />
              </label>
              <p class="muted" id="lot-note-{draft.stock.id}">
                {i18n.m.production.newWizard.lotHelpNote}
              </p>
            </div>
            <div class="field-with-note">
              <label>
                {i18n.m.production.timeline.countryOfOriginLabel}
                <select
                  aria-describedby="origin-note-{draft.stock.id}"
                  bind:value={draft.originCountry}
                >
                  {#each originCountries as country (country.code)}
                    <option value={country.code}>
                      {country.code} · {country.name}
                    </option>
                  {/each}
                </select>
              </label>
              <p class="muted" id="origin-note-{draft.stock.id}">
                {i18n.m.production.newWizard.originHelpNote}
              </p>
            </div>
          </div>

          {#if !draft.addingPlant}
            <div class="row">
              <button
                type="button"
                class="secondary compact-btn"
                onclick={() => {
                  draft.addingPlant = true;
                  draft.newCommonName = draft.stock.description;
                }}
              >
                <Plus size={14} aria-hidden="true" />
                {i18n.m.production.newWizard.addNewPlantBtn}
              </button>
            </div>
          {:else}
            <div class="card stack inline-plant-box">
              <strong>{i18n.m.production.newWizard.addNewPlantHeading}</strong>
              <div class="wizard-field-grid">
                <label>
                  {i18n.m.production.newWizard.commonNameLabel}
                  <input type="text" bind:value={draft.newCommonName} />
                </label>
                <label>
                  {i18n.m.production.newWizard.varietyOptionalLabel}
                  <input type="text" bind:value={draft.newVariety} />
                </label>
                <label>
                  {i18n.m.production.newWizard.botanicalForPassportsLabel}
                  <input
                    type="text"
                    bind:value={draft.newBotanical}
                    placeholder={i18n.m.production.newWizard
                      .botanicalPlaceholder}
                  />
                </label>
              </div>
              <div class="row">
                <button
                  type="button"
                  class="compact-btn"
                  disabled={busy}
                  onclick={() => void createInlinePlant(i)}
                >
                  {i18n.m.production.newWizard.saveAndMatchPlant}
                </button>
                <button
                  type="button"
                  class="secondary compact-btn"
                  onclick={() => (draft.addingPlant = false)}
                >
                  {i18n.m.common.cancel}
                </button>
              </div>
            </div>
          {/if}
        </div>
      {/each}

      <FormFooter
        primaryType="submit"
        primaryLabel={i18n.m.production.newWizard.saveAndContinue}
        primaryDisabled={busy}
        backLabel={canReturnToStep1
          ? i18n.m.production.newWizard.backToStep1
          : ""}
        backDisabled={busy}
        onBack={() => (step = 1)}
        cancelLabel={i18n.m.common.cancel}
        {onCancel}
        status={canReturnToStep1
          ? ""
          : createdNoInvoiceStockId
            ? i18n.m.production.newWizard.step2SavedSeedStatus
            : i18n.m.production.newWizard.step2SavedInvoiceStatus}
      />
    </form>
  {:else if step === 3}
    {#if sowingTarget}
      <div class="stack">
        <div class="row wizard-top">
          <p class="muted">
            {i18n.m.production.newWizard.step3StartImmediately}
          </p>
          {#if stockDrafts.length > 0 || savedPlantPrefills.length > 1}
            <button
              type="button"
              class="secondary compact-btn"
              onclick={() => (sowingTarget = null)}
            >
              {stockDrafts.length > 0
                ? i18n.m.production.newWizard.chooseAnotherOption
                : i18n.m.production.newWizard.chooseDifferentPlantLine}
            </button>
          {/if}
        </div>
        <StartBatch
          embedded
          prefill={sowingTarget}
          onDone={(msg, _eventId, _label, batchId) =>
            void handleStartBatchDone(msg, batchId)}
          onCancel={() => {
            if (stockDrafts.length > 0 || savedPlantPrefills.length > 1) {
              sowingTarget = null;
            } else if (canReturnToStep1) {
              step = 1;
            } else {
              onCancel();
            }
          }}
        />
      </div>
    {:else if stockDrafts.length > 0}
      <div class="card stack growing-choice-card">
        <div>
          <h3>{i18n.m.production.newWizard.storeOrGrowHeading}</h3>
          <p class="muted">
            {i18n.m.production.newWizard.storeOrGrowBody}
          </p>
        </div>

        {#if stockDrafts.length > 1}
          <label>
            {i18n.m.production.newWizard.seedLotSelectLabel}
            <select bind:value={selectedStockIndex}>
              {#each stockDrafts as draft, i (draft.stock.id)}
                <option value={i}>
                  {i18n.t(i18n.m.production.newWizard.seedLotOptionLeft, {
                    name: draft.stock.plantName ?? draft.stock.description,
                    amount: formatSeedAmount(
                      draft.stock.remainingAmount,
                      draft.stock.unit,
                    ),
                  })}
                </option>
              {/each}
            </select>
          </label>
        {/if}

        <div class="origin-options">
          <button
            type="button"
            class="secondary origin-option"
            onclick={() => void finishInSeedStore()}
          >
            <PackageOpen size={18} aria-hidden="true" />
            <strong>{i18n.m.production.newWizard.keepInSeedStoreTitle}</strong>
            <span class="muted">
              {i18n.m.production.newWizard.keepInSeedStoreBody}
            </span>
          </button>
          <button
            type="button"
            class="origin-option primary-option"
            disabled={!selectedStockCanSow}
            onclick={startSowingSelectedStock}
          >
            <Sprout size={18} aria-hidden="true" />
            <strong>{i18n.m.production.newWizard.sowTrayNowTitle}</strong>
            <span class="muted">
              {#if selectedStockCanSow}
                {i18n.m.production.newWizard.sowTrayNowBody}
              {:else}
                {i18n.m.production.newWizard.sowTrayNoneLeftBody}
              {/if}
            </span>
          </button>
        </div>

        {#if savedPlantPrefills.length > 0}
          <div class="card stack mixed-plant-box">
            <strong>{i18n.m.production.newWizard.mixedInvoiceHeading}</strong>
            {#if savedPlantPrefills.length > 1}
              <label>
                {i18n.m.production.newWizard.plantLineToStartLabel}
                <select bind:value={selectedPlantIndex}>
                  {#each savedPlantPrefills as plantLine, i (plantLine.purchaseLineId ?? i)}
                    <option value={i}>
                      {plantLine.description} ({plantLine.quantity})
                    </option>
                  {/each}
                </select>
              </label>
            {/if}
            <div class="row">
              <button
                type="button"
                class="secondary compact-btn"
                onclick={startSelectedPlantLine}
              >
                <Sprout size={16} aria-hidden="true" />
                {i18n.t(i18n.m.production.newWizard.startBatchForLine, {
                  description:
                    savedPlantPrefills[selectedPlantIndex]?.description ?? "",
                })}
              </button>
            </div>
          </div>
        {/if}

        {#if savedPurchaseId}
          <p class="muted">
            {i18n.m.production.newWizard.linkedForPassportsNote}
          </p>
        {/if}
      </div>
    {:else if savedPlantPrefills.length > 0}
      <div class="card stack growing-choice-card">
        <div>
          <h3>{i18n.m.production.newWizard.choosePlantLineHeading}</h3>
          <p class="muted">
            {i18n.m.production.newWizard.choosePlantLineBody}
          </p>
        </div>
        <div class="stack existing-list">
          {#each savedPlantPrefills as plantLine, i (plantLine.purchaseLineId ?? i)}
            <button
              type="button"
              class="secondary existing-row"
              onclick={() => {
                selectedPlantIndex = i;
                startSelectedPlantLine();
              }}
            >
              <div>
                <strong>{plantLine.description}</strong>
                <span class="muted">
                  {i18n.t(i18n.m.production.newWizard.quantityValue, {
                    count: plantLine.quantity,
                  })}
                </span>
              </div>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          {/each}
        </div>
      </div>
    {/if}
  {/if}

  {#if !stepHasItsOwnWayOut}
    <FormFooter
      cancelLabel={step === 1
        ? i18n.m.common.cancel
        : i18n.m.production.newWizard.backToProduction}
      {onCancel}
      quiet
    />
  {/if}
</section>

<style>
  .new-lifecycle-wizard {
    gap: 1rem;
  }

  .wizard-top {
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .wizard-intro h1,
  .growing-choice-card h3 {
    margin: 0;
  }

  .wizard-intro p,
  .wizard-top p,
  .growing-choice-card p {
    margin: 0.2rem 0 0;
  }

  .origin-options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12.5rem), 1fr));
    gap: 0.7rem;
  }

  .origin-option {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    text-align: left;
    gap: 0.35rem;
    padding: 0.9rem 1rem;
    min-height: 0;
    height: 100%;
  }

  .origin-option .muted {
    font-weight: 400;
  }

  .start-choice {
    max-width: 32rem;
  }

  /* On a phone the wizard is the whole page, so it needs no card of its own, and each choice is a short row with its
     icon beside the words. What to do next then comes just below them. */
  @media (max-width: 639.98px) {
    .new-lifecycle-wizard {
      padding: 0;
      border: 0;
      background: none;
      box-shadow: none;
    }

    .origin-options {
      gap: 0.5rem;
    }

    .origin-option {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0.1rem 0.75rem;
      align-content: center;
      padding: 0.65rem 0.85rem;
    }

    .origin-option:has(> :global(svg)) {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .origin-option > :global(svg) {
      grid-row: 1 / span 2;
      align-self: center;
    }

    .origin-option .muted {
      font-size: 0.88rem;
      line-height: 1.35;
    }
  }

  /* The chosen option keeps its look when hovered, rather than turning the solid blue of a chosen button. */
  .origin-option[aria-pressed="true"],
  .origin-option[aria-pressed="true"]:hover:not(:disabled) {
    border-color: var(--primary);
    box-shadow: 0 0 0 1px var(--primary);
    background: var(--surface);
    color: var(--text);
  }

  .origin-option[aria-pressed="true"] .muted {
    color: var(--muted);
  }

  .origin-option.primary-option {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--on-primary);
  }

  .origin-option.primary-option .muted {
    color: var(--on-primary);
    opacity: 0.9;
  }

  .upload-dropzone {
    padding: 1rem;
    border-radius: var(--radius);
    border: 1px dashed var(--border);
    background: var(--surface-subtle);
    gap: 0.75rem;
  }

  .upload-actions {
    flex-wrap: wrap;
    gap: 0.55rem;
  }

  .upload-actions > button {
    flex: 0 1 auto;
  }

  @container page (max-width: 38rem) {
    .upload-actions > * {
      flex: 1 1 100%;
    }
  }

  /* Choosing a file looks and sits like the buttons beside it. */
  .button-like {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    min-height: max(2.75rem, 44px);
    padding: 0.4rem 0.9rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    width: auto;
  }

  .button-like:focus-within {
    outline: 3px solid var(--primary);
    outline-offset: 2px;
  }

  .button-like.primary-like {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--on-primary);
  }

  .wizard-form {
    gap: 0.9rem;
  }

  .field-with-note p {
    margin: 0.35rem 0 0;
  }

  .wizard-field-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr));
    gap: 0.65rem;
  }

  .wizard-line-card {
    padding: 0.8rem;
    gap: 0.55rem;
    background: var(--surface-subtle);
  }

  .wizard-line-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.5rem), 1fr));
    gap: 0.55rem;
  }

  .wizard-line-grid .span-wide {
    grid-column: 1 / -1;
  }

  .existing-list {
    gap: 0.45rem;
  }

  .existing-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: left;
    gap: 0.75rem;
    padding: 0.75rem 0.9rem;
  }

  .existing-row strong {
    display: block;
  }

  .match-card {
    padding: 0.9rem;
    gap: 0.75rem;
  }

  .match-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.18rem 0.6rem;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
    border: 1px solid var(--warning);
    background: var(--callout-warm);
    color: var(--text);
  }

  .match-pill.matched {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .inline-plant-box,
  .mixed-plant-box {
    background: var(--surface);
    padding: 0.8rem;
    gap: 0.6rem;
  }

  .growing-choice-card {
    background: var(--growing-surface);
    border-color: var(--growing-border);
    gap: 0.85rem;
  }

  .status-banner,
  .error-banner {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius);
    font-size: 0.9rem;
  }

  .status-banner {
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .read-caution {
    border: 1px solid var(--warning);
    background: var(--callout-warm);
    padding: 0.75rem 0.9rem;
    gap: 0.4rem;
    font-size: 0.9rem;
  }

  .read-details,
  .saved-retry-card {
    background: var(--surface-subtle);
    padding: 0.85rem 1rem;
    gap: 0.55rem;
    font-size: 0.9rem;
  }

  .read-check-list {
    margin: 0;
    padding-left: 1.2rem;
    display: grid;
    gap: 0.25rem;
  }

  .error-banner {
    border: 1px solid var(--problem);
    color: var(--problem);
    background: var(--surface);
  }

  .grouped-line-warning {
    display: flex;
    gap: 0.45rem;
    align-items: flex-start;
    padding: 0.55rem 0.7rem;
    border-radius: var(--radius);
    border: 1px solid color-mix(in srgb, var(--warning) 42%, var(--line));
    background: var(--callout-warm);
    color: var(--text);
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .grouped-line-warning :global(svg) {
    flex: none;
    margin-top: 0.15rem;
    color: var(--warning);
  }
</style>
