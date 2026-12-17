<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import { purchasesShowing } from "../../lib/pageShowing";
  import HubNav from "../HubNav.svelte";
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import Check from "@lucide/svelte/icons/check";
  import Eraser from "@lucide/svelte/icons/eraser";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import FileUp from "@lucide/svelte/icons/file-up";
  import Paperclip from "@lucide/svelte/icons/paperclip";
  import Plus from "@lucide/svelte/icons/plus";
  import ScanText from "@lucide/svelte/icons/scan-text";
  import Search from "@lucide/svelte/icons/search";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { untrack, onDestroy, onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { assistant } from "../../lib/assistant.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { groupedLineWarning } from "../../lib/groupedLineWarning";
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
  import {
    buildSeedLinePlantDraft,
    type SeedLinePlantDraft,
  } from "../../lib/plantCreation";
  import { correctionProblem } from "../../lib/purchaseCorrection";
  import { purchaseLineKinds } from "../../lib/purchaseLines";
  import {
    filterAndSortPurchases,
    hasSeedItems,
    isImageReceipt,
    purchaseItemSummary,
    purchaseReceipts,
    purchaseTotal,
    type Purchase,
    type PurchaseSortBy,
    type SortDirection,
    voidedByHand,
  } from "../../lib/purchases";
  import {
    lineVat,
    matchPurchaseVatRates,
    purchaseRates,
    purchaseTotals,
    remapLineVatRates,
  } from "../../lib/purchaseVat";
  import {
    stageAnnouncement,
    stageKey,
    stageSentence,
    type ReadingState,
  } from "../../lib/readingProgress";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import {
    prepareReceiptFile,
    readInvoice as sendInvoice,
    readSavedReceipt,
    type ReadEngine,
    type ReadResult,
  } from "../../lib/upload";
  import {
    ratesOn,
    type RateChange,
    type VatRatePair,
  } from "../../lib/vatRates";
  import { money, plantName, type BatchPrefill } from "../../lib/work";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import DayPicker from "../DayPicker.svelte";
  import HelpTip from "../HelpTip.svelte";
  import ReadingProgress from "../ReadingProgress.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import PurchaseDetail from "./PurchaseDetail.svelte";
  import QuickPlantCreateModal from "./QuickPlantCreateModal.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";

  let {
    startNew = false,
    purchaseId = null,
    onBack,
    onStartBatch,
    onOpenSupplier,
    onOpenSeedStock,
    onOpenLifecycle,
    onAsk,
  }: {
    startNew?: boolean;
    purchaseId?: string | null;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onOpenSupplier?: (supplierId: string) => void;
    onOpenSeedStock?: (seedStockId: string) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onAsk?: (about: import("../../lib/assistant.svelte").AskAbout) => void;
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
    /** True when the item was bought for something other than the nursery. */
    notForNursery?: boolean;
    /** Why a line read from an invoice is in doubt, or null. */
    unsureReason: string | null;
    kindSuggested?: boolean;
    seedDetails?: Schemas["DraftSeedDetails"] | null;
    seedStockDescription?: string;
    plantId?: string;
    plantMatches?: readonly Schemas["MatchedPlant"][];
    suggestedCommonName?: string | null;
    suggestedVariety?: string | null;
    suggestedCategory?: string | null;
    suggestedVatBand?: Schemas["VatBand"] | null;
    seedEdited?: boolean;
  }

  const today = () => isoDay(new Date());
  let fallbackRates = $state<VatRatePair>({ standard: 20, reduced: 5 });
  let rateChanges = $state<RateChange[]>([]);
  let draftRates = $state<VatRatePair | null>(null);
  let ratesKnown = $state<boolean | null>(null);

  let purchases = $state<Purchase[]>([]);
  /** Invoices someone voided by hand, kept so they can still be looked at. */
  let voidedPurchases = $state<Purchase[]>([]);
  let showVoided = $state(false);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let createPlantLineKey = $state<string | null>(null);
  let createPlantInitial = $state<SeedLinePlantDraft>({
    commonName: "",
    variety: "",
    botanicalName: "",
    category: "",
    vatBand: "Standard",
  });

  // Navigation within Purchases: list, add/edit form, or single purchase details.
  let view = $state<"list" | "form" | "detail">(
    untrack(() => (startNew ? "form" : "list")),
  );
  let selectedId = $state<string | null>(null);
  let checkNewSeed = $state(false);
  let editing = $state<Purchase | null>(null);

  // List filters and sorting.
  let query = $state("");
  let unpaidOnly = $state(false);
  let seedOnly = $state(false);
  let sortBy = $state<PurchaseSortBy>("date");
  let sortDir = $state<SortDirection>("desc");
  let previewRowId = $state<string | null>(null);

  // Add/edit form state.
  type PurchaseStep = 1 | 2 | 3;
  let purchaseStep = $state<PurchaseStep>(1);
  let supplierId = $state("");
  let purchasedOn = $state(today());
  let reference = $state("");
  let nextReadEngine: ReadEngine = "local";
  let lastReadEngine = $state<ReadEngine>("local");

  const selectedSupplierName = $derived(
    suppliers.find((item) => item.id === supplierId)?.name ??
      (editing && editing.supplierId === supplierId
        ? editing.supplierName
        : ""),
  );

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
    vat: "",
    vatTyped: false,
    kind: "Plants",
    unsureReason: null,
    seedStockDescription: "",
    plantId: "",
    plantMatches: [],
    seedEdited: false,
  });

  let lines = $state<FormLine[]>([emptyLine(20)]);
  const formHasSeed = $derived(lines.some((line) => line.kind === "Seed"));
  const purchaseSteps = $derived<readonly string[]>(
    editing
      ? ["Supplier and details", "Items and costs", "Check and save"]
      : formHasSeed
        ? [
            "Invoice and details",
            "Items and costs",
            "Check and save",
            "Put new seed in stock",
          ]
        : ["Invoice and details", "Items and costs", "Check and save"],
  );
  const canReadWithAi = $derived(assistant.canAsk);
  const canRereadCurrentWithAi = $derived.by(() => {
    if (!canReadWithAi || reading) return false;
    if (pendingInvoiceFile) {
      const isPdf =
        pendingInvoiceFile.type === "application/pdf" ||
        pendingInvoiceFile.name.toLowerCase().endsWith(".pdf");
      return isPdf || assistant.readsImages;
    }
    if (savedReceiptPreview) {
      return savedReceiptPreview.isPdf || assistant.readsImages;
    }
    return false;
  });
  const totalBatches = $derived(
    lines.reduce((sum, line) => sum + line.batchCount, 0),
  );
  const headerLocked = $derived(editing !== null && totalBatches > 0);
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
  let progress = $state<ReadingState | null>(null);
  const reading = $derived(progress !== null);
  let stopReading: AbortController | null = null;
  let readToken = 0;

  // Kept when an invoice is uploaded so saving the purchase automatically attaches it as a receipt.
  let pendingInvoiceFile = $state<File | null>(null);
  let pendingInvoiceUrl = $state<string | null>(null);
  let savedReceiptPreview = $state<{
    id: string;
    url: string;
    isPdf: boolean;
  } | null>(null);
  const editingReceipts = $derived(editing ? purchaseReceipts(editing) : []);
  const activePreview = $derived(
    pendingInvoiceUrl && pendingInvoiceFile
      ? {
          url: pendingInvoiceUrl,
          isPdf:
            pendingInvoiceFile.type === "application/pdf" ||
            pendingInvoiceFile.name.toLowerCase().endsWith(".pdf"),
          title: "Uploaded invoice",
        }
      : savedReceiptPreview
        ? {
            url: savedReceiptPreview.url,
            isPdf: savedReceiptPreview.isPdf,
            title: "Saved invoice",
          }
        : null,
  );

  function clearPendingInvoice() {
    if (pendingInvoiceUrl) {
      URL.revokeObjectURL(pendingInvoiceUrl);
      pendingInvoiceUrl = null;
    }
    pendingInvoiceFile = null;
    savedReceiptPreview = null;
  }

  function setPendingInvoice(file: File | null) {
    clearPendingInvoice();
    if (!file) return;
    pendingInvoiceFile = file;
    pendingInvoiceUrl = URL.createObjectURL(file);
  }

  function cancelRead() {
    readToken += 1;
    const controller = stopReading;
    stopReading = null;
    progress = null;
    controller?.abort();
  }

  onDestroy(() => {
    cancelRead();
    clearPendingInvoice();
  });

  let readOutcome = $state<ReadNotice | null>(null);
  let announcement = $state("");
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
  let stepHeading = $state<HTMLHeadingElement>();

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
  function parseStrictMoney(raw: string): number | null {
    const trimmed = raw.trim().replace(/^£\s*/, "");
    if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(trimmed)) {
      return null;
    }
    const value = Number(trimmed);
    return Number.isFinite(value) && value >= 0 && value <= 100_000_000
      ? value
      : null;
  }

  function isValidMoneyText(raw: string): boolean {
    return parseStrictMoney(raw) !== null;
  }

  function isValidQuantityText(raw: string): boolean {
    const trimmed = raw.trim();
    if (trimmed === "") return true;
    if (!/^\d+$/.test(trimmed)) return false;
    const value = Number(trimmed);
    return Number.isInteger(value) && value > 0 && value <= 1_000_000;
  }

  type DraftIssue = {
    step: 1 | 2;
    message: string;
    lineKey?: string;
    field?: "description" | "quantity" | "net" | "vat";
  };

  function validateStep2Lines(): DraftIssue | null {
    if (lines.length === 0) {
      return {
        step: 2,
        message: "Please add at least one item before continuing.",
      };
    }
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      if (line.description.trim() === "") {
        return {
          step: 2,
          message: "Please enter a description for each item.",
          lineKey: line.key,
          field: "description",
        };
      }
      if (!isValidQuantityText(line.quantity)) {
        return {
          step: 2,
          message:
            "Please enter a whole number greater than zero for quantity, or leave it blank.",
          lineKey: line.key,
          field: "quantity",
        };
      }
      if (!isValidMoneyText(line.net)) {
        return {
          step: 2,
          message:
            "Please enter a cost before VAT with up to two decimal places for each item.",
          lineKey: line.key,
          field: "net",
        };
      }
      const vatText = (vats[index] ?? "").trim();
      if (vatText !== "" && !isValidMoneyText(vatText)) {
        return {
          step: 2,
          message:
            "Please enter VAT with up to two decimal places for each item.",
          lineKey: line.key,
          field: "vat",
        };
      }
    }
    return null;
  }

  function validatePurchaseDraft(): DraftIssue | null {
    if (!supplierId) {
      return {
        step: 1,
        message: "Please choose a supplier before continuing.",
      };
    }
    return validateStep2Lines();
  }

  const linesReady = $derived(validateStep2Lines() === null);

  async function focusStepHeading() {
    await tick();
    stepHeading?.focus({ preventScroll: true });
  }

  async function showDraftIssue(issue: DraftIssue) {
    problem = issue.message;
    purchaseStep = issue.step;
    await tick();
    if (issue.step === 1) {
      supplierSelect?.focus();
      return;
    }
    if (issue.lineKey && issue.field) {
      const card = formElement?.querySelector<HTMLElement>(
        `[data-line-key="${issue.lineKey}"]`,
      );
      const input = card?.querySelector<HTMLInputElement>(
        `[data-field="${issue.field}"]`,
      );
      if (input) {
        input.focus();
        return;
      }
    }
    stepHeading?.focus({ preventScroll: true });
  }

  function nextPurchaseStep() {
    if (purchaseStep === 1) {
      if (!supplierId) {
        void showDraftIssue({
          step: 1,
          message: "Please choose a supplier before continuing.",
        });
        return;
      }
      problem = "";
      purchaseStep = 2;
      void focusStepHeading();
      return;
    }

    if (purchaseStep === 2) {
      const issue = validatePurchaseDraft();
      if (issue) {
        void showDraftIssue(issue);
        return;
      }
      problem = "";
      purchaseStep = 3;
      void focusStepHeading();
    }
  }

  function prevPurchaseStep() {
    problem = "";
    if (purchaseStep > 1) {
      purchaseStep = (purchaseStep - 1) as PurchaseStep;
      void focusStepHeading();
    }
  }

  function skipToTotals() {
    const issue = validatePurchaseDraft();
    if (issue) {
      void showDraftIssue(issue);
      return;
    }
    problem = "";
    purchaseStep = 3;
    void focusStepHeading();
  }

  const selectedPurchase = $derived(
    selectedId
      ? (purchases.find((purchase) => purchase.id === selectedId) ??
          voidedPurchases.find((purchase) => purchase.id === selectedId) ??
          null)
      : null,
  );

  const visiblePurchases = $derived(
    filterAndSortPurchases(showVoided ? voidedPurchases : purchases, {
      query,
      unpaidOnly,
      seedOnly,
      sortBy,
      sortDir,
    }),
  );

  const unpaidCount = $derived(
    purchases.filter((purchase) => !purchase.paidOn).length,
  );
  const seedPurchaseCount = $derived(
    purchases.filter((purchase) => hasSeedItems(purchase)).length,
  );

  const maxInvoiceBytes = 10 * 1024 * 1024;
  let problem = $state("");
  const setProblem = (message: string) => (problem = message);

  const owed = $derived(
    purchases
      .filter((purchase) => !purchase.paidOn)
      .reduce((total, purchase) => total + purchaseTotal(purchase), 0),
  );

  crumbs(() => {
    if (view === "detail" && selectedPurchase) {
      return [{ label: selectedPurchase.supplierName }];
    }
    if (view === "form") {
      return [{ label: editing ? "Change purchase" : "Add a purchase" }];
    }
    return [];
  });

  let lastLinkedPurchaseId = "";
  $effect(() => {
    if (purchaseId && purchaseId !== lastLinkedPurchaseId) {
      lastLinkedPurchaseId = purchaseId;
      selectedId = purchaseId;
      view = "detail";
    }
  });

  function openList() {
    cancelRead();
    clearPendingInvoice();
    editing = null;
    selectedId = null;
    view = "list";
    problem = "";
  }

  function openDetail(id: string) {
    cancelRead();
    clearPendingInvoice();
    editing = null;
    selectedId = id;
    view = "detail";
    problem = "";
  }

  function openNewPurchase() {
    reset();
    view = "form";
  }

  function toggleSort(column: PurchaseSortBy) {
    if (sortBy === column) {
      sortDir = sortDir === "asc" ? "desc" : "asc";
    } else {
      sortBy = column;
      sortDir = column === "supplier" ? "asc" : "desc";
    }
  }

  function setMobileSort(value: string) {
    const [column, dir] = value.split(":") as [PurchaseSortBy, SortDirection];
    sortBy = column;
    sortDir = dir;
  }

  async function focusOutcome() {
    await tick();
    outcomeElement?.focus();
  }

  async function goToNextUnsure() {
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

    if (purchaseStep !== 2) {
      purchaseStep = 2;
      await tick();
    }

    const targetLine = lines[nextIndex];
    lastJumpedKey = targetLine.key;
    const card = formElement?.querySelector<HTMLElement>(
      `[data-line-key="${targetLine.key}"]`,
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    card?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
    const field = unsureField(targetLine.unsureReason, ratesKnown !== false);
    const input = field
      ? card?.querySelector<HTMLInputElement | HTMLSelectElement>(
          `[data-field="${field}"]`,
        )
      : null;
    input?.focus({ preventScroll: true });
  }

  const runInvoiceRead = (
    runner: (
      onProgress: (state: ReadingState) => void,
      signal: AbortSignal,
    ) => Promise<ReadResult>,
    options: {
      pendingFile?: File | null;
      savedPreview?: { id: string; url: string; isPdf: boolean } | null;
      clearInput?: () => void;
    } = {},
  ) => {
    cancelRead();
    const token = readToken;
    const stale = () => token !== readToken;

    return attempt(
      async () => {
        const controller = new AbortController();
        stopReading = controller;
        readOutcome = null;
        let lastStageKey = "";

        try {
          const result = await runner((state) => {
            if (stale()) {
              return;
            }

            progress = state;
            const key = stageKey(state);

            if (key !== lastStageKey) {
              lastStageKey = key;
              announcement = stageAnnouncement(state);
            }
          }, controller.signal);

          if (stale()) {
            return;
          }

          options.clearInput?.();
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

          if (options.pendingFile) {
            setPendingInvoice(options.pendingFile);
          } else if (options.savedPreview) {
            clearPendingInvoice();
            savedReceiptPreview = options.savedPreview;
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

  const pickInvoiceToRead = (engine: ReadEngine) => {
    nextReadEngine = engine;
    invoiceInput?.click();
  };

  const readInvoice = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const rawFile = input.files?.[0];
    const engine = nextReadEngine;
    nextReadEngine = "local";

    if (!rawFile) {
      return;
    }

    return attempt(async () => {
      const file = await prepareReceiptFile(rawFile);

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

      lastReadEngine = engine;
      await runInvoiceRead(
        (onProgress, signal) => sendInvoice(file, onProgress, signal, engine),
        {
          pendingFile: file,
          clearInput: () => {
            input.value = "";
          },
        },
      );
    }, setProblem);
  };

  const readSavedPurchaseReceipt = (
    purchase: Purchase,
    receiptId: string,
    engine: ReadEngine = "local",
  ) => {
    const receipts = purchaseReceipts(purchase);
    const receipt = receipts.find((item) => item.id === receiptId);
    if (!editing || editing.id !== purchase.id || view !== "form") {
      editPurchase(purchase);
    }
    const savedPreview = receipt
      ? {
          id: receipt.id,
          url: `/api/purchases/receipts/${receipt.id}`,
          isPdf: !isImageReceipt(receipt),
        }
      : null;
    savedReceiptPreview = savedPreview;
    lastReadEngine = engine;
    return runInvoiceRead(
      (onProgress, signal) =>
        readSavedReceipt(receiptId, onProgress, signal, engine),
      { savedPreview },
    );
  };

  const rereadCurrentWithAi = () => {
    if (pendingInvoiceFile) {
      const file = pendingInvoiceFile;
      lastReadEngine = "ai";
      return runInvoiceRead(
        (onProgress, signal) => sendInvoice(file, onProgress, signal, "ai"),
        { pendingFile: file },
      );
    }
    if (savedReceiptPreview && editing) {
      return readSavedPurchaseReceipt(editing, savedReceiptPreview.id, "ai");
    }
    return undefined;
  };

  function fillFromDraft(draft: Schemas["InvoiceDraft"]) {
    const previousRates = formRates;
    const nextDate = headerLocked ? purchasedOn : (draft.date ?? purchasedOn);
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
    if (!headerLocked) {
      purchasedOn = nextDate;
      readDate = draft.date ?? null;
      if (supplier) {
        supplierId = supplier.id;
        readSupplierId = supplier.id;
      }
    }
    draftRates = nextDraftRates;

    let matchedLockedNotice = false;
    if (draft.lines.length > 0) {
      const lockedLines = editing
        ? lines.filter((line) => line.batchCount > 0)
        : [];
      const readLines = draftFormLines(draft, rates).map((line) => ({
        ...line,
        key: crypto.randomUUID(),
        replacesLineId: null,
        batchCount: 0,
      }));

      if (lockedLines.length === 0) {
        lines = readLines;
      } else {
        matchedLockedNotice = true;
        const normalise = (text: string) =>
          text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
        const remaining = [...readLines];
        const exactMerged: Record<string, FormLine> = {};
        const lockedNorms = lockedLines.map((line) =>
          normalise(line.description),
        );
        // Pass 1: 1-to-1 exact normalised description match (unique on both sides).
        for (let i = 0; i < lockedLines.length; i++) {
          const locked = lockedLines[i];
          const lockedNorm = lockedNorms[i];
          if (lockedNorms.filter((n) => n === lockedNorm).length !== 1) {
            continue;
          }
          const exactIndices = remaining
            .map((candidate, index) =>
              normalise(candidate.description) === lockedNorm ? index : -1,
            )
            .filter((index) => index >= 0);
          if (exactIndices.length === 1) {
            const [matched] = remaining.splice(exactIndices[0], 1);
            exactMerged[locked.key] = {
              ...matched,
              key: locked.key,
              replacesLineId: locked.replacesLineId,
              batchCount: locked.batchCount,
              kind: locked.kind,
            };
          }
        }
        // Pass 2: 1-to-1 unambiguous substring match across remaining unmatched locked lines.
        const unmatchedLocked = lockedLines.filter(
          (locked) => !exactMerged[locked.key],
        );
        const subPairs = new Array<{ locked: FormLine; candIndex: number }>();
        const subFit = (a: string, b: string) =>
          a.length >= 6 && (b.includes(a) || a.includes(b));
        for (const locked of unmatchedLocked) {
          const lockedNorm = normalise(locked.description);
          const candIndices = remaining
            .map((candidate, index) =>
              subFit(lockedNorm, normalise(candidate.description)) ? index : -1,
            )
            .filter((index) => index >= 0);
          if (candIndices.length === 1) {
            const candNorm = normalise(remaining[candIndices[0]].description);
            const reverseMatches = unmatchedLocked.filter((other) =>
              subFit(normalise(other.description), candNorm),
            ).length;
            if (reverseMatches === 1) {
              subPairs.push({ locked, candIndex: candIndices[0] });
            }
          }
        }
        const subMerged: Record<string, FormLine> = {};
        const consumedIndices: Record<number, boolean> = {};
        for (const pair of subPairs) {
          consumedIndices[pair.candIndex] = true;
          const matched = remaining[pair.candIndex];
          subMerged[pair.locked.key] = {
            ...matched,
            key: pair.locked.key,
            replacesLineId: pair.locked.replacesLineId,
            batchCount: pair.locked.batchCount,
            kind: pair.locked.kind,
          };
        }
        const leftoverRead = remaining.filter(
          (_, index) => !consumedIndices[index],
        );
        const mergedLocked = lockedLines.map(
          (locked) =>
            exactMerged[locked.key] ??
            subMerged[locked.key] ?? { ...locked, unsureReason: "CheckAmount" },
        );
        lines = [...mergedLocked, ...leftoverRead];
      }
    } else if (ratesKnown !== false) {
      lines = remapLineVatRates(lines, previousRates, effectiveRates);
    }

    filledFromInvoice =
      draft.lines.length > 0 ||
      Boolean(draft.reference || draft.date || supplier);
    invoiceTotals = draft.totals ?? null;
    lastJumpedKey = null;
    const matchedSupplierName = headerLocked
      ? (editing?.supplierName ?? supplier?.name ?? null)
      : (supplier?.name ?? null);
    const notes = readNotes(draft, rates, matchedSupplierName);
    readOutcome = matchedLockedNotice
      ? {
          ...notes,
          toCheck: [
            ...notes.toCheck,
            "Some lines on this purchase already have batches started from them, so please check those rows carefully before saving.",
          ],
        }
      : notes;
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

  async function clearForm() {
    if (editing) {
      editPurchase(editing);
      await tick();
      return;
    }

    if (supplierId === readSupplierId) {
      supplierId = "";
    }

    if (purchasedOn === readDate) {
      purchasedOn = today();
    }

    clearPendingInvoice();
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
    purchaseStep = 1;
    await tick();
    supplierSelect?.focus();
  }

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

      if (untouched) {
        lines = remapLineVatRates(lines, previousRates, formRates);
      }
    } catch {
      ratesKnown = false;
    }
  }

  async function load() {
    const everything =
      (
        await api.GET("/api/purchases", {
          params: { query: { includeVoided: true } },
        })
      ).data ?? [];
    purchases = everything.filter((item) => !item.voided);
    voidedPurchases = everything.filter(voidedByHand);
    if (voidedPurchases.length === 0) showVoided = false;
    if (
      view === "detail" &&
      selectedId &&
      !purchases.some((item) => item.id === selectedId) &&
      !voidedPurchases.some((item) => item.id === selectedId)
    ) {
      selectedId = null;
      view = "list";
    }
  }

  onMount(() =>
    attempt(async () => {
      await Promise.all([load(), loadRates()]);
      const [supplierRes, plantRes] = await Promise.all([
        api.GET("/api/suppliers"),
        api.GET("/api/plants"),
      ]);
      suppliers = supplierRes.data ?? [];
      plants = (plantRes.data ?? []).filter((plant) => !plant.archived);
    }, setProblem),
  );

  async function enrichSeedLine(key: string) {
    const line = lines.find((item) => item.key === key);
    if (!line || line.kind !== "Seed" || !line.description.trim()) return;
    try {
      const { response, data } = await api.POST(
        "/api/purchases/parse-seed-lines",
        {
          body: { descriptions: [line.description] },
        },
      );
      if (!response.ok || !data || data.length === 0) return;
      const parsed = data[0];
      const target = lines.find((item) => item.key === key);
      if (!target || target.kind !== "Seed") return;
      target.seedDetails = parsed.seedDetails;
      target.plantMatches = parsed.plantMatches;
      target.suggestedCommonName = parsed.suggestedCommonName ?? null;
      target.suggestedVariety = parsed.suggestedVariety ?? null;
      target.suggestedCategory = parsed.suggestedCategory ?? null;
      target.suggestedVatBand = parsed.suggestedVatBand ?? null;
      if (!target.seedEdited) {
        target.seedStockDescription = parsed.seedDetails.displayName ?? "";
      }
      if (!target.plantId && parsed.suggestedPlantId) {
        target.plantId = parsed.suggestedPlantId;
      }
    } catch {
      // Ignore parse-seed-lines lookup failures so manual entry stays unblocked.
    }
  }

  function openCreatePlantModal(line: FormLine) {
    createPlantInitial = buildSeedLinePlantDraft(line);
    createPlantLineKey = line.key;
  }

  function handleInlinePlantCreated(created: Schemas["PlantResponse"]) {
    plants = [...plants.filter((p) => p.id !== created.id), created].sort(
      (a, b) =>
        plantName(a.commonName, a.variety).localeCompare(
          plantName(b.commonName, b.variety),
        ),
    );
    if (createPlantLineKey) {
      const target = lines.find((item) => item.key === createPlantLineKey);
      if (target) {
        target.plantId = created.id;
      }
    }
    createPlantLineKey = null;
  }

  function reset() {
    cancelRead();
    clearPendingInvoice();
    editing = null;
    purchaseStep = 1;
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

  function editPurchase(purchase: Purchase) {
    cancelRead();
    clearPendingInvoice();
    editing = purchase;
    purchaseStep = 1;
    selectedId = purchase.id;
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
      notForNursery: line.notForNursery,
      unsureReason: null,
      seedStockDescription: "",
      plantId: "",
      plantMatches: [],
      seedEdited: false,
    }));
    view = "form";
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    if (busy || reading) return;
    if (purchaseStep < 3) {
      nextPurchaseStep();
      return;
    }
    const issue = validatePurchaseDraft();
    if (issue) {
      void showDraftIssue(issue);
      return;
    }
    return attempt(async () => {
      busy = true;
      try {
        if (editing) {
          const { response, data, error } = await api.POST(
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
                  netCost: parseStrictMoney(line.net) ?? 0,
                  vat:
                    (vats[index] ?? "").trim() === ""
                      ? 0
                      : (parseStrictMoney(vats[index]) ?? 0),
                  kind: line.kind,
                  notForNursery: line.notForNursery ?? false,
                  replacesLineId: line.replacesLineId,
                  plantId:
                    line.kind === "Seed" && !line.notForNursery && line.plantId
                      ? line.plantId
                      : null,
                  seedStockDescription:
                    line.kind === "Seed" &&
                    !line.notForNursery &&
                    line.seedStockDescription?.trim()
                      ? line.seedStockDescription.trim()
                      : null,
                })),
              },
            },
          );

          if (response.ok) {
            const nextId = data?.id ?? editing.id;
            const invoiceFile = pendingInvoiceFile;
            let receiptWarning = "";
            if (nextId && invoiceFile) {
              try {
                const upload = await fetch(
                  `/api/purchases/${nextId}/receipts`,
                  {
                    method: "POST",
                    body: invoiceFile,
                  },
                );
                if (!upload.ok) {
                  receiptWarning =
                    "The changes were saved, but the new invoice couldn't be attached as a receipt. You can add it from the Invoice tab.";
                }
              } catch {
                receiptWarning =
                  "The changes were saved, but the new invoice couldn't be attached as a receipt. You can add it from the Invoice tab.";
              }
            }
            const savedSeedLines = lines.some((line) => line.kind === "Seed");
            reset();
            await load();
            problem = receiptWarning;
            selectedId = nextId;
            checkNewSeed = savedSeedLines;
            view = purchases.some((item) => item.id === nextId)
              ? "detail"
              : "list";
          } else {
            const refused = error as
              { reason?: string; message?: string } | undefined;
            const reason = refused?.reason;
            problem = correctionProblem(
              response.status,
              reason,
              refused?.message,
            );

            if (response.status === 404 || reason === "IdInUse") {
              await load();
            }
          }
        } else {
          const invoiceFile = pendingInvoiceFile;
          const { response, data } = await api.POST("/api/purchases", {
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
                notForNursery: line.notForNursery ?? false,
                plantId:
                  line.kind === "Seed" && !line.notForNursery && line.plantId
                    ? line.plantId
                    : null,
                seedStockDescription:
                  line.kind === "Seed" &&
                  !line.notForNursery &&
                  line.seedStockDescription?.trim()
                    ? line.seedStockDescription.trim()
                    : null,
              })),
            },
          });

          if (response.ok) {
            const createdId = data?.id ?? null;
            let receiptWarning = "";
            if (createdId && invoiceFile) {
              try {
                const upload = await fetch(
                  `/api/purchases/${createdId}/receipts`,
                  {
                    method: "POST",
                    body: invoiceFile,
                  },
                );
                if (!upload.ok) {
                  receiptWarning =
                    "The purchase was saved, but its invoice couldn't be attached as a receipt. You can add it below.";
                }
              } catch {
                receiptWarning =
                  "The purchase was saved, but its invoice couldn't be attached as a receipt. You can add it below.";
              }
            }
            const savedSeedLines = lines.some((line) => line.kind === "Seed");
            reset();
            await load();
            problem = receiptWarning;
            if (createdId && purchases.some((item) => item.id === createdId)) {
              selectedId = createdId;
              checkNewSeed = savedSeedLines;
              view = "detail";
            } else {
              view = "list";
            }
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
      busy = true;
      try {
        await api.POST("/api/purchases/{id}/paid", {
          params: { path: { id } },
          body: { paidOn },
        });
        await load();
      } finally {
        busy = false;
      }
    }, setProblem);

  const addReceipt = (purchaseIdToAttach: string, event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const rawFile = input.files?.[0];

    if (!rawFile) {
      return;
    }

    return attempt(async () => {
      busy = true;
      try {
        const file = await prepareReceiptFile(rawFile);
        const response = await fetch(
          `/api/purchases/${purchaseIdToAttach}/receipts`,
          {
            method: "POST",
            body: file,
          },
        );

        input.value = "";

        if (response.ok) {
          problem = "";
          await load();
        } else {
          problem =
            response.status === 413
              ? "That file is bigger than 10 MB. Please choose a smaller one."
              : response.status === 415
                ? "Please choose a photo (JPEG, PNG or WebP) or a PDF."
                : response.status === 404
                  ? "This purchase changed before the receipt could be saved. Please refresh and try again."
                  : "That receipt couldn't be saved just now. Please try again.";
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  const removeReceipt = (purchaseIdForReceipt: string, receiptId: string) => {
    if (!confirm("Remove this invoice or receipt from the purchase?")) {
      return;
    }

    return attempt(async () => {
      busy = true;
      try {
        const { response } = await api.DELETE(
          "/api/purchases/{purchaseId}/receipts/{receiptId}",
          {
            params: {
              path: { purchaseId: purchaseIdForReceipt, receiptId },
            },
          },
        );
        if (response.ok) {
          problem = "";
          await load();
        } else {
          problem = "That receipt couldn't be removed just now.";
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  /** Voids a duplicate invoice. Returns why it was refused, or null once it is voided. */
  const voidPurchase = async (
    purchase: Purchase,
    reason: string,
  ): Promise<string | null> => {
    busy = true;
    try {
      const { response, error } = await api.POST("/api/purchases/{id}/void", {
        params: { path: { id: purchase.id } },
        body: { reason },
      });
      if (!response.ok) {
        const refused = error as { message?: string } | undefined;
        return (
          refused?.message ??
          "That invoice couldn't be voided just now. Please try again."
        );
      }
      if (editing?.id === purchase.id) {
        reset();
      }
      await load();
      return null;
    } catch {
      return "That invoice couldn't be voided just now. Please try again.";
    } finally {
      busy = false;
    }
  };
  describePage(() => ({
    screenKind: "Buying",
    page: "Buying",
    showing: purchasesShowing({
      shared: assistant.canAskBusinessData,
      query,
      unpaidOnly,
      seedOnly,
      showVoided,
    }),
  }));
</script>

<main>
  {#if view === "detail" && selectedPurchase}
    <PurchaseDetail
      purchase={selectedPurchase}
      {busy}
      {problem}
      {checkNewSeed}
      {onOpenLifecycle}
      onBack={() => {
        checkNewSeed = false;
        openList();
      }}
      {onOpenSupplier}
      {onOpenSeedStock}
      onPurchaseChanged={load}
      onEdit={editPurchase}
      onSetPaid={setPaid}
      onAddReceipt={addReceipt}
      onReadReceipt={readSavedPurchaseReceipt}
      onRemoveReceipt={removeReceipt}
      onVoid={voidPurchase}
      {onStartBatch}
      {onAsk}
    />
  {:else if view === "form"}
    <div class="stack">
      <div class="form-top-bar">
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => {
            if (editing && selectedId) {
              openDetail(selectedId);
            } else {
              openList();
            }
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {editing ? "Back to purchase" : "Back to purchases"}
        </button>
      </div>

      <h1>{editing ? "Change this purchase" : "Add a purchase"}</h1>
      <WizardSteps
        steps={purchaseSteps}
        current={purchaseStep}
        label="Purchase steps"
        busy={busy || reading}
        canVisit={(target) => target < purchaseStep}
        onSelect={(target) => {
          problem = "";
          purchaseStep = target as 1 | 2 | 3;
          void focusStepHeading();
        }}
      />

      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      <div class="purchase-form-layout" class:has-preview={!!activePreview}>
        <form
          bind:this={formElement}
          class="form-card stack"
          onsubmit={save}
          novalidate
          data-edit-form
        >
          <p class="visually-hidden" role="status">{announcement}</p>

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
                    onmousedown={(event) => event.preventDefault()}
                    onclick={goToNextUnsure}
                  >
                    <ArrowDown size={16} aria-hidden="true" />
                    {unsureCount === 1
                      ? "Go to the item to check"
                      : "Go to the next item to check"}
                  </button>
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
              {#if filledFromInvoice || (canRereadCurrentWithAi && lastReadEngine !== "ai")}
                <div class="read-notice-foot row">
                  {#if canRereadCurrentWithAi && lastReadEngine !== "ai"}
                    <button
                      type="button"
                      class="secondary compact"
                      disabled={busy || reading}
                      onclick={rereadCurrentWithAi}
                    >
                      <Sparkles size={16} aria-hidden="true" />
                      Try reading with AI instead
                    </button>
                  {/if}
                  {#if filledFromInvoice}
                    <button
                      type="button"
                      class="link-button"
                      onmousedown={(event) => event.preventDefault()}
                      onclick={clearForm}
                    >
                      <Eraser size={16} aria-hidden="true" />
                      {editing ? "Restore original purchase" : "Clear the form"}
                    </button>
                  {/if}
                </div>
              {/if}
            </div>
          {/if}

          {#key purchaseStep}
            <div class="stack wizard-step">
              <h2
                class="wizard-step-title"
                tabindex="-1"
                bind:this={stepHeading}
              >
                {purchaseSteps[purchaseStep - 1]}
              </h2>
              {#if purchaseStep === 1}
                {#if editing}
                  <p class="muted">
                    Whether it's been paid, and any receipts, stay with this
                    purchase when you save your changes.
                  </p>
                {/if}
                <section class="invoice-step invoice-reader card stack tight">
                  <div class="invoice-step-head">
                    <div class="heading-with-help">
                      <h2>
                        {editing
                          ? "Fill in from an invoice"
                          : "Read an invoice, or enter details by hand"}
                      </h2>
                      <HelpTip
                        topic="reading an invoice"
                        text={helpCopy.terms.invoiceReading}
                      />
                    </div>
                    <p class="muted">
                      {editing
                        ? "Read a saved receipt or upload a new PDF, scan or photo to update these items for you to check."
                        : "This works with a digital PDF, a scan or a photo of the invoice. We'll fill in the details for you to check, and keep the file attached as the receipt."}
                    </p>
                  </div>
                  <input
                    bind:this={invoiceInput}
                    class="visually-hidden"
                    type="file"
                    accept="application/pdf,image/*"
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
                    <div class="invoice-step-actions">
                      {#if editing && editingReceipts.length > 0}
                        {#each editingReceipts as receipt, idx (receipt.id)}
                          <button
                            type="button"
                            class="secondary"
                            disabled={busy}
                            onclick={() =>
                              editing &&
                              readSavedPurchaseReceipt(
                                editing,
                                receipt.id,
                                "local",
                              )}
                          >
                            <ScanText size={18} aria-hidden="true" />
                            {editingReceipts.length === 1
                              ? "Read saved invoice"
                              : `Read saved receipt ${idx + 1}`}
                          </button>
                          {#if canReadWithAi && (!isImageReceipt(receipt) || assistant.readsImages)}
                            <button
                              type="button"
                              class="secondary"
                              disabled={busy}
                              onclick={() =>
                                editing &&
                                readSavedPurchaseReceipt(
                                  editing,
                                  receipt.id,
                                  "ai",
                                )}
                            >
                              <Sparkles size={18} aria-hidden="true" />
                              {editingReceipts.length === 1
                                ? "Read saved invoice with AI"
                                : `Read receipt ${idx + 1} with AI`}
                            </button>
                          {/if}
                        {/each}
                      {/if}
                      <button
                        bind:this={chooseInvoiceButton}
                        type="button"
                        class="secondary"
                        disabled={busy}
                        use:tooltip={helpCopy.terms.invoiceReading}
                        onclick={() => pickInvoiceToRead("local")}
                      >
                        <FileUp size={18} aria-hidden="true" />
                        {editing
                          ? "Upload and read another invoice"
                          : "Fill in from an invoice"}
                      </button>
                      {#if canReadWithAi}
                        <button
                          type="button"
                          class="secondary"
                          disabled={busy}
                          use:tooltip={helpCopy.terms.invoiceReading}
                          onclick={() => pickInvoiceToRead("ai")}
                        >
                          <Sparkles size={18} aria-hidden="true" />
                          Read an invoice with AI
                        </button>
                      {/if}
                      {#if pendingInvoiceFile}
                        <span class="muted invoice-attached-note">
                          <Paperclip size={15} aria-hidden="true" />
                          {pendingInvoiceFile.name} will be saved as the receipt.
                        </span>
                      {/if}
                    </div>
                    {#if canReadWithAi}
                      <p class="muted">
                        AI reading is optional: it sends only this invoice
                        document to your configured OpenRouter model with data
                        collection denied (scanned PDFs also use OpenRouter's
                        Mistral OCR parser), and nothing is saved until you
                        check the result.
                      </p>
                    {/if}
                  {/if}
                </section>

                <fieldset class="stack" disabled={reading}>
                  <div class="form-row-grid">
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
                          <option value={editing.supplierId}>
                            {editing.supplierName}
                          </option>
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
                    <label>
                      Invoice reference <input bind:value={reference} />
                    </label>
                  </div>
                  {#if headerLocked}
                    <p class="muted">
                      {totalBatches === 1
                        ? "A batch has already been started from this purchase, so the supplier and date can't be changed."
                        : "Batches have already been started from this purchase, so the supplier and date can't be changed."}
                    </p>
                  {/if}
                </fieldset>
              {:else if purchaseStep === 2}
                <p class="muted">
                  Enter each item with its cost before VAT, and choose whether
                  it is seed, plants or sundries so only growing stock starts
                  batches.
                </p>

                <fieldset class="stack" disabled={reading}>
                  {#each lines as line, index (line.key)}
                    {@const doubtField = unsureField(
                      line.unsureReason,
                      ratesKnown !== false,
                    )}
                    {@const groupedWarning = groupedLineWarning(
                      line.description,
                      line.kind,
                    )}
                    <div
                      class="card purchase-item"
                      class:unsure-card={!!line.unsureReason ||
                        !!groupedWarning}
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
                          >
                            <Check size={16} aria-hidden="true" />
                            This item is right
                          </button>
                        </div>
                      {/if}
                      <label>
                        Item
                        <input
                          data-field="description"
                          class:field-unsure={doubtField === "description"}
                          bind:value={line.description}
                          oninput={() => {
                            if (doubtField === "description") {
                              line.unsureReason = null;
                            }
                          }}
                          onblur={() => {
                            if (line.kind === "Seed") {
                              void enrichSeedLine(line.key);
                            }
                          }}
                          required
                        />
                      </label>
                      <div class="kind-field">
                        <div class="kind-head">
                          <span
                            class="kind-label"
                            id={`kind-label-${line.key}`}
                          >
                            What it is
                          </span>
                          <HelpTip
                            topic="line categories"
                            text={helpCopy.terms.lineKindSummary}
                          />
                        </div>
                        <div
                          class="segmented purchase-kind"
                          role="group"
                          aria-labelledby={`kind-label-${line.key}`}
                        >
                          {#each purchaseLineKinds as kind (kind)}
                            <button
                              type="button"
                              aria-pressed={line.kind === kind}
                              disabled={reading ||
                                (kind === "Sundries" && line.batchCount > 0)}
                              use:tooltip={helpCopy.terms.lineKind[kind]}
                              onclick={() => {
                                line.kind = kind;
                                line.kindSuggested = false;
                                if (kind === "Seed" && !line.seedDetails) {
                                  void enrichSeedLine(line.key);
                                }
                              }}
                            >
                              {kind}
                            </button>
                          {/each}
                        </div>
                      </div>
                      <label class="tick not-for-nursery-tick">
                        <input
                          type="checkbox"
                          bind:checked={line.notForNursery}
                          disabled={reading ||
                            (line.batchCount > 0 && !line.notForNursery)}
                        />
                        Not for the nursery
                        <HelpTip
                          topic="the Not for the nursery tick"
                          text={helpCopy.terms.notForNursery}
                        />
                      </label>
                      {#if line.batchCount > 0 && !line.notForNursery}
                        <p class="muted kind-hint">
                          A batch was started from this item, so it stays as
                          nursery stock.
                        </p>
                      {/if}
                      {#if groupedWarning}
                        <div class="grouped-line-warning" role="status">
                          <TriangleAlert size={16} aria-hidden="true" />
                          <span>{groupedWarning}</span>
                        </div>
                      {/if}
                      {#if line.kind === "Seed" && line.kindSuggested}
                        <p class="muted kind-hint">
                          Suggested as seed{#if line.seedDetails?.seedsPerPacket}
                            · {line.seedDetails.seedsPerPacket} seeds/pkt{/if}{#if line.seedDetails?.sowBy}
                            · Sow by {line.seedDetails
                              .sowBy}{/if}{#if line.seedDetails?.sourceReference}
                            · Lot {line.seedDetails.sourceReference}{/if}.
                        </p>
                      {/if}
                      {#if line.kind === "Seed" && !line.replacesLineId && !line.notForNursery}
                        {@const matches = line.plantMatches ?? []}
                        {@const matchIds = new Set(matches.map((m) => m.id))}
                        {@const otherPlants = plants.filter(
                          (p) => !matchIds.has(p.id),
                        )}
                        <div class="seed-ingestion-panel stack tight">
                          <label>
                            Seed store name
                            <input
                              bind:value={line.seedStockDescription}
                              oninput={() => (line.seedEdited = true)}
                              placeholder={line.seedDetails?.displayName ??
                                (line.description ||
                                  "Clean name for Seed store")}
                            />
                          </label>
                          <div class="seed-plant-row">
                            <label class="seed-plant-select">
                              Match to plant (optional)
                              <select bind:value={line.plantId}>
                                <option value="">
                                  Match later in Seed store
                                </option>
                                {#if matches.length > 0}
                                  <optgroup label="Suggested matches">
                                    {#each matches as candidate (candidate.id)}
                                      <option value={candidate.id}>
                                        {plantName(
                                          candidate.commonName,
                                          candidate.variety,
                                        )}{candidate.botanicalName
                                          ? ` (${candidate.botanicalName})`
                                          : ""}
                                      </option>
                                    {/each}
                                  </optgroup>
                                {/if}
                                {#if otherPlants.length > 0}
                                  <optgroup label="All nursery plants">
                                    {#each otherPlants as plant (plant.id)}
                                      <option value={plant.id}>
                                        {plantName(
                                          plant.commonName,
                                          plant.variety,
                                        )}{plant.botanicalName
                                          ? ` (${plant.botanicalName})`
                                          : ""}
                                      </option>
                                    {/each}
                                  </optgroup>
                                {/if}
                              </select>
                            </label>
                            <button
                              type="button"
                              class="secondary create-plant-btn"
                              disabled={busy || reading}
                              onclick={() => openCreatePlantModal(line)}
                            >
                              <Plus size={16} aria-hidden="true" />
                              Create new plant
                            </button>
                          </div>
                          {#if line.seedDetails?.supplierCode || line.seedDetails?.inlinePassport?.botanicalName || line.seedDetails?.inlinePassport?.originCountry}
                            <p class="muted kind-hint">
                              Saved to Seed store{#if line.seedDetails?.supplierCode}
                                · Code {line.seedDetails
                                  .supplierCode}{/if}{#if line.seedDetails?.inlinePassport?.botanicalName}
                                · {line.seedDetails.inlinePassport
                                  .botanicalName}{/if}{#if line.seedDetails?.inlinePassport?.originCountry}
                                · Origin {line.seedDetails.inlinePassport
                                  .originCountry}{/if}.
                            </p>
                          {/if}
                        </div>
                      {/if}
                      {#if line.kind === "Sundries"}
                        <p class="muted kind-hint">
                          Sundries cover compost, pots, carriage and other
                          supplies that don't become batches.
                        </p>
                      {/if}
                      <div class="item-numbers-grid">
                        <label>
                          Quantity
                          <input
                            data-field="quantity"
                            bind:value={line.quantity}
                            inputmode="numeric"
                          />
                        </label>
                        <label>
                          Cost before VAT (£)
                          <input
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
                          />
                        </label>
                      </div>
                      <div class="purchase-vat">
                        {#if ratesKnown !== false}
                          <label>
                            VAT rate
                            <select
                              data-field="vatRate"
                              class:field-unsure={doubtField === "vatRate"}
                              value={line.vatRate}
                              onchange={(event) => {
                                line.vatRate = Number(
                                  event.currentTarget.value,
                                );
                                line.vatTyped = false;
                                if (doubtField === "vatRate") {
                                  line.unsureReason = null;
                                }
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
                              if (
                                ratesKnown !== false &&
                                line.vat.trim() === ""
                              ) {
                                line.vatTyped = false;
                              }
                            }}
                            inputmode="decimal"
                          />
                        </label>
                      </div>
                      {#if lines.length > 1 && line.batchCount === 0}
                        <button
                          type="button"
                          class="link-button"
                          onclick={() =>
                            (lines = lines.filter(
                              (other) => other.key !== line.key,
                            ))}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          Remove this item
                        </button>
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
                      The VAT rates couldn't be fetched just now, so please type
                      in the VAT for each item.
                    </p>
                  {/if}

                  <div class="row">
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => lines.push(emptyLine())}
                    >
                      Add another item
                    </button>
                    {#if lines.some((line) => line.kind === "Plants")}
                      <button
                        type="button"
                        class="secondary"
                        onclick={() => {
                          for (const line of lines) {
                            if (line.kind === "Plants") {
                              line.kind = "Seed";
                              line.kindSuggested = false;
                              if (
                                !line.seedDetails &&
                                line.description.trim()
                              ) {
                                void enrichSeedLine(line.key);
                              }
                            }
                          }
                        }}
                      >
                        Mark all plants as seed
                      </button>
                    {/if}
                  </div>
                  <p class="muted purchase-running-total">
                    Running total with VAT: <strong>{money(sums.total)}</strong>
                    across {lines.length}
                    {lines.length === 1 ? "item" : "items"}.
                  </p>
                </fieldset>
              {:else}
                <p class="muted">
                  Check the supplier, items and VAT breakdown against the
                  invoice before you save this purchase.
                </p>

                <fieldset class="stack" disabled={reading}>
                  <dl class="facts card purchase-review">
                    <dt>Supplier</dt>
                    <dd>{selectedSupplierName || "Not chosen"}</dd>
                    <dt>Date</dt>
                    <dd>{dayLabel(purchasedOn)}</dd>
                    {#if reference.trim()}
                      <dt>Invoice reference</dt>
                      <dd>{reference.trim()}</dd>
                    {/if}
                    <dt>Items</dt>
                    <dd>
                      <ul class="purchase-review-lines">
                        {#each lines as line, index (line.key)}
                          <li>
                            <span>
                              {line.description || "Untitled item"}
                              <span class="muted">({line.kind})</span>
                              {#if line.notForNursery}
                                <span class="muted review-seed-note">
                                  Not for the nursery, so it won't go into
                                  stock.
                                </span>
                              {/if}
                              {#if line.kind === "Seed" && !line.replacesLineId && !line.notForNursery && (line.seedStockDescription?.trim() || line.plantId)}
                                {@const matchedPlant = plants.find(
                                  (p) => p.id === line.plantId,
                                )}
                                <span class="muted review-seed-note">
                                  Seed store: {line.seedStockDescription?.trim() ||
                                    line.description}{#if matchedPlant}
                                    · {plantName(
                                      matchedPlant.commonName,
                                      matchedPlant.variety,
                                    )}{/if}
                                </span>
                              {/if}
                            </span>
                            <span>
                              {money(Number(line.net) || 0)} + {money(
                                Number(vats[index] || 0),
                              )} VAT
                            </span>
                          </li>
                        {/each}
                      </ul>
                    </dd>
                  </dl>

                  <div class="card purchase-sums">
                    <p>Cost before VAT: {money(sums.net)}</p>
                    {#if ratesKnown === false}
                      <p>VAT: {money(totalVat)}</p>
                    {:else}
                      {#each sums.vat as rate (rate.rate)}
                        <p>VAT at {rate.rate}%: {money(rate.vat)}</p>
                      {/each}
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
                        The VAT on each item is worked out from its rate, so
                        that it adds up to the VAT on the total, as most
                        invoices show it. If a figure doesn't match the invoice,
                        go back to the items step to type the right one in.
                      </p>
                    {/if}
                  </div>
                </fieldset>
              {/if}
            </div>
          {/key}

          <div class="form-actions wizard-actions">
            {#if purchaseStep > 1}
              <button
                type="button"
                class="secondary"
                disabled={busy || reading}
                onclick={prevPurchaseStep}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Back
              </button>
            {/if}
            {#if purchaseStep < 3}
              <button type="submit" disabled={busy || reading}>
                Next
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              {#if purchaseStep === 1 && supplierId && linesReady}
                <button
                  type="button"
                  class="secondary"
                  disabled={busy || reading}
                  onclick={skipToTotals}
                >
                  Skip to totals
                </button>
              {/if}
            {:else}
              <button type="submit" disabled={busy || reading}>
                {editing ? "Save changes" : "Save purchase"}
              </button>
            {/if}
            <button
              type="button"
              class="secondary"
              disabled={busy || reading}
              onclick={() => {
                if (editing && selectedId) {
                  openDetail(selectedId);
                } else {
                  openList();
                }
              }}
            >
              Cancel
            </button>
          </div>
        </form>

        {#if activePreview}
          <aside
            class="card stack draft-preview"
            aria-label={activePreview.title}
          >
            <div class="draft-preview-head">
              <h2>{activePreview.title}</h2>
              {#if activePreview.isPdf}
                <a
                  class="small-button"
                  href={activePreview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  Open PDF
                </a>
              {/if}
            </div>
            {#if activePreview.isPdf}
              <iframe
                class="draft-preview-frame"
                src={activePreview.url}
                title="Preview of invoice"
              ></iframe>
            {:else}
              <img
                class="draft-preview-image"
                src={activePreview.url}
                alt="Preview of invoice"
              />
            {/if}
          </aside>
        {/if}
      </div>
    </div>

    <QuickPlantCreateModal
      open={createPlantLineKey !== null}
      initial={createPlantInitial}
      vatRates={ratesKnown ? formRates : null}
      onCreated={handleInlinePlantCreated}
      onClose={() => (createPlantLineKey = null)}
    />
  {:else}
    <h1>Purchases</h1>
    <HubNav page="purchases" />

    <div class="stack">
      <div class="purchases-hero card">
        <div class="purchases-hero-copy">
          <strong>
            {owed > 0
              ? `${money(owed)} is still owed to suppliers.`
              : "Nothing is owed to suppliers."}
          </strong>
          <p class="muted">
            {purchases.length === 0
              ? "Record an invoice or purchase to track costs and start batches."
              : `${purchases.length} ${purchases.length === 1 ? "purchase" : "purchases"} recorded.`}
          </p>
        </div>
        <button
          type="button"
          class="add-purchase-btn"
          onclick={openNewPurchase}
        >
          <Plus size={18} aria-hidden="true" />
          Add a purchase
        </button>
      </div>

      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      {#if purchases.length > 0}
        <div class="purchases-toolbar">
          <label class="search-field">
            <span class="visually-hidden">Filter purchases</span>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              bind:value={query}
              placeholder="Search by supplier, reference or item…"
            />
          </label>
          <div class="filter-pills" role="group" aria-label="Filter purchases">
            <button
              type="button"
              class="pill-button"
              aria-pressed={unpaidOnly}
              onclick={() => (unpaidOnly = !unpaidOnly)}
            >
              {unpaidCount > 0 ? `Not paid (${unpaidCount})` : "Not paid"}
            </button>
            <button
              type="button"
              class="pill-button"
              aria-pressed={seedOnly}
              onclick={() => (seedOnly = !seedOnly)}
            >
              {seedPurchaseCount > 0
                ? `Has seed (${seedPurchaseCount})`
                : "Has seed"}
            </button>
            {#if voidedPurchases.length > 0}
              <button
                type="button"
                class="pill-button"
                aria-pressed={showVoided}
                onclick={() => (showVoided = !showVoided)}
              >
                {`Voided (${voidedPurchases.length})`}
              </button>
            {/if}
          </div>
          <label class="narrow-only mobile-sort">
            <span class="visually-hidden">Sort purchases</span>
            <select
              value={`${sortBy}:${sortDir}`}
              onchange={(event) => setMobileSort(event.currentTarget.value)}
            >
              <option value="date:desc">Newest first</option>
              <option value="date:asc">Oldest first</option>
              <option value="supplier:asc">Supplier A to Z</option>
              <option value="supplier:desc">Supplier Z to A</option>
              <option value="total:desc">Highest total first</option>
              <option value="total:asc">Lowest total first</option>
            </select>
          </label>
        </div>
      {/if}

      {#if visiblePurchases.length === 0}
        <p class="note-empty muted">
          {showVoided
            ? "No voided invoices match these filters."
            : purchases.length === 0
              ? "No purchases have been recorded yet."
              : "No purchases match these filters."}
        </p>
      {:else}
        <div class="narrow-only stack">
          {#each visiblePurchases as purchase (purchase.id)}
            <button
              type="button"
              class="card purchase-card"
              onclick={() => openDetail(purchase.id)}
            >
              <div class="purchase-card-head">
                <SupplierBadge
                  supplierId={purchase.supplierId}
                  name={purchase.supplierName}
                  hasLogo={purchase.supplierHasLogo}
                  size="sm"
                />
                <div class="purchase-card-title">
                  <strong>{purchase.supplierName}</strong>
                  <span class="muted">
                    {dayLabel(purchase.purchasedOn)}{purchase.reference
                      ? ` · ${purchase.reference}`
                      : ""}
                  </span>
                </div>
                <strong class="purchase-card-total">
                  {money(purchaseTotal(purchase))}
                </strong>
              </div>
              <div class="purchase-card-foot">
                <span class="muted">{purchaseItemSummary(purchase.lines)}</span>
                {#if purchase.voided}
                  <span class="status-pill voided">Voided</span>
                {:else}
                  <span
                    class="status-pill"
                    class:paid={!!purchase.paidOn}
                    class:unpaid={!purchase.paidOn}
                  >
                    {purchase.paidOn
                      ? `Paid ${dayLabel(purchase.paidOn)}`
                      : "Not paid"}
                  </span>
                {/if}
              </div>
            </button>
          {/each}
        </div>

        <div class="wide-only">
          <div class="table-wrap purchases-table-wrap">
            <table class="data-table purchases-table">
              <caption class="visually-hidden">Purchases</caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    aria-sort={sortBy === "date"
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"}
                  >
                    <button
                      type="button"
                      class="sort-header"
                      onclick={() => toggleSort("date")}
                    >
                      Date
                      {#if sortBy === "date" && sortDir === "asc"}
                        <ArrowUp size={14} aria-hidden="true" />
                      {:else if sortBy === "date"}
                        <ArrowDown size={14} aria-hidden="true" />
                      {:else}
                        <ArrowUpDown size={14} aria-hidden="true" />
                      {/if}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortBy === "supplier"
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"}
                  >
                    <button
                      type="button"
                      class="sort-header"
                      onclick={() => toggleSort("supplier")}
                    >
                      Supplier
                      {#if sortBy === "supplier" && sortDir === "asc"}
                        <ArrowUp size={14} aria-hidden="true" />
                      {:else if sortBy === "supplier"}
                        <ArrowDown size={14} aria-hidden="true" />
                      {:else}
                        <ArrowUpDown size={14} aria-hidden="true" />
                      {/if}
                    </button>
                  </th>
                  <th scope="col">Items</th>
                  <th
                    scope="col"
                    class="numeric"
                    aria-sort={sortBy === "total"
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"}
                  >
                    <button
                      type="button"
                      class="sort-header numeric"
                      onclick={() => toggleSort("total")}
                    >
                      Total
                      {#if sortBy === "total" && sortDir === "asc"}
                        <ArrowUp size={14} aria-hidden="true" />
                      {:else if sortBy === "total"}
                        <ArrowDown size={14} aria-hidden="true" />
                      {:else}
                        <ArrowUpDown size={14} aria-hidden="true" />
                      {/if}
                    </button>
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col"><span class="visually-hidden">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {#each visiblePurchases as purchase (purchase.id)}
                  <tr
                    class="purchase-row"
                    onmouseenter={() => (previewRowId = purchase.id)}
                    onmouseleave={() => {
                      if (previewRowId === purchase.id) previewRowId = null;
                    }}
                  >
                    <td class="nowrap">{dayLabel(purchase.purchasedOn)}</td>
                    <td>
                      <button
                        type="button"
                        class="row-supplier-btn"
                        onclick={() => openDetail(purchase.id)}
                      >
                        <SupplierBadge
                          supplierId={purchase.supplierId}
                          name={purchase.supplierName}
                          hasLogo={purchase.supplierHasLogo}
                          size="sm"
                        />
                        <span class="row-supplier-text">
                          <strong>{purchase.supplierName}</strong>
                          {#if purchase.reference}
                            <span class="muted cell-note">
                              {purchase.reference}
                            </span>
                          {/if}
                        </span>
                      </button>
                    </td>
                    <td class="items-cell">
                      <button
                        type="button"
                        class="items-summary-trigger"
                        onfocus={() => (previewRowId = purchase.id)}
                        onblur={() => {
                          if (previewRowId === purchase.id) previewRowId = null;
                        }}
                        onclick={() => openDetail(purchase.id)}
                      >
                        {purchaseItemSummary(purchase.lines)}
                      </button>
                      {#if previewRowId === purchase.id}
                        <div class="row-popover card" role="tooltip">
                          <strong class="popover-title">
                            {purchase.supplierName} · {dayLabel(
                              purchase.purchasedOn,
                            )}
                          </strong>
                          <ul class="popover-lines">
                            {#each purchase.lines.slice(0, 8) as line (line.id)}
                              <li>
                                <span class="popover-desc">
                                  {line.description}
                                  {#if line.quantity != null}
                                    <span class="muted">× {line.quantity}</span>
                                  {/if}
                                </span>
                                <span class="nowrap">
                                  {money(
                                    Number(line.netCost) + Number(line.vat),
                                  )}
                                </span>
                              </li>
                            {/each}
                            {#if purchase.lines.length > 8}
                              <li class="muted">
                                And {purchase.lines.length - 8} more…
                              </li>
                            {/if}
                          </ul>
                          <div class="popover-foot">
                            <span class="muted">
                              Net {money(Number(purchase.netTotal))} + VAT {money(
                                Number(purchase.vatTotal),
                              )}
                            </span>
                            <strong>{money(purchaseTotal(purchase))}</strong>
                          </div>
                        </div>
                      {/if}
                    </td>
                    <td class="numeric nowrap">
                      <strong>{money(purchaseTotal(purchase))}</strong>
                    </td>
                    <td class="nowrap">
                      {#if purchase.voided}
                        <span class="status-pill voided">Voided</span>
                      {:else}
                        <span
                          class="status-pill"
                          class:paid={!!purchase.paidOn}
                          class:unpaid={!purchase.paidOn}
                        >
                          {purchase.paidOn
                            ? `Paid ${dayLabel(purchase.paidOn)}`
                            : "Not paid"}
                        </span>
                      {/if}
                    </td>
                    <td class="nowrap">
                      <button
                        type="button"
                        class="secondary row-open-btn"
                        onclick={() => openDetail(purchase.id)}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </div>
      {/if}
    </div>

    <button class="back mobile-only" onclick={onBack}>Back</button>
  {/if}
</main>

<style>
  .purchases-hero {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    justify-content: space-between;
  }

  .purchases-hero-copy {
    display: grid;
    gap: 0.2rem;
  }

  .purchases-hero-copy p {
    margin: 0;
  }

  .add-purchase-btn {
    width: auto;
  }

  .purchases-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    align-items: center;
  }

  .search-field {
    position: relative;
    display: flex;
    flex-direction: row;
    flex: 1 1 15rem;
    align-items: center;
    min-width: 0;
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

  .filter-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .pill-button {
    width: auto;
    min-height: 2.5rem;
    padding: 0.4rem 0.85rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    box-shadow: none;
    color: var(--text);
    font-weight: 600;
  }

  .pill-button[aria-pressed="true"] {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--on-accent);
  }

  .mobile-sort {
    width: 100%;
  }

  .purchase-card {
    display: grid;
    gap: 0.65rem;
    width: 100%;
    text-align: left;
    color: inherit;
    font-weight: 400;
    cursor: pointer;
  }

  .purchase-card-head {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .purchase-card-title {
    display: grid;
    flex: 1 1 auto;
    min-width: 0;
    gap: 0.1rem;
  }

  .purchase-card-title strong,
  .purchase-card-title span {
    overflow-wrap: anywhere;
  }

  .purchase-card-total {
    white-space: nowrap;
  }

  .purchase-card-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    justify-content: space-between;
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }

  .purchases-table-wrap {
    overflow: visible;
  }

  .sort-header {
    display: inline-flex;
    gap: 0.3rem;
    align-items: center;
    width: auto;
    min-height: 0;
    margin-left: -0.35rem;
    padding: 0.2rem 0.35rem;
    border: 0;
    border-radius: 0.4rem;
    background: transparent;
    box-shadow: none;
    color: inherit;
    font: inherit;
    font-weight: 700;
    letter-spacing: inherit;
    text-transform: inherit;
  }

  .sort-header:hover:not(:disabled) {
    border: 0;
    background: color-mix(in srgb, var(--primary) 8%, transparent);
    color: var(--primary);
  }

  .sort-header.numeric {
    justify-content: flex-end;
    margin-left: 0;
    margin-right: -0.35rem;
  }

  .row-supplier-btn {
    display: inline-flex;
    gap: 0.65rem;
    align-items: center;
    width: auto;
    min-height: 0;
    padding: 0.15rem 0.25rem;
    border: 1px solid transparent;
    border-radius: var(--radius);
    background: transparent;
    box-shadow: none;
    color: inherit;
    text-align: left;
    font-weight: 400;
  }

  .row-supplier-btn:hover {
    border-color: var(--line);
    background: var(--surface-subtle);
  }

  .row-supplier-text {
    display: grid;
    gap: 0.1rem;
  }

  .items-cell {
    position: relative;
  }

  .items-summary-trigger {
    width: auto;
    min-height: 0;
    padding: 0.25rem 0.45rem;
    border: 1px solid transparent;
    border-radius: var(--radius);
    background: transparent;
    box-shadow: none;
    color: var(--text);
    font-weight: 500;
    text-align: left;
  }

  .items-summary-trigger:hover,
  .items-summary-trigger:focus-visible {
    border-color: var(--line);
    background: var(--surface-subtle);
  }

  .row-popover {
    position: absolute;
    z-index: 20;
    top: calc(100% + 0.25rem);
    left: 0;
    width: min(26rem, calc(100vw - 2rem));
    max-width: min(26rem, 60vw);
    box-sizing: border-box;
    overflow: hidden;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.5rem;
    box-shadow: 0 12px 28px rgb(0 0 0 / 0.18);
    pointer-events: none;
  }

  .popover-title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.9rem;
  }

  .popover-lines {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
    gap: 0.3rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.85rem;
  }

  .popover-lines li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 0.75rem;
    min-width: 0;
  }

  .popover-desc {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .popover-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    padding-top: 0.45rem;
    border-top: 1px solid var(--line);
    font-size: 0.85rem;
  }

  .row-open-btn {
    width: auto;
    padding: 0.35rem 0.75rem;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.18rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-pill::before {
    content: "";
    width: 0.42rem;
    height: 0.42rem;
    border-radius: 999px;
    flex: none;
  }

  .status-pill.paid {
    border-color: color-mix(in srgb, var(--success) 32%, var(--line));
    background: color-mix(in srgb, var(--success) 8%, var(--surface));
  }

  .status-pill.paid::before {
    background: var(--success);
  }

  .status-pill.unpaid {
    border-color: color-mix(in srgb, var(--warning) 36%, var(--line));
    background: color-mix(in srgb, var(--warning) 9%, var(--surface));
  }

  .status-pill.unpaid::before {
    background: var(--warning);
  }

  .status-pill.voided {
    color: var(--muted);
  }

  .status-pill.voided::before {
    background: var(--muted);
  }

  .form-top-bar button {
    width: auto;
  }

  .purchase-form-layout {
    display: grid;
    gap: 1rem;
    align-items: start;
  }

  @media (min-width: 64rem) {
    .purchase-form-layout.has-preview {
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    }

    .draft-preview {
      position: sticky;
      top: calc(var(--topbar-height, 3.5rem) + env(safe-area-inset-top) + 1rem);
    }
  }

  .draft-preview-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .draft-preview h2 {
    margin: 0;
    font-size: 1.05rem;
  }

  .draft-preview-frame {
    width: 100%;
    height: 40rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .draft-preview-image {
    width: 100%;
    height: auto;
    max-height: 40rem;
    object-fit: contain;
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }

  .invoice-step {
    background: var(--surface-subtle);
  }

  .invoice-step-head h2 {
    margin: 0 0 0.25rem;
    font-size: 1rem;
  }

  .heading-with-help {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    margin-bottom: 0.25rem;
  }

  .heading-with-help h2 {
    margin: 0;
  }

  .kind-field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .kind-head {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .kind-label {
    font-weight: 600;
  }

  .invoice-step-head p {
    margin: 0;
  }

  .invoice-step-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
  }

  .invoice-step-actions button {
    width: auto;
  }

  .invoice-attached-note {
    display: inline-flex;
    gap: 0.35rem;
    align-items: center;
    font-size: 0.9rem;
  }

  .form-row-grid {
    display: grid;
    gap: 0.75rem;
  }

  @media (min-width: 48rem) {
    .form-row-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: end;
    }

    .form-row-grid > :global(.day-picker) {
      grid-column: 1 / -1;
    }
  }

  .item-numbers-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    align-items: end;
  }

  .purchase-vat {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    align-items: end;
  }

  .purchase-vat label,
  .item-numbers-grid label {
    min-width: 0;
  }

  .purchase-item {
    scroll-margin-top: calc(
      var(--topbar-height, 3.5rem) + env(safe-area-inset-top) + 1rem
    );
    scroll-margin-bottom: calc(5rem + env(safe-area-inset-bottom));
  }

  .purchase-item :is(input, select) {
    width: 100%;
    min-width: 0;
  }

  .segmented.purchase-kind {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.35rem;
  }

  .kind-hint {
    margin: 0;
  }

  .seed-ingestion-panel {
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .seed-plant-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.5rem;
  }

  .seed-plant-select {
    flex: 1 1 14rem;
    min-width: 0;
  }

  .create-plant-btn {
    width: auto;
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    .create-plant-btn {
      width: 100%;
    }
  }

  .review-seed-note {
    display: block;
    font-size: 0.85rem;
  }

  .segmented.purchase-kind button {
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

  .purchase-sums {
    display: grid;
    gap: 0.25rem;
  }

  .purchase-sums p {
    margin: 0;
  }

  .purchase-running-total {
    margin: 0;
  }

  .purchase-review-lines {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .purchase-review-lines li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.25rem 0.75rem;
    font-variant-numeric: tabular-nums;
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
    scroll-margin-top: calc(
      var(--topbar-height, 3.5rem) + env(safe-area-inset-top) + 1rem
    );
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

  .card.unsure-card {
    border: 1px solid color-mix(in srgb, var(--warning) 42%, var(--line));
    background: color-mix(in srgb, var(--warning) 8%, var(--surface));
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

  .grouped-line-warning {
    display: flex;
    gap: 0.45rem;
    align-items: flex-start;
    padding: 0.55rem 0.7rem;
    border-radius: var(--radius);
    border: 1px solid color-mix(in srgb, var(--warning) 42%, var(--line));
    background: var(
      --callout-warm,
      color-mix(in srgb, var(--warning) 10%, var(--surface))
    );
    color: var(--text);
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .grouped-line-warning :global(svg) {
    flex: none;
    margin-top: 0.15rem;
    color: var(--warning);
  }

  .purchase-item :is(input, select).field-unsure {
    border-color: var(--warning);
    box-shadow: inset 0 0 0 1px var(--warning);
  }
</style>
