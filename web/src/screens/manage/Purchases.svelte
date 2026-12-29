<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import { purchasesShowing } from "../../lib/pageShowing";
  import HubNav from "../HubNav.svelte";
  import FormFooter from "../FormFooter.svelte";
  import ListToolbar from "../ListToolbar.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import Check from "@lucide/svelte/icons/check";
  import Eraser from "@lucide/svelte/icons/eraser";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import FileUp from "@lucide/svelte/icons/file-up";
  import Paperclip from "@lucide/svelte/icons/paperclip";
  import Plus from "@lucide/svelte/icons/plus";
  import ScanText from "@lucide/svelte/icons/scan-text";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { untrack, onDestroy, onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { assistant } from "../../lib/assistant.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { groupedLineWarning } from "../../lib/groupedLineWarning";
  import {
    draftFormLines,
    invoiceTotalsMatch,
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
  import {
    purchaseLineKindLabel,
    purchaseLineKinds,
  } from "../../lib/purchaseLines";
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
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { createWizardHistory } from "../../lib/wizardHistory";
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
  import {
    clearPurchaseDraft,
    getKeptPendingInvoiceFile,
    keepPendingInvoiceFile,
    readPurchaseDraft,
    writePurchaseDraft,
  } from "../../lib/purchaseDraft";
  import { helpCopy } from "../../lib/helpCopy";
  import DayPicker from "../DayPicker.svelte";
  import HelpTip from "../HelpTip.svelte";
  import ReadingProgress from "../ReadingProgress.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import PurchaseDetail from "./PurchaseDetail.svelte";
  import QuickPlantCreateModal from "./QuickPlantCreateModal.svelte";
  import QuickSupplierCreateModal from "./QuickSupplierCreateModal.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";
  import { i18n } from "../../lib/i18n";

  let {
    userId = null,
    startNew = false,
    initialUnpaidOnly = false,
    purchaseId = null,
    onBack,
    onStartBatch,
    onOpenSupplier,
    onOpenSeedStock,
    onOpenLifecycle,
    onAsk,
  }: {
    userId?: string | null;
    startNew?: boolean;
    initialUnpaidOnly?: boolean;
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
  let createSupplierOpen = $state(false);
  let createSupplierInitialName = $state("");
  let unmatchedSupplierName = $state("");
  let purchaseDraftRestored = $state(false);

  // Navigation within Purchases: list, add/edit form, or single purchase details.
  let view = $state<"list" | "form" | "detail">(
    untrack(() => (startNew ? "form" : "list")),
  );
  let selectedId = $state<string | null>(null);
  let checkNewSeed = $state(false);
  let editing = $state<Purchase | null>(null);
  let formSessionSeq = 0;
  let activeFormSession = $state(0);

  // List filters and sorting.
  let query = $state("");
  let unpaidOnly = $state(untrack(() => initialUnpaidOnly));
  let seedOnly = $state(false);
  let sortBy = $state<PurchaseSortBy>("date");
  let sortDir = $state<SortDirection>("desc");
  let previewRowId = $state<string | null>(null);

  // Add/edit form state.
  type PurchaseStep = 1 | 2 | 3;
  let purchaseStep = $state<PurchaseStep>(1);
  const purchaseHistory = createWizardHistory<PurchaseStep>({
    stepKey: "purchaseStep",
    trailKey: "purchaseTrail",
    initialStep: 1,
    extra: () => ({
      purchaseView: "form",
      purchaseId: editing?.id ?? null,
      purchaseFormSession: activeFormSession,
    }),
  });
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
      ? [
          i18n.m.buying.purchases.supplierAndDetails,
          i18n.m.buying.purchases.itemsAndCosts,
          i18n.m.buying.purchases.checkAndSave,
        ]
      : formHasSeed
        ? [
            i18n.m.buying.purchases.invoiceAndDetails,
            i18n.m.buying.purchases.itemsAndCosts,
            i18n.m.buying.purchases.checkAndSave,
            i18n.m.buying.purchaseDetail.putNewSeedInSeedStore,
          ]
        : [
            i18n.m.buying.purchases.invoiceAndDetails,
            i18n.m.buying.purchases.itemsAndCosts,
            i18n.m.buying.purchases.checkAndSave,
          ],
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
          get title() {
            return i18n.m.buying.purchases.uploadedInvoice;
          },
        }
      : savedReceiptPreview
        ? {
            url: savedReceiptPreview.url,
            isPdf: savedReceiptPreview.isPdf,
            get title() {
              return i18n.m.buying.purchases.savedInvoice;
            },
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
    if (!editing) {
      keepPendingInvoiceFile(userId, file);
    }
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
    filledFromInvoice &&
      invoiceTotalsMatch(invoiceTotals, sums.total, totalVat) === true,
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
        message: i18n.m.buying.purchases.pleaseAddAtLeastOneItem,
      };
    }
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      if (line.description.trim() === "") {
        return {
          step: 2,
          message: i18n.m.buying.purchases.pleaseEnterADescriptionForEach,
          lineKey: line.key,
          field: "description",
        };
      }
      if (!isValidQuantityText(line.quantity)) {
        return {
          step: 2,
          message: i18n.m.buying.purchases.pleaseEnterAWholeNumberGreater,
          lineKey: line.key,
          field: "quantity",
        };
      }
      if (!isValidMoneyText(line.net)) {
        return {
          step: 2,
          message: i18n.m.buying.purchases.pleaseEnterACostBeforeVat,
          lineKey: line.key,
          field: "net",
        };
      }
      const vatText = (vats[index] ?? "").trim();
      if (vatText !== "" && !isValidMoneyText(vatText)) {
        return {
          step: 2,
          message: i18n.m.buying.purchases.pleaseEnterVatWithUpTo,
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
        message: i18n.m.buying.purchases.pleaseChooseASupplierBeforeContinuing,
      };
    }
    return validateStep2Lines();
  }

  const linesReady = $derived(validateStep2Lines() === null);

  async function focusStepHeading() {
    await tick();
    stepHeading?.focus({ preventScroll: true });
  }

  function pushFormStep(next: PurchaseStep) {
    purchaseStep = next;
    purchaseHistory.push(next);
  }

  function replaceFormStep(next: PurchaseStep) {
    purchaseStep = next;
    purchaseHistory.replace(next);
  }

  function jumpToFormStep(target: PurchaseStep) {
    problem = "";
    const previous = purchaseStep;
    const mode = purchaseHistory.jumpTo(target, previous);
    if (mode !== "history") {
      purchaseStep = target;
    }
    void focusStepHeading();
  }

  async function showDraftIssue(issue: DraftIssue) {
    problem = issue.message;
    supplierMissing = issue.step === 1;
    if (issue.step !== purchaseStep) {
      replaceFormStep(issue.step);
    }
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
          message:
            i18n.m.buying.purchases.pleaseChooseASupplierBeforeContinuing,
        });
        return;
      }
      problem = "";
      pushFormStep(2);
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
      pushFormStep(3);
      void focusStepHeading();
    }
  }

  function prevPurchaseStep() {
    problem = "";
    if (purchaseStep > 1) {
      const target = (purchaseStep - 1) as PurchaseStep;
      const mode = purchaseHistory.back(target);
      if (mode !== "history") {
        purchaseStep = target;
      }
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
    pushFormStep(3);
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
  /** The problem shown is that no supplier has been chosen. */
  let supplierMissing = $state(false);
  let savedNotice = $state("");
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
      return [
        {
          label: editing
            ? i18n.m.buying.purchases.changeSupplierInvoice
            : i18n.m.buying.purchases.addASupplierInvoice,
        },
      ];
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

  function openList(syncHistory = true) {
    const hasStep = syncHistory && stepOf<string>("purchaseView") !== null;
    cancelRead();
    clearPendingInvoice();
    editing = null;
    selectedId = null;
    activeFormSession = 0;
    view = "list";
    problem = "";
    savedNotice = "";
    if (hasStep) {
      purchaseHistory.clear({
        purchaseView: null,
        purchaseId: null,
        purchaseFormSession: null,
      });
    }
  }

  function openDetail(id: string, push = true) {
    cancelRead();
    clearPendingInvoice();
    editing = null;
    selectedId = id;
    activeFormSession = 0;
    view = "detail";
    problem = "";
    savedNotice = "";
    if (push) {
      pushSteps({
        purchaseView: "detail",
        purchaseStep: null,
        purchaseTrail: null,
        purchaseId: id,
        purchaseFormSession: null,
      });
    }
  }

  function openNewPurchase() {
    reset(true);
    savedNotice = "";
    restoreNewPurchaseDraft();
    activeFormSession = ++formSessionSeq;
    view = "form";
    purchaseHistory.start(purchaseStep, true);
  }

  function restoreNewPurchaseDraft(): boolean {
    const kept = readPurchaseDraft(userId);
    if (!kept) return false;
    purchaseStep = kept.purchaseStep ?? 1;
    supplierId = kept.supplierId ?? "";
    purchasedOn = kept.purchasedOn || today();
    reference = kept.reference ?? "";
    unmatchedSupplierName = kept.unmatchedSupplierName ?? "";
    filledFromInvoice = Boolean(kept.filledFromInvoice);
    readOutcome = kept.readOutcome ?? null;
    invoiceTotals = kept.invoiceTotals ?? null;
    lines = kept.lines.length > 0 ? kept.lines : [emptyLine()];
    const keptFile = getKeptPendingInvoiceFile(userId);
    if (keptFile) {
      setPendingInvoice(keptFile);
    }
    purchaseDraftRestored = true;
    return true;
  }

  function openCreateSupplierModal(initialName = unmatchedSupplierName) {
    createSupplierInitialName = initialName.trim();
    createSupplierOpen = true;
  }

  function handleInlineSupplierCreated(created: Schemas["SupplierResponse"]) {
    suppliers = [...suppliers.filter((s) => s.id !== created.id), created].sort(
      (a, b) => a.name.localeCompare(b.name, "en-GB"),
    );
    supplierId = created.id;
    unmatchedSupplierName = "";
    createSupplierOpen = false;
    if (supplierMissing) {
      problem = "";
    }
    if (readOutcome) {
      const remainingChecks = readOutcome.toCheck.filter(
        (line) => line !== readOutcome?.unknownSupplier,
      );
      const nextDetails = [
        ...readOutcome.details,
        i18n.t(i18n.m.buying.purchases.addedAsASupplierAndSelected, {
          name: created.name,
        }),
      ];
      readOutcome = {
        ...readOutcome,
        tone:
          remainingChecks.length > 0 || unsureCount > 0 ? "caution" : "done",
        toCheck: remainingChecks,
        details: nextDetails,
      };
    }
  }

  function syncFromHistory() {
    const nextView = stepOf<"list" | "form" | "detail">("purchaseView");
    const nextId = stepOf<string>("purchaseId");
    const session = stepOf<number>("purchaseFormSession");

    if (nextView === "form") {
      if (activeFormSession > 0 && session === activeFormSession) {
        const targetStep = purchaseHistory.readStep(1);
        const changed = view !== "form" || purchaseStep !== targetStep;
        view = "form";
        purchaseStep = targetStep;
        problem = "";
        if (changed) {
          void focusStepHeading();
        }
      } else {
        history.back();
      }
      return;
    }

    if (nextView === "detail" && nextId) {
      openDetail(nextId, false);
      return;
    }

    if (view !== "list") {
      openList(false);
    }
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
      if (purchaseStep < 2) {
        pushFormStep(2);
      } else {
        replaceFormStep(2);
      }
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
        unmatchedSupplierName = "";
      } else {
        unmatchedSupplierName = draft.supplierName?.trim() ?? "";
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
            i18n.m.buying.purchases.someLinesOnThisSupplierInvoice,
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
    clearPurchaseDraft(userId);
    purchaseDraftRestored = false;
    unmatchedSupplierName = "";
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
    replaceFormStep(1);
    await tick();
    supplierSelect?.focus();
  }

  async function loadRates() {
    try {
      const { data, response } = await api.GET("/api/settings/vat-rates");

      if (!response.ok || !data) {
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

  const listLoader = createLoader(
    i18n.m.buying.purchases.supplierInvoicesCouldntBeLoadedJust,
  );
  const suppliersLoader = createLoader(
    i18n.m.buying.purchases.suppliersCouldntBeLoadedJustNow,
  );
  const plantsLoader = createLoader(
    i18n.m.buying.purchases.plantsCouldntBeLoadedJustNow,
  );

  async function load(reset = false) {
    await listLoader.run(
      async () => {
        const everything = expectLoaded(
          await api.GET("/api/purchases", {
            params: { query: { includeVoided: true } },
          }),
          i18n.m.buying.purchases.supplierInvoicesCouldntBeLoadedJust,
        );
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
      },
      { reset },
    );
  }

  async function loadSuppliers(reset = false) {
    await suppliersLoader.run(
      async () => {
        suppliers = expectLoaded(
          await api.GET("/api/suppliers"),
          i18n.m.buying.purchases.suppliersCouldntBeLoadedJustNow,
        );
      },
      { reset },
    );
  }

  async function loadPlants(reset = false) {
    await plantsLoader.run(
      async () => {
        const list = expectLoaded(
          await api.GET("/api/plants"),
          i18n.m.buying.purchases.plantsCouldntBeLoadedJustNow,
        );
        plants = list.filter((plant) => !plant.archived);
      },
      { reset },
    );
  }

  onMount(() => {
    if (startNew && view === "form") {
      restoreNewPurchaseDraft();
      activeFormSession = ++formSessionSeq;
      purchaseHistory.start(purchaseStep, false);
    }
    return onStepChange(syncFromHistory);
  });

  $effect(() => {
    if (view !== "form" || editing || !userId || activeFormSession === 0) {
      return;
    }
    writePurchaseDraft(userId, {
      version: 2,
      userId,
      purchaseStep,
      supplierId,
      purchasedOn,
      reference,
      unmatchedSupplierName,
      filledFromInvoice,
      readOutcome: readOutcome ? $state.snapshot(readOutcome) : null,
      invoiceTotals: invoiceTotals ? $state.snapshot(invoiceTotals) : null,
      lines: $state.snapshot(lines),
    });
  });

  onMount(async () => {
    await Promise.all([load(), loadRates(), loadSuppliers(), loadPlants()]);
  });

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

  function reset(keepFile = false) {
    cancelRead();
    clearPendingInvoice();
    if (!keepFile) {
      keepPendingInvoiceFile(userId, null);
    }
    editing = null;
    purchaseStep = 1;
    requestId = crypto.randomUUID();
    supplierId = "";
    unmatchedSupplierName = "";
    purchaseDraftRestored = false;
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
    activeFormSession = ++formSessionSeq;
    purchaseHistory.start(1, true);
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
                    i18n.m.buying.purchases.theChangesWereSavedButThe;
                }
              } catch {
                receiptWarning =
                  i18n.m.buying.purchases.theChangesWereSavedButThe;
              }
            }
            const savedSeedLines = lines.some((line) => line.kind === "Seed");
            const savedSupplier = selectedSupplierName;
            activeFormSession = 0;
            // The form stays as it was, saying Saving…, until there's a saved invoice to show instead.
            await load();
            reset(true);
            problem = receiptWarning;
            savedNotice = savedSupplier
              ? i18n.t(
                  i18n.m.buying.purchases.changesToThisSupplierInvoiceFrom,
                  { savedSupplier },
                )
              : i18n.m.buying.purchases.changesToThisSupplierInvoiceHave;
            selectedId = nextId;
            checkNewSeed = savedSeedLines;
            view = purchases.some((item) => item.id === nextId)
              ? "detail"
              : "list";
            replaceSteps({
              purchaseView: view === "detail" ? "detail" : null,
              purchaseStep: null,
              purchaseTrail: null,
              purchaseId: view === "detail" ? nextId : null,
              purchaseFormSession: null,
            });
            window.scrollTo?.({ top: 0, behavior: "auto" });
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
                    i18n.m.buying.purchases.theSupplierInvoiceWasSavedBut;
                }
              } catch {
                receiptWarning =
                  i18n.m.buying.purchases.theSupplierInvoiceWasSavedBut;
              }
            }
            const savedSeedLines = lines.some((line) => line.kind === "Seed");
            const savedSupplier = selectedSupplierName;
            activeFormSession = 0;
            clearPurchaseDraft(userId);
            keepPendingInvoiceFile(userId, null);
            await load();
            reset();
            problem = receiptWarning;
            savedNotice = savedSupplier
              ? i18n.t(i18n.m.buying.purchases.thisSupplierInvoiceFromHasBeen, {
                  savedSupplier,
                })
              : i18n.m.buying.purchases.thisSupplierInvoiceHasBeenSaved;
            if (createdId && purchases.some((item) => item.id === createdId)) {
              selectedId = createdId;
              checkNewSeed = savedSeedLines;
              view = "detail";
              replaceSteps({
                purchaseView: "detail",
                purchaseStep: null,
                purchaseTrail: null,
                purchaseId: createdId,
                purchaseFormSession: null,
              });
            } else {
              view = "list";
              replaceSteps({
                purchaseView: null,
                purchaseStep: null,
                purchaseTrail: null,
                purchaseId: null,
                purchaseFormSession: null,
              });
            }
            window.scrollTo?.({ top: 0, behavior: "auto" });
          } else {
            problem = i18n.m.buying.purchases.pleaseCheckTheSupplierDateAnd;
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
      problem = "";
      try {
        const { response } = await api.POST("/api/purchases/{id}/paid", {
          params: { path: { id } },
          body: { paidOn },
        });
        if (!response.ok) {
          problem = i18n.m.buying.purchases.thatPaymentChangeCouldntBeSaved;
          return;
        }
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
              ? i18n.m.buying.purchases.thatFileIsBiggerThan10
              : response.status === 415
                ? i18n.m.buying.purchases.pleaseChooseAPhotoJpegPng
                : response.status === 404
                  ? i18n.m.buying.purchases.thisSupplierInvoiceChangedBeforeThe
                  : i18n.m.buying.purchases.thatReceiptCouldntBeSavedJust;
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  const removeReceipt = (purchaseIdForReceipt: string, receiptId: string) => {
    if (!confirm(i18n.m.buying.purchases.removeThisInvoiceOrReceiptFrom)) {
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
          problem = i18n.m.buying.purchases.thatReceiptCouldntBeRemovedJust;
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
          i18n.m.buying.purchases.thatInvoiceCouldntBeVoidedJust
        );
      }
      if (editing?.id === purchase.id) {
        reset();
      }
      await load();
      return null;
    } catch {
      return i18n.m.buying.purchases.thatInvoiceCouldntBeVoidedJust;
    } finally {
      busy = false;
    }
  };
  let shownCount = $state(25);
  let formHeading = $state<HTMLHeadingElement>();

  $effect(() => {
    if (view === "form") {
      void tick().then(() => formHeading?.focus({ preventScroll: true }));
    }
  });
  const purchaseSortOptions = [
    {
      value: "date:desc",
      get label() {
        return i18n.m.buying.purchases.newestFirst;
      },
    },
    {
      value: "date:asc",
      get label() {
        return i18n.m.buying.purchases.oldestFirst;
      },
    },
    {
      value: "supplier:asc",
      get label() {
        return i18n.m.buying.purchases.supplierAToZ;
      },
    },
    {
      value: "supplier:desc",
      get label() {
        return i18n.m.buying.purchases.supplierZToA;
      },
    },
    {
      value: "total:desc",
      get label() {
        return i18n.m.buying.purchases.highestTotalFirst;
      },
    },
    {
      value: "total:asc",
      get label() {
        return i18n.m.buying.purchases.lowestTotalFirst;
      },
    },
  ];

  $effect(() => {
    void query;
    void unpaidOnly;
    void seedOnly;
    void showVoided;
    void sortBy;
    void sortDir;
    shownCount = 25;
  });

  const pagedPurchases = $derived(visiblePurchases.slice(0, shownCount));
  const activePurchaseFilters = $derived(
    (unpaidOnly ? 1 : 0) + (seedOnly ? 1 : 0) + (showVoided ? 1 : 0),
  );

  function cancelPurchaseForm() {
    if (editing && selectedId) {
      const targetId = selectedId;
      activeFormSession = 0;
      openDetail(targetId, false);
      replaceSteps({
        purchaseView: "detail",
        purchaseStep: null,
        purchaseTrail: null,
        purchaseId: targetId,
        purchaseFormSession: null,
      });
    } else {
      clearPurchaseDraft(userId);
      reset();
      openList();
    }
  }

  describePage(() => ({
    screenKind: "Buying",
    page: i18n.m.nav.hubs.buying,
    showing: purchasesShowing({
      shared: assistant.canAskBusinessData,
      query,
      unpaidOnly,
      seedOnly,
      showVoided,
    }),
  }));
</script>

<main class="page-wide">
  {#if view === "detail" && selectedPurchase}
    <PurchaseDetail
      purchase={selectedPurchase}
      {busy}
      {problem}
      {savedNotice}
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
      <div class="form-top-bar detail-top">
        <button
          type="button"
          class="secondary detail-back"
          disabled={busy}
          onclick={() => {
            if (editing && selectedId) {
              const targetId = selectedId;
              activeFormSession = 0;
              openDetail(targetId, false);
              replaceSteps({
                purchaseView: "detail",
                purchaseStep: null,
                purchaseTrail: null,
                purchaseId: targetId,
                purchaseFormSession: null,
              });
            } else {
              openList();
            }
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {editing
            ? i18n.m.buying.purchases.backToSupplierInvoice
            : i18n.m.buying.purchases.backToSupplierInvoices}
        </button>
      </div>

      <h1 tabindex="-1" bind:this={formHeading}>
        {editing
          ? i18n.m.buying.purchases.changeThisSupplierInvoice
          : i18n.m.buying.purchases.addASupplierInvoice}
      </h1>
      <WizardSteps
        steps={purchaseSteps}
        current={purchaseStep}
        label={i18n.m.buying.purchases.supplierInvoiceSteps}
        busy={busy || reading}
        canVisit={(target) => target < purchaseStep}
        onSelect={(target) => jumpToFormStep(target as PurchaseStep)}
      />

      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      {#if purchaseDraftRestored && !editing}
        <div class="card notice row" role="status">
          <span class="grow">
            {i18n.m.buying.purchases.yourUnfinishedSupplierInvoiceWasBrought}
          </span>
          <button
            type="button"
            class="secondary"
            onclick={() => {
              clearPurchaseDraft(userId);
              reset();
            }}
          >
            {i18n.m.buying.purchases.startAgain}
          </button>
        </div>
      {/if}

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
                    {i18n.plural(
                      i18n.m.buying.purchases.goToTheNextItemTo,
                      unsureCount,
                    )}
                  </button>
                </div>
              {/if}
              {#each readOutcome.toCheck as sentence, index (index)}
                <p>{sentence}</p>
              {/each}
              {#if !headerLocked && !supplierId && unmatchedSupplierName}
                <div class="read-notice-actions">
                  <button
                    type="button"
                    class="secondary"
                    disabled={busy || reading}
                    onclick={() =>
                      openCreateSupplierModal(unmatchedSupplierName)}
                  >
                    <Plus size={16} aria-hidden="true" />
                    {i18n.t(i18n.m.buying.purchases.addAsASupplier, {
                      unmatchedSupplierName,
                    })}
                  </button>
                </div>
              {/if}
              {#if readOutcome.details.length > 0}
                <details class="read-details">
                  <summary>{i18n.m.buying.purchases.whatWasFilledIn}</summary>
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
                      {i18n.m.buying.purchases.tryReadingWithAiInstead}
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
                      {editing
                        ? i18n.m.buying.purchases.restoreOriginalSupplierInvoice
                        : i18n.m.buying.purchases.clearTheForm}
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
                    {i18n.m.buying.purchases.whetherItsBeenPaidAndAny}
                  </p>
                {/if}
                <section class="invoice-step invoice-reader card stack tight">
                  <div class="invoice-step-head">
                    <div class="heading-with-help">
                      <h2>
                        {editing
                          ? i18n.m.buying.purchases.fillInFromAnInvoice
                          : i18n.m.buying.purchases.readAnInvoiceOrEnterDetails}
                      </h2>
                      <HelpTip
                        topic={i18n.m.buying.purchases.readingAnInvoice}
                        text={helpCopy.terms.invoiceReading}
                      />
                    </div>
                    <p class="muted">
                      {editing
                        ? i18n.m.buying.purchases.readASavedReceiptOrUpload
                        : i18n.m.buying.purchases.thisWorksWithADigitalPdf}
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
                            {i18n.plural(
                              i18n.m.buying.purchases.readSavedReceipt,
                              editingReceipts.length,
                              { idx: idx + 1 },
                            )}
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
                              {i18n.plural(
                                i18n.m.buying.purchases.readReceiptWithAi,
                                editingReceipts.length,
                                { idx: idx + 1 },
                              )}
                            </button>
                          {/if}
                        {/each}
                      {/if}
                      <button
                        bind:this={chooseInvoiceButton}
                        type="button"
                        class="secondary"
                        disabled={busy}
                        onclick={() => pickInvoiceToRead("local")}
                      >
                        <FileUp size={18} aria-hidden="true" />
                        {editing
                          ? i18n.m.buying.purchases.uploadAndReadAnotherInvoice
                          : i18n.m.buying.purchases.fillInFromAnInvoice}
                      </button>
                      {#if canReadWithAi}
                        <button
                          type="button"
                          class="secondary"
                          disabled={busy}
                          onclick={() => pickInvoiceToRead("ai")}
                        >
                          <Sparkles size={18} aria-hidden="true" />
                          {i18n.m.buying.purchases.readAnInvoiceWithAi}
                        </button>
                      {/if}
                      {#if pendingInvoiceFile}
                        <span class="muted invoice-attached-note">
                          <Paperclip size={15} aria-hidden="true" />
                          {i18n.t(
                            i18n.m.buying.purchases.willBeSavedAsTheReceipt,
                            { name: pendingInvoiceFile.name },
                          )}
                        </span>
                      {/if}
                    </div>
                    {#if canReadWithAi}
                      <p class="muted">
                        {i18n.m.buying.purchases.fillInFromAnInvoiceReads}
                      </p>
                    {/if}
                  {/if}
                </section>

                <fieldset class="stack" disabled={reading}>
                  {#if suppliersLoader.failed && !headerLocked}
                    <LoadError
                      message={suppliersLoader.problem}
                      onRetry={() => void loadSuppliers()}
                    />
                  {/if}
                  <div class="form-row-grid">
                    {#if !suppliersLoader.failed || headerLocked}
                      <div class="supplier-picker-field stack tight">
                        <label>
                          {i18n.m.buying.purchases.supplier}
                          <select
                            bind:this={supplierSelect}
                            value={supplierId}
                            onchange={(event) => {
                              const nextVal = event.currentTarget.value;
                              if (nextVal === "__new__") {
                                event.currentTarget.value = supplierId;
                                openCreateSupplierModal(unmatchedSupplierName);
                                return;
                              }
                              supplierId = nextVal;
                              if (nextVal) {
                                unmatchedSupplierName = "";
                              }
                            }}
                            required
                            disabled={headerLocked || reading}
                          >
                            <option value="">
                              {i18n.m.buying.purchases.choose}
                            </option>
                            {#if editing && !suppliers.some((supplier) => supplier.id === editing?.supplierId)}
                              <option value={editing.supplierId}>
                                {editing.supplierName}
                              </option>
                            {/if}
                            {#each suppliers as supplier (supplier.id)}
                              <option value={supplier.id}>
                                {supplier.name}
                              </option>
                            {/each}
                            {#if !headerLocked}
                              <option value="__new__">
                                {i18n.m.buying.purchases.addANewSupplier}
                              </option>
                            {/if}
                          </select>
                        </label>
                        {#if !headerLocked}
                          <div class="row">
                            <button
                              type="button"
                              class="secondary compact"
                              disabled={busy || reading}
                              onclick={() =>
                                openCreateSupplierModal(unmatchedSupplierName)}
                            >
                              <Plus size={16} aria-hidden="true" />
                              {unmatchedSupplierName && !supplierId
                                ? i18n.t(
                                    i18n.m.buying.purchases.addAsASupplier,
                                    { unmatchedSupplierName },
                                  )
                                : i18n.m.buying.purchases.addANewSupplier2}
                            </button>
                          </div>
                        {/if}
                      </div>
                    {/if}
                    <DayPicker
                      bind:value={() => purchasedOn, changePurchasedOn}
                      label={i18n.m.buying.purchases.date}
                      disabled={headerLocked || reading}
                    />
                    <label>
                      {i18n.m.buying.purchases.invoiceReference}
                      <input bind:value={reference} />
                    </label>
                  </div>
                  {#if headerLocked}
                    <p class="muted">
                      {i18n.plural(
                        i18n.m.buying.purchases
                          .batchesHaveAlreadyBeenStartedFrom,
                        totalBatches,
                      )}
                    </p>
                  {/if}
                </fieldset>
              {:else if purchaseStep === 2}
                <p class="muted">
                  {i18n.m.buying.purchases.enterEachItemWithItsCost}
                </p>

                <fieldset
                  class="stack purchase-items-fieldset"
                  disabled={reading}
                >
                  <div class="purchase-items-container">
                    <div
                      class="purchase-items-table stack"
                      class:no-vat-rate={ratesKnown === false}
                    >
                      <div class="purchase-items-head">
                        <span class="col-num" aria-hidden="true">#</span>
                        <span aria-hidden="true">
                          {i18n.m.buying.purchases.item}
                        </span>
                        <span class="col-kind-head">
                          <span aria-hidden="true">
                            {i18n.m.buying.purchases.whatItIs}
                          </span>
                          <HelpTip
                            topic={i18n.m.buying.purchases.lineCategories}
                            text={helpCopy.terms.lineKindSummary}
                          />
                        </span>
                        <span class="col-numeric" aria-hidden="true">
                          {i18n.m.buying.purchases.quantity}
                        </span>
                        <span class="col-numeric" aria-hidden="true">
                          {i18n.m.buying.purchases.costBeforeVatColumn}
                        </span>
                        {#if ratesKnown !== false}
                          <span aria-hidden="true">
                            {i18n.m.buying.purchases.vatRate}
                          </span>
                        {/if}
                        <span class="col-numeric" aria-hidden="true">
                          {i18n.m.buying.purchases.vat}
                        </span>
                      </div>

                      {#each lines as line, index (line.key)}
                        {@const doubtField = unsureField(
                          line.unsureReason,
                          ratesKnown !== false,
                        )}
                        {@const groupedWarning = groupedLineWarning(
                          line.description,
                          line.kind,
                        )}
                        {@const showUnitHint =
                          Number(line.quantity) > 1 &&
                          (parseStrictMoney(line.net) ?? 0) > 0}
                        <div
                          class="card purchase-item"
                          class:unsure-card={!!line.unsureReason ||
                            !!groupedWarning}
                          data-line-key={line.key}
                        >
                          {#if lines.length > 1}
                            <h3 class="item-heading">
                              {i18n.t(i18n.m.buying.purchases.itemOf, {
                                index: index + 1,
                                count: lines.length,
                              })}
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
                                {i18n.m.buying.purchases.thisItemIsRight}
                              </button>
                            </div>
                          {/if}

                          <div class="purchase-item-main">
                            <span class="item-row-num" aria-hidden="true">
                              {index + 1}
                            </span>
                            <label class="cell-item">
                              <span class="field-label">
                                {i18n.m.buying.purchases.item}
                              </span>
                              <input
                                data-field="description"
                                class:field-unsure={doubtField ===
                                  "description"}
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
                            <div class="kind-field cell-kind">
                              <div class="kind-head">
                                <span
                                  class="kind-label"
                                  id={`kind-label-${line.key}`}
                                >
                                  {i18n.m.buying.purchases.whatItIs}
                                </span>
                                <span class="kind-help-wrap">
                                  <HelpTip
                                    topic={i18n.m.buying.purchases
                                      .lineCategories}
                                    text={helpCopy.terms.lineKindSummary}
                                  />
                                </span>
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
                                      (kind === "Sundries" &&
                                        line.batchCount > 0)}
                                    onclick={() => {
                                      line.kind = kind;
                                      line.kindSuggested = false;
                                      if (
                                        kind === "Seed" &&
                                        !line.seedDetails
                                      ) {
                                        void enrichSeedLine(line.key);
                                      }
                                    }}
                                  >
                                    {purchaseLineKindLabel(kind)}
                                  </button>
                                {/each}
                              </div>
                              <p class="muted kind-hint kind-meaning">
                                {helpCopy.terms.lineKind[line.kind]}
                              </p>
                            </div>
                            <div class="item-numbers-grid">
                              <label class="cell-qty">
                                <span class="field-label">
                                  {i18n.m.buying.purchases.quantity}
                                </span>
                                <input
                                  data-field="quantity"
                                  bind:value={line.quantity}
                                  inputmode="numeric"
                                />
                              </label>
                              <label class="cell-net">
                                <span class="field-label">
                                  {i18n.m.buying.purchases
                                    .costOfAllOfTheseBefore}
                                </span>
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
                                <label class="cell-vat-rate">
                                  <span class="field-label">
                                    {i18n.m.buying.purchases.vatRate}
                                  </span>
                                  <select
                                    data-field="vatRate"
                                    class:field-unsure={doubtField ===
                                      "vatRate"}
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
                              <label class="cell-vat">
                                <span class="field-label">
                                  {i18n.m.buying.purchases.vat}
                                </span>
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
                          </div>

                          {#if groupedWarning}
                            <div class="grouped-line-warning" role="status">
                              <TriangleAlert size={16} aria-hidden="true" />
                              <span>{groupedWarning}</span>
                            </div>
                          {/if}
                          {#if line.kind === "Seed" && line.kindSuggested}
                            <p class="muted kind-hint seed-suggestion-note">
                              {line.seedDetails?.seedsPerPacket
                                ? i18n.t(
                                    i18n.m.buying.purchases
                                      .suggestedAsSeedSeedsPkt,
                                    {
                                      seedsPerPacket:
                                        line.seedDetails.seedsPerPacket,
                                    },
                                  )
                                : i18n.m.buying.purchases
                                    .suggestedAsSeed}{#if line.seedDetails?.sowBy}
                                · {i18n.t(i18n.m.buying.purchases.sowBy, {
                                  sowBy: line.seedDetails.sowBy,
                                })}{/if}{line.seedDetails?.sourceReference
                                ? i18n.t(i18n.m.buying.purchases.lot, {
                                    sourceReference:
                                      line.seedDetails.sourceReference,
                                  })
                                : "."}
                            </p>
                          {/if}
                          {#if line.kind === "Seed" && !line.replacesLineId && !line.notForNursery}
                            {@const matches = line.plantMatches ?? []}
                            {@const matchIds = new Set(
                              matches.map((m) => m.id),
                            )}
                            {@const otherPlants = plants.filter(
                              (p) => !matchIds.has(p.id),
                            )}
                            <div class="seed-ingestion-panel stack tight">
                              <div class="seed-ingestion-grid">
                                <label class="seed-name-field">
                                  {i18n.m.buying.purchases.seedStoreName}
                                  <input
                                    bind:value={line.seedStockDescription}
                                    oninput={() => (line.seedEdited = true)}
                                    placeholder={line.seedDetails
                                      ?.displayName ??
                                      (line.description ||
                                        i18n.m.buying.purchases
                                          .cleanNameForSeedStore)}
                                  />
                                </label>
                                {#if plantsLoader.failed}
                                  <div class="seed-plant-error">
                                    <LoadError
                                      message={plantsLoader.problem}
                                      onRetry={() => void loadPlants()}
                                    />
                                  </div>
                                {:else}
                                  <div class="seed-plant-row">
                                    <label class="seed-plant-select">
                                      {i18n.m.buying.purchases
                                        .matchToPlantOptional}
                                      <select bind:value={line.plantId}>
                                        <option value="">
                                          {i18n.m.buying.purchases
                                            .matchLaterInSeedStore}
                                        </option>
                                        {#if matches.length > 0}
                                          <optgroup
                                            label={i18n.m.buying.purchases
                                              .suggestedMatches}
                                          >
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
                                          <optgroup
                                            label={i18n.m.buying.purchases
                                              .allNurseryPlants}
                                          >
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
                                      {i18n.m.buying.purchases.createNewPlant}
                                    </button>
                                  </div>
                                {/if}
                              </div>
                              {#if line.seedDetails?.supplierCode || line.seedDetails?.inlinePassport?.botanicalName || line.seedDetails?.inlinePassport?.originCountry}
                                <p class="muted kind-hint">
                                  {line.seedDetails?.supplierCode
                                    ? i18n.t(
                                        i18n.m.buying.purchases
                                          .savedToSeedStoreCode,
                                        {
                                          supplierCode:
                                            line.seedDetails.supplierCode,
                                        },
                                      )
                                    : i18n.m.buying.purchases
                                        .savedToSeedStore}{#if line.seedDetails?.inlinePassport?.botanicalName}
                                    · {line.seedDetails.inlinePassport
                                      .botanicalName}{/if}{line.seedDetails
                                    ?.inlinePassport?.originCountry
                                    ? i18n.t(i18n.m.buying.purchases.origin, {
                                        originCountry:
                                          line.seedDetails.inlinePassport
                                            .originCountry,
                                      })
                                    : "."}
                                </p>
                              {/if}
                            </div>
                          {/if}

                          <div class="purchase-item-meta">
                            <div class="purchase-item-meta-start">
                              <label class="tick not-for-nursery-tick">
                                <input
                                  type="checkbox"
                                  bind:checked={line.notForNursery}
                                  disabled={reading ||
                                    (line.batchCount > 0 &&
                                      !line.notForNursery)}
                                />
                                {i18n.m.buying.purchases.notForTheNursery}
                                <HelpTip
                                  topic={i18n.m.buying.purchases
                                    .theNotForTheNurseryTick}
                                  text={helpCopy.terms.notForNursery}
                                />
                              </label>
                              {#if showUnitHint}
                                <p class="muted item-unit-hint">
                                  {i18n.t(
                                    i18n.m.buying.purchases.thatsEachBeforeVat,
                                    {
                                      net: money(
                                        (parseStrictMoney(line.net) ?? 0) /
                                          Number(line.quantity),
                                      ),
                                    },
                                  )}
                                </p>
                              {/if}
                              {#if line.batchCount > 0 && !line.notForNursery}
                                <p class="muted kind-hint">
                                  {i18n.m.buying.purchases
                                    .aBatchWasStartedFromThis}
                                </p>
                              {/if}
                              {#if line.batchCount > 0}
                                <p class="muted kind-hint">
                                  {i18n.plural(
                                    i18n.m.buying.purchases
                                      .batchesWereStartedFromThisItem,
                                    line.batchCount,
                                  )}
                                </p>
                              {/if}
                            </div>
                            {#if lines.length > 1 && line.batchCount === 0}
                              <button
                                type="button"
                                class="link-button purchase-remove-btn"
                                onclick={() =>
                                  (lines = lines.filter(
                                    (other) => other.key !== line.key,
                                  ))}
                              >
                                <Trash2 size={16} aria-hidden="true" />
                                {i18n.m.buying.purchases.removeThisItem}
                              </button>
                            {/if}
                          </div>
                        </div>
                      {/each}
                    </div>
                  </div>

                  {#if ratesKnown === false}
                    <p class="muted">
                      {i18n.m.buying.purchases.theVatRatesCouldntBeFetched}
                    </p>
                  {/if}

                  <div class="row">
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => lines.push(emptyLine())}
                    >
                      {i18n.m.buying.purchases.addAnotherItem}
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
                        {i18n.m.buying.purchases.markAllPlantsAsSeed}
                      </button>
                    {/if}
                  </div>
                  <p class="muted purchase-running-total">
                    {#each i18n.pluralParts( i18n.m.buying.purchases.runningTotal, lines.length, { total: money(sums.total) } ) as part, index (index)}{#if part.key === "total"}<strong>
                          {part.text}
                        </strong>{:else}{part.text}{/if}{/each}
                  </p>
                </fieldset>
              {:else}
                <p class="muted">
                  {i18n.m.buying.purchases.checkTheSupplierItemsAndVat}
                </p>

                <fieldset class="stack" disabled={reading}>
                  <dl class="facts card purchase-review">
                    <dt>{i18n.m.buying.purchases.supplier}</dt>
                    <dd>
                      {selectedSupplierName ||
                        i18n.m.buying.purchases.notChosen}
                    </dd>
                    <dt>{i18n.m.buying.purchases.date}</dt>
                    <dd>{dayLabel(purchasedOn)}</dd>
                    {#if reference.trim()}
                      <dt>{i18n.m.buying.purchases.invoiceReference}</dt>
                      <dd>{reference.trim()}</dd>
                    {/if}
                    <dt>{i18n.m.buying.purchases.items}</dt>
                    <dd>
                      <ul class="purchase-review-lines">
                        {#each lines as line, index (line.key)}
                          {@const qty = Number(line.quantity)}
                          {@const netVal = Number(line.net) || 0}
                          {@const vatVal = Number(vats[index] || 0)}
                          <li>
                            <span>
                              {#if Number.isFinite(qty) && qty > 1}
                                {i18n.t(
                                  i18n.m.buying.purchases.altogetherWhichIsEach,
                                  {
                                    qty,
                                    description:
                                      line.description ||
                                      i18n.m.buying.purchases.untitledItem,
                                    netVal: money(netVal),
                                    netVal2: money(netVal / qty),
                                  },
                                )}
                              {:else if Number.isFinite(qty) && qty === 1}
                                1 {line.description ||
                                  i18n.m.buying.purchases.untitledItem}
                              {:else}
                                {line.description ||
                                  i18n.m.buying.purchases.untitledItem}
                              {/if}
                              <span class="muted">
                                ({purchaseLineKindLabel(line.kind)})
                              </span>
                              {#if line.notForNursery}
                                <span class="muted review-seed-note">
                                  {i18n.m.buying.purchases.notForTheNurserySoIt}
                                </span>
                              {/if}
                              {#if line.kind === "Seed" && !line.replacesLineId && !line.notForNursery && (line.seedStockDescription?.trim() || line.plantId)}
                                {@const matchedPlant = plants.find(
                                  (p) => p.id === line.plantId,
                                )}
                                <span class="muted review-seed-note">
                                  {i18n.t(i18n.m.buying.purchases.seedStore, {
                                    seedStockDescription:
                                      line.seedStockDescription?.trim() ||
                                      line.description,
                                  })}{#if matchedPlant}
                                    · {plantName(
                                      matchedPlant.commonName,
                                      matchedPlant.variety,
                                    )}{/if}
                                </span>
                              {/if}
                            </span>
                            <span>
                              {i18n.t(i18n.m.buying.purchases.vat2, {
                                netVal: money(netVal),
                                vatVal: money(vatVal),
                              })}
                            </span>
                          </li>
                        {/each}
                      </ul>
                    </dd>
                  </dl>

                  <div class="card purchase-sums">
                    <p>
                      {i18n.t(i18n.m.buying.purchases.costBeforeVat, {
                        net: money(sums.net),
                      })}
                    </p>
                    {#if ratesKnown === false}
                      <p>
                        {i18n.t(i18n.m.buying.purchases.vat3, {
                          totalVat: money(totalVat),
                        })}
                      </p>
                    {:else}
                      {#each sums.vat as rate (rate.rate)}
                        <p>
                          {i18n.t(i18n.m.buying.purchases.vatAt, {
                            rate: rate.rate,
                            vat: money(rate.vat),
                          })}
                        </p>
                      {/each}
                    {/if}
                    <strong>
                      {i18n.t(i18n.m.buying.purchases.totalWithVat, {
                        total: money(sums.total),
                      })}
                    </strong>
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
                        {i18n.m.buying.purchases.theVatOnEachItemIs}
                      </p>
                    {/if}
                  </div>
                </fieldset>
              {/if}
            </div>
          {/key}

          <FormFooter
            primaryLabel={purchaseStep < 3
              ? i18n.m.common.next
              : editing
                ? i18n.m.buying.purchases.saveChanges
                : i18n.m.buying.purchases.saveSupplierInvoice}
            primaryType="submit"
            saving={busy && purchaseStep === 3}
            primaryDisabled={busy ||
              reading ||
              (purchaseStep === 1 && !headerLocked && suppliersLoader.failed)}
            backLabel={purchaseStep > 1 ? i18n.m.common.back : ""}
            backDisabled={busy || reading}
            onBack={purchaseStep > 1 ? prevPurchaseStep : undefined}
            cancelLabel={i18n.m.common.cancel}
            cancelDisabled={busy || reading}
            onCancel={cancelPurchaseForm}
          >
            {#snippet extra()}
              {#if purchaseStep === 1 && supplierId && linesReady}
                <button
                  type="button"
                  class="secondary"
                  disabled={busy || reading}
                  onclick={skipToTotals}
                >
                  {i18n.m.buying.purchases.skipToTotals}
                </button>
              {/if}
            {/snippet}
          </FormFooter>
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
                  {i18n.m.buying.purchases.openPdf}
                </a>
              {/if}
            </div>
            {#if activePreview.isPdf}
              <iframe
                class="draft-preview-frame"
                src={activePreview.url}
                title={i18n.m.buying.purchases.previewOfInvoice}
              ></iframe>
            {:else}
              <img
                class="draft-preview-image"
                src={activePreview.url}
                alt={i18n.m.buying.purchases.previewOfInvoice}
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

    <QuickSupplierCreateModal
      open={createSupplierOpen}
      initialName={createSupplierInitialName}
      onCreated={handleInlineSupplierCreated}
      onClose={() => (createSupplierOpen = false)}
    />
  {:else}
    <PageHeader
      title={i18n.m.buying.purchases.supplierInvoices}
      actionLabel={!listLoader.failed
        ? i18n.m.buying.purchases.addASupplierInvoice
        : ""}
      actionDisabled={!listLoader.loaded}
      onAction={openNewPurchase}
    />
    <HubNav page="purchases" />

    {#if savedNotice}
      <p class="card done" role="status">{savedNotice}</p>
    {/if}

    {#if listLoader.loading}
      <Loading text={i18n.m.buying.purchases.loadingSupplierInvoices} />
    {:else if listLoader.failed}
      <LoadError message={listLoader.problem} onRetry={() => void load(true)} />
    {:else}
      {#if listLoader.reloadFailed}
        <LoadError message={listLoader.problem} onRetry={() => void load()} />
      {/if}
      <div class="stack">
        <p class="muted purchases-summary">
          <strong>
            {owed > 0
              ? i18n.t(i18n.m.buying.purchases.weOweSuppliers, {
                  owed: money(owed),
                })
              : i18n.m.buying.purchases.nothingIsOwedToSuppliers}
          </strong>
          {purchases.length === 0
            ? i18n.m.buying.purchases.addASupplierInvoiceToTrack
            : i18n.plural(
                i18n.m.buying.purchases.supplierInvoicesRecorded,
                purchases.length,
              )}
        </p>

        {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

        {#if purchaseDraftRestored && !editing}
          <div class="card notice row" role="status">
            <span class="grow">
              {i18n.m.buying.purchases.yourUnfinishedSupplierInvoiceWasBrought}
            </span>
            <button
              type="button"
              class="secondary"
              onclick={() => {
                clearPurchaseDraft(userId);
                reset();
              }}
            >
              {i18n.m.buying.purchases.startAgain}
            </button>
          </div>
        {/if}

        {#if purchases.length > 0}
          <ListToolbar
            bind:query
            searchLabel={i18n.m.buying.purchases.filterSupplierInvoices}
            searchPlaceholder={i18n.m.buying.purchases.supplierRefOrItem}
            activeFilterCount={activePurchaseFilters}
            bind:sortValue={() => `${sortBy}:${sortDir}`, setMobileSort}
            sortOptions={purchaseSortOptions}
            sortLabel={i18n.m.buying.purchases.sortSupplierInvoices}
          >
            {#snippet filters()}
              <div
                class="filter-pills"
                role="group"
                aria-label={i18n.m.buying.purchases.filterSupplierInvoices}
              >
                <button
                  type="button"
                  class="pill-button"
                  aria-pressed={unpaidOnly}
                  onclick={() => (unpaidOnly = !unpaidOnly)}
                >
                  {unpaidCount > 0
                    ? i18n.t(i18n.m.buying.purchases.notPaid, { unpaidCount })
                    : i18n.m.buying.purchases.notPaid2}
                </button>
                <button
                  type="button"
                  class="pill-button"
                  aria-pressed={seedOnly}
                  onclick={() => (seedOnly = !seedOnly)}
                >
                  {seedPurchaseCount > 0
                    ? i18n.t(i18n.m.buying.purchases.hasSeed, {
                        seedPurchaseCount,
                      })
                    : i18n.m.buying.purchases.hasSeed2}
                </button>
                {#if voidedPurchases.length > 0}
                  <button
                    type="button"
                    class="pill-button"
                    aria-pressed={showVoided}
                    onclick={() => (showVoided = !showVoided)}
                  >
                    {i18n.t(i18n.m.buying.purchases.voided, {
                      count: voidedPurchases.length,
                    })}
                  </button>
                {/if}
              </div>
            {/snippet}
          </ListToolbar>
        {/if}

        {#if visiblePurchases.length === 0}
          <p class="note-empty muted">
            {showVoided
              ? i18n.m.buying.purchases.noVoidedInvoicesMatchTheseFilters
              : purchases.length === 0
                ? i18n.m.buying.purchases.noSupplierInvoicesHaveBeenRecorded
                : i18n.m.buying.purchases.noSupplierInvoicesMatchTheseFilters}
          </p>
        {:else}
          <div class="narrow-only stack">
            {#each pagedPurchases as purchase (purchase.id)}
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
                  <span class="muted">
                    {purchaseItemSummary(purchase.lines)}
                  </span>
                  {#if purchase.voided}
                    <span class="status-pill voided">
                      {i18n.m.buying.purchases.voided2}
                    </span>
                  {:else}
                    <span
                      class="status-pill"
                      class:paid={!!purchase.paidOn}
                      class:unpaid={!purchase.paidOn}
                    >
                      {purchase.paidOn
                        ? i18n.t(i18n.m.buying.purchases.paid, {
                            paidOn: dayLabel(purchase.paidOn),
                          })
                        : i18n.m.buying.purchases.notPaid2}
                    </span>
                  {/if}
                </div>
              </button>
            {/each}
          </div>

          <div class="wide-only">
            <div class="table-wrap purchases-table-wrap">
              <table class="data-table purchases-table">
                <caption class="visually-hidden">
                  {i18n.m.buying.purchases.supplierInvoices}
                </caption>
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
                        {i18n.m.buying.purchases.date}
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
                        {i18n.m.buying.purchases.supplier}
                        {#if sortBy === "supplier" && sortDir === "asc"}
                          <ArrowUp size={14} aria-hidden="true" />
                        {:else if sortBy === "supplier"}
                          <ArrowDown size={14} aria-hidden="true" />
                        {:else}
                          <ArrowUpDown size={14} aria-hidden="true" />
                        {/if}
                      </button>
                    </th>
                    <th scope="col">{i18n.m.buying.purchases.items}</th>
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
                        {i18n.m.buying.purchases.total}
                        {#if sortBy === "total" && sortDir === "asc"}
                          <ArrowUp size={14} aria-hidden="true" />
                        {:else if sortBy === "total"}
                          <ArrowDown size={14} aria-hidden="true" />
                        {:else}
                          <ArrowUpDown size={14} aria-hidden="true" />
                        {/if}
                      </button>
                    </th>
                    <th scope="col">{i18n.m.buying.purchases.paid2}</th>
                    <th scope="col">
                      <span class="visually-hidden">
                        {i18n.m.buying.purchases.open}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {#each pagedPurchases as purchase (purchase.id)}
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
                            if (previewRowId === purchase.id)
                              previewRowId = null;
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
                                      <span class="muted">
                                        × {line.quantity}
                                      </span>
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
                                  {i18n.t(i18n.m.buying.purchases.andMore, {
                                    count: purchase.lines.length - 8,
                                  })}
                                </li>
                              {/if}
                            </ul>
                            <div class="popover-foot">
                              <span class="muted">
                                {i18n.t(i18n.m.buying.purchases.netVat, {
                                  netTotal: money(Number(purchase.netTotal)),
                                  vatTotal: money(Number(purchase.vatTotal)),
                                })}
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
                          <span class="status-pill voided">
                            {i18n.m.buying.purchases.voided2}
                          </span>
                        {:else}
                          <span
                            class="status-pill"
                            class:paid={!!purchase.paidOn}
                            class:unpaid={!purchase.paidOn}
                          >
                            {purchase.paidOn
                              ? i18n.t(i18n.m.buying.purchases.paid, {
                                  paidOn: dayLabel(purchase.paidOn),
                                })
                              : i18n.m.buying.purchases.notPaid2}
                          </span>
                        {/if}
                      </td>
                      <td class="nowrap">
                        <button
                          type="button"
                          class="secondary row-open-btn"
                          onclick={() => openDetail(purchase.id)}
                        >
                          {i18n.m.buying.purchases.open}
                        </button>
                      </td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </div>
          <ShowMore
            total={visiblePurchases.length}
            shown={pagedPurchases.length}
            noun={i18n.m.buying.purchases.supplierInvoices2}
            onMore={() => (shownCount += 25)}
          />
        {/if}
      </div>
    {/if}

    <button class="back mobile-only" onclick={onBack}>
      {i18n.m.common.back}
    </button>
  {/if}
</main>

<style>
  .purchases-summary {
    margin: 0;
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

  .purchase-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.65rem;
    width: 100%;
    border-color: var(--line);
    background: var(--surface);
    text-align: left;
    color: var(--text);
    font-weight: 400;
    cursor: pointer;
  }

  .purchase-card:hover:not(:disabled) {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 6%, var(--surface));
    color: var(--text);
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
    margin-bottom: 0.25rem;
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

  .purchase-items-fieldset,
  .purchase-items-container {
    min-width: 0;
  }

  .purchase-items-container {
    container-type: inline-size;
    container-name: purchase-items;
  }

  .purchase-items-head,
  .item-row-num {
    display: none;
  }

  .purchase-item-main {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
  }

  .purchase-item-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
    min-width: 0;
  }

  .purchase-item-meta-start {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    min-width: 0;
  }

  .item-numbers-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.65rem;
  }

  @media (min-width: 36rem) {
    .item-numbers-grid {
      grid-template-columns: minmax(6rem, 0.7fr) minmax(0, 1.3fr);
      gap: 0.5rem;
      align-items: end;
    }
  }

  .item-unit-hint {
    margin: 0;
    font-size: 0.88rem;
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

  .purchase-item :is(input:not([type="checkbox"]), select) {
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

  .seed-ingestion-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.65rem;
  }

  .seed-name-field {
    min-width: 0;
  }

  .seed-plant-error {
    min-width: 0;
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

  @container purchase-items (min-width: 56rem) {
    .purchase-items-table {
      display: grid;
      grid-template-columns:
        2.25rem
        minmax(10rem, 1fr)
        max-content
        4.75rem
        7.25rem
        5.25rem
        6.5rem;
      gap: 0;
      column-gap: 0.65rem;
      border: 1px solid var(--line);
      border-radius: 0.8rem;
      background: var(--surface);
      box-shadow: var(--shadow);
    }

    .purchase-items-table.no-vat-rate {
      grid-template-columns:
        2.25rem
        minmax(10rem, 1fr)
        max-content
        4.75rem
        7.25rem
        6.5rem;
    }

    .purchase-items-head {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: subgrid;
      align-items: center;
      padding: 0.55rem 0.75rem;
      border-bottom: 1px solid var(--line);
      border-radius: 0.8rem 0.8rem 0 0;
      background: var(--surface-subtle);
      color: var(--muted);
      font-size: 0.73rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      line-height: 1.25;
      text-transform: uppercase;
    }

    .purchase-items-head .col-num {
      text-align: end;
      padding-inline-end: 0.25rem;
    }

    .purchase-items-head .col-kind-head {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }

    .purchase-items-head .col-numeric {
      text-align: end;
      justify-self: end;
    }

    .purchase-items-table > .card.purchase-item {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: subgrid;
      row-gap: 0.45rem;
      margin: 0;
      padding: 0.65rem 0.75rem;
      border: 0;
      border-top: 1px solid var(--line);
      border-radius: 0;
      background: transparent;
      box-shadow: none;
    }

    .purchase-items-head + .card.purchase-item {
      border-top: 0;
    }

    .purchase-items-table > .card.purchase-item:last-child {
      border-radius: 0 0 0.8rem 0.8rem;
    }

    .purchase-items-table > .card.purchase-item:hover {
      background: color-mix(in srgb, var(--surface-subtle) 55%, var(--surface));
    }

    .purchase-items-table > .card.purchase-item:focus-within {
      background: color-mix(in srgb, var(--primary) 4%, var(--surface));
    }

    .purchase-items-table > .card.purchase-item.unsure-card {
      border: 0;
      border-top: 1px solid color-mix(in srgb, var(--warning) 35%, var(--line));
      background: color-mix(in srgb, var(--warning) 8%, var(--surface));
      box-shadow: inset 3px 0 0 var(--warning);
    }

    .purchase-items-head + .card.purchase-item.unsure-card {
      border-top: 0;
    }

    .purchase-item .item-heading,
    .purchase-item-main .field-label,
    .purchase-item-main .kind-head {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    .purchase-item-main .kind-help-wrap,
    .purchase-item-main .kind-meaning {
      display: none;
    }

    .purchase-item > .unsure-banner {
      grid-column: 1 / -1;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 0.75rem;
      padding-bottom: 0.45rem;
    }

    .purchase-item-main {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: subgrid;
      align-items: center;
    }

    .item-row-num {
      display: block;
      padding-inline-end: 0.25rem;
      color: var(--muted);
      font-size: 0.85rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      text-align: end;
    }

    .purchase-item-main .item-numbers-grid,
    .purchase-item-main .purchase-vat {
      display: contents;
    }

    .purchase-item-main :is(label, .kind-field) {
      position: relative;
      display: block;
      margin: 0;
      min-width: 0;
    }

    .purchase-item-main :is(input:not([type="checkbox"]), select) {
      min-height: 2.35rem;
      padding: 0.35rem 0.55rem;
      font-size: 0.94rem;
    }

    .purchase-item-main
      :is([data-field="quantity"], [data-field="net"], [data-field="vat"]) {
      text-align: end;
      font-variant-numeric: tabular-nums;
    }

    .purchase-item-main .segmented.purchase-kind {
      display: inline-grid;
      grid-template-columns: repeat(3, auto);
      gap: 0.2rem;
      padding: 0.16rem;
    }

    .purchase-item-main .segmented.purchase-kind button {
      min-width: 0;
      min-height: 2.05rem;
      padding: 0.25rem 0.55rem;
      font-size: 0.85rem;
      white-space: nowrap;
    }

    .purchase-item > .grouped-line-warning {
      grid-column: 1 / -1;
    }

    .purchase-item > .seed-suggestion-note,
    .purchase-item > .seed-ingestion-panel,
    .purchase-item > .purchase-item-meta {
      grid-column: 2 / -1;
    }

    .seed-ingestion-panel {
      padding: 0.55rem 0.7rem;
    }

    .seed-ingestion-grid {
      grid-template-columns: minmax(12rem, 1fr) minmax(18rem, 1.4fr);
      align-items: end;
      gap: 0.65rem;
    }

    .seed-ingestion-grid :is(input, select) {
      min-height: 2.25rem;
      padding: 0.3rem 0.55rem;
      font-size: 0.9rem;
    }

    .seed-plant-row {
      flex-wrap: nowrap;
      align-items: flex-end;
    }

    .seed-plant-select {
      flex: 1 1 auto;
    }

    .create-plant-btn {
      min-height: 2.25rem;
      padding: 0.3rem 0.7rem;
      font-size: 0.88rem;
    }

    .purchase-item-meta {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.35rem 1rem;
    }

    .purchase-item-meta-start {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.35rem 1rem;
    }

    .purchase-item-meta .not-for-nursery-tick {
      min-height: 0;
      gap: 0.45rem;
      color: var(--muted);
      font-size: 0.85rem;
      font-weight: 500;
    }

    .purchase-item-meta .not-for-nursery-tick input[type="checkbox"] {
      width: 1.05rem;
      height: 1.05rem;
    }

    .purchase-item-meta .not-for-nursery-tick:has(input:checked) {
      color: var(--text);
      font-weight: 600;
    }

    .purchase-item-meta .item-unit-hint,
    .purchase-item-meta .kind-hint {
      font-size: 0.84rem;
    }

    .purchase-remove-btn {
      margin-inline-start: auto;
      min-height: 2rem;
      padding: 0.2rem 0.6rem;
      font-size: 0.84rem;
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
