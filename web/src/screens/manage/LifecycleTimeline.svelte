<script lang="ts">
  import BatchInputs from "./BatchInputs.svelte";
  import { seedPlaces } from "../../lib/places";
  import { describePage } from "../../lib/pageContext.svelte";
  import { plantThumbUrl } from "../../lib/photo";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import Check from "@lucide/svelte/icons/check";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import Link2 from "@lucide/svelte/icons/link-2";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import PoundSterling from "@lucide/svelte/icons/pound-sterling";
  import ReceiptText from "@lucide/svelte/icons/receipt-text";
  import RouteIcon from "@lucide/svelte/icons/route";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import X from "@lucide/svelte/icons/x";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    batchPurposeBadge,
    parentBatchOptionLabel,
    sortParentBatchOptions,
    type ParentBatchOption,
  } from "../../lib/batchPurpose";
  import { originCountries, originCountryWords } from "../../lib/countries";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { listWords } from "../../lib/familyTree";
  import { isOn } from "../../lib/features.svelte";
  import { homeCountry } from "../../lib/homeCountry";
  import { i18n } from "../../lib/i18n";
  import { certificateProblem } from "../../lib/passports";
  import LoadError from "../LoadError.svelte";
  import {
    asNum,
    elapsedDayLabel,
    formatLifecycleTitle,
    milestoneStops,
    provenanceGapMessage,
    type LifecycleDetail,
    type LifecycleTimelineItem,
  } from "../../lib/lifecycles";
  import {
    balancePresets,
    parseRemainingAmount,
    parseSeedsPerPacket,
  } from "../../lib/resolve";
  import {
    canSyncLinkedInvoiceQuantity,
    formatSeedAmount,
    formatSeedRemaining,
    isWholePacketCount,
    linkedInvoiceQuantitySentence,
    parsePositiveDecimal,
    seedStockPrefill,
    seedStockUpdateProblem,
    seedUnitLabel,
  } from "../../lib/seedStock";
  import { resolveTimelineVisual } from "../../lib/timelineIcons";
  import { loadNeeds } from "../../lib/needs.svelte";
  import { aboutLifecycle, type AskAbout } from "../../lib/assistant.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import {
    money,
    submit,
    undoProblem,
    work,
    type BatchPrefill,
  } from "../../lib/work";
  import AskAboutButton from "../AskAboutButton.svelte";
  import HelpTip from "../HelpTip.svelte";
  import EditBatch from "../work/EditBatch.svelte";
  import LinkBatchWizard from "../work/LinkBatchWizard.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";
  import SeedPlantPicker from "../work/SeedPlantPicker.svelte";
  import SowByPicker from "../work/SowByPicker.svelte";
  import LinkSeedStockWizard from "./LinkSeedStockWizard.svelte";
  import SeedStockAdjustForm from "./SeedStockAdjustForm.svelte";
  import TimelineEventIcon from "./TimelineEventIcon.svelte";
  import TimelinePlacePreview from "./TimelinePlacePreview.svelte";

  let {
    detail,
    isOwner = false,
    onBack,
    onRefresh,
    onStartBatch,
    onOpenTray,
    onOpenPurchase,
    onOpenLifecycle,
    onTrace,
    onAsk,
  }: {
    detail: LifecycleDetail;
    isOwner?: boolean;
    onBack: () => void;
    onRefresh: (notice?: string) => Promise<void>;
    onStartBatch: (prefill: BatchPrefill) => void;
    onOpenTray: (label: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onOpenLifecycle?: (
      ref: import("../../lib/lifecycles").LifecycleRef,
    ) => void;
    onTrace?: (batchId: string) => void;
    onAsk?: (about: AskAbout) => void;
  } = $props();

  let notice = $state("");
  let problem = $state("");
  let busy = $state(false);
  let headingEl = $state<HTMLHeadingElement | null>(null);

  // Active inline editor state (at most one event card open at a time).
  let openEditId = $state<string | null>(null);
  let confirmingOwnSeedId = $state<string | null>(null);
  let linkingSeed = $state(false);
  let linkingBatchId = $state<string | null>(null);
  let editingBatchId = $state<string | null>(null);
  let editingBatchInitialStep = $state<1 | 2 | 3>(1);

  // Seed stock inline form state
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let locations = $state<Schemas["LocationResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let parentBatches = $state<ParentBatchOption[]>([]);
  let lookupsLoaded = $state(false);
  let seedDescription = $state("");
  let seedPlantId = $state("");
  let seedPlantArchivedName = $state<string | null>(null);
  let seedSupplierId = $state("");
  let seedLocationId = $state("");
  let seedUnit = $state<Schemas["SeedStockUnit"]>("Packets");
  let seedInitialAmount = $state("1");
  let seedSyncPurchaseQty = $state(false);
  let seedLot = $state("");
  let seedPerPacket = $state("");
  let seedPacketSays = $state("");
  let seedSowBy = $state("");
  let seedOrigin = $state("");
  /** The country isn't one in the list, so its code is typed instead. */
  let seedOtherOrigin = $state(false);
  let seedNotes = $state("");
  let seedOwnSaved = $state(false);
  let seedParentBatchId = $state("");
  // The server refuses own-saved seed on any purchase link, voided or not.
  const seedHasActivePurchaseLink = $derived(
    Boolean(detail.seedStock?.purchaseLineId),
  );
  const sortedSeedParentBatches = $derived(
    sortParentBatchOptions(parentBatches, seedPlantId || null),
  );

  // Stock adjustment & standalone seed cost state
  let adjustingStock = $state(false);
  let confirmingUndoId = $state<string | null>(null);
  let seedCostOpen = $state(false);
  let seedCostAnswer = $state<Schemas["CostAnswer"]>("Amount");
  let seedCostAmount = $state("");
  let seedCostAcquiredOn = $state(isoDay(new Date()));
  let seedCostVatBand = $state<Schemas["VatBand"]>("Zero");

  // Uncertain seed balance inline form state
  let customBalanceItemId = $state<string | null>(null);
  let customBalanceRemaining = $state("");
  let customBalanceSeedsPerPacket = $state("");

  // Received seed passport inline form state
  let passportFormOpen = $state(false);
  let ppMode = $state<"yes" | "asked" | "phyto">("yes");
  let ppSupplierId = $state("");
  let ppReceivedOn = $state(isoDay(new Date()));
  let ppPartA = $state("");
  let ppPartB = $state("");
  let ppPartBHint = $state("");
  let ppPartC = $state("");
  let ppPartD = $state("");
  let ppPartE = $state("");
  let ppCopiedFromLabel = $state(false);
  let ppAskedOn = $state(isoDay(new Date()));
  let ppAskedNote = $state("");
  let ppCertNumber = $state("");
  let ppCertDate = $state(isoDay(new Date()));
  let ppCopiedNotice = $state("");

  // Container count / loss inline form state
  let countMode = $state<"count" | "loss">("count");
  let countValue = $state("");
  let lossReason = $state<Schemas["LossReason"]>("Disease");
  let lossAll = $state(false);

  // Extra cost inline form state
  let costAmount = $state("");
  let costNote = $state("");
  let quickCostBatchId = $state("");

  // Optional batch filter when multiple sowings share one seed lot
  let batchFilter = $state<string>("all");
  let lastFocusKey = "";

  $effect(() => {
    const key = `${detail.summary.id}:${detail.focusedBatchId ?? ""}`;
    if (key !== lastFocusKey) {
      lastFocusKey = key;
      batchFilter =
        detail.focusedBatchId &&
        detail.batches.some((b) => b.batchId === detail.focusedBatchId)
          ? detail.focusedBatchId
          : "all";
    }
  });

  const summary = $derived(detail.summary);
  const title = $derived(formatLifecycleTitle(summary));
  const stops = $derived(milestoneStops(summary, isOwner));
  const isUnsownSeedStock = $derived(
    summary.kind === "seed-stock" &&
      asNum(summary.batchCount) === 0 &&
      summary.stage === "SeedStore",
  );
  const needsSeedPlantMatch = $derived(
    !!detail.seedStock &&
      !detail.seedStock.setAside &&
      !detail.seedStock.plantId,
  );
  const unmeasuredSeedBatchCount = $derived(
    Math.max(
      1,
      detail.batches.filter((b) => b.seedStockUsed == null).length ||
        detail.batches.length,
    ),
  );
  const hasClosingAdjustment = $derived(detail.seedStock?.isClosed ?? false);
  const canEditInitialAmount = $derived(
    !!detail.seedStock &&
      !detail.seedStock.isClosed &&
      !detail.seedStock.balanceConfirmed,
  );
  const canSyncSeedPurchaseQty = $derived(
    detail.seedStock
      ? canSyncLinkedInvoiceQuantity(
          isOwner,
          detail.seedStock,
          seedUnit,
          canEditInitialAmount,
        )
      : false,
  );
  const linkedInvoiceQtyNote = $derived(
    canSyncSeedPurchaseQty && detail.seedStock
      ? linkedInvoiceQuantitySentence(
          detail.seedStock.purchaseLineQuantity,
          detail.seedStock.supplierDocumentRef ?? summary.purchaseReference,
        )
      : null,
  );
  const seedInitialIsWhole = $derived(isWholePacketCount(seedInitialAmount));
  const isCalmedSeedPlantStep = (item: LifecycleTimelineItem) =>
    item.kind === "SeedStock" &&
    item.actionNeeded === "MissingPlant" &&
    isUnsownSeedStock;
  const activeBatch = $derived(
    (batchFilter !== "all"
      ? detail.batches.find((b) => b.batchId === batchFilter)
      : detail.focusedBatchId
        ? detail.batches.find((b) => b.batchId === detail.focusedBatchId)
        : null) ??
      detail.batches[0] ??
      null,
  );
  const visibleTimeline = $derived.by(() => {
    // Nobody is shown something missing that only the owner can put right.
    const timeline = detail.timeline.filter(
      (item) =>
        item.kind !== "ProvenanceGap" ||
        provenanceGapMessage(item.actionNeeded, summary, isOwner) !== null,
    );
    if (batchFilter === "all") return timeline;
    return timeline.filter(
      (item) =>
        (!item.batchId && item.batchIds.length === 0) ||
        item.batchId === batchFilter ||
        item.batchIds.includes(batchFilter),
    );
  });
  const hasVisibleUnmeasuredSowing = $derived(
    visibleTimeline.some((entry) => entry.isUnmeasuredSowing),
  );

  function findLiveContainer(
    containerId: string | null | undefined,
    batchId: string | null | undefined,
  ) {
    if (!containerId || !batchId) return null;
    return (
      detail.containers.find(
        (c) =>
          c.containerId === containerId &&
          c.batchId === batchId &&
          (asNum(c.quantity) > 0 || c.notCounted),
      ) ?? null
    );
  }

  const activeBatchForLink = $derived(
    linkingBatchId
      ? (detail.batches.find((b) => b.batchId === linkingBatchId) ?? null)
      : null,
  );

  let lookupsFailed = $state<
    Array<"places" | "suppliers" | "parentBatches" | "plants">
  >([]);

  async function loadLookups() {
    const [plantsRes, placesRes, suppliersRes, parentsRes] = await Promise.all([
      api.GET("/api/plants").catch(() => null),
      api.GET("/api/locations").catch(() => null),
      api.GET("/api/suppliers").catch(() => null),
      api.GET("/api/seed-stock/parent-batches").catch(() => null),
    ]);
    const missing: Array<"places" | "suppliers" | "parentBatches" | "plants"> =
      [];
    if (placesRes?.response.ok && placesRes.data) {
      locations = placesRes.data;
    } else {
      missing.push("places");
    }
    if (suppliersRes?.response.ok && suppliersRes.data) {
      suppliers = suppliersRes.data;
    } else {
      missing.push("suppliers");
    }
    if (parentsRes?.response.ok && parentsRes.data) {
      parentBatches = parentsRes.data;
    } else {
      missing.push("parentBatches");
    }
    if (plantsRes?.response.ok && plantsRes.data) {
      plants = plantsRes.data;
      lookupsLoaded = true;
      const s = detail.seedStock;
      if (s?.plantId && seedPlantId === s.plantId) {
        const plantIsActive = plants.some(
          (p) => p.id === s.plantId && !p.archived,
        );
        if (!plantIsActive) {
          seedPlantArchivedName =
            s.plantName ?? i18n.m.production.timeline.archivedPlant;
        }
      }
    } else {
      missing.push("plants");
    }
    lookupsFailed = missing;
  }

  onMount(() => {
    headingEl?.focus();
    void loadLookups();
  });

  function closeEditors() {
    openEditId = null;
    confirmingOwnSeedId = null;
    confirmingUndoId = null;
    customBalanceItemId = null;
    adjustingStock = false;
    seedCostOpen = false;
    passportFormOpen = false;
    linkingSeed = false;
    linkingBatchId = null;
    editingBatchId = null;
    editingBatchInitialStep = 1;
    problem = "";
  }

  const lifecycleSupplierRequestText = $derived.by(() => {
    const t = i18n.m.production.timeline;
    const what =
      summary.title ??
      detail.seedStock?.description ??
      t.passportRequestFallback;
    const ref = summary.sourceReference
      ? i18n.t(t.passportRequestLot, { ref: summary.sourceReference })
      : "";
    return i18n.t(t.passportRequestMessage, { what, ref });
  });

  async function copyLifecycleSupplierRequest() {
    try {
      await navigator.clipboard?.writeText(lifecycleSupplierRequestText);
      ppCopiedNotice = i18n.m.production.timeline.copied;
    } catch {
      ppCopiedNotice = i18n.m.production.timeline.copyFailed;
    }
  }

  async function openSeedPassportForm() {
    closeEditors();
    const today = isoDay(new Date());
    ppMode = "yes";
    ppSupplierId = summary.supplierId ?? "";
    ppReceivedOn = summary.purchasedOn ?? today;
    ppPartA = summary.botanicalName ?? "";
    ppPartB = "";
    ppPartBHint = "";
    ppPartC = summary.sourceReference ?? "";
    ppPartD = "";
    ppPartE = "";
    ppCopiedFromLabel = false;
    ppAskedOn = detail.seedStock?.supplierPassportAskedOn ?? today;
    ppAskedNote = detail.seedStock?.supplierPassportAskedNote ?? "";
    ppCertNumber = detail.seedStock?.phytosanitaryCertificateNumber ?? "";
    ppCertDate = detail.seedStock?.phytosanitaryCertificateDate ?? today;
    ppCopiedNotice = "";
    passportFormOpen = true;
    const stockId = detail.seedStock?.id;
    if (!stockId) return;
    try {
      const { data, response } = await api.GET(
        "/api/seed-stock/{id}/received-passport-draft",
        { params: { path: { id: stockId } } },
      );
      if (response.ok && data && passportFormOpen) {
        if (!ppSupplierId && data.supplierId) ppSupplierId = data.supplierId;
        if (!ppPartA.trim() && data.partA) ppPartA = data.partA;
        if (data.partB) ppPartBHint = data.partB;
        if (!ppPartC.trim() && data.partC) ppPartC = data.partC;
      }
    } catch {
      // Keep blank fields ready for manual entry from the label if draft lookup fails.
    }
  }

  async function submitSeedPassport(event: SubmitEvent) {
    event.preventDefault();
    const t = i18n.m.production.timeline;
    if (ppMode === "asked" || ppMode === "phyto") {
      const stockId = detail.seedStock?.id;
      const batchId = detail.batches[0]?.batchId;
      if (!stockId && !batchId) return;
      busy = true;
      problem = "";
      notice = "";
      try {
        await attempt(
          async () => {
            const body =
              ppMode === "asked"
                ? {
                    action: "AskedSupplier",
                    askedOn: ppAskedOn,
                    note: optional(ppAskedNote),
                  }
                : {
                    action: "PhytosanitaryCertificate",
                    certificateNumber: ppCertNumber.trim(),
                    certificateDate: ppCertDate,
                  };
            const { error, response } = stockId
              ? await api.POST("/api/seed-stock/{id}/missing-passport", {
                  params: { path: { id: stockId } },
                  body,
                })
              : await api.POST("/api/batches/{id}/missing-passport", {
                  params: { path: { id: batchId! } },
                  body,
                });
            if (response.ok) {
              passportFormOpen = false;
              void loadNeeds();
              notice =
                ppMode === "asked"
                  ? t.passportAskedSaved
                  : i18n.t(t.passportPhytoSaved, {
                      number: ppCertNumber.trim(),
                    });
              await onRefresh(notice);
            } else {
              problem =
                ppMode === "asked"
                  ? t.passportAskedError
                  : certificateProblem(
                      response.status,
                      (error as { problem?: string } | undefined)?.problem,
                    );
            }
          },
          (msg) => (problem = msg),
        );
      } finally {
        busy = false;
      }
      return;
    }

    if (
      !ppSupplierId ||
      !ppPartA.trim() ||
      !ppPartB.trim() ||
      !ppPartD.trim()
    ) {
      problem = t.passportFieldsError;
      return;
    }
    if (!ppCopiedFromLabel) {
      problem = t.passportConfirmCopiedError;
      return;
    }

    busy = true;
    problem = "";
    notice = "";
    try {
      await attempt(
        async () => {
          const { response, error } = await api.POST(
            "/api/received-passports",
            {
              body: {
                batchId: detail.seedStock
                  ? null
                  : (detail.batches[0]?.batchId ?? null),
                seedStockId: detail.seedStock?.id ?? null,
                supplierId: ppSupplierId,
                receivedOn: ppReceivedOn,
                partA: ppPartA.trim(),
                partB: ppPartB.trim(),
                partC: optional(ppPartC),
                partD: ppPartD.trim().toUpperCase(),
                partE: optional(ppPartE),
                copiedFromLabelConfirmed: ppCopiedFromLabel,
              },
            },
          );
          if (response.ok) {
            passportFormOpen = false;
            void loadNeeds();
            notice = t.passportRecorded;
            await onRefresh(notice);
          } else {
            problem =
              (error as { message?: string } | undefined)?.message ??
              t.passportGenericError;
          }
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function confirmSeedBalance(
    remainingAmount: number,
    seedsPerPacket: number | null,
    note: string | null,
    doneMessage: string,
  ) {
    const stock = detail.seedStock;
    if (!stock) return;
    const t = i18n.m.production.timeline;
    busy = true;
    problem = "";
    notice = "";
    try {
      await attempt(
        async () => {
          const { response } = await api.POST(
            "/api/seed-stock/{id}/confirm-balance",
            {
              params: { path: { id: stock.id } },
              body: {
                requestId: crypto.randomUUID(),
                remainingAmount,
                seedsPerPacket,
                note,
              },
            },
          );
          if (response.status === 409) {
            customBalanceItemId = null;
            void loadNeeds();
            notice = t.balanceAlreadyConfirmed;
            await onRefresh(notice);
          } else if (response.ok) {
            customBalanceItemId = null;
            void loadNeeds();
            notice = doneMessage;
            await onRefresh(notice);
          } else {
            problem =
              response.status === 400 ? t.balanceInvalid : t.balanceSaveFailed;
          }
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveCustomBalance(event: SubmitEvent) {
    event.preventDefault();
    const stock = detail.seedStock;
    if (!stock) return;
    const maxRemaining = Math.max(
      0,
      Number(
        stock.remainingAmount ??
          Math.max(0, Number(stock.initialAmount) - Number(stock.usedAmount)),
      ),
    );
    const parsedAmount = parseRemainingAmount(
      customBalanceRemaining,
      maxRemaining,
      unmeasuredSeedBatchCount,
    );
    if ("error" in parsedAmount) {
      problem = parsedAmount.error;
      return;
    }
    const parsedSeeds = parseSeedsPerPacket(customBalanceSeedsPerPacket);
    if ("error" in parsedSeeds) {
      problem = parsedSeeds.error;
      return;
    }
    const doneMessage =
      parsedAmount.value === 0
        ? i18n.m.production.timeline.balanceEmptySaved
        : i18n.t(i18n.m.production.timeline.balanceConfirmedAs, {
            amount: formatSeedAmount(parsedAmount.value, stock.unit),
          });
    await confirmSeedBalance(
      parsedAmount.value,
      parsedSeeds.value,
      parsedAmount.value === 0 ? "Confirmed empty on lifecycle" : null,
      doneMessage,
    );
  }

  function initSeedStockEditor() {
    const s = detail.seedStock;
    if (!s) return;
    const plantIsActive =
      !lookupsLoaded ||
      (!!s.plantId && plants.some((p) => p.id === s.plantId && !p.archived));
    seedDescription = s.description;
    seedPlantId = s.plantId ?? "";
    seedPlantArchivedName =
      lookupsLoaded && s.plantId && !plantIsActive
        ? (s.plantName ?? i18n.m.production.timeline.archivedPlant)
        : null;
    seedSupplierId = s.supplierId ?? "";
    seedLocationId = s.locationId ?? "";
    seedUnit = s.unit;
    seedInitialAmount = String(s.initialAmount);
    seedSyncPurchaseQty = false;
    seedLot = s.sourceReference ?? "";
    seedPerPacket = s.seedsPerPacket != null ? String(s.seedsPerPacket) : "";
    seedPacketSays = s.packetSays ?? "";
    seedSowBy = s.sowBy ?? "";
    setSeedOrigin(s.originCountry);
    seedNotes = s.notes ?? "";
    seedOwnSaved = s.ownSavedSeed ?? false;
    seedParentBatchId = s.parentBatchId ?? "";
  }

  function setSeedOrigin(code: string) {
    seedOrigin = code;
    seedOtherOrigin =
      code !== "" && !originCountries.some((c) => c.code === code);
  }

  function openQuickMatchPlant() {
    problem = "";
    notice = "";
    if (openEditId === "quick-match-plant") {
      closeEditors();
      return;
    }
    if (!detail.seedStock) return;
    initSeedStockEditor();
    closeEditors();
    openEditId = "quick-match-plant";
  }

  function startEditItem(item: LifecycleTimelineItem) {
    problem = "";
    notice = "";
    if (openEditId === item.id) {
      closeEditors();
      return;
    }

    const invoice = item.purchaseId ?? summary.purchaseId;
    if (item.editKind === "open-purchase" && invoice && onOpenPurchase) {
      onOpenPurchase(invoice);
      return;
    }

    if (
      item.editKind === "link-seed-stock" &&
      detail.seedStock &&
      !detail.seedStock.setAside
    ) {
      closeEditors();
      linkingSeed = true;
      return;
    }

    if (item.editKind === "link-source") {
      const targetId = item.batchId ?? detail.batches[0]?.batchId ?? null;
      if (targetId) {
        closeEditors();
        linkingBatchId = targetId;
        return;
      }
    }

    if (item.editKind === "edit-batch" && item.batchId) {
      closeEditors();
      editingBatchId = item.batchId;
      editingBatchInitialStep = item.eventType === "Sown" ? 2 : 1;
      openEditId = item.id;
      return;
    }

    if (item.editKind === "edit-seed-stock" && detail.seedStock) {
      initSeedStockEditor();
      closeEditors();
      openEditId = item.id;
      return;
    }

    if (item.editKind === "count-container") {
      const live = findLiveContainer(item.containerId, item.batchId);
      if (!live) return;
      countMode = "count";
      countValue = String(asNum(live.quantity));
      lossReason = "Disease";
      lossAll = false;
      closeEditors();
      openEditId = item.id;
      return;
    }

    if (item.editKind === "add-cost") {
      costAmount = "";
      costNote = "";
      closeEditors();
      openEditId = item.id;
    }
  }

  async function saveSeedStock(event: SubmitEvent) {
    event.preventDefault();
    const s = detail.seedStock;
    if (!s) return;
    const t = i18n.m.production.timeline;

    const parsedInitial = parsePositiveDecimal(seedInitialAmount);
    if (!seedDescription.trim()) {
      problem = t.describeSeedError;
      return;
    }
    if (parsedInitial === null) {
      problem = t.positiveStartingAmountError;
      return;
    }
    const shouldSyncInvoice = canSyncSeedPurchaseQty && seedSyncPurchaseQty;
    if (shouldSyncInvoice && !seedInitialIsWhole) {
      problem = t.wholeNumberInvoiceSyncError;
      return;
    }

    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const parsedPerPkt = String(seedPerPacket).trim()
            ? Number.parseInt(String(seedPerPacket).trim(), 10)
            : null;
          const { response, error } = await api.PUT("/api/seed-stock/{id}", {
            params: { path: { id: s.id } },
            body: {
              description: seedDescription.trim(),
              unit: seedUnit,
              initialAmount: parsedInitial,
              plantId: optional(seedPlantId),
              supplierId: seedOwnSaved ? null : optional(seedSupplierId),
              locationId: optional(seedLocationId),
              seedsPerPacket:
                parsedPerPkt !== null &&
                Number.isFinite(parsedPerPkt) &&
                parsedPerPkt > 0
                  ? parsedPerPkt
                  : null,
              packetSays: optional(seedPacketSays),
              sourceReference: optional(seedLot),
              sowBy: seedSowBy || null,
              originCountry: seedOrigin.trim().toUpperCase(),
              supplierDocumentRef: seedOwnSaved
                ? null
                : (s.supplierDocumentRef ?? null),
              notes: optional(seedNotes),
              syncPurchaseLineQuantity: shouldSyncInvoice ? true : undefined,
              ownSavedSeed: seedOwnSaved,
              parentBatchId: seedOwnSaved ? optional(seedParentBatchId) : null,
            },
          });
          if (!response.ok) {
            problem = seedStockUpdateProblem(response.status, error, s);
            return;
          }
          closeEditors();
          void loadNeeds();
          notice = shouldSyncInvoice ? t.seedSavedAndSynced : t.seedSaved;
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function undoTimelineEvent(item: LifecycleTimelineItem) {
    const t = i18n.m.production.timeline;
    if (item.inputUseId) {
      const id = item.inputUseId;
      busy = true;
      await attempt(
        async () => {
          const { response } = await api.POST("/api/inputs/{id}/undo", {
            params: { path: { id } },
          });
          if (!response.ok) {
            problem = t.undoInputFailed;
            return;
          }
          confirmingUndoId = null;
          notice = t.undoInputDone;
          await onRefresh();
        },
        (m) => (problem = m),
      );
      busy = false;
      return;
    }
    if (!item.eventId) return;
    busy = true;
    problem = "";
    notice = "";
    try {
      const outcome = await submit(work.undo(item.eventId));
      if (outcome.kind !== "stored") {
        problem = undoProblem(outcome);
        return;
      }
      confirmingUndoId = null;
      void loadNeeds();
      notice = i18n.t(t.undidEvent, { headline: item.headline });
      await onRefresh(notice);
    } finally {
      busy = false;
    }
  }

  function openSeedCostForm() {
    const s = detail.seedStock;
    if (!s || s.setAside) return;
    closeEditors();
    seedCostAnswer = s.costAnswer ?? "Amount";
    seedCostAmount =
      s.netCost != null
        ? (Number(s.netCost) + Number(s.vat ?? 0)).toFixed(2)
        : "";
    seedCostAcquiredOn = s.acquiredOn ?? isoDay(new Date());
    seedCostVatBand = "Zero";
    seedCostOpen = true;
  }

  async function saveSeedCost(event: SubmitEvent) {
    event.preventDefault();
    const s = detail.seedStock;
    if (!s) return;
    const t = i18n.m.production.timeline;
    const parsed = Number(seedCostAmount);
    if (
      seedCostAnswer === "Amount" &&
      (!Number.isFinite(parsed) || parsed <= 0)
    ) {
      problem = t.costAmountPositiveError;
      return;
    }

    busy = true;
    problem = "";
    notice = "";
    try {
      await attempt(
        async () => {
          const { response, error } = await api.POST(
            "/api/seed-stock/{id}/cost",
            {
              params: { path: { id: s.id } },
              body: {
                eventId: crypto.randomUUID(),
                answer: seedCostAnswer,
                acquiredOn: seedCostAcquiredOn,
                amount:
                  seedCostAnswer === "Amount"
                    ? Number(parsed.toFixed(2))
                    : null,
                vatBand: seedCostAnswer === "Amount" ? seedCostVatBand : null,
                includesVat: seedCostAnswer === "Amount" ? true : null,
                note: null,
              },
            },
          );
          if (!response.ok) {
            const code = (error as { problem?: string } | undefined)?.problem;
            problem =
              code === "SeedStockSetAside"
                ? t.seedSetAsideCostError
                : t.checkAmountAndDateError;
            return;
          }
          closeEditors();
          void loadNeeds();
          notice = t.seedCostSaved;
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveContainerAdjustment(
    event: SubmitEvent,
    item: LifecycleTimelineItem,
  ) {
    event.preventDefault();
    const t = i18n.m.production.timeline;
    const live = findLiveContainer(item.containerId, item.batchId);
    if (!live || !item.containerId || !item.batchId) {
      problem = t.containerNoLivePlants;
      return;
    }

    const isUncountedLoss = countMode === "loss" && live.notCounted;
    const parsed = isUncountedLoss ? 0 : Number.parseInt(countValue.trim(), 10);
    if (
      !isUncountedLoss &&
      (!Number.isFinite(parsed) ||
        parsed < 0 ||
        (countMode === "loss" && parsed <= 0))
    ) {
      problem = t.wholeNumberError;
      return;
    }

    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const occurredAt = new Date().toISOString();
          const eventId = crypto.randomUUID();
          const containerName = item.containerLabel ?? t.thisContainerFallback;
          if (countMode === "count") {
            const { response } = await api.POST("/api/containers/{id}/count", {
              params: { path: { id: item.containerId! } },
              body: {
                eventId,
                occurredAt,
                batchId: item.batchId!,
                counted: parsed,
                rough: false,
              },
            });
            if (!response.ok) {
              problem = t.countRecordFailed;
              return;
            }
            closeEditors();
            notice = i18n.t(t.countUpdated, {
              count: parsed,
              container: containerName,
            });
          } else {
            const lossBody: Schemas["LossRequest"] = isUncountedLoss
              ? {
                  eventId,
                  occurredAt,
                  batchId: item.batchId!,
                  quantity: 0,
                  reason: lossReason,
                  all: lossAll,
                }
              : {
                  eventId,
                  occurredAt,
                  batchId: item.batchId!,
                  quantity: parsed,
                  reason: lossReason,
                };
            const { response } = await api.POST("/api/containers/{id}/losses", {
              params: { path: { id: item.containerId! } },
              body: lossBody,
            });
            if (!response.ok) {
              problem = t.lossRecordFailed;
              return;
            }
            closeEditors();
            notice = isUncountedLoss
              ? i18n.t(
                  lossAll
                    ? t.lossRecordedUncountedAll
                    : t.lossRecordedUncountedSome,
                  { container: containerName },
                )
              : i18n.t(t.lossRecordedCounted, {
                  count: parsed,
                  container: containerName,
                });
          }
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveExtraCost(event: SubmitEvent, batchId: string) {
    event.preventDefault();
    const t = i18n.m.production.timeline;
    const parsed = Number.parseFloat(costAmount.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) {
      problem = t.extraCostPositiveError;
      return;
    }
    if (!costNote.trim()) {
      problem = t.extraCostDescribeError;
      return;
    }

    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const { response } = await api.POST("/api/batches/{id}/costs", {
            params: { path: { id: batchId } },
            body: {
              eventId: crypto.randomUUID(),
              occurredAt: new Date().toISOString(),
              kind: "Other",
              answer: "Amount",
              amount: Number(parsed.toFixed(2)),
              note: costNote.trim(),
            },
          });
          if (!response.ok) {
            problem = t.extraCostRecordFailed;
            return;
          }
          closeEditors();
          notice = t.extraCostAdded;
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  function sowFromSeed() {
    const s = detail.seedStock;
    if (!s) return;
    onStartBatch(seedStockPrefill(s));
  }

  function inlineActionText(reason: string): string | null {
    const t = i18n.m.production.timeline;
    if (reason === "MissingPlant") {
      return t.inlineMissingPlant;
    }
    if (reason === "MissingOrigin") {
      return t.inlineMissingOrigin;
    }
    return provenanceGapMessage(reason, summary, isOwner);
  }

  function inlineActionButton(item: LifecycleTimelineItem): string {
    const t = i18n.m.production.timeline;
    if (item.actionNeeded === "MissingPlant") return t.actionMatchPlant;
    if (item.actionNeeded === "MissingOrigin") return t.actionSetOrigin;
    return isOwner ? t.actionSayWhereFrom : t.actionSayWhichSeedPacket;
  }

  function canConfirmOwnSeed(item: LifecycleTimelineItem): boolean {
    return (
      item.kind === "ProvenanceGap" &&
      item.actionNeeded === "MissingInvoice" &&
      isOwner &&
      summary.source === "SeedLot" &&
      (summary.kind === "seed-stock"
        ? !!detail.seedStock && !detail.seedStock.setAside
        : !!(item.batchId ?? detail.batches[0]?.batchId))
    );
  }

  async function confirmOwnSeed(
    item: LifecycleTimelineItem,
    answer: "Free" | "NotKnown",
  ) {
    const t = i18n.m.production.timeline;
    busy = true;
    problem = "";
    notice = "";
    try {
      await attempt(
        async () => {
          const eventId = crypto.randomUUID();
          const { response, error } =
            summary.kind === "seed-stock"
              ? await api.POST("/api/seed-stock/{id}/cost", {
                  params: { path: { id: detail.seedStock?.id ?? summary.id } },
                  body: { eventId, answer },
                })
              : await api.POST("/api/batches/{id}/costs", {
                  params: {
                    path: {
                      id:
                        item.batchId ??
                        detail.batches[0]?.batchId ??
                        summary.id,
                    },
                  },
                  body: {
                    eventId,
                    occurredAt: new Date().toISOString(),
                    kind: "Material",
                    answer,
                  },
                });

          if (response.status === 409) {
            const code = (error as { problem?: string } | undefined)?.problem;
            if (code === "SeedStockSetAside") {
              problem = t.seedSetAsideCostError;
              return;
            }
            void loadNeeds();
            closeEditors();
            notice = t.ownSeedAlreadyRecorded;
            await onRefresh(notice);
            return;
          }

          if (!response.ok) {
            problem = t.ownSeedFailed;
            return;
          }

          void loadNeeds();
          closeEditors();
          notice = t.ownSeedConfirmed;
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  const canUsePurchases = $derived(isOwner && isOn("Purchases"));

  function canLinkBatchSource(batchId: string | null | undefined): boolean {
    const batch =
      (batchId ? detail.batches.find((b) => b.batchId === batchId) : null) ??
      detail.batches[0];
    if (!batch) return false;
    if (batch.source === "SeedLot") return true;
    return canUsePurchases && batch.source !== "Cuttings";
  }

  function canEdit(item: LifecycleTimelineItem): boolean {
    if (!item.editKind) return false;
    if (item.editKind === "open-purchase")
      return (
        canUsePurchases &&
        !!(item.purchaseId ?? summary.purchaseId) &&
        !!onOpenPurchase
      );
    if (item.editKind === "link-seed-stock")
      return (
        canUsePurchases &&
        !!detail.seedStock &&
        !detail.seedStock.setAside &&
        !detail.seedStock.ownSavedSeed
      );
    if (item.editKind === "link-source")
      return canLinkBatchSource(item.batchId);
    if (item.editKind === "add-cost") return isOwner && !!item.batchId;
    if (item.editKind === "edit-seed-stock") return !!detail.seedStock;
    if (item.editKind === "edit-batch") return !!item.batchId;
    if (item.editKind === "count-container")
      return !!findLiveContainer(item.containerId, item.batchId);
    return false;
  }

  function editLabel(item: LifecycleTimelineItem): string {
    const t = i18n.m.production.timeline;
    if (item.editKind === "open-purchase") return t.editOpenPurchase;
    if (item.editKind === "link-seed-stock") return t.editLinkSeedStock;
    if (item.editKind === "link-source")
      return canUsePurchases
        ? t.actionSayWhereFrom
        : t.actionSayWhichSeedPacket;
    if (item.editKind === "count-container") return t.editAdjustStock;
    if (item.editKind === "add-cost") return t.editAddCost;
    if (item.editKind === "edit-seed-stock") return t.editSeedPacket;
    if (item.editKind === "edit-batch") {
      return item.eventType === "Sown" ? t.editSowing : t.editBatch;
    }
    return t.editDetails;
  }

  function stopStatusText(state: "done" | "now" | "gap" | "idle"): string {
    const t = i18n.m.production.timeline;
    if (state === "done") return t.stopCompleted;
    if (state === "now") return t.stopCurrent;
    if (state === "gap") return t.stopMissing;
    return t.stopUpcoming;
  }
  const showNextRow = $derived(
    (!!detail.seedStock &&
      detail.seedStock.status !== "UsedUp" &&
      detail.seedStock.status !== "Discarded" &&
      asNum(detail.seedStock.remainingAmount) > 0) ||
      (!!detail.seedStock &&
        detail.seedStock.status !== "Discarded" &&
        !hasClosingAdjustment) ||
      (isOwner &&
        isOn("Costs") &&
        !!detail.seedStock &&
        !detail.seedStock.setAside &&
        (!detail.seedStock.purchaseLineId ||
          detail.seedStock.financialVoided)) ||
      (isOn("Passports") &&
        !!detail.seedStock &&
        summary.needsSeedPassport &&
        !detail.seedStock.hasValidPassport &&
        !passportFormOpen) ||
      needsSeedPlantMatch ||
      detail.containers.length > 0 ||
      (canUsePurchases &&
        !!detail.seedStock &&
        !detail.seedStock.setAside &&
        !detail.seedStock.ownSavedSeed &&
        (!detail.seedStock.purchaseLineId ||
          detail.seedStock.financialVoided)) ||
      (!detail.seedStock &&
        detail.batches.length === 1 &&
        !detail.batches[0].hasPurchaseLink &&
        canLinkBatchSource(detail.batches[0].batchId)) ||
      (isOwner && !!activeBatch) ||
      isUnsownSeedStock ||
      adjustingStock ||
      seedCostOpen ||
      passportFormOpen ||
      openEditId === "quick-match-plant" ||
      openEditId === "quick-add-cost",
  );
  const subject = $derived(
    aboutLifecycle(
      summary.kind === "seed-stock" ? "seed-stock" : "batch",
      summary.id,
      title,
    ),
  );
  describePage(() => ({ page: title, about: subject, showing: null }));
</script>

{#snippet gapPill()}
  {@const words = summary.hasProvenanceGap
    ? provenanceGapMessage(summary.provenanceGapReason, summary, isOwner)
    : null}
  {#if words}<span class="lifecycle-pill warn">{words}</span>{/if}
{/snippet}

<div class="stack lifecycle-detail">
  <div class="row lifecycle-detail-head">
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      {i18n.m.production.timeline.backToProduction}
    </button>
    <AskAboutButton about={subject} {onAsk} />
    {#if isOwner && activeBatch && onTrace}
      <div class="action-with-help">
        <button
          type="button"
          class="secondary"
          onclick={() => onTrace?.(activeBatch.batchId)}
        >
          <RouteIcon size={16} aria-hidden="true" />
          {i18n.t(i18n.m.production.timeline.traceThisBatchCode, {
            code: activeBatch.traceabilityCode,
          })}
        </button>
        <HelpTip
          topic={i18n.m.production.trace.helpTopic}
          text={helpCopy.terms.openBatchTrace}
        />
      </div>
    {/if}
  </div>

  {#if notice}
    <p class="status-banner" role="status">
      <Check size={16} aria-hidden="true" />
      <span>{notice}</span>
    </p>
  {/if}
  {#if lookupsFailed.length > 0}
    {@const missingText = listWords(
      lookupsFailed.map((key) => i18n.m.production.timeline.lookups[key]),
    )}
    <LoadError
      message={i18n.t(i18n.m.production.timeline.lookups.loadFailed, {
        missing: `${missingText[0].toUpperCase()}${missingText.slice(1)}`,
      })}
      onRetry={() => void loadLookups()}
    />
  {/if}
  {#if problem}
    <p class="error-banner" role="alert">{problem}</p>
  {/if}

  {#if linkingSeed && detail.seedStock}
    <LinkSeedStockWizard
      stockItem={detail.seedStock}
      onLinked={async (msg) => {
        closeEditors();
        notice = msg;
        await onRefresh(msg);
      }}
      onCancel={closeEditors}
    />
  {:else if activeBatchForLink}
    <LinkBatchWizard
      batchId={activeBatchForLink.batchId}
      traceabilityCode={activeBatchForLink.traceabilityCode}
      plantId={activeBatchForLink.plantId}
      plantLabel={activeBatchForLink.plantName}
      source={activeBatchForLink.source}
      {isOwner}
      onLinked={async (msg) => {
        closeEditors();
        notice = msg;
        await onRefresh(msg);
      }}
      onCancel={closeEditors}
    />
  {:else}
    <!-- Header + Horizontal Milestone Rail -->
    <section
      class="card lifecycle-hero"
      aria-label={i18n.m.production.timeline.summaryLabel}
    >
      <div class="lifecycle-hero-top">
        <div class="lifecycle-hero-id">
          <PlantThumb
            url={summary.hasPhoto && summary.plantId
              ? plantThumbUrl(summary.plantId)
              : null}
          />
          <div>
            <h1 tabindex="-1" bind:this={headingEl}>{title}</h1>
            <p class="muted lifecycle-hero-sub">
              {#if summary.ownSavedSeed}
                {i18n.m.production.timeline.savedFromOwnPlants}
                {#if summary.parentBatchId && summary.parentBatchCode}
                  <span aria-hidden="true">·</span>
                  {#if onOpenLifecycle}
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={() =>
                        onOpenLifecycle({
                          kind: "batch",
                          id: summary.parentBatchId!,
                        })}
                    >
                      {i18n.t(i18n.m.production.timeline.fromBatch, {
                        code: summary.parentBatchCode,
                      })}
                    </button>
                  {:else if onTrace}
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={() => onTrace(summary.parentBatchId!)}
                    >
                      {i18n.t(i18n.m.production.timeline.fromBatch, {
                        code: summary.parentBatchCode,
                      })}
                    </button>
                  {:else}
                    {i18n.t(i18n.m.production.timeline.fromBatch, {
                      code: summary.parentBatchCode,
                    })}
                  {/if}
                {/if}
              {:else if summary.supplierName}
                {summary.supplierName}
              {/if}
              {#if summary.purchaseReference}
                <span aria-hidden="true">·</span>
                {i18n.t(i18n.m.production.lifecycles.invoiceRef, {
                  ref: summary.purchaseReference,
                })}{/if}
              {#if summary.sourceReference}
                <span aria-hidden="true">·</span>
                {i18n.t(i18n.m.production.lifecycles.lotRef, {
                  ref: summary.sourceReference,
                })}{/if}
              {#if summary.originCountry}
                <span aria-hidden="true">·</span>
                {originCountryWords(summary.originCountry)}{/if}
            </p>
          </div>
        </div>
        <div class="row lifecycle-hero-pills">
          {#if summary.ownSavedSeed}
            <span class="lifecycle-pill ok">
              {i18n.m.production.lifecycles.badges.ownSavedSeed}
            </span>
          {/if}
          {#if batchPurposeBadge(summary.purpose)}
            <span class="lifecycle-pill">
              {batchPurposeBadge(summary.purpose)}
            </span>
          {/if}
          {#if isUnsownSeedStock}
            <span class="lifecycle-pill ok">
              {i18n.m.production.timeline.currentlyInSeedStore}
            </span>
            {#if summary.provenanceGapReason !== "MissingPlant"}
              {@render gapPill()}
            {/if}
            {#if summary.seedRemainingAmount != null && summary.seedUnit}
              {#if summary.seedStatus === "Discarded" || detail.seedStock?.status === "Discarded"}
                <span class="lifecycle-pill">
                  {i18n.m.production.timeline.seedDiscarded}
                </span>
              {:else if summary.seedRemainingUncertain}
                <span class="lifecycle-pill warn">
                  {summary.seedUnit === "Packets"
                    ? i18n.m.production.timeline.packetBalanceNeedsChecking
                    : i18n.m.production.timeline.seedBalanceNeedsChecking}
                </span>
              {:else if asNum(summary.seedRemainingAmount) > 0}
                <span class="lifecycle-pill accent">
                  {i18n.t(i18n.m.production.timeline.leftAmount, {
                    amount: formatSeedAmount(
                      summary.seedRemainingAmount,
                      summary.seedUnit as Schemas["SeedStockUnit"],
                    ),
                  })}
                </span>
              {:else}
                <span class="lifecycle-pill">
                  {summary.seedUnit === "Packets"
                    ? i18n.m.production.timeline.seedPacketFinished
                    : i18n.m.production.timeline.seedFinished}
                </span>
              {/if}
            {/if}
          {:else}
            {#if summary.hasProvenanceGap}
              {@render gapPill()}
            {:else if isOn("Passports") && summary.passportReady}
              <span class="lifecycle-pill ok">
                {i18n.m.production.lifecycles.badges.detailsCompletePassport}
              </span>
            {:else if summary.provenanceComplete}
              <span class="lifecycle-pill ok">
                {i18n.m.production.lifecycles.badges.knowWhereFrom}
              </span>
            {/if}
            {#if summary.seedRemainingAmount != null && summary.seedUnit}
              {#if summary.seedStatus === "Discarded" || detail.seedStock?.status === "Discarded"}
                <span class="lifecycle-pill">
                  {i18n.m.production.timeline.seedDiscarded}
                </span>
              {:else if summary.seedRemainingUncertain}
                <span class="lifecycle-pill warn">
                  {summary.seedUnit === "Packets"
                    ? i18n.m.production.timeline.packetBalanceNeedsChecking
                    : i18n.m.production.timeline.seedBalanceNeedsChecking}
                </span>
              {:else if asNum(summary.seedRemainingAmount) > 0}
                <span class="lifecycle-pill accent">
                  {i18n.t(i18n.m.production.timeline.leftInSeedStore, {
                    amount: formatSeedAmount(
                      summary.seedRemainingAmount,
                      summary.seedUnit as Schemas["SeedStockUnit"],
                    ),
                  })}
                </span>
              {:else}
                <span class="lifecycle-pill">
                  {summary.seedUnit === "Packets"
                    ? i18n.m.production.timeline.seedPacketFinished
                    : i18n.m.production.timeline.seedFinished}
                </span>
              {/if}
            {/if}
          {/if}
          {#if isOn("Passports") && summary.needsSeedPassport}
            <span class="lifecycle-pill warn">
              {summary.source === "BoughtIn"
                ? i18n.m.production.lifecycles.badges.needsReceivedPassport
                : i18n.m.production.lifecycles.badges.needsSeedPassport}
            </span>
          {/if}
        </div>
      </div>

      <div class="lifecycle-stats">
        {#if summary.seedInitialAmount != null && summary.seedUnit}
          <div class="lifecycle-stat">
            <span class="muted">
              {summary.ownSavedSeed
                ? i18n.m.production.timeline.statSaved
                : i18n.m.production.timeline.statBought}
            </span>
            <strong>
              {formatSeedAmount(
                summary.seedInitialAmount,
                summary.seedUnit as Schemas["SeedStockUnit"],
              )}
            </strong>
          </div>
        {/if}
        {#if isUnsownSeedStock}
          {#if summary.seedRemainingAmount != null && summary.seedUnit}
            <div class="lifecycle-stat">
              <span class="muted">
                {i18n.m.production.timeline.statInSeedStore}
              </span>
              <strong>
                {formatSeedRemaining(
                  summary.seedRemainingAmount,
                  summary.seedUnit as Schemas["SeedStockUnit"],
                  summary.seedRemainingUncertain,
                )}
              </strong>
            </div>
          {/if}
        {:else}
          <div class="lifecycle-stat">
            <span class="muted">{i18n.m.production.timeline.statBatches}</span>
            <strong>{summary.batchCount}</strong>
          </div>
          <div class="lifecycle-stat">
            <span class="muted">
              {i18n.m.production.timeline.statGrowingNow}
            </span>
            <strong>
              {summary.notCounted && asNum(summary.growingNow) === 0
                ? i18n.m.production.timeline.statUnmeasured
                : summary.notCounted && asNum(summary.growingNow) > 0
                  ? `${summary.growingNow}+`
                  : summary.growingNow}
            </strong>
          </div>
          <div class="lifecycle-stat">
            <span class="muted">{i18n.m.production.timeline.statLost}</span>
            <strong>{summary.lostTotal}</strong>
          </div>
          <div class="lifecycle-stat">
            <span class="muted">{i18n.m.production.timeline.statSold}</span>
            <strong>{summary.soldTotal}</strong>
          </div>
        {/if}
        {#if !isUnsownSeedStock && isOwner && summary.unitCost != null}
          <div class="lifecycle-stat">
            <span class="muted">{i18n.m.production.timeline.statUnitCost}</span>
            <strong>{money(asNum(summary.unitCost))}</strong>
          </div>
        {:else if isOwner && summary.totalCost != null}
          <div class="lifecycle-stat">
            <span class="muted">
              {i18n.m.production.timeline.statTotalCost}
            </span>
            <strong>{money(asNum(summary.totalCost))}</strong>
          </div>
        {/if}
      </div>

      {#if detail.containers.length > 0}
        <div
          class="row lifecycle-hero-trays"
          role="group"
          aria-label={i18n.m.production.timeline.liveTraysLabel}
        >
          {#each detail.containers.slice(0, 3) as container (container.containerId)}
            <button
              type="button"
              class="secondary compact-btn"
              onclick={() => onOpenTray(container.labelCode)}
            >
              <ExternalLink size={15} aria-hidden="true" />
              {container.notCounted
                ? i18n.t(i18n.m.production.timeline.workOnTrayUncounted, {
                    code: container.labelCode,
                  })
                : container.rough
                  ? i18n.t(i18n.m.production.timeline.workOnTrayAbout, {
                      code: container.labelCode,
                      count: container.quantity,
                    })
                  : i18n.t(i18n.m.production.timeline.workOnTrayExact, {
                      code: container.labelCode,
                      count: container.quantity,
                    })}
            </button>
          {/each}
        </div>
      {/if}

      <ol
        class="lifecycle-milestone-rail"
        class:four={stops.length === 4}
        aria-label={i18n.m.production.timeline.milestoneRailLabel}
        style:--stops={stops.length}
      >
        {#each stops as stop (stop.label)}
          <li
            class="lifecycle-stop {stop.state} seg-{stop.segment.toLowerCase()}"
            aria-current={stop.state === "now" ? "step" : undefined}
          >
            <span class="lifecycle-stop-dot" aria-hidden="true"></span>
            <span class="lifecycle-stop-label">{stop.label}</span>
            <span class="lifecycle-stop-sub">{stop.sub}</span>
            <span class="visually-hidden">
              ({stop.key === "Sold" && stop.state === "done"
                ? i18n.m.production.timeline.stopRecorded
                : stopStatusText(stop.state)})
            </span>
          </li>
        {/each}
      </ol>
    </section>

    <div class="lifecycle-segment-legend" aria-hidden="true">
      <span class="segment-key">
        <span class="segment-swatch office"></span>
        {i18n.m.production.timeline.legendOffice}
      </span>
      <span class="segment-key">
        <span class="segment-swatch growing"></span>
        {i18n.m.production.timeline.legendGrowing}
      </span>
    </div>

    {#if detail.batches.length > 1}
      <div
        class="row lifecycle-batch-filter"
        role="group"
        aria-label={i18n.m.production.timeline.batchFilterLabel}
      >
        <button
          type="button"
          class="secondary"
          aria-pressed={batchFilter === "all"}
          onclick={() => (batchFilter = "all")}
        >
          {i18n.t(i18n.m.production.timeline.allBatchesCount, {
            count: detail.batches.length,
          })}
        </button>
        {#each detail.batches as batch (batch.batchId)}
          <button
            type="button"
            class="secondary"
            aria-pressed={batchFilter === batch.batchId}
            onclick={() => (batchFilter = batch.batchId)}
          >
            {i18n.t(i18n.m.production.timeline.batchGrowingOption, {
              code: batch.traceabilityCode,
              count: batch.growingNow,
            })}
          </button>
        {/each}
      </div>
    {/if}

    {#if detail.batches.length}
      {#key batchFilter}
        <BatchInputs
          batches={detail.batches}
          filter={batchFilter}
          onSaved={async () => {
            notice = i18n.m.production.timeline.suppliesRecordedNotice;
            await onRefresh();
          }}
        />
      {/key}
    {/if}

    <!-- External vertical timeline spine + individual boxed event cards -->
    {#snippet confirmBalanceCallout(
      uncertainStock: NonNullable<typeof detail.seedStock>,
      calloutId: string,
    )}
      {@const presets = balancePresets(
        uncertainStock,
        unmeasuredSeedBatchCount,
      )}
      {@const isCustomOpen = customBalanceItemId === calloutId}
      <div class="lifecycle-inline-callout">
        <div class="stack tight" style="flex: 1 1 100%">
          <span>
            <strong>
              {i18n.m.production.timeline.unmeasuredSownLead}
            </strong>
            {i18n.m.production.timeline.howMuchIsLeft}
          </span>
          <div class="row lifecycle-callout-actions">
            <button
              type="button"
              class="compact-btn"
              disabled={busy}
              onclick={() =>
                confirmSeedBalance(
                  0,
                  null,
                  "Confirmed empty on lifecycle",
                  i18n.m.production.timeline.balanceEmptySaved,
                )}
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              {i18n.m.production.timeline.emptyMarkFinished}
            </button>
            {#each presets as preset (preset.value)}
              <button
                type="button"
                class="secondary compact-btn"
                disabled={busy}
                onclick={() =>
                  confirmSeedBalance(
                    preset.value,
                    null,
                    null,
                    i18n.t(i18n.m.production.timeline.balanceConfirmedAs, {
                      amount: formatSeedAmount(
                        preset.value,
                        uncertainStock.unit,
                      ),
                    }),
                  )}
              >
                {preset.label}
              </button>
            {/each}
            <button
              type="button"
              class="secondary compact-btn"
              aria-expanded={isCustomOpen}
              onclick={() => {
                customBalanceItemId = isCustomOpen ? null : calloutId;
                customBalanceRemaining = "";
                customBalanceSeedsPerPacket =
                  uncertainStock.seedsPerPacket != null
                    ? String(uncertainStock.seedsPerPacket)
                    : "";
              }}
            >
              {i18n.m.production.timeline.otherAmount}
            </button>
          </div>
          {#if isCustomOpen}
            <form
              class="stack lifecycle-inline-edit"
              onsubmit={saveCustomBalance}
            >
              <div class="lifecycle-edit-grid">
                <label>
                  {i18n.t(i18n.m.production.timeline.amountLeftUnit, {
                    unit: seedUnitLabel(uncertainStock.unit, 2),
                  })}
                  <input
                    type="text"
                    inputmode="decimal"
                    autocomplete="off"
                    bind:value={customBalanceRemaining}
                    placeholder={i18n.m.production.timeline
                      .amountLeftPlaceholder}
                  />
                </label>
                <label>
                  {i18n.m.production.timeline.approxSeedsPerPacket}
                  <input
                    type="text"
                    inputmode="numeric"
                    autocomplete="off"
                    bind:value={customBalanceSeedsPerPacket}
                  />
                </label>
              </div>
              <div class="row lifecycle-edit-foot">
                <span></span>
                <div class="row">
                  <button
                    type="button"
                    class="secondary compact-btn"
                    onclick={() => (customBalanceItemId = null)}
                  >
                    {i18n.m.common.cancel}
                  </button>
                  <button type="submit" class="compact-btn" disabled={busy}>
                    {i18n.m.production.timeline.saveBalance}
                  </button>
                </div>
              </div>
            </form>
          {/if}
        </div>
      </div>
    {/snippet}

    <ol
      class="lifecycle-timeline"
      aria-label={i18n.m.production.timeline.timelineLabel}
    >
      {#each visibleTimeline as item (item.id)}
        {@const visual = resolveTimelineVisual(
          item,
          isCalmedSeedPlantStep(item),
        )}
        {@const tone = visual.tone}
        <li class="lifecycle-t-row">
          <div class="lifecycle-t-date">
            {#if item.kind === "ProvenanceGap"}
              <span>{i18n.m.production.timeline.dateMissing}</span>
              <small>{i18n.m.production.timeline.dateOrigin}</small>
            {:else}
              <span>{dayLabel(item.occurredAt.slice(0, 10))}</span>
              <small>
                {elapsedDayLabel(summary.startedAt, item.occurredAt)}
              </small>
            {/if}
          </div>

          <div class="lifecycle-t-rail" aria-hidden="true">
            <span class="lifecycle-t-node {tone}">
              <TimelineEventIcon icon={visual.icon} size={15} />
            </span>
          </div>

          <div class="lifecycle-t-slot">
            <article class="card lifecycle-event-card {tone}">
              {#if item.locationMedia}
                <TimelinePlacePreview
                  media={item.locationMedia}
                  washOnly={true}
                />
              {/if}

              <div class="lifecycle-event-top">
                <div class="lifecycle-event-title">
                  <span class="lifecycle-stage-tag {tone}">
                    <TimelineEventIcon icon={visual.icon} size={13} />
                    {item.stageLabel}
                  </span>
                  <strong>{item.headline}</strong>
                </div>
                <div class="row lifecycle-event-actions">
                  {#if item.packetProgress}
                    <span class="lifecycle-progress-pill">
                      {item.packetProgress}
                    </span>
                  {/if}
                  {#if item.delta}
                    <span class="lifecycle-delta">{item.delta}</span>
                  {/if}
                  {#if item.stockBalanceAfter}
                    <span class="lifecycle-balance-pill">
                      {item.stockBalanceAfter}
                    </span>
                  {/if}
                  {#if item.kind === "Purchase" && item.receiptId}
                    <a
                      class="small-button compact-btn"
                      href="/api/purchases/receipts/{item.receiptId}"
                      target="_blank"
                      rel="noopener"
                    >
                      <ReceiptText size={14} aria-hidden="true" />
                      {i18n.m.production.timeline.viewReceipt}
                    </a>
                  {/if}
                  {#if item.containerLabel}
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={() => onOpenTray(item.containerLabel!)}
                    >
                      <ExternalLink size={14} aria-hidden="true" />
                      {item.containerLabel}
                    </button>
                  {/if}
                  {#if canEdit(item)}
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={() => startEditItem(item)}
                    >
                      {#if openEditId === item.id}
                        <X size={14} aria-hidden="true" />
                      {:else if item.editKind === "link-seed-stock" || item.editKind === "link-source"}
                        <Link2 size={14} aria-hidden="true" />
                      {:else}
                        <Pencil size={14} aria-hidden="true" />
                      {/if}
                      {openEditId === item.id
                        ? i18n.m.common.close
                        : editLabel(item)}
                    </button>
                  {/if}
                  {#if item.canUndo && (item.eventId || item.inputUseId)}
                    <button
                      type="button"
                      class="secondary compact-btn"
                      disabled={busy}
                      onclick={() => {
                        confirmingUndoId =
                          confirmingUndoId === item.id ? null : item.id;
                      }}
                    >
                      <Undo2 size={14} aria-hidden="true" />
                      {i18n.m.common.undo}
                    </button>
                  {/if}
                </div>
              </div>

              {#if item.detail || item.actor}
                <p class="muted lifecycle-event-detail">
                  {[
                    item.detail,
                    item.actor
                      ? i18n.t(i18n.m.production.timeline.recordedBy, {
                          actor: item.actor,
                        })
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              {/if}

              {#if item.locationMedia}
                <TimelinePlacePreview
                  media={item.locationMedia}
                  stripOnly={true}
                />
              {/if}

              {#if confirmingUndoId === item.id && (item.eventId || item.inputUseId)}
                <div class="lifecycle-inline-callout">
                  <span>{i18n.m.production.timeline.undoStepConfirm}</span>
                  <div class="row lifecycle-callout-actions">
                    <button
                      type="button"
                      class="compact-btn"
                      disabled={busy}
                      onclick={() => void undoTimelineEvent(item)}
                    >
                      <Undo2 size={14} aria-hidden="true" />
                      {i18n.m.production.timeline.confirmUndo}
                    </button>
                    <button
                      type="button"
                      class="secondary compact-btn"
                      disabled={busy}
                      onclick={() => (confirmingUndoId = null)}
                    >
                      {i18n.m.common.cancel}
                    </button>
                  </div>
                </div>
              {/if}

              {#if item.actionNeeded && inlineActionText(item.actionNeeded) && item.actionNeeded !== "UncertainBalance" && !isCalmedSeedPlantStep(item) && openEditId !== item.id && confirmingOwnSeedId !== item.id}
                <div class="lifecycle-inline-callout">
                  <span>
                    <strong>
                      {i18n.m.production.timeline.actionNeededLead}
                    </strong>
                    {inlineActionText(item.actionNeeded)}
                  </span>
                  {#if canEdit(item) || canConfirmOwnSeed(item)}
                    <div class="row lifecycle-callout-actions">
                      {#if canEdit(item)}
                        <button
                          type="button"
                          class="secondary compact-btn"
                          use:tooltip={item.actionNeeded === "MissingPlant"
                            ? helpCopy.terms.matchPlant
                            : ""}
                          onclick={() => startEditItem(item)}
                        >
                          {inlineActionButton(item)}
                        </button>
                      {/if}
                      {#if canConfirmOwnSeed(item)}
                        <button
                          type="button"
                          class="secondary compact-btn"
                          onclick={() => {
                            problem = "";
                            notice = "";
                            closeEditors();
                            confirmingOwnSeedId = item.id;
                          }}
                        >
                          <Sprout size={16} aria-hidden="true" />
                          {i18n.m.production.timeline.ownOrLeftoverSeed}
                        </button>
                      {/if}
                    </div>
                  {/if}
                </div>
              {/if}

              {#if item.isUnmeasuredSowing && detail.seedStock?.remainingUncertain && (detail.seedStock.status === "Held" || detail.seedStock.status === "PartlySown")}
                {@render confirmBalanceCallout(detail.seedStock, item.id)}
              {:else if item.kind === "SeedStock" && !hasVisibleUnmeasuredSowing && detail.seedStock?.remainingUncertain && (detail.seedStock.status === "Held" || detail.seedStock.status === "PartlySown")}
                {@render confirmBalanceCallout(detail.seedStock, item.id)}
              {/if}

              {#if item.branches.length > 0}
                <div class="lifecycle-branches">
                  {#each item.branches as branch (branch.containerId)}
                    <button
                      type="button"
                      class="secondary compact-btn lifecycle-branch-chip"
                      onclick={() => onOpenTray(branch.labelCode)}
                    >
                      <code>{branch.labelCode}</code>
                      <span>
                        {branch.quantity}
                        {#if branch.potSizeName}
                          × {branch.potSizeName}{/if}
                        {#if branch.locationName}
                          · {branch.locationName}{/if}
                      </span>
                    </button>
                  {/each}
                </div>
              {/if}

              <!-- Inline editors -->
              {#if openEditId === item.id && item.editKind === "edit-seed-stock" && detail.seedStock}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={saveSeedStock}
                >
                  <div class="lifecycle-edit-grid">
                    <label class="lifecycle-edit-full">
                      {i18n.m.production.timeline.descriptionLabel}
                      <input
                        type="text"
                        bind:value={seedDescription}
                        maxlength="300"
                        required
                      />
                    </label>
                    <div class="lifecycle-edit-full">
                      <SeedPlantPicker
                        bind:plantId={seedPlantId}
                        {plants}
                        fallbackName={detail.seedStock.plantName}
                        fallbackBotanicalName={detail.seedStock.botanicalName}
                        archivedName={seedPlantArchivedName}
                        disabled={busy}
                        onPlantCreated={(plant) => {
                          plants = [
                            ...plants.filter((p) => p.id !== plant.id),
                            plant,
                          ];
                        }}
                      />
                    </div>
                    <label>
                      {i18n.m.production.timeline.unitLabel}
                      <select
                        bind:value={seedUnit}
                        disabled={detail.seedStock.unitLocked}
                      >
                        <option value="Packets">
                          {i18n.m.production.timeline.units.Packets}
                        </option>
                        <option value="Seeds">
                          {i18n.m.production.timeline.units.Seeds}
                        </option>
                        <option value="Grams">
                          {i18n.m.production.timeline.units.Grams}
                        </option>
                      </select>
                    </label>
                    <label>
                      {i18n.m.production.timeline.startingAmountLabel}
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={seedInitialAmount}
                        disabled={!canEditInitialAmount}
                        required
                      />
                    </label>
                    {#if !canEditInitialAmount}
                      <p class="muted lifecycle-edit-full" style="margin: 0">
                        {#if detail.seedStock?.balanceConfirmed && !detail.seedStock.isClosed}
                          {i18n.m.production.timeline
                            .startingAmountConfirmedNote}
                        {:else}
                          {i18n.m.production.timeline.startingAmountClosedNote}
                        {/if}
                      </p>
                    {:else if detail.seedStock.unitLocked}
                      <p class="muted lifecycle-edit-full" style="margin: 0">
                        {i18n.m.production.timeline.unitLockedNote}
                      </p>
                    {/if}
                    {#if canSyncSeedPurchaseQty}
                      <div
                        class="lifecycle-edit-full invoice-sync-box stack tight"
                      >
                        {#if linkedInvoiceQtyNote}
                          <p class="muted">{linkedInvoiceQtyNote}</p>
                        {/if}
                        <label class="tick">
                          <input
                            type="checkbox"
                            bind:checked={seedSyncPurchaseQty}
                            disabled={!seedInitialIsWhole}
                          />
                          {i18n.m.production.timeline.syncInvoiceCheckbox}
                        </label>
                        <p class="muted">
                          {#if !seedInitialIsWhole}
                            {i18n.m.production.timeline
                              .syncInvoiceWholeNumberNote}
                          {:else}
                            {i18n.m.production.timeline.syncInvoiceExplainer}
                          {/if}
                        </p>
                      </div>
                    {/if}
                    <div class="lifecycle-edit-full stack tight">
                      <label class="tick">
                        <input
                          type="checkbox"
                          bind:checked={seedOwnSaved}
                          disabled={seedHasActivePurchaseLink}
                          onchange={() => {
                            if (seedOwnSaved) {
                              seedSupplierId = "";
                              if (!seedOrigin.trim()) {
                                setSeedOrigin(homeCountry());
                              }
                            } else {
                              seedParentBatchId = "";
                            }
                          }}
                        />
                        {i18n.m.production.timeline.savedFromOwnPlants}
                      </label>
                      {#if seedHasActivePurchaseLink}
                        <p class="muted" style="margin: 0">
                          {i18n.m.production.timeline.linkedCannotOwnSave}
                        </p>
                      {:else if seedOwnSaved}
                        {#if isOn("Passports")}
                          <p class="muted" style="margin: 0">
                            {i18n.m.production.timeline.ownSavedPassportNote}
                          </p>
                        {/if}
                        <label>
                          {i18n.m.production.timeline.parentBatchLabel}
                          <select bind:value={seedParentBatchId}>
                            <option value="">
                              {i18n.m.production.timeline.parentBatchNone}
                            </option>
                            {#each sortedSeedParentBatches as batch (batch.id)}
                              <option value={batch.id}>
                                {parentBatchOptionLabel(batch)}
                              </option>
                            {/each}
                          </select>
                        </label>
                      {/if}
                    </div>
                    <label>
                      {i18n.m.production.timeline.storagePlaceLabel}
                      <select bind:value={seedLocationId}>
                        <option value="">
                          {i18n.m.production.timeline.notSet}
                        </option>
                        {#each seedPlaces(locations) as place (place.id)}
                          <option value={place.id}>
                            {place.path ?? place.name}
                          </option>
                        {/each}
                      </select>
                    </label>
                    {#if !seedOwnSaved}
                      <label>
                        {i18n.m.production.lifecycles.supplierHeading}
                        <select bind:value={seedSupplierId}>
                          <option value="">
                            {i18n.m.production.timeline.notListed}
                          </option>
                          {#each suppliers as sup (sup.id)}
                            <option value={sup.id}>{sup.name}</option>
                          {/each}
                        </select>
                      </label>
                    {/if}
                    <label>
                      {i18n.m.production.timeline.lotOrReferenceLabel}
                      <input type="text" bind:value={seedLot} maxlength="200" />
                    </label>
                    <label>
                      {i18n.m.production.timeline.seedsPerPacketLabel}
                      <input
                        type="text"
                        inputmode="numeric"
                        bind:value={seedPerPacket}
                      />
                    </label>
                    <label>
                      {i18n.m.production.timeline.packetSaysLabel}
                      <input
                        type="text"
                        bind:value={seedPacketSays}
                        maxlength="200"
                      />
                    </label>
                    <label>
                      {i18n.m.production.timeline.countryOfOriginLabel}
                      <select
                        value={seedOtherOrigin ? "other" : seedOrigin}
                        onchange={(e) => {
                          const chosen = e.currentTarget.value;
                          seedOtherOrigin = chosen === "other";
                          seedOrigin = chosen === "other" ? "" : chosen;
                        }}
                      >
                        {#if !seedOrigin && !seedOtherOrigin}
                          <option value="">
                            {i18n.m.production.timeline.notSet}
                          </option>
                        {/if}
                        {#each originCountries as country (country.code)}
                          <option value={country.code}>
                            {country.code} · {country.name}
                          </option>
                        {/each}
                        <option value="other">
                          {i18n.m.production.timeline.somewhereElse}
                        </option>
                      </select>
                    </label>
                    {#if seedOtherOrigin}
                      <label>
                        {i18n.m.production.timeline.twoLetterCodeLabel}
                        <input
                          type="text"
                          maxlength="2"
                          autocapitalize="characters"
                          bind:value={seedOrigin}
                          required
                        />
                      </label>
                    {/if}
                    <div class="lifecycle-edit-full">
                      <SowByPicker bind:value={seedSowBy} />
                    </div>
                    <label class="lifecycle-edit-full">
                      {i18n.m.production.timeline.notesLabel}
                      <input
                        type="text"
                        bind:value={seedNotes}
                        maxlength="1000"
                      />
                    </label>
                  </div>
                  <div class="row lifecycle-edit-foot">
                    <span class="muted">
                      {i18n.m.production.timeline.seedChangesFootNote}
                    </span>
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        {i18n.m.common.cancel}
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        {i18n.m.production.timeline.saveSeedDetails}
                      </button>
                    </div>
                  </div>
                </form>
              {:else if openEditId === item.id && item.editKind === "edit-batch" && editingBatchId}
                {@const editTray =
                  detail.containers.find(
                    (c) =>
                      c.containerId === item.containerId &&
                      c.batchId === editingBatchId,
                  ) ??
                  detail.containers.find((c) => c.batchId === editingBatchId) ??
                  null}
                <div class="lifecycle-inline-edit">
                  <EditBatch
                    batchId={editingBatchId}
                    containerId={editTray?.containerId ??
                      item.containerId ??
                      null}
                    trayLabel={editTray?.labelCode ??
                      item.containerLabel ??
                      null}
                    embedded={true}
                    canLinkPurchase={canUsePurchases}
                    initialStep={editingBatchInitialStep}
                    onSaved={async (msg) => {
                      closeEditors();
                      notice = msg;
                      await onRefresh(msg);
                    }}
                    onCancel={closeEditors}
                  />
                </div>
              {:else if openEditId === item.id && item.editKind === "count-container"}
                {@const liveContainer = findLiveContainer(
                  item.containerId,
                  item.batchId,
                )}
                {#if liveContainer}
                  <form
                    class="stack lifecycle-inline-edit"
                    onsubmit={(e) => saveContainerAdjustment(e, item)}
                  >
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        aria-pressed={countMode === "count"}
                        onclick={() => (countMode = "count")}
                      >
                        {i18n.m.production.timeline.setStockCount}
                      </button>
                      <button
                        type="button"
                        class="secondary compact-btn"
                        aria-pressed={countMode === "loss"}
                        onclick={() => (countMode = "loss")}
                      >
                        {i18n.m.production.timeline.recordLoss}
                      </button>
                    </div>
                    <div class="lifecycle-edit-grid">
                      {#if countMode === "loss" && liveContainer.notCounted}
                        <div class="stack">
                          <span class="muted">
                            {i18n.m.production.timeline.uncountedTray}
                          </span>
                          <div class="row">
                            <button
                              type="button"
                              class="secondary compact-btn"
                              aria-pressed={!lossAll}
                              onclick={() => (lossAll = false)}
                            >
                              {i18n.m.production.timeline.someOfThem}
                            </button>
                            <button
                              type="button"
                              class="secondary compact-btn"
                              aria-pressed={lossAll}
                              onclick={() => (lossAll = true)}
                            >
                              {i18n.m.production.timeline.allOfThem}
                            </button>
                          </div>
                        </div>
                      {:else}
                        <label>
                          {countMode === "count"
                            ? i18n.m.production.timeline.currentLiveCount
                            : i18n.m.production.timeline.plantsLost}
                          <input
                            type="text"
                            inputmode="numeric"
                            bind:value={countValue}
                            required
                          />
                        </label>
                      {/if}
                      {#if countMode === "loss"}
                        <label>
                          {i18n.m.production.timeline.reasonLabel}
                          <select bind:value={lossReason}>
                            <option value="Disease">
                              {i18n.m.tray.lossReasons.Disease}
                            </option>
                            <option value="Pest">
                              {i18n.m.tray.lossReasons.Pest}
                            </option>
                            <option value="DampingOff">
                              {i18n.m.tray.lossReasons.DampingOff}
                            </option>
                            <option value="FailedToGerminate">
                              {i18n.m.tray.lossReasons.FailedToGerminate}
                            </option>
                            <option value="Frost">
                              {i18n.m.tray.lossReasons.Frost}
                            </option>
                            <option value="Other">
                              {i18n.m.tray.lossReasons.Other}
                            </option>
                          </select>
                        </label>
                      {/if}
                    </div>
                    <div class="row lifecycle-edit-foot">
                      <span class="muted">
                        {i18n.t(
                          i18n.m.production.timeline.recordsAuditableEvent,
                          {
                            container:
                              item.containerLabel ??
                              i18n.m.production.timeline.thisContainerFallback,
                          },
                        )}
                      </span>
                      <div class="row">
                        <button
                          type="button"
                          class="secondary compact-btn"
                          onclick={closeEditors}
                        >
                          {i18n.m.common.cancel}
                        </button>
                        <button
                          type="submit"
                          class="compact-btn"
                          disabled={busy}
                        >
                          {countMode === "count"
                            ? i18n.m.production.timeline.saveCount
                            : i18n.m.production.timeline.recordLoss}
                        </button>
                      </div>
                    </div>
                  </form>
                {/if}
              {:else if openEditId === item.id && item.editKind === "add-cost" && item.batchId}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={(e) => saveExtraCost(e, item.batchId!)}
                >
                  <div class="lifecycle-edit-grid">
                    <label>
                      {i18n.m.production.timeline.amountPoundsLabel}
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={costAmount}
                        required
                      />
                    </label>
                    <label>
                      {i18n.m.production.timeline.whatItWasForLabel}
                      <input
                        type="text"
                        bind:value={costNote}
                        placeholder={i18n.m.production.timeline
                          .extraCostPlaceholder}
                        required
                      />
                    </label>
                  </div>
                  <div class="row lifecycle-edit-foot">
                    <span class="muted">
                      {i18n.m.production.timeline.addsExtraBatchCost}
                    </span>
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        {i18n.m.common.cancel}
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        {i18n.m.production.timeline.saveCost}
                      </button>
                    </div>
                  </div>
                </form>
              {:else if confirmingOwnSeedId === item.id && canConfirmOwnSeed(item)}
                <div class="stack lifecycle-inline-edit">
                  <p class="muted lifecycle-own-seed-note">
                    {i18n.m.production.timeline.ownSeedConfirmNote}
                  </p>
                  <div class="row lifecycle-own-seed-actions">
                    <button
                      type="button"
                      class="compact-btn"
                      disabled={busy}
                      onclick={() => void confirmOwnSeed(item, "Free")}
                    >
                      <Check size={16} aria-hidden="true" />
                      {i18n.m.production.timeline.savedOrLeftoverZero}
                    </button>
                    <button
                      type="button"
                      class="secondary compact-btn"
                      disabled={busy}
                      onclick={() => void confirmOwnSeed(item, "NotKnown")}
                    >
                      {i18n.m.production.timeline.noInvoiceCostUnknown}
                    </button>
                    <button
                      type="button"
                      class="secondary compact-btn"
                      disabled={busy}
                      onclick={closeEditors}
                    >
                      {i18n.m.common.cancel}
                    </button>
                  </div>
                </div>
              {/if}
            </article>
          </div>
        </li>
      {/each}

      <!-- Final Next-Step Action Card on the external timeline -->
      {#if showNextRow}
        <li class="lifecycle-t-row">
          <div class="lifecycle-t-date">
            <span>{i18n.m.production.timeline.nextRowLabel}</span>
            <small>{i18n.m.production.timeline.liveRowLabel}</small>
          </div>
          <div class="lifecycle-t-rail" aria-hidden="true">
            <span class="lifecycle-t-node next">
              <Sprout size={15} aria-hidden="true" />
            </span>
          </div>
          <div class="lifecycle-t-slot">
            <div class="card lifecycle-event-card next-card">
              <div class="row lifecycle-next-actions">
                {#if detail.seedStock && detail.seedStock.status !== "UsedUp" && detail.seedStock.status !== "Discarded" && asNum(detail.seedStock.remainingAmount) > 0}
                  <button
                    type="button"
                    class:secondary={detail.seedStock.remainingUncertain}
                    use:tooltip={helpCopy.terms.sowFromSeed}
                    onclick={sowFromSeed}
                  >
                    <Sprout size={16} aria-hidden="true" />
                    {i18n.m.production.timeline.sowFromThisSeed}
                  </button>
                {/if}
                {#if detail.seedStock && detail.seedStock.status !== "Discarded" && !hasClosingAdjustment}
                  <button
                    type="button"
                    class="secondary"
                    disabled={busy}
                    onclick={() => {
                      if (adjustingStock) {
                        closeEditors();
                      } else {
                        closeEditors();
                        adjustingStock = true;
                      }
                    }}
                  >
                    <ArrowUpDown size={16} aria-hidden="true" />
                    {i18n.m.production.timeline.editAdjustStock}
                  </button>
                {/if}
                {#if isOwner && isOn("Costs") && detail.seedStock && !detail.seedStock.setAside && (!detail.seedStock.purchaseLineId || detail.seedStock.financialVoided)}
                  <button
                    type="button"
                    class="secondary"
                    disabled={busy}
                    onclick={openSeedCostForm}
                  >
                    <PoundSterling size={16} aria-hidden="true" />
                    {detail.seedStock.costAnswer
                      ? i18n.m.production.timeline.changeSeedCost
                      : i18n.m.production.timeline.setSeedCost}
                  </button>
                {/if}
                {#if isOn("Passports") && detail.seedStock && summary.needsSeedPassport && !detail.seedStock.hasValidPassport && !passportFormOpen}
                  <button
                    type="button"
                    class="secondary"
                    onclick={openSeedPassportForm}
                  >
                    <ShieldCheck size={16} aria-hidden="true" />
                    {i18n.m.production.timeline.recordReceivedSeedPassport}
                  </button>
                {/if}
                {#if needsSeedPlantMatch}
                  <div class="action-with-help">
                    <button
                      type="button"
                      class="secondary"
                      onclick={openQuickMatchPlant}
                    >
                      {#if openEditId === "quick-match-plant"}
                        <X size={16} aria-hidden="true" />
                        {i18n.m.common.close}
                      {:else}
                        <Link2 size={16} aria-hidden="true" />
                        {i18n.m.production.timeline.actionMatchPlant}
                      {/if}
                    </button>
                    <HelpTip
                      topic={i18n.m.production.timeline.matchPlantHelpTopic}
                      text={helpCopy.terms.matchPlant}
                    />
                  </div>
                {/if}
                {#if detail.containers.length > 0}
                  {#each detail.containers.slice(0, 3) as container (container.containerId)}
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => onOpenTray(container.labelCode)}
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      {container.notCounted
                        ? i18n.t(
                            i18n.m.production.timeline.workOnTrayUncounted,
                            { code: container.labelCode },
                          )
                        : container.rough
                          ? i18n.t(i18n.m.production.timeline.workOnTrayAbout, {
                              code: container.labelCode,
                              count: container.quantity,
                            })
                          : i18n.t(i18n.m.production.timeline.workOnTrayExact, {
                              code: container.labelCode,
                              count: container.quantity,
                            })}
                    </button>
                  {/each}
                {/if}
                {#if canUsePurchases && detail.seedStock && !detail.seedStock.setAside && !detail.seedStock.ownSavedSeed && (!detail.seedStock.purchaseLineId || detail.seedStock.financialVoided)}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      closeEditors();
                      linkingSeed = true;
                    }}
                  >
                    <Link2 size={15} aria-hidden="true" />
                    {i18n.m.production.lifecycles.gaps.addSupplierInvoice}
                  </button>
                {:else if !detail.seedStock && detail.batches.length === 1 && !detail.batches[0].hasPurchaseLink && canLinkBatchSource(detail.batches[0].batchId)}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      closeEditors();
                      linkingBatchId = detail.batches[0].batchId;
                    }}
                  >
                    <Link2 size={15} aria-hidden="true" />
                    {canUsePurchases
                      ? i18n.m.production.lifecycles.gaps.sayWhereFrom
                      : i18n.m.production.lifecycles.gaps.sayWhichSeedPacket}
                  </button>
                {/if}
                {#if isOwner && activeBatch}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      closeEditors();
                      costAmount = "";
                      costNote = "";
                      quickCostBatchId = activeBatch.batchId;
                      openEditId = "quick-add-cost";
                    }}
                  >
                    <Plus size={15} aria-hidden="true" />
                    {i18n.m.production.timeline.editAddCost}
                  </button>
                {/if}
              </div>

              {#if isUnsownSeedStock && openEditId !== "quick-match-plant"}
                <p class="muted lifecycle-next-note">
                  {#if needsSeedPlantMatch}
                    {i18n.m.production.timeline.unsownNeedsPlantNote}
                  {:else}
                    {i18n.m.production.timeline.unsownReadyToSowNote}
                  {/if}
                </p>
              {/if}

              {#if adjustingStock && detail.seedStock}
                <SeedStockAdjustForm
                  stockId={detail.seedStock.id}
                  unit={detail.seedStock.unit}
                  remainingAmount={asNum(detail.seedStock.remainingAmount)}
                  bind:busy
                  onSaved={async (msg) => {
                    closeEditors();
                    void loadNeeds();
                    notice = msg;
                    await onRefresh(msg);
                  }}
                  onCancel={closeEditors}
                />
              {:else if seedCostOpen && detail.seedStock}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={saveSeedCost}
                >
                  <div class="lifecycle-edit-grid">
                    <label>
                      {i18n.m.production.timeline.costAnswerLabel}
                      <select bind:value={seedCostAnswer}>
                        <option value="Amount">
                          {i18n.m.production.timeline.costAnswerAmount}
                        </option>
                        <option value="Free">
                          {i18n.m.production.timeline.costAnswerFree}
                        </option>
                        <option value="NotKnown">
                          {i18n.m.production.timeline.costAnswerNotKnown}
                        </option>
                      </select>
                    </label>
                    <label>
                      {i18n.m.production.timeline.dateAcquiredLabel}
                      <input
                        type="date"
                        bind:value={seedCostAcquiredOn}
                        required
                      />
                    </label>
                    {#if seedCostAnswer === "Amount"}
                      <label>
                        {i18n.m.production.timeline.amountPaidWithVatLabel}
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          bind:value={seedCostAmount}
                          required
                        />
                      </label>
                      <label>
                        {i18n.m.production.timeline.vatRateLabel}
                        <select bind:value={seedCostVatBand}>
                          <option value="Zero">
                            {i18n.m.production.timeline.vatZero}
                          </option>
                          <option value="Standard">
                            {i18n.m.production.timeline.vatStandard}
                          </option>
                          <option value="Reduced">
                            {i18n.m.production.timeline.vatReduced}
                          </option>
                        </select>
                      </label>
                    {/if}
                  </div>
                  <div class="row lifecycle-edit-foot">
                    <span></span>
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        {i18n.m.common.cancel}
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        {i18n.m.production.timeline.saveCost}
                      </button>
                    </div>
                  </div>
                </form>
              {/if}

              {#if passportFormOpen}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={submitSeedPassport}
                >
                  <p class="muted" style="margin: 0">
                    {i18n.m.production.timeline.regulatedSeedNeedsPassport}
                  </p>
                  {#if isOwner}
                    <fieldset class="stack tight">
                      <legend class="field-label">
                        {i18n.m.production.timeline.didPassportComeLegend}
                      </legend>
                      <label class="tick">
                        <input
                          type="radio"
                          name="lifecycle-pp-mode"
                          value="yes"
                          bind:group={ppMode}
                        />
                        {i18n.m.production.timeline.ppModeYes}
                      </label>
                      <label class="tick">
                        <input
                          type="radio"
                          name="lifecycle-pp-mode"
                          value="asked"
                          bind:group={ppMode}
                        />
                        {i18n.m.production.timeline.ppModeAsked}
                      </label>
                      <label class="tick">
                        <input
                          type="radio"
                          name="lifecycle-pp-mode"
                          value="phyto"
                          bind:group={ppMode}
                        />
                        {i18n.m.production.timeline.ppModePhyto}
                      </label>
                    </fieldset>
                  {/if}
                  {#if ppMode === "asked"}
                    <div class="card stack tight">
                      <p class="muted" style="margin: 0">
                        {i18n.m.production.timeline.messageToSupplierLabel}
                      </p>
                      <p style="margin: 0">{lifecycleSupplierRequestText}</p>
                      <div class="row">
                        <button
                          type="button"
                          class="secondary compact-btn"
                          onclick={() => void copyLifecycleSupplierRequest()}
                        >
                          {i18n.m.production.timeline.copyMessage}
                        </button>
                        {#if ppCopiedNotice}
                          <span class="muted">{ppCopiedNotice}</span>
                        {/if}
                      </div>
                    </div>
                    <div class="lifecycle-edit-grid">
                      <label>
                        {i18n.m.production.timeline.dateYouAskedLabel}
                        <input
                          type="date"
                          bind:value={ppAskedOn}
                          max={isoDay(new Date())}
                          required
                        />
                      </label>
                      <label>
                        {i18n.m.production.timeline.noteOptionalLabel}
                        <input
                          type="text"
                          bind:value={ppAskedNote}
                          maxlength="500"
                          placeholder={i18n.m.production.timeline
                            .askedNotePlaceholder}
                        />
                      </label>
                    </div>
                    <p class="muted" style="margin: 0">
                      {i18n.m.production.timeline.askedStaysOpenNote}
                    </p>
                  {:else if ppMode === "phyto"}
                    <div class="lifecycle-edit-grid">
                      <label>
                        {i18n.m.production.timeline.phytoNumberLabel}
                        <input
                          type="text"
                          bind:value={ppCertNumber}
                          maxlength="100"
                          required
                          placeholder={i18n.m.production.timeline
                            .phytoNumberPlaceholder}
                        />
                      </label>
                      <label>
                        {i18n.m.production.timeline.phytoDateLabel}
                        <input
                          type="date"
                          bind:value={ppCertDate}
                          max={isoDay(new Date())}
                          required
                        />
                      </label>
                    </div>
                  {:else}
                    <div class="lifecycle-edit-grid">
                      <label>
                        {i18n.m.production.lifecycles.supplierHeading}
                        <select bind:value={ppSupplierId} required>
                          <option value="">
                            {i18n.m.production.timeline.chooseSupplier}
                          </option>
                          {#each suppliers as supplier (supplier.id)}
                            <option value={supplier.id}>{supplier.name}</option>
                          {/each}
                        </select>
                      </label>
                      <label>
                        {i18n.m.production.timeline.dateReceivedLabel}
                        <input type="date" bind:value={ppReceivedOn} required />
                      </label>
                      <label>
                        {i18n.m.production.timeline.partALabel}
                        <input type="text" bind:value={ppPartA} required />
                      </label>
                      <label>
                        {i18n.m.production.timeline.partBLabel}
                        <input
                          type="text"
                          bind:value={ppPartB}
                          required
                          aria-describedby="lifecycle-passport-part-b-note"
                        />
                      </label>
                      <p
                        class="muted lifecycle-edit-full"
                        id="lifecycle-passport-part-b-note"
                        style="margin: 0"
                      >
                        {helpCopy.terms.receivedPartB}
                        {#if ppPartBHint}
                          {i18n.t(i18n.m.production.timeline.partBHintNote, {
                            hint: ppPartBHint,
                          })}
                        {/if}
                      </p>
                      <label>
                        {i18n.m.production.timeline.partCLabel}
                        <input type="text" bind:value={ppPartC} />
                      </label>
                      <label>
                        {i18n.m.production.timeline.partDLabel}
                        <input
                          type="text"
                          maxlength="2"
                          placeholder={i18n.m.production.timeline
                            .partDPlaceholder}
                          bind:value={ppPartD}
                          required
                        />
                      </label>
                      <label class="lifecycle-edit-full">
                        {i18n.m.production.timeline.partELabel}
                        <input type="text" bind:value={ppPartE} />
                      </label>
                      <label class="tick lifecycle-edit-full">
                        <input
                          type="checkbox"
                          bind:checked={ppCopiedFromLabel}
                        />
                        {i18n.m.production.timeline.copiedFromLabelCheckbox}
                      </label>
                    </div>
                  {/if}
                  <div class="row lifecycle-edit-foot">
                    {#if !busy && ppMode === "yes" && !ppCopiedFromLabel}
                      <span class="muted">
                        {i18n.m.production.timeline.tickCopiedBeforeSaving}
                      </span>
                    {:else}
                      <span></span>
                    {/if}
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        {i18n.m.common.cancel}
                      </button>
                      <button
                        type="submit"
                        class="compact-btn"
                        disabled={busy ||
                          (ppMode === "yes" && !ppCopiedFromLabel)}
                      >
                        {ppMode === "asked"
                          ? i18n.m.production.timeline.saveDateAsked
                          : ppMode === "phyto"
                            ? i18n.m.production.timeline.saveCertificate
                            : i18n.m.production.timeline.savePassport}
                      </button>
                    </div>
                  </div>
                </form>
              {/if}

              {#if openEditId === "quick-match-plant" && detail.seedStock}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={saveSeedStock}
                >
                  <SeedPlantPicker
                    bind:plantId={seedPlantId}
                    {plants}
                    fallbackName={detail.seedStock.plantName}
                    fallbackBotanicalName={detail.seedStock.botanicalName}
                    archivedName={seedPlantArchivedName}
                    disabled={busy}
                    onPlantCreated={(plant) => {
                      plants = [
                        ...plants.filter((p) => p.id !== plant.id),
                        plant,
                      ];
                    }}
                  />
                  <div class="row lifecycle-edit-foot">
                    <span class="muted">
                      {i18n.m.production.timeline.matchPlantFootNote}
                    </span>
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        {i18n.m.common.cancel}
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        {i18n.m.production.timeline.savePlantMatch}
                      </button>
                    </div>
                  </div>
                </form>
              {:else if openEditId === "quick-add-cost" && detail.batches.length > 0}
                {@const targetCostBatch =
                  detail.batches.find((b) => b.batchId === quickCostBatchId) ??
                  activeBatch ??
                  detail.batches[0]}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={(e) => saveExtraCost(e, targetCostBatch.batchId)}
                >
                  <div class="lifecycle-edit-grid">
                    {#if detail.batches.length > 1}
                      <label>
                        {i18n.m.production.timeline.batchLabel}
                        <select bind:value={quickCostBatchId}>
                          {#each detail.batches as b (b.batchId)}
                            <option value={b.batchId}>
                              {i18n.t(
                                i18n.m.production.timeline.batchGrowingOption,
                                {
                                  code: b.traceabilityCode,
                                  count: b.growingNow,
                                },
                              )}
                            </option>
                          {/each}
                        </select>
                      </label>
                    {/if}
                    <label>
                      {i18n.m.production.timeline.amountPoundsLabel}
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={costAmount}
                        required
                      />
                    </label>
                    <label>
                      {i18n.m.production.timeline.whatItWasForLabel}
                      <input
                        type="text"
                        bind:value={costNote}
                        placeholder={i18n.m.production.timeline
                          .quickCostPlaceholder}
                        required
                      />
                    </label>
                  </div>
                  <div class="row lifecycle-edit-foot">
                    <span class="muted">
                      {i18n.t(i18n.m.production.timeline.recordedOnBatch, {
                        code: targetCostBatch.traceabilityCode,
                      })}
                    </span>
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        {i18n.m.common.cancel}
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        {i18n.m.production.timeline.saveCost}
                      </button>
                    </div>
                  </div>
                </form>
              {/if}
            </div>
          </div>
        </li>
      {/if}
    </ol>
  {/if}
</div>

<style>
  .lifecycle-detail {
    gap: 1rem;
  }

  .lifecycle-detail-head {
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .lifecycle-detail-head button {
    width: auto;
  }

  .action-with-help {
    display: inline-flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 0.45rem;
    max-width: 100%;
  }

  .lifecycle-hero {
    display: grid;
    gap: 1rem;
  }

  .lifecycle-hero-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
  }

  .lifecycle-hero-id {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    min-width: 0;
  }

  .lifecycle-hero-id h1 {
    margin: 0;
  }

  .lifecycle-hero-trays {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .lifecycle-hero-trays button {
    width: auto;
  }

  .lifecycle-hero-sub {
    margin: 0.15rem 0 0;
    font-size: 0.9rem;
  }

  .lifecycle-hero-pills {
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lifecycle-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 600;
  }

  .lifecycle-pill.ok {
    border-color: var(--accent);
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .lifecycle-pill.accent {
    border-color: var(--line);
    background: var(--surface-subtle);
  }

  .lifecycle-pill.warn {
    border-color: var(--warning);
    color: var(--text);
  }

  .lifecycle-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.25rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }

  .lifecycle-stat {
    display: grid;
    gap: 0.1rem;
    font-variant-numeric: tabular-nums;
  }

  .lifecycle-stat span {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .lifecycle-stat strong {
    font-size: 1rem;
  }

  .lifecycle-milestone-rail {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--stops), minmax(0, 1fr));
    gap: 0.35rem;
    margin: 0;
    padding: 0.4rem 0 0;
    list-style: none;
  }

  @media (max-width: 40rem) {
    .lifecycle-milestone-rail {
      grid-template-columns: repeat(min(3, var(--stops)), minmax(0, 1fr));
      row-gap: 0.75rem;
    }

    /* Two and two, rather than three and one left over. */
    .lifecycle-milestone-rail.four {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .lifecycle-milestone-rail::before {
      display: none;
    }
  }

  .lifecycle-milestone-rail::before {
    content: "";
    position: absolute;
    left: calc(50% / var(--stops));
    right: calc(50% / var(--stops));
    top: 0.9rem;
    height: 2px;
    background: var(--line);
    z-index: 0;
  }

  .lifecycle-stop {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    min-width: 0;
    text-align: center;
  }

  .lifecycle-stop-dot {
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    background: var(--surface);
    border: 2px solid var(--border);
  }

  .lifecycle-stop.done .lifecycle-stop-dot {
    background: var(--accent);
    border-color: var(--accent);
  }

  .lifecycle-stop.now .lifecycle-stop-dot {
    background: var(--surface);
    border: 3px solid var(--accent);
    box-shadow: 0 0 0 3px var(--accent-surface);
  }

  .lifecycle-stop.gap .lifecycle-stop-dot {
    background: var(--surface);
    border: 2px dashed var(--warning);
  }

  .lifecycle-stop-label {
    font-size: 0.78rem;
    font-weight: 600;
  }

  .lifecycle-stop-sub {
    font-size: 0.72rem;
    color: var(--muted);
  }

  .lifecycle-batch-filter {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .lifecycle-batch-filter button {
    width: auto;
  }

  /* External timeline spine + individual boxed event cards */
  .lifecycle-timeline {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lifecycle-t-row {
    display: grid;
    grid-template-columns: 5.25rem 2.75rem minmax(0, 1fr);
    align-items: stretch;
  }

  .lifecycle-t-date {
    padding: 1rem 0.65rem 1rem 0;
    text-align: right;
    font-size: 0.82rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .lifecycle-t-date small {
    display: block;
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--muted);
    margin-top: 0.1rem;
  }

  .lifecycle-t-rail {
    position: relative;
  }

  .lifecycle-t-rail::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0.97rem;
    width: 2px;
    background: var(--line);
  }

  .lifecycle-t-row:first-child .lifecycle-t-rail::before {
    top: 1.55rem;
  }

  .lifecycle-t-row:last-child .lifecycle-t-rail::before {
    bottom: calc(100% - 1.55rem);
  }

  .lifecycle-t-rail::after {
    content: "";
    position: absolute;
    top: 1.52rem;
    left: 1.95rem;
    right: 0;
    height: 1.5px;
    background: var(--line);
  }

  .lifecycle-t-node {
    position: absolute;
    z-index: 1;
    top: 0.58rem;
    left: 0;
    width: 1.95rem;
    height: 1.95rem;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--accent);
    color: var(--on-accent);
    border: 2px solid var(--background);
    box-shadow: 0 0 0 1.5px var(--accent);
  }

  .lifecycle-t-node.growing {
    background: var(--success);
    color: var(--on-primary);
    box-shadow: 0 0 0 1.5px var(--success);
  }

  .lifecycle-t-node.growing-current {
    background: var(--surface);
    color: var(--primary);
    box-shadow: 0 0 0 2px var(--primary);
  }

  .lifecycle-t-node.care {
    background: var(--badge-surface);
    color: var(--badge-text);
    box-shadow: 0 0 0 1.5px var(--badge-text);
  }

  .lifecycle-t-node.health-clear {
    background: var(--growing-tag-bg);
    color: var(--success);
    box-shadow: 0 0 0 1.5px var(--success);
  }

  .lifecycle-t-node.health-hold,
  .lifecycle-t-node.loss {
    background: var(--callout-problem);
    color: var(--problem);
    box-shadow: 0 0 0 1.5px var(--problem);
  }

  .lifecycle-t-node.sold {
    background: var(--accent-surface);
    color: var(--accent-text);
    box-shadow: 0 0 0 1.5px var(--accent);
  }

  .lifecycle-t-node.gap,
  .lifecycle-t-node.step-gap {
    background: var(--callout-warm);
    color: var(--warning);
    box-shadow: 0 0 0 2px var(--warning);
  }

  .lifecycle-t-node.next {
    background: var(--surface);
    color: var(--muted);
    box-shadow: 0 0 0 1.5px var(--border);
  }

  .lifecycle-stop.seg-growing.done .lifecycle-stop-dot {
    background: var(--success);
    border-color: var(--success);
  }

  .lifecycle-stop.seg-growing.now .lifecycle-stop-dot {
    border-color: var(--primary);
  }

  .lifecycle-segment-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
    align-items: center;
    font-size: 0.8rem;
    color: var(--muted);
  }

  .segment-key {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .segment-swatch {
    width: 0.72rem;
    height: 0.72rem;
    border-radius: 50%;
    border: 1.5px solid var(--line);
    display: inline-block;
  }

  .segment-swatch.office {
    background: var(--accent);
    border-color: var(--accent);
  }

  .segment-swatch.growing {
    background: var(--success);
    border-color: var(--success);
  }

  .lifecycle-t-slot {
    padding-bottom: 0.8rem;
    min-width: 0;
  }

  .lifecycle-t-row:last-child .lifecycle-t-slot {
    padding-bottom: 0;
  }

  .lifecycle-event-card {
    position: relative;
    overflow: hidden;
    display: grid;
    gap: 0.55rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--line);
  }

  .lifecycle-event-card > :global(*:not(.timeline-place-wash):not(dialog)) {
    position: relative;
    z-index: 1;
  }

  @media (max-width: 36rem) {
    .lifecycle-t-row {
      grid-template-columns: 2.25rem minmax(0, 1fr);
    }

    .lifecycle-t-rail {
      grid-column: 1;
      grid-row: 1 / span 2;
    }

    .lifecycle-t-rail::before {
      left: 0.87rem;
    }

    .lifecycle-t-row:first-child .lifecycle-t-rail::before {
      top: 0.95rem;
    }

    .lifecycle-t-row:last-child .lifecycle-t-rail::before {
      bottom: calc(100% - 0.95rem);
    }

    .lifecycle-t-rail::after {
      display: none;
    }

    .lifecycle-t-node {
      top: 0.2rem;
      left: 0;
      width: 1.75rem;
      height: 1.75rem;
    }

    .lifecycle-t-date {
      grid-column: 2;
      grid-row: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0.45rem;
      padding: 0.15rem 0 0.35rem;
      text-align: left;
    }

    .lifecycle-t-date small {
      display: inline;
      margin-top: 0;
    }

    .lifecycle-t-slot {
      grid-column: 2;
      grid-row: 2;
    }

    .lifecycle-event-card {
      padding: 0.8rem 0.85rem;
    }
  }

  .lifecycle-event-card.growing {
    background: var(--growing-surface);
    border-color: var(--growing-border);
  }

  .lifecycle-event-card.growing-current {
    background: var(--growing-surface);
    border-color: var(--primary);
  }

  .lifecycle-event-card.health-hold,
  .lifecycle-event-card.loss {
    background: var(--callout-problem);
    border-color: var(--callout-problem-border);
  }

  .lifecycle-event-card.care {
    border-color: color-mix(in srgb, var(--badge-text) 35%, var(--line));
  }

  .lifecycle-event-card.gap {
    border-style: dashed;
    border-color: var(--warning);
  }

  .lifecycle-event-card.next-card {
    border-style: dashed;
    background: transparent;
  }

  .lifecycle-inline-callout {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.55rem 0.75rem;
    padding: 0.6rem 0.75rem;
    border-radius: 0.5rem;
    border: 1px dashed var(--warning);
    background: var(--callout-warm);
    font-size: 0.86rem;
  }

  .lifecycle-callout-actions,
  .lifecycle-own-seed-actions {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .lifecycle-callout-actions button,
  .lifecycle-own-seed-actions button {
    flex: 0 1 auto;
    max-width: 100%;
  }

  .lifecycle-own-seed-note {
    margin: 0;
    font-size: 0.88rem;
  }

  .lifecycle-event-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.75rem;
    align-items: center;
    justify-content: space-between;
  }

  .lifecycle-event-title {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    align-items: center;
    min-width: 0;
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .lifecycle-event-detail,
  .lifecycle-hero-sub,
  .lifecycle-stop-sub,
  .lifecycle-hero-id h1 {
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .lifecycle-stage-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.14rem 0.5rem;
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .lifecycle-stage-tag.growing,
  .lifecycle-stage-tag.growing-current,
  .lifecycle-stage-tag.health-clear {
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .lifecycle-stage-tag.care {
    background: var(--badge-surface);
    color: var(--badge-text);
  }

  .lifecycle-stage-tag.health-hold,
  .lifecycle-stage-tag.loss {
    background: var(--callout-problem);
    color: var(--problem);
  }

  .lifecycle-stage-tag.sold {
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .lifecycle-stage-tag.gap,
  .lifecycle-stage-tag.step-gap {
    border: 1px solid var(--warning);
    color: var(--text);
  }

  .lifecycle-event-actions {
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
  }

  .lifecycle-progress-pill {
    font-size: 0.78rem;
    font-weight: 700;
    padding: 0.16rem 0.52rem;
    border-radius: 999px;
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .lifecycle-balance-pill {
    font-size: 0.78rem;
    font-weight: 600;
    padding: 0.16rem 0.52rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    color: var(--muted);
  }

  .lifecycle-delta {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    padding: 0.18rem 0.5rem;
    border-radius: 0.35rem;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
  }

  .lifecycle-event-detail {
    margin: 0;
    font-size: 0.88rem;
  }

  .lifecycle-branches {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lifecycle-branch-chip code {
    font-weight: 700;
  }

  .lifecycle-inline-edit {
    margin-top: 0.25rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
    gap: 0.75rem;
  }

  .lifecycle-edit-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: 0.65rem;
  }

  .lifecycle-edit-full {
    grid-column: 1 / -1;
    min-width: 0;
  }

  .lifecycle-edit-foot {
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .lifecycle-next-actions {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .lifecycle-next-actions button {
    width: auto;
  }

  .lifecycle-next-note {
    margin: 0;
    font-size: 0.88rem;
  }

  .status-banner {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--accent);
    border-radius: var(--radius);
    background: var(--accent-surface);
    color: var(--accent-text);
    margin: 0;
  }

  .error-banner {
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--callout-problem-border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--problem);
    margin: 0;
  }

  .invoice-sync-box {
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .invoice-sync-box p {
    margin: 0;
    font-size: 0.88rem;
  }
</style>
