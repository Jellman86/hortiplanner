<script lang="ts">
  import { seedPlaces } from "../../lib/places";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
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
  import { groupedLineWarning } from "../../lib/groupedLineWarning";
  import {
    draftFormLines,
    invoiceTotalsSentence,
    readNotes,
    unsureSentence,
    type ReadNotice,
  } from "../../lib/invoiceDraft";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import { purchaseLineKinds } from "../../lib/purchaseLines";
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

  const steps = [
    "Origin & invoice",
    "Match & store",
    "Sow or store",
    "Live timeline",
  ];

  const canUsePurchases = $derived(isOwner && isOn("Purchases"));

  let step = $state<1 | 2 | 3>(1);
  // svelte-ignore state_referenced_locally
  let originMode = $state<OriginMode>(
    isOwner && isOn("Purchases") ? "upload" : "no-invoice",
  );
  let problem = $state("");
  let notice = $state("");
  let busy = $state(false);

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

  async function loadVatRates() {
    if (!canUsePurchases) return;
    try {
      const { data } = await api.GET("/api/settings/vat-rates");
      if (!data) {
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

  onMount(async () => {
    const [supRes, plantRes, locRes, purRes] = await Promise.all([
      api.GET("/api/suppliers"),
      api.GET("/api/plants"),
      api.GET("/api/locations"),
      canUsePurchases
        ? api.GET("/api/purchases")
        : Promise.resolve({ data: [] }),
      loadVatRates(),
    ]);
    suppliers = (supRes.data ?? []).filter((s) => !s.archived);
    plants = (plantRes.data ?? []).filter((p) => !p.archived);
    locations = (locRes.data ?? []).filter((l) => !l.archived);
    existingPurchases = purRes.data ?? [];
  });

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
            result.reason ||
            "That invoice could not be read automatically. Enter the details below and the file will still be attached.";
        } else {
          problem =
            result.reason ||
            "That replacement file could not be read. Your previous invoice details have been kept.";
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
        problem =
          "That invoice file could not be read. You can enter the invoice details below instead.";
      } else {
        problem =
          "That replacement file could not be read. Your previous invoice details have been kept.";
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
            ? (stock.plantName ?? "Archived plant")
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

    if (indexedLines.length === 0) {
      problem = "Please add at least one invoice line with a description.";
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
          problem = `Please enter a quantity greater than zero for "${line.description.trim()}", or leave it blank.`;
          return;
        }
        qty = parsedQty;
      }

      const rawNet = line.net.trim();
      const netInPence = rawNet === "" ? 0 : pence(rawNet);
      if (netInPence === null || netInPence < 0) {
        problem = `Please enter a valid cost before VAT for "${line.description.trim()}".`;
        return;
      }

      const rawVat = vatText.trim();
      const vatInPence = rawVat === "" ? 0 : pence(rawVat);
      if (vatInPence === null || vatInPence < 0) {
        problem = `Please enter a valid VAT amount for "${line.description.trim()}".`;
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
              problem =
                "Please choose a supplier or enter a new supplier name.";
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
              problem =
                "That supplier could not be added. Check the name and try again.";
              return;
            }
            resolvedSupplierId = createdSup.data.id;
            supplierId = resolvedSupplierId;
            const supRefresh = await api.GET("/api/suppliers");
            suppliers = (supRefresh.data ?? []).filter((s) => !s.archived);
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
            problem =
              "That supplier invoice could not be saved. Please check the date, amounts and lines.";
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
                receiptWarning =
                  "The invoice was saved, but the receipt file could not be attached. You can upload it from Buying later.";
              }
            } catch {
              receiptWarning =
                "The invoice was saved, but the receipt file could not be attached. You can upload it from Buying later.";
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
        ? `${receiptWarning} The invoice's lines could not be loaded just now, so please try continuing again.`
        : "The invoice was saved, but its seed stock and lines could not be loaded just now. Please try continuing again.";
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
      step = 2;
      return;
    }

    if (savedPlantPrefills.length === 1) {
      stockDrafts = [];
      sowingTarget = savedPlantPrefills[0];
      sowingLifecycleRef = null;
      step = 3;
      return;
    }

    if (savedPlantPrefills.length > 1) {
      stockDrafts = [];
      sowingTarget = null;
      sowingLifecycleRef = null;
      step = 3;
      return;
    }

    if (allPlantLines.length > 0) {
      problem =
        receiptWarning ||
        "All plant lines on that invoice already have batches started.";
      return;
    }

    const doneMessage = receiptWarning
      ? `${receiptWarning} Add a Seed or Plants line to track it in Production.`
      : "Invoice saved. Add a Seed or Plants line to track it in Production.";
    await onComplete(null, doneMessage);
  }

  async function createNoInvoiceSeedStock(event: SubmitEvent) {
    event.preventDefault();
    problem = "";

    // If this wizard already created the seed stock lot, reopen Step 2 without duplicating it.
    if (createdNoInvoiceStockId) {
      busy = true;
      try {
        await attempt(
          async () => {
            const detailRes = await api.GET("/api/seed-stock/{id}", {
              params: { path: { id: createdNoInvoiceStockId! } },
            });
            if (detailRes.data?.item) {
              stockDrafts = buildStockDrafts([detailRes.data.item]);
              selectedStockIndex = 0;
              step = 2;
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
      problem = "Please describe the seed packet or variety.";
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      problem = "Please enter an amount greater than zero.";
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
            problem = "That seed stock item could not be saved.";
            return;
          }
          createdNoInvoiceStockId = created.data.id;
          const detailRes = await api.GET("/api/seed-stock/{id}", {
            params: { path: { id: created.data.id } },
          });
          if (detailRes.data?.item) {
            stockDrafts = buildStockDrafts([detailRes.data.item]);
            selectedStockIndex = 0;
            step = 2;
          } else {
            await onComplete(
              { kind: "seed-stock", id: created.data.id },
              "Seed stock added to Production.",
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
    step = 3;
  }

  async function createInlinePlant(index: number) {
    const draft = stockDrafts[index];
    if (!draft.newCommonName.trim()) {
      problem = "Please enter a common name for the new plant.";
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
            problem = "That plant could not be added (it may already exist).";
            return;
          }
          const refreshed = await api.GET("/api/plants");
          plants = (refreshed.data ?? []).filter((p) => !p.archived);
          draft.plantId = res.data.id;
          draft.addingPlant = false;
          draft.newCommonName = "";
          draft.newVariety = "";
          draft.newBotanical = "";
          notice = "Added the new plant and matched it to this seed stock.";
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveMatchesAndAdvance(event: SubmitEvent) {
    event.preventDefault();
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
              problem = `Could not save ${s.description}. Check the fields and try again.`;
              return;
            }
            const updated = await api.GET("/api/seed-stock/{id}", {
              params: { path: { id: s.id } },
            });
            if (updated.data?.item) {
              draft.stock = updated.data.item;
            }
          }
          sowingTarget = null;
          step = 3;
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
      stockDrafts.length > 1
        ? `Saved ${stockDrafts.length} seed stock lifecycles in the seed store.`
        : "Lifecycle saved in the seed store.",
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
  aria-label="New plant lifecycle"
>
  <div class="row wizard-top">
    <div>
      <h2>New plant lifecycle</h2>
      <p class="muted">
        Start from a supplier invoice to keep your UK Plant Passport records
        complete, or log cuttings and saved seed directly.
      </p>
    </div>
    <button type="button" class="secondary compact-btn" onclick={onCancel}>
      Cancel
    </button>
  </div>

  <WizardSteps
    {steps}
    current={step}
    label="New plant lifecycle steps"
    {busy}
    canVisit={(n) => n < step && !sowingTarget && (n > 1 || canReturnToStep1)}
    onSelect={(n) => {
      if (n === 1 && canReturnToStep1) step = 1;
      if (n === 2 && stockDrafts.length > 0) step = 2;
    }}
  />

  {#if notice}
    <p class="status-banner" role="status">
      <Check size={16} aria-hidden="true" />
      <span>{notice}</span>
    </p>
  {/if}
  {#if problem}
    <p class="error-banner" role="alert">{problem}</p>
  {/if}

  {#if step === 1}
    {#if createdPurchaseId}
      <div class="card stack saved-retry-card">
        <strong>Supplier invoice saved</strong>
        <p class="muted">
          Your supplier invoice is already saved, so its details are locked to
          avoid creating a duplicate. Try loading its seed stock and lines again
          to continue to Step 2.
        </p>
        <div class="row">
          <button
            type="button"
            disabled={busy}
            onclick={() => void retryLoadCreatedPurchase()}
          >
            Retry loading Step 2
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={onCancel}
          >
            Close wizard
          </button>
        </div>
      </div>
    {:else}
      <div
        class="origin-options"
        role="group"
        aria-label="Choose how to start this lifecycle"
      >
        {#if canUsePurchases}
          <button
            type="button"
            class="secondary origin-option"
            aria-pressed={originMode === "upload"}
            onclick={() => (originMode = "upload")}
          >
            <FileUp size={18} aria-hidden="true" />
            <strong>1. Upload supplier invoice</strong>
            <span class="muted">
              Upload a PDF or photo to read with AI or OCR, or type the invoice
              in yourself.
            </span>
          </button>
          <button
            type="button"
            class="secondary origin-option"
            aria-pressed={originMode === "existing"}
            onclick={() => (originMode = "existing")}
          >
            <PackageOpen size={18} aria-hidden="true" />
            <strong>2. Pick an existing invoice</strong>
            <span class="muted">
              Choose a supplier invoice already saved under Buying and continue
              its lifecycle.
            </span>
          </button>
        {/if}
        <button
          type="button"
          class="secondary origin-option"
          aria-pressed={originMode === "no-invoice"}
          onclick={() => (originMode = "no-invoice")}
        >
          <Sprout size={18} aria-hidden="true" />
          <strong>
            {canUsePurchases
              ? "3. Start without an invoice"
              : "Start a crop or seed lot"}
          </strong>
          <span class="muted">
            Log own cuttings, saved seed or an older packet. You can link an
            invoice later.
          </span>
        </button>
      </div>

      {#if originMode === "upload" && canUsePurchases}
        <div class="upload-dropzone stack">
          <div>
            <strong>Upload a supplier invoice PDF or photo</strong>
            <p class="muted">
              Reads the supplier, invoice reference, date, amounts, packet
              counts and lot details for you to check.
            </p>
          </div>
          <div class="row upload-actions">
            {#if canReadWithAi}
              <label class="button-like primary-like">
                <Sparkles size={16} aria-hidden="true" />
                <span>Upload &amp; read with AI</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  class="visually-hidden"
                  disabled={reading || busy}
                  onchange={(e) => void handleFileChosen(e, "ai")}
                />
              </label>
            {/if}
            <label class="button-like">
              <ScanText size={16} aria-hidden="true" />
              <span
                >{canReadWithAi
                  ? "Read with OCR"
                  : "Upload & read invoice"}</span
              >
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
              Enter invoice manually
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
                Supplier
                <select bind:value={supplierId}>
                  <option value="">New supplier…</option>
                  {#each suppliers as sup (sup.id)}
                    <option value={sup.id}>{sup.name}</option>
                  {/each}
                </select>
              </label>
              {#if !supplierId}
                <label>
                  New supplier name
                  <input
                    type="text"
                    bind:value={newSupplierName}
                    placeholder="e.g. Simply Seed"
                    required
                  />
                </label>
              {/if}
              <div>
                <DayPicker bind:value={purchasedOn} label="Invoice date" />
              </div>
              <label>
                Invoice reference
                <input
                  type="text"
                  bind:value={reference}
                  placeholder="e.g. SS299422"
                />
              </label>
            </div>

            <div class="stack">
              <div class="row wizard-top">
                <strong>Invoice lines</strong>
                <button
                  type="button"
                  class="secondary compact-btn"
                  onclick={addDraftLine}
                >
                  <Plus size={14} aria-hidden="true" />
                  Add line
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
                      Description
                      <input
                        type="text"
                        bind:value={line.description}
                        placeholder="e.g. Salvia Piccolo 100 seeds"
                        required
                      />
                    </label>
                    <label>
                      Kind
                      <select bind:value={line.kind}>
                        {#each purchaseLineKinds as kind (kind)}
                          <option value={kind}>{kind}</option>
                        {/each}
                      </select>
                    </label>
                    <label>
                      Qty
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={line.quantity}
                      />
                    </label>
                    <label>
                      Net (£)
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={line.net}
                        placeholder="0.00"
                      />
                    </label>
                    {#if ratesKnown !== false}
                      <label>
                        VAT rate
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
                      VAT (£)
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
                        Remove line
                      </button>
                    </div>
                  {/if}
                </div>
              {/each}
            </div>

            <div class="row wizard-footer">
              <div class="stack tight">
                <span class="muted">
                  Total: {money(vatPreview.total)} (Net {money(vatPreview.net)} +
                  VAT
                  {money(vatTotalPreview)})
                </span>
                {#if totalsCheckSentence}
                  <span class="muted">{totalsCheckSentence}</span>
                {/if}
              </div>
              <button type="submit" disabled={busy || reading}>
                Save invoice &amp; continue to Step 2
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        {/if}
      {:else if originMode === "existing" && canUsePurchases}
        <div class="stack">
          <label>
            Find an existing supplier invoice
            <input
              type="search"
              bind:value={existingQuery}
              placeholder="Search supplier, invoice ref, or item…"
            />
          </label>
          {#if filteredExisting.length === 0}
            <p class="muted">No matching supplier invoices were found.</p>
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
                      · {purchase.lines.length}
                      {purchase.lines.length === 1 ? "line" : "lines"}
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
          <div class="row">
            <button
              type="button"
              class="secondary compact-btn"
              aria-pressed={noInvoiceKind === "seed"}
              onclick={() => (noInvoiceKind = "seed")}
            >
              Add seed to seed store
            </button>
            <button
              type="button"
              class="secondary compact-btn"
              aria-pressed={noInvoiceKind === "batch"}
              onclick={() => (noInvoiceKind = "batch")}
            >
              Start cuttings or a batch directly
            </button>
          </div>

          {#if noInvoiceKind === "seed"}
            <form class="stack wizard-form" onsubmit={createNoInvoiceSeedStock}>
              <div class="wizard-field-grid">
                <label>
                  Seed description
                  <input
                    type="text"
                    bind:value={quickDesc}
                    placeholder="e.g. Sweet Pea 'Matucana' saved seed"
                    required
                  />
                </label>
                <label>
                  Plant (optional)
                  <select bind:value={quickPlantId}>
                    <option value="">Match in Step 2</option>
                    {#each plants as plant (plant.id)}
                      <option value={plant.id}
                        >{plantName(plant.commonName, plant.variety)}</option
                      >
                    {/each}
                  </select>
                </label>
                <label>
                  Unit
                  <select bind:value={quickUnit}>
                    <option value="Packets">Packets</option>
                    <option value="Grams">Grams</option>
                    <option value="Seeds">Seeds</option>
                  </select>
                </label>
                <label>
                  Amount
                  <input
                    type="text"
                    inputmode="decimal"
                    bind:value={quickAmount}
                    required
                  />
                </label>
                <label>
                  Lot reference
                  <input type="text" bind:value={quickLot} />
                </label>
                <label>
                  Origin country
                  <select bind:value={quickOrigin}>
                    {#each originCountries as country (country.code)}
                      <option value={country.code}
                        >{country.code} · {country.name}</option
                      >
                    {/each}
                  </select>
                </label>
              </div>
              <div class="row wizard-footer">
                <span class="muted">
                  You can link a supplier invoice to this seed lot later at any
                  time.
                </span>
                <button type="submit" disabled={busy}>
                  Continue to Step 2
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </form>
          {:else}
            <div class="origin-options">
              <button
                type="button"
                class="secondary origin-option"
                onclick={() => startNoInvoiceBatch("Cuttings")}
              >
                <strong>Own cuttings from a mother plant</strong>
                <span class="muted">
                  Propagated on site. No purchase invoice is needed.
                </span>
              </button>
              <button
                type="button"
                class="secondary origin-option"
                onclick={() => startNoInvoiceBatch("SeedLot")}
              >
                <strong>Sow from seed straight away</strong>
                <span class="muted">
                  Start a batch now and link an invoice later if you have one.
                </span>
              </button>
              <button
                type="button"
                class="secondary origin-option"
                onclick={() => startNoInvoiceBatch("BoughtIn")}
              >
                <strong>Bought-in plugs or plants</strong>
                <span class="muted">
                  Log bought-in plants now and link the invoice later.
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
        Match each seed lot to a plant in your catalogue and check its storage
        place, lot reference and origin country.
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
              {draft.plantId ? "Matched" : "Unmatched"}
            </span>
          </div>

          <div class="wizard-field-grid">
            <label>
              Catalogue plant
              <select bind:value={draft.plantId}>
                <option value="">Not matched yet</option>
                {#if draft.archivedPlantName && draft.stock.plantId}
                  <option value={draft.stock.plantId}
                    >{draft.archivedPlantName} (archived)</option
                  >
                {/if}
                {#each plants as plant (plant.id)}
                  <option value={plant.id}
                    >{plantName(plant.commonName, plant.variety)}</option
                  >
                {/each}
              </select>
            </label>
            <label>
              Storage place
              <select bind:value={draft.locationId}>
                <option value="">Not set</option>
                {#each seedPlaces(locations) as loc (loc.id)}
                  <option value={loc.id}>{loc.name}</option>
                {/each}
              </select>
            </label>
            <label>
              Lot reference
              <input type="text" bind:value={draft.lot} />
            </label>
            <label>
              Seeds per packet
              <input
                type="text"
                inputmode="numeric"
                bind:value={draft.seedsPerPacket}
              />
            </label>
            <label>
              Sow by
              <input type="date" bind:value={draft.sowBy} />
            </label>
            <label>
              Origin country
              <select bind:value={draft.originCountry}>
                {#each originCountries as country (country.code)}
                  <option value={country.code}
                    >{country.code} · {country.name}</option
                  >
                {/each}
              </select>
            </label>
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
                Plant not listed? Add new plant
              </button>
            </div>
          {:else}
            <div class="card stack inline-plant-box">
              <strong>Add new plant to catalogue</strong>
              <div class="wizard-field-grid">
                <label>
                  Common name
                  <input type="text" bind:value={draft.newCommonName} />
                </label>
                <label>
                  Variety (optional)
                  <input type="text" bind:value={draft.newVariety} />
                </label>
                <label>
                  Botanical name (for passports)
                  <input
                    type="text"
                    bind:value={draft.newBotanical}
                    placeholder="e.g. Salvia splendens"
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
                  Save &amp; match plant
                </button>
                <button
                  type="button"
                  class="secondary compact-btn"
                  onclick={() => (draft.addingPlant = false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          {/if}
        </div>
      {/each}

      <div class="row wizard-footer">
        {#if canReturnToStep1}
          <button
            type="button"
            class="secondary"
            onclick={() => (step = 1)}
            disabled={busy}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Step 1
          </button>
        {:else}
          <span class="muted">
            Your invoice and seed stock are saved. Continue to store or sow
            them.
          </span>
        {/if}
        <button type="submit" disabled={busy}>
          Save &amp; continue to Step 3
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  {:else if step === 3}
    {#if sowingTarget}
      <div class="stack">
        <div class="row wizard-top">
          <p class="muted">
            Start a batch straight away. When you save, its live timeline opens
            automatically.
          </p>
          {#if stockDrafts.length > 0 || savedPlantPrefills.length > 1}
            <button
              type="button"
              class="secondary compact-btn"
              onclick={() => (sowingTarget = null)}
            >
              {stockDrafts.length > 0
                ? "Choose another option"
                : "Choose a different plant line"}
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
          <h3>Store or start growing now?</h3>
          <p class="muted">
            Keep these packets safely in the seed store to sow later, or sow
            your first tray right now inside this wizard.
          </p>
        </div>

        {#if stockDrafts.length > 1}
          <label>
            Seed lot to sow or open
            <select bind:value={selectedStockIndex}>
              {#each stockDrafts as draft, i (draft.stock.id)}
                <option value={i}>
                  {draft.stock.plantName ?? draft.stock.description} ({formatSeedAmount(
                    draft.stock.remainingAmount,
                    draft.stock.unit,
                  )} left)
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
            <strong>Keep in seed store</strong>
            <span class="muted">
              Save this lot in your seed store and open its timeline so you can
              sow from it later.
            </span>
          </button>
          <button
            type="button"
            class="origin-option primary-option"
            disabled={!selectedStockCanSow}
            onclick={startSowingSelectedStock}
          >
            <Sprout size={18} aria-hidden="true" />
            <strong>Sow a tray now</strong>
            <span class="muted">
              {#if selectedStockCanSow}
                Record how much seed you sow, the tray and where it is going,
                then open the live timeline.
              {:else}
                This seed lot has no seed left to sow. Open its timeline in the
                seed store instead.
              {/if}
            </span>
          </button>
        </div>

        {#if savedPlantPrefills.length > 0}
          <div class="card stack mixed-plant-box">
            <strong>This invoice also includes bought-in plants</strong>
            {#if savedPlantPrefills.length > 1}
              <label>
                Plant line to start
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
                Start batch for {savedPlantPrefills[selectedPlantIndex]
                  ?.description}
              </button>
            </div>
          </div>
        {/if}

        {#if savedPurchaseId}
          <p class="muted">
            Linked automatically to your saved supplier invoice for UK Plant
            Passport records.
          </p>
        {/if}
      </div>
    {:else if savedPlantPrefills.length > 0}
      <div class="card stack growing-choice-card">
        <div>
          <h3>Choose a plant line from this invoice</h3>
          <p class="muted">
            Pick which unstarted plant line you want to log as a new batch now.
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
                <span class="muted">Quantity {plantLine.quantity}</span>
              </div>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          {/each}
        </div>
      </div>
    {/if}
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

  .wizard-top h2,
  .growing-choice-card h3 {
    margin: 0;
  }

  .wizard-top p,
  .growing-choice-card p {
    margin: 0.2rem 0 0;
  }

  .origin-options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 0.7rem;
  }

  .origin-option {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0.35rem;
    padding: 0.9rem 1rem;
    min-height: 0;
    height: 100%;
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

  .button-like {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.5rem 0.9rem;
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

  .wizard-field-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11.5rem, 1fr));
    gap: 0.65rem;
  }

  .wizard-line-card {
    padding: 0.8rem;
    gap: 0.55rem;
    background: var(--surface-subtle);
  }

  .wizard-line-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    gap: 0.55rem;
  }

  .wizard-line-grid .span-wide {
    grid-column: 1 / -1;
  }

  .wizard-footer {
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.65rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }

  .wizard-footer button {
    width: auto;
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

  .compact-btn {
    width: auto;
    min-height: 2rem;
    padding: 0.28rem 0.7rem;
    font-size: 0.85rem;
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
