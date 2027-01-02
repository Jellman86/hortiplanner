<script lang="ts">
  import { onMount, tick } from "svelte";
  import FormFooter from "../FormFooter.svelte";
  import SeedPacketVisual from "./SeedPacketVisual.svelte";
  import CertificateCorrection from "./CertificateCorrection.svelte";
  import SeedPhotos from "./SeedPhotos.svelte";
  import { packetNames, seedThumb } from "../../lib/seedDisplay";
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import Check from "@lucide/svelte/icons/check";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import GitCommitVertical from "@lucide/svelte/icons/git-commit-vertical";
  import Link2 from "@lucide/svelte/icons/link-2";
  import Pencil from "@lucide/svelte/icons/pencil";
  import PoundSterling from "@lucide/svelte/icons/pound-sterling";
  import ReceiptText from "@lucide/svelte/icons/receipt-text";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { api } from "../../api/client";
  import {
    parentBatchOptionLabel,
    sortParentBatchOptions,
    type ParentBatchOption,
  } from "../../lib/batchPurpose";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
  import {
    certificateChangeWords,
    certificateProblem,
  } from "../../lib/passports";
  import { originCountries, originCountryName } from "../../lib/countries";
  import { canLeaveOriginBlank, homeCountry } from "../../lib/homeCountry";
  import { receivedStatus } from "../../lib/register";
  import {
    canSyncLinkedInvoiceQuantity,
    formatSeedAmount,
    formatSeedRemaining,
    isActiveSeedStock,
    isWholePacketCount,
    linkedInvoiceQuantitySentence,
    needsCheckingReasons,
    parsePositiveDecimal,
    seedStatusLabel,
    seedStockPrefill,
    seedStockUpdateProblem,
    seedUnitLabel,
    type SeedStockDetail,
  } from "../../lib/seedStock";
  import { loadNeeds } from "../../lib/needs.svelte";
  import {
    balancePresets,
    parseRemainingAmount,
    parseSeedsPerPacket,
  } from "../../lib/resolve";
  import { sowByWords } from "../../lib/sowBy";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { aboutSeedStock, type AskAbout } from "../../lib/assistant.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import { money, type BatchPrefill } from "../../lib/work";
  import AskAboutButton from "../AskAboutButton.svelte";
  import SeedPlantPicker from "../work/SeedPlantPicker.svelte";
  import SowByPicker from "../work/SowByPicker.svelte";
  import LinkSeedStockWizard from "./LinkSeedStockWizard.svelte";
  import SeedStockAdjustForm from "./SeedStockAdjustForm.svelte";
  import TimelineEventIcon from "./TimelineEventIcon.svelte";

  let {
    detail,
    initialFile = null,
    isOwner = false,
    plants,
    suppliers,
    locations,
    parentBatches = [],
    onBack,
    onRefresh,
    onStartBatch,
    onTrace,
    onOpenPurchase,
    onOpenLifecycle,
    onOpenPlant,
    onPlantCreated,
    onAsk,
  }: {
    detail: SeedStockDetail;
    initialFile?: File | null;
    isOwner?: boolean;
    plants: Schemas["PlantResponse"][];
    suppliers: Schemas["SupplierResponse"][];
    locations: Schemas["LocationResponse"][];
    parentBatches?: ParentBatchOption[];
    onBack: () => void;
    onRefresh: () => Promise<void>;
    onStartBatch: (prefill: BatchPrefill) => void;
    onTrace?: (batchId: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onOpenPlant?: (plantId: string) => void;
    onPlantCreated?: (plant: Schemas["PlantResponse"]) => void;
    onAsk?: (about: AskAbout) => void;
  } = $props();

  const todayIso = isoDay(new Date());
  const item = $derived(detail.item);
  const linkedPlant = $derived(
    plants.find((plant) => plant.id === item.plantId),
  );
  const heroThumb = $derived(seedThumb(item, linkedPlant?.hasPhoto));
  const names = $derived(
    packetNames(item, item.botanicalName ?? linkedPlant?.botanicalName),
  );
  const used = $derived(Number(item.usedAmount));
  const total = $derived(Number(item.initialAmount));
  const active = $derived(isActiveSeedStock(item));
  let seedPhotosRef = $state<SeedPhotos>();
  let headingEl = $state<HTMLHeadingElement>();

  onMount(() => {
    headingEl?.focus({ preventScroll: true });
  });

  function handleHeroClick() {
    if (item.picture?.source === "Packet") {
      seedPhotosRef?.openMainPhoto();
    } else if (!heroThumb) {
      seedPhotosRef?.openPicker();
    } else {
      document
        .getElementById("packet-photos")
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
  const hasClosingAdjustment = $derived(item.isClosed);
  const canEditInitialAmount = $derived(
    !item.isClosed && !item.balanceConfirmed,
  );
  const batchLedgers = $derived.by(() => {
    let running = Number(item.initialAmount);
    const out: Record<string, string> = {};
    type LedgerStep =
      | { kind: "batch"; at: string; batchId: string; used: number | null }
      | {
          kind: "adj";
          at: string;
          adjKind: Schemas["SeedStockAdjustmentKind"];
          amount: number | null;
        };
    const steps: LedgerStep[] = [
      ...detail.batches.map((batch): LedgerStep => ({
        kind: "batch",
        at: String(batch.sownAt ?? ""),
        batchId: batch.batchId,
        used: batch.used == null ? null : Number(batch.used),
      })),
      ...detail.adjustments.map((adj): LedgerStep => ({
        kind: "adj",
        at: String(adj.recordedAt ?? ""),
        adjKind: adj.kind,
        amount: adj.amount == null ? null : Number(adj.amount),
      })),
    ].sort((a, b) => a.at.localeCompare(b.at));
    for (const step of steps) {
      if (step.kind === "adj") {
        if (step.adjKind === "Confirm" && step.amount != null) {
          running = Math.max(0, Math.round(step.amount * 1000) / 1000);
        } else if (step.adjKind === "Adjust" && step.amount != null) {
          running = Math.max(
            0,
            Math.round((running + step.amount) * 1000) / 1000,
          );
        } else if (step.adjKind === "Finish" || step.adjKind === "Discard") {
          running = 0;
        }
        continue;
      }
      if (step.used == null) {
        out[step.batchId] = i18n.m.production.seedStock.detail.usageUnmeasured;
      } else {
        running = Math.max(0, Math.round((running - step.used) * 1000) / 1000);
        out[step.batchId] =
          running <= 0
            ? i18n.m.production.seedStock.detail.zeroLeftUsedUp
            : i18n.t(i18n.m.production.seedStock.detail.leftAmount, {
                amount: formatSeedAmount(running, item.unit),
              });
      }
    }
    return out;
  });
  const reasons = $derived(needsCheckingReasons(item, todayIso));
  const unmeasuredBatchCount = $derived(
    Math.max(1, detail.batches.filter((batch) => batch.used == null).length),
  );
  const maxRemainingForConfirm = $derived(
    Math.max(
      0,
      Number(
        item.remainingAmount ??
          Math.max(0, Number(item.initialAmount) - Number(item.usedAmount)),
      ),
    ),
  );
  const confirmPresets = $derived(balancePresets(item, unmeasuredBatchCount));

  let busy = $state(false);
  let problem = $state("");
  let notice = $state("");
  const setProblem = (message: string) => (problem = message);

  // Edit details state
  let editing = $state(false);
  let showAdjustForm = $state(false);
  // The jobs that come up now and then, such as putting the count right or opening the invoice.
  let moreOpen = $state(false);
  let linkingInvoice = $state(false);
  let editFormEl = $state<HTMLFormElement>();
  let adjustSectionEl = $state<HTMLElement>();
  let costFormEl = $state<HTMLFormElement>();
  let description = $state("");
  let plantId = $state("");
  let supplierId = $state("");
  let locationId = $state("");
  let unit = $state<Schemas["SeedStockUnit"]>("Packets");
  let initialAmount = $state("1");
  let syncPurchaseLineQuantity = $state(false);
  let seedsPerPacket = $state("");
  let packetSays = $state("");
  let sourceReference = $state("");
  let sowBy = $state("");
  let originCountry = $state("GB");
  let otherCountry = $state(false);
  let notes = $state("");
  let ownSavedSeed = $state(false);
  let parentBatchId = $state("");
  // The server refuses own-saved seed on any purchase link, voided or not.
  const hasActivePurchaseLink = $derived(Boolean(item.purchaseLineId));
  const sortedParentBatches = $derived(
    sortParentBatchOptions(parentBatches, plantId || null),
  );

  const canSyncPurchaseQty = $derived(
    canSyncLinkedInvoiceQuantity(isOwner, item, unit, canEditInitialAmount),
  );
  const linkedInvoiceQtyNote = $derived(
    canSyncPurchaseQty
      ? linkedInvoiceQuantitySentence(
          item.purchaseLineQuantity,
          item.supplierDocumentRef,
        )
      : null,
  );
  const initialAmountIsWhole = $derived(isWholePacketCount(initialAmount));

  async function revealForm(getContainer: () => HTMLElement | undefined) {
    await tick();
    const container = getContainer();
    if (!container) return;
    container.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const firstField = container.querySelector<HTMLElement>(
      "input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled])",
    );
    firstField?.focus({ preventScroll: true });
  }

  function openEdit() {
    description = item.description;
    plantId = item.plantId ?? "";
    supplierId = item.supplierId ?? "";
    locationId = item.locationId ?? "";
    unit = item.unit;
    initialAmount = String(item.initialAmount);
    syncPurchaseLineQuantity = false;
    seedsPerPacket =
      item.seedsPerPacket != null ? String(item.seedsPerPacket) : "";
    packetSays = item.packetSays ?? "";
    sourceReference = item.sourceReference ?? "";
    sowBy = item.sowBy ?? "";
    const savedOrigin = item.originCountry.trim().toUpperCase();
    originCountry = savedOrigin;
    otherCountry =
      savedOrigin.length > 0 &&
      !originCountries.some((country) => country.code === savedOrigin);
    notes = item.notes ?? "";
    ownSavedSeed = item.ownSavedSeed ?? false;
    parentBatchId = item.parentBatchId ?? "";
    editing = true;
    showAdjustForm = false;
    showCostForm = false;
    linkingInvoice = false;
    problem = "";
    notice = "";
    void revealForm(() => editFormEl);
  }

  function toggleAdjustForm() {
    const opening = !showAdjustForm;
    showAdjustForm = opening;
    editing = false;
    showCostForm = false;
    linkingInvoice = false;
    problem = "";
    notice = "";
    if (opening) {
      void revealForm(() => adjustSectionEl);
    }
  }

  function toggleCostForm() {
    const opening = !showCostForm;
    showCostForm = opening;
    editing = false;
    showAdjustForm = false;
    linkingInvoice = false;
    problem = "";
    notice = "";
    if (opening) {
      void revealForm(() => costFormEl);
    }
  }

  function openLinkInvoice() {
    linkingInvoice = true;
    editing = false;
    showAdjustForm = false;
    showCostForm = false;
    problem = "";
    notice = "";
  }

  const saveEdit = (event: SubmitEvent) => {
    event.preventDefault();
    const parsedInitial = parsePositiveDecimal(initialAmount);
    if (parsedInitial === null) {
      problem = i18n.m.production.timeline.positiveStartingAmountError;
      return;
    }
    const normalizedOrigin = (
      originCountry.trim() || (ownSavedSeed && isOn("Passports") ? "GB" : "")
    ).toUpperCase();
    const leftBlank =
      !normalizedOrigin &&
      !otherCountry &&
      canLeaveOriginBlank(item.originCountry);
    if (!leftBlank && !/^[A-Z]{2}$/.test(normalizedOrigin)) {
      problem = i18n.m.production.seedStock.detail.twoLetterOriginError;
      return;
    }
    const shouldSyncInvoice = canSyncPurchaseQty && syncPurchaseLineQuantity;
    if (shouldSyncInvoice && !initialAmountIsWhole) {
      problem = i18n.m.production.timeline.wholeNumberInvoiceSyncError;
      return;
    }
    return attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { response, error } = await api.PUT("/api/seed-stock/{id}", {
          params: { path: { id: item.id } },
          body: {
            description: description.trim(),
            unit,
            initialAmount: parsedInitial,
            plantId: plantId || null,
            supplierId: ownSavedSeed ? null : supplierId || null,
            locationId: locationId || null,
            seedsPerPacket: String(seedsPerPacket).trim()
              ? Number(seedsPerPacket)
              : null,
            packetSays: optional(packetSays),
            sourceReference: optional(sourceReference),
            sowBy: sowBy || null,
            originCountry: normalizedOrigin,
            supplierDocumentRef: ownSavedSeed
              ? null
              : (item.supplierDocumentRef ?? null),
            notes: optional(notes),
            syncPurchaseLineQuantity: shouldSyncInvoice ? true : undefined,
            ownSavedSeed,
            parentBatchId: ownSavedSeed ? parentBatchId || null : null,
          },
        });
        if (response.ok) {
          editing = false;
          syncPurchaseLineQuantity = false;
          notice = shouldSyncInvoice
            ? i18n.m.production.timeline.seedSavedAndSynced
            : i18n.m.production.timeline.seedSaved;
          void loadNeeds();
          await onRefresh();
        } else {
          problem = seedStockUpdateProblem(response.status, error, item);
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  const reconcile = (kind: "Finish" | "Discard") => {
    const d = i18n.m.production.seedStock.detail;
    if (kind === "Finish") {
      const remaining = Number(item.remainingAmount);
      const question =
        !item.remainingUncertain && remaining > 0
          ? i18n.t(d.confirmFinishWithRemaining, {
              remaining: formatSeedAmount(item.remainingAmount, item.unit),
            })
          : d.confirmFinishEmpty;
      if (!confirm(question)) {
        return;
      }
    }
    if (kind === "Discard" && !confirm(d.confirmDiscard)) {
      return;
    }
    return attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { response } = await api.POST("/api/seed-stock/{id}/adjust", {
          params: { path: { id: item.id } },
          body: {
            adjustmentId: crypto.randomUUID(),
            kind,
            amount: null,
            note:
              kind === "Finish"
                ? "Marked finished in Seed store"
                : "Marked discarded in Seed store",
          },
        });
        if (response.ok) {
          notice = kind === "Finish" ? d.markedFinished : d.markedDiscarded;
          await onRefresh();
        } else {
          problem = d.saveFailed;
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  // Confirm balance state (when remainingUncertain)
  let showBalanceForm = $state(false);
  let balanceDismissedForId = $state<string | null>(null);
  let balanceRemaining = $state("");
  let balanceSeedsPerPacket = $state("");

  $effect(() => {
    if (
      active &&
      item.remainingUncertain &&
      balanceDismissedForId !== item.id
    ) {
      showBalanceForm = true;
    } else if (!active || !item.remainingUncertain) {
      showBalanceForm = false;
    }
  });

  const submitBalance = (
    remainingAmount: number,
    seedsPerPacket: number | null,
    doneMessage: string,
  ) =>
    attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { response } = await api.POST(
          "/api/seed-stock/{id}/confirm-balance",
          {
            params: { path: { id: item.id } },
            body: {
              requestId: crypto.randomUUID(),
              remainingAmount,
              seedsPerPacket,
              note:
                remainingAmount === 0 ? "Confirmed empty in Seed store" : null,
            },
          },
        );
        if (response.status === 409) {
          showBalanceForm = false;
          notice = i18n.m.production.timeline.balanceAlreadyConfirmed;
          void loadNeeds();
          await onRefresh();
        } else if (response.ok) {
          showBalanceForm = false;
          notice = doneMessage;
          void loadNeeds();
          await onRefresh();
        } else {
          problem =
            response.status === 400
              ? i18n.m.production.timeline.balanceInvalid
              : i18n.m.production.timeline.balanceSaveFailed;
        }
      } finally {
        busy = false;
      }
    }, setProblem);

  const saveCustomBalance = (event: SubmitEvent) => {
    event.preventDefault();
    const parsedAmount = parseRemainingAmount(
      balanceRemaining,
      maxRemainingForConfirm,
      unmeasuredBatchCount,
    );
    if ("error" in parsedAmount) {
      problem = parsedAmount.error;
      return;
    }
    const parsedSeeds = parseSeedsPerPacket(balanceSeedsPerPacket);
    if ("error" in parsedSeeds) {
      problem = parsedSeeds.error;
      return;
    }
    const doneMessage =
      parsedAmount.value === 0
        ? i18n.m.production.seedStock.detail.markedEmptyFinished
        : i18n.t(i18n.m.production.timeline.balanceConfirmedAs, {
            amount: formatSeedAmount(parsedAmount.value, item.unit),
          });
    void submitBalance(parsedAmount.value, parsedSeeds.value, doneMessage);
  };

  // Standalone cost state (owner only, when not backed by live purchase)
  let showCostForm = $state(false);
  let costAnswer = $state<Schemas["CostAnswer"]>("Amount");
  let costAmount = $state("");
  let costAcquiredOn = $state(isoDay(new Date()));
  let costVatBand = $state<Schemas["VatBand"]>("Zero");

  const saveCost = (event: SubmitEvent) => {
    event.preventDefault();
    return attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { response, error } = await api.POST(
          "/api/seed-stock/{id}/cost",
          {
            params: { path: { id: item.id } },
            body: {
              eventId: crypto.randomUUID(),
              answer: costAnswer,
              acquiredOn: costAcquiredOn,
              amount: costAnswer === "Amount" ? Number(costAmount) : null,
              vatBand: costAnswer === "Amount" ? costVatBand : null,
              includesVat: costAnswer === "Amount" ? true : null,
              note: null,
            },
          },
        );
        if (response.ok) {
          showCostForm = false;
          notice = i18n.m.production.timeline.seedCostSaved;
          await onRefresh();
        } else {
          const code = (error as { problem?: string } | undefined)?.problem;
          problem =
            code === "SeedStockSetAside"
              ? i18n.m.production.timeline.seedSetAsideCostError
              : i18n.m.production.timeline.checkAmountAndDateError;
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  // Received plant passport form
  let showPassportForm = $state(false);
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

  const supplierRequestText = $derived.by(() => {
    const what = item.plantName ?? item.description;
    const ref = item.sourceReference
      ? i18n.t(i18n.m.production.timeline.passportRequestLot, {
          ref: item.sourceReference,
        })
      : "";
    return i18n.t(i18n.m.production.timeline.passportRequestMessage, {
      what,
      ref,
    });
  });

  async function copySupplierRequest() {
    try {
      await navigator.clipboard?.writeText(supplierRequestText);
      ppCopiedNotice = i18n.m.production.timeline.copied;
    } catch {
      ppCopiedNotice = i18n.m.production.timeline.copyFailed;
    }
  }

  const openPassportForm = () =>
    attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { data, response } = await api.GET(
          "/api/seed-stock/{id}/received-passport-draft",
          {
            params: { path: { id: item.id } },
          },
        );
        if (!response.ok) {
          problem = i18n.m.production.seedStock.detail.passportDraftLoadFailed;
          return;
        }
        ppMode = "yes";
        ppSupplierId = data?.supplierId ?? item.supplierId ?? "";
        ppReceivedOn = item.acquiredOn ?? todayIso;
        ppPartA = data?.partA ?? item.botanicalName ?? "";
        ppPartB = "";
        ppPartBHint = data?.partB ?? "";
        ppPartC = data?.partC ?? item.sourceReference ?? "";
        ppPartD = "";
        ppPartE = "";
        ppCopiedFromLabel = false;
        ppAskedOn = item.supplierPassportAskedOn ?? todayIso;
        ppAskedNote = item.supplierPassportAskedNote ?? "";
        ppCertNumber = item.phytosanitaryCertificateNumber ?? "";
        ppCertDate = item.phytosanitaryCertificateDate ?? todayIso;
        ppCopiedNotice = "";
        showPassportForm = true;
      } finally {
        busy = false;
      }
    }, setProblem);

  const savePassport = (event: SubmitEvent) => {
    event.preventDefault();
    const t = i18n.m.production.timeline;
    if (ppMode === "asked" || ppMode === "phyto") {
      return attempt(async () => {
        busy = true;
        problem = "";
        try {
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
          const { error, response } = await api.POST(
            "/api/seed-stock/{id}/missing-passport",
            {
              params: { path: { id: item.id } },
              body,
            },
          );
          if (response.ok) {
            showPassportForm = false;
            notice =
              ppMode === "asked"
                ? t.passportAskedSaved
                : i18n.t(t.passportPhytoSaved, { number: ppCertNumber.trim() });
            void loadNeeds();
            await onRefresh();
          } else {
            problem =
              ppMode === "asked"
                ? t.passportAskedError
                : certificateProblem(
                    response.status,
                    (error as { problem?: string } | undefined)?.problem,
                  );
          }
        } finally {
          busy = false;
        }
      }, setProblem);
    }

    if (!ppCopiedFromLabel) {
      problem = t.passportConfirmCopiedError;
      return;
    }
    return attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { response, error } = await api.POST("/api/received-passports", {
          body: {
            batchId: null,
            seedStockId: item.id,
            supplierId: ppSupplierId,
            receivedOn: ppReceivedOn,
            partA: ppPartA.trim(),
            partB: ppPartB.trim(),
            partC: optional(ppPartC),
            partD: ppPartD.trim().toUpperCase(),
            partE: optional(ppPartE),
            copiedFromLabelConfirmed: ppCopiedFromLabel,
          },
        });
        if (response.ok) {
          showPassportForm = false;
          notice = i18n.m.production.seedStock.detail.receivedPassportRecorded;
          void loadNeeds();
          await onRefresh();
        } else {
          problem =
            (error as { message?: string } | undefined)?.message ??
            t.passportGenericError;
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };
  const subject = $derived(
    aboutSeedStock(item.id, item.plantName ?? item.description),
  );
  describePage(() => ({ page: subject.title, about: subject, showing: null }));
</script>

<div class="seed-detail stack">
  <div>
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      {i18n.m.production.seedStock.backToSeedStore}
    </button>
  </div>

  {#if notice}<p class="card done" role="status">{notice}</p>{/if}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <header class="card stack detail-hero-card">
    <div class="detail-head-row">
      <div class="detail-identity">
        <div class="detail-hero-packet">
          <SeedPacketVisual
            title={names.title}
            thumb={heroThumb}
            source={item.picture?.source ?? null}
            size="hero"
            ariaLabel={heroThumb
              ? item.picture?.source === "Packet"
                ? i18n.t(i18n.m.production.seedStock.detail.openPacketPhoto, {
                    title: names.title,
                  })
                : i18n.t(i18n.m.production.seedStock.detail.goToPacketPhotos, {
                    title: names.title,
                  })
              : undefined}
            onclick={handleHeroClick}
          />
        </div>
        <div class="detail-title">
          <div class="title-pills">
            <h1 tabindex="-1" bind:this={headingEl}>
              {item.plantName ?? item.description}
            </h1>
            <span class="status-pill {active ? 'ok' : 'neutral'}">
              {seedStatusLabel(item.status)}
            </span>
            {#if item.ownSavedSeed}
              <span class="status-pill ok">
                {i18n.m.production.seedStock.rows.ownSavedPill}
              </span>
            {/if}
          </div>
          {#if names.botanical}
            <p class="detail-botanical"><em>{names.botanical}</em></p>
          {/if}
          {#if names.description}
            <p class="muted">{item.description}</p>
          {/if}
          {#if reasons.length > 0}
            <div class="reason-pills">
              {#each reasons as reason (reason)}
                <span class="status-pill warning">{reason}</span>
              {/each}
            </div>
          {/if}
        </div>
      </div>
      <div class="detail-amount">
        <span class="amount-label">
          {i18n.m.production.seedStock.detail.remainingHeading}
        </span>
        <strong>
          {formatSeedRemaining(
            item.remainingAmount,
            item.unit,
            item.remainingUncertain,
          )}
        </strong>
        {#if used > 0 && total > 0 && !item.remainingUncertain}
          <div class="detail-bar" aria-hidden="true">
            <div
              style:width={Math.max(
                0,
                Math.min(100, (100 * Number(item.remainingAmount)) / total),
              ) + "%"}
            ></div>
          </div>
        {/if}
        <span class="muted amount-started">
          {i18n.t(i18n.m.production.seedStock.detail.startedWith, {
            amount: formatSeedAmount(item.initialAmount, item.unit),
          })}
        </span>
      </div>
    </div>

    {#if item.setAside}
      <p class="muted">
        {#if item.financialVoided}
          {i18n.m.production.seedStock.detail.setAsideVoided}
        {:else}
          {i18n.m.production.seedStock.detail.setAsideNotForNursery}
        {/if}
      </p>
    {:else if item.financialVoided}
      <p class="muted">
        {#if item.status === "Discarded" || item.status === "UsedUp"}
          {i18n.m.production.seedStock.detail.voidedClosed}
        {:else}
          {i18n.m.production.seedStock.detail.voidedOpen}
        {/if}
      </p>
    {/if}

    <div class="detail-actions-wrap">
      <div class="detail-actions">
        {#if active}
          <button
            type="button"
            disabled={busy}
            onclick={() => onStartBatch(seedStockPrefill(item))}
            use:tooltip={helpCopy.seedStock.sowFromThis}
          >
            <Sprout size={16} aria-hidden="true" />
            {i18n.m.production.seedStock.rows.sowFromThis}
          </button>
          {#if item.remainingUncertain}
            <button
              type="button"
              class="secondary detail-action-wide"
              disabled={busy}
              onclick={() => {
                if (showBalanceForm) {
                  balanceDismissedForId = item.id;
                  showBalanceForm = false;
                } else {
                  balanceDismissedForId = null;
                  showBalanceForm = true;
                }
                balanceRemaining = "";
                balanceSeedsPerPacket =
                  item.seedsPerPacket != null
                    ? String(item.seedsPerPacket)
                    : "";
                editing = false;
                showAdjustForm = false;
                showCostForm = false;
                linkingInvoice = false;
                problem = "";
                notice = "";
              }}
            >
              <Check size={16} aria-hidden="true" />
              {i18n.m.production.seedStock.detail.confirmHowMuchLeft}
            </button>
          {/if}
        {/if}
        {#if isOwner && !item.ownSavedSeed && !item.setAside && (!item.purchaseLineId || item.financialVoided)}
          <button
            type="button"
            class="secondary detail-action-wide"
            disabled={busy}
            aria-expanded={linkingInvoice}
            onclick={openLinkInvoice}
          >
            <Link2 size={16} aria-hidden="true" />
            {i18n.m.production.lifecycles.gaps.sayWhereFrom}
          </button>
        {/if}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          aria-expanded={editing}
          onclick={openEdit}
        >
          <Pencil size={16} aria-hidden="true" />
          {i18n.m.production.seedStock.detail.editDetails}
        </button>
        <button
          type="button"
          class="secondary"
          aria-expanded={moreOpen}
          aria-label={i18n.t(
            i18n.m.production.consumables.moreOptionsAriaLabel,
            { name: names.title },
          )}
          onclick={() => (moreOpen = !moreOpen)}
        >
          {i18n.m.common.more}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>

      {#if moreOpen}
        <div class="detail-actions">
          {#if item.status !== "Discarded" && !hasClosingAdjustment}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              aria-expanded={showAdjustForm}
              onclick={toggleAdjustForm}
            >
              <ArrowUpDown size={16} aria-hidden="true" />
              {i18n.m.production.timeline.editAdjustStock}
            </button>
          {/if}
          {#if isOwner && isOn("Costs") && !item.setAside && (!item.purchaseLineId || item.financialVoided)}
            <button
              type="button"
              class="secondary"
              aria-expanded={showCostForm}
              onclick={toggleCostForm}
            >
              <PoundSterling size={16} aria-hidden="true" />
              {item.costAnswer
                ? i18n.m.production.seedStock.detail.changeCost
                : i18n.m.production.seedStock.detail.setCost}
            </button>
          {/if}
          {#if isOwner && item.purchaseId && onOpenPurchase}
            <button
              type="button"
              class="secondary"
              onclick={() => onOpenPurchase(item.purchaseId!)}
            >
              <ReceiptText size={16} aria-hidden="true" />
              {i18n.m.production.timeline.editOpenPurchase}
            </button>
          {/if}
          {#if item.plantId && onOpenPlant}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={() => onOpenPlant(item.plantId!)}
              use:tooltip={helpCopy.seedStock.plantInfo}
            >
              <Flower2 size={16} aria-hidden="true" />
              {i18n.m.production.seedStock.rows.plantInfo}
            </button>
          {/if}
          {#if onOpenLifecycle}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={() =>
                onOpenLifecycle({ kind: "seed-stock", id: item.id })}
              use:tooltip={helpCopy.seedStock.openLifecycle}
            >
              <GitCommitVertical size={16} aria-hidden="true" />
              {i18n.m.production.seedStock.rows.seeHistory}
            </button>
          {/if}
          <span class="detail-ask-slot">
            <AskAboutButton about={subject} {onAsk} />
          </span>
        </div>
      {/if}
    </div>

    {#if linkingInvoice && isOwner}
      <LinkSeedStockWizard
        stockItem={item}
        onLinked={async (message) => {
          linkingInvoice = false;
          notice = message;
          await onRefresh();
        }}
        onCancel={() => (linkingInvoice = false)}
      />
    {/if}

    <dl class="facts-grid">
      <div>
        <dt>{i18n.m.production.seedStock.detail.storedInLabel}</dt>
        <dd>
          {item.locationPath ??
            item.locationName ??
            i18n.m.production.timeline.notSet}
        </dd>
      </div>
      {#if item.ownSavedSeed}
        <div>
          <dt>{i18n.m.production.seedStock.detail.sourceLabel}</dt>
          <dd>{i18n.m.production.timeline.savedFromOwnPlants}</dd>
        </div>
        {#if item.parentBatchId && item.parentBatchCode}
          <div>
            <dt>{i18n.m.production.seedStock.detail.parentBatchLabel}</dt>
            <dd>
              {#if onOpenLifecycle}
                <button
                  type="button"
                  class="secondary"
                  onclick={() =>
                    onOpenLifecycle({
                      kind: "batch",
                      id: item.parentBatchId!,
                    })}
                >
                  {item.parentBatchCode}
                </button>
              {:else if onTrace}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => onTrace(item.parentBatchId!)}
                >
                  {item.parentBatchCode}
                </button>
              {:else}
                {item.parentBatchCode}
              {/if}
            </dd>
          </div>
        {/if}
      {:else}
        <div>
          <dt>{i18n.m.production.lifecycles.supplierHeading}</dt>
          <dd>{item.supplierName ?? i18n.m.production.timeline.notSet}</dd>
        </div>
      {/if}
      <div>
        <dt>{i18n.m.production.timeline.lotOrReferenceLabel}</dt>
        <dd>
          {item.sourceReference ?? i18n.m.production.seedStock.detail.noneValue}
        </dd>
      </div>
      <div>
        <dt>{i18n.m.production.newWizard.sowByLabel}</dt>
        <dd>
          {item.sowBy
            ? sowByWords(item.sowBy)
            : i18n.m.production.timeline.notSet}
        </dd>
      </div>
      <div>
        <dt>{i18n.m.production.timeline.countryOfOriginLabel}</dt>
        <dd>
          {originCountryName(item.originCountry) ||
            i18n.m.production.timeline.notSet}
        </dd>
      </div>
      {#if item.packetSays}
        <div>
          <dt>{i18n.m.production.timeline.packetSaysLabel}</dt>
          <dd>{item.packetSays}</dd>
        </div>
      {/if}
      {#if item.seedsPerPacket}
        <div>
          <dt>{i18n.m.production.timeline.seedsPerPacketLabel}</dt>
          <dd>{item.seedsPerPacket}</dd>
        </div>
      {/if}
      {#if isOwner && isOn("Costs")}
        <div>
          <dt>{i18n.m.production.lifecycles.costHeading}</dt>
          <dd>
            {#if item.netCost !== null && item.netCost !== undefined}
              <span>{money(Number(item.netCost) + Number(item.vat ?? 0))}</span>
              <span class="muted cost-breakdown">
                {i18n.t(i18n.m.production.seedStock.detail.costBreakdown, {
                  net: money(Number(item.netCost)),
                  vat: money(Number(item.vat ?? 0)),
                })}
              </span>
            {:else if item.costAnswer === "Free"}
              {i18n.m.production.seedStock.detail.costFree}
            {:else if item.costAnswer === "NotKnown"}
              {i18n.m.production.lifecycles.notKnown}
            {:else}
              {i18n.m.production.timeline.notSet}
            {/if}
          </dd>
        </div>
      {/if}
    </dl>

    {#if item.notes}
      <div class="detail-notes">
        <span class="notes-label">{i18n.m.production.timeline.notesLabel}</span>
        <p>{item.notes}</p>
      </div>
    {/if}
  </header>

  {#if showAdjustForm && item.status !== "Discarded" && !hasClosingAdjustment}
    <section
      class="card stack"
      aria-label={i18n.m.production.seedStock.detail.adjustBalanceHeading}
      bind:this={adjustSectionEl}
    >
      <h2>{i18n.m.production.seedStock.detail.adjustBalanceHeading}</h2>
      <SeedStockAdjustForm
        stockId={item.id}
        unit={item.unit}
        remainingAmount={Number(item.remainingAmount)}
        bind:busy
        onSaved={async (message) => {
          showAdjustForm = false;
          notice = message;
          void loadNeeds();
          await onRefresh();
        }}
        onCancel={() => (showAdjustForm = false)}
      />
    </section>
  {/if}

  {#if showBalanceForm && active && item.remainingUncertain}
    <form class="card stack" onsubmit={saveCustomBalance}>
      <h2>{i18n.m.production.seedStock.detail.confirmHowMuchLeft}</h2>
      <p class="muted">
        {helpCopy.resolve.confirmBalance}
      </p>
      <div class="row">
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() =>
            submitBalance(
              0,
              null,
              i18n.m.production.seedStock.detail.markedEmptyFinished,
            )}
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          {i18n.m.production.timeline.emptyMarkFinished}
        </button>
        {#each confirmPresets as preset (preset.value)}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={() =>
              submitBalance(
                preset.value,
                null,
                i18n.t(i18n.m.production.timeline.balanceConfirmedAs, {
                  amount: formatSeedAmount(preset.value, item.unit),
                }),
              )}
          >
            {preset.label}
          </button>
        {/each}
      </div>
      <div class="field-row">
        <label>
          {i18n.t(i18n.m.production.timeline.amountLeftUnit, {
            unit: seedUnitLabel(item.unit, 2),
          })}
          <input
            bind:value={balanceRemaining}
            inputmode="decimal"
            autocomplete="off"
            placeholder={i18n.m.production.timeline.amountLeftPlaceholder}
          />
        </label>
        <label>
          {i18n.m.production.timeline.approxSeedsPerPacket}
          <input
            bind:value={balanceSeedsPerPacket}
            inputmode="numeric"
            autocomplete="off"
          />
        </label>
      </div>
      <div class="row">
        <button type="submit" disabled={busy}>
          <Check size={16} aria-hidden="true" />
          {i18n.m.production.timeline.saveBalance}
        </button>
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => {
            balanceDismissedForId = item.id;
            showBalanceForm = false;
          }}
        >
          {i18n.m.common.cancel}
        </button>
      </div>
    </form>
  {/if}

  {#if showCostForm && isOwner}
    <form class="card stack" onsubmit={saveCost} bind:this={costFormEl}>
      <h2>{i18n.m.production.seedStock.detail.setCostHeading}</h2>
      <label>
        {i18n.m.production.timeline.costAnswerLabel}
        <select bind:value={costAnswer}>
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
      {#if costAnswer === "Amount"}
        <div class="field-row">
          <label>
            {i18n.m.production.timeline.amountPaidWithVatLabel}
            <input
              type="number"
              step="0.01"
              min="0.01"
              bind:value={costAmount}
              required
            />
          </label>
          <label>
            {i18n.m.production.timeline.vatRateLabel}
            <select bind:value={costVatBand}>
              <option value="Zero">{i18n.m.production.timeline.vatZero}</option>
              <option value="Standard">
                {i18n.m.production.timeline.vatStandard}
              </option>
              <option value="Reduced">
                {i18n.m.production.timeline.vatReduced}
              </option>
            </select>
          </label>
        </div>
      {/if}
      <label>
        {i18n.m.production.timeline.dateAcquiredLabel}
        <input type="date" bind:value={costAcquiredOn} required />
      </label>
      <div class="row">
        <button type="submit" disabled={busy}>
          {i18n.m.production.timeline.saveCost}
        </button>
        <button
          type="button"
          class="secondary"
          onclick={() => (showCostForm = false)}
        >
          {i18n.m.common.cancel}
        </button>
      </div>
    </form>
  {/if}

  {#if editing}
    <form class="card stack" onsubmit={saveEdit} bind:this={editFormEl}>
      <h2>{i18n.m.production.seedStock.detail.editDetailsHeading}</h2>
      <label>
        {i18n.m.production.timeline.descriptionLabel}
        <input bind:value={description} required maxlength="300" />
      </label>
      <SeedPlantPicker
        bind:plantId
        {plants}
        fallbackName={item.plantName}
        fallbackBotanicalName={item.botanicalName}
        disabled={busy}
        {onPlantCreated}
      />
      <label class="tick">
        <input
          type="checkbox"
          bind:checked={ownSavedSeed}
          disabled={hasActivePurchaseLink}
          onchange={() => {
            if (ownSavedSeed) {
              supplierId = "";
              if (!originCountry.trim()) {
                originCountry = homeCountry();
                otherCountry =
                  originCountry !== "" &&
                  !originCountries.some(
                    (country) => country.code === originCountry,
                  );
              }
            } else {
              parentBatchId = "";
            }
          }}
        />
        {i18n.m.production.timeline.savedFromOwnPlants}
      </label>
      {#if hasActivePurchaseLink}
        <p class="muted">
          {i18n.m.production.seedStock.detail.linkedCannotOwnSave}
        </p>
      {:else if ownSavedSeed}
        <p class="muted">
          {i18n.m.production.timeline.ownSavedPassportNote}
        </p>
        <label>
          {i18n.m.production.timeline.parentBatchLabel}
          <select bind:value={parentBatchId}>
            <option value="">
              {i18n.m.production.timeline.parentBatchNone}
            </option>
            {#each sortedParentBatches as batch (batch.id)}
              <option value={batch.id}>{parentBatchOptionLabel(batch)}</option>
            {/each}
          </select>
        </label>
      {/if}
      <div class="field-row">
        <label>
          {i18n.m.production.seedStock.detail.storedInLabel}
          <select bind:value={locationId}>
            <option value="">{i18n.m.production.timeline.notSet}</option>
            {#each locations as loc (loc.id)}
              <option value={loc.id}>{loc.path ?? loc.name}</option>
            {/each}
          </select>
        </label>
        {#if !ownSavedSeed}
          <label>
            {i18n.m.production.lifecycles.supplierHeading}
            <select bind:value={supplierId}>
              <option value="">{i18n.m.production.timeline.notListed}</option>
              {#each suppliers as sup (sup.id)}
                <option value={sup.id}>{sup.name}</option>
              {/each}
            </select>
          </label>
        {/if}
      </div>
      <div class="field-row">
        <label>
          {i18n.m.production.timeline.unitLabel}
          <select bind:value={unit} disabled={item.unitLocked}>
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
            bind:value={initialAmount}
            disabled={!canEditInitialAmount}
            required
          />
        </label>
      </div>
      {#if !canEditInitialAmount}
        <p class="muted">
          {#if item.balanceConfirmed && !item.isClosed}
            {i18n.m.production.timeline.startingAmountConfirmedNote}
          {:else}
            {i18n.m.production.timeline.startingAmountClosedNote}
          {/if}
        </p>
      {:else if item.unitLocked}
        <p class="muted">
          {i18n.m.production.seedStock.detail.unitLockedNote}
        </p>
      {/if}
      {#if canSyncPurchaseQty}
        <div class="invoice-sync-box stack tight">
          {#if linkedInvoiceQtyNote}
            <p class="muted">{linkedInvoiceQtyNote}</p>
          {/if}
          <label class="tick">
            <input
              type="checkbox"
              bind:checked={syncPurchaseLineQuantity}
              disabled={!initialAmountIsWhole}
            />
            {i18n.m.production.timeline.syncInvoiceCheckbox}
          </label>
          <p class="muted">
            {#if !initialAmountIsWhole}
              {i18n.m.production.timeline.syncInvoiceWholeNumberNote}
            {:else}
              {i18n.m.production.timeline.syncInvoiceExplainer}
            {/if}
          </p>
        </div>
      {/if}
      <div class="field-row">
        <label>
          {i18n.m.production.seedStock.seedsPerPacketOptional}
          <input type="number" min="1" bind:value={seedsPerPacket} />
        </label>
        <label>
          {i18n.m.production.seedStock.packetSaysOptional}
          <input bind:value={packetSays} maxlength="200" />
        </label>
      </div>
      <div class="field-row">
        <label>
          {i18n.m.production.timeline.lotOrReferenceLabel}
          <input
            bind:value={sourceReference}
            maxlength="200"
            placeholder={i18n.m.production.seedStock.lotPlaceholder}
          />
        </label>
        <label>
          {i18n.m.production.timeline.countryOfOriginLabel}
          <select
            value={otherCountry
              ? "other"
              : originCountries.some(
                    (country) => country.code === originCountry,
                  )
                ? originCountry
                : ""}
            onchange={(event) => {
              const chosen = event.currentTarget.value;
              otherCountry = chosen === "other";
              originCountry = chosen === "other" ? "" : chosen;
            }}
          >
            {#if !originCountry && !otherCountry}
              <option value="">{i18n.m.production.timeline.notSet}</option>
            {/if}
            {#each originCountries as country (country.code)}
              <option value={country.code}>{country.name}</option>
            {/each}
            <option value="other">
              {i18n.m.production.timeline.somewhereElse}
            </option>
          </select>
        </label>
      </div>
      {#if otherCountry}
        <label>
          {i18n.m.production.seedStock.twoLetterPassportCode}
          <input
            bind:value={originCountry}
            maxlength="2"
            autocapitalize="characters"
          />
        </label>
      {/if}
      <SowByPicker bind:value={sowBy} />
      <label>
        {i18n.m.production.timeline.notesLabel}
        <textarea bind:value={notes} rows="2" maxlength="1000"></textarea>
      </label>
      <FormFooter
        cancelLabel={i18n.m.common.cancel}
        onCancel={() => (editing = false)}
        primaryLabel={i18n.m.production.seedStock.detail.saveDetails}
        primaryType="submit"
        saving={busy}
      />
    </form>
  {/if}

  {#key item.id}
    <SeedPhotos bind:this={seedPhotosRef} {initialFile} {item} {onRefresh} />
  {/key}

  {#if isOn("Passports")}
    <section
      class="card stack"
      aria-label={i18n.m.production.seedStock.detail.plantPassportSectionLabel}
    >
      <div class="section-head">
        <h2>{i18n.m.production.seedStock.detail.receivedPassportHeading}</h2>
        {#if item.ownSavedSeed}
          <span class="status-pill ok">
            {i18n.m.production.seedStock.rows.ownSavedPill}
          </span>
        {:else if item.phytosanitaryCertificateNumber}
          <span class="status-pill ok">
            {i18n.m.production.seedStock.detail.phytoCertificatePill}
          </span>
        {:else if item.hasValidPassport}
          <span class="status-pill ok">
            {i18n.m.production.seedStock.rows.passportKeptPill}
          </span>
        {:else if item.passportRequirement === "Required"}
          <span class="status-pill warning">
            {i18n.m.production.seedStock.detail.passportNeededPill}
          </span>
        {:else if item.passportRequirement === "NeedsReview"}
          <span class="status-pill neutral">
            {i18n.m.production.seedStock.detail.checkIfNeededPill}
          </span>
        {:else}
          <span class="status-pill neutral">
            {i18n.m.production.seedStock.detail.notNormallyNeededPill}
          </span>
        {/if}
      </div>

      {#if item.phytosanitaryCertificateNumber}
        <p class="card done">
          {item.phytosanitaryCertificateDate
            ? i18n.t(i18n.m.production.seedStock.detail.phytoSummaryDated, {
                number: item.phytosanitaryCertificateNumber,
                date: dayLabel(item.phytosanitaryCertificateDate),
              })
            : i18n.t(i18n.m.production.seedStock.detail.phytoSummaryBare, {
                number: item.phytosanitaryCertificateNumber,
              })}
        </p>
        {#if isOwner}
          <CertificateCorrection
            number={item.phytosanitaryCertificateNumber}
            date={item.phytosanitaryCertificateDate ?? null}
            seedStockId={item.id}
            onSaved={async () => {
              void loadNeeds();
              await onRefresh();
            }}
          />
        {/if}
      {:else if item.supplierPassportAskedOn && detail.passports.length === 0}
        <p class="card caution">
          {item.supplierPassportAskedNote
            ? i18n.t(i18n.m.production.seedStock.detail.askedSupplierWithNote, {
                date: dayLabel(item.supplierPassportAskedOn),
                note: item.supplierPassportAskedNote,
              })
            : i18n.t(i18n.m.production.seedStock.detail.askedSupplierBare, {
                date: dayLabel(item.supplierPassportAskedOn),
              })}
        </p>
      {/if}

      {#if detail.certificateChanges?.length}
        <div class="stack tight">
          <h3>
            {i18n.m.compliance.passports.certificate.changesHeading}
          </h3>
          <ul class="plain-list">
            {#each detail.certificateChanges as change (change.changedAt)}
              <li>{certificateChangeWords(change)}</li>
            {/each}
          </ul>
        </div>
      {/if}

      {#if detail.passports.length > 0}
        <ul class="detail-list">
          {#each detail.passports as passport (passport.id)}
            <li class="detail-row">
              <div>
                <strong><em>{passport.partA}</em></strong>
                <p class="muted">
                  {i18n.t(i18n.m.production.seedStock.detail.receivedLine, {
                    date: dayLabel(passport.receivedOn),
                    parts: `B ${passport.partB}${passport.partC ? ` · C ${passport.partC}` : ""} · D ${passport.partD}${passport.partE ? ` · E ${passport.partE}` : ""}`,
                  })}
                </p>
              </div>
              <span class="status-pill neutral">
                {receivedStatus(passport.status)}
              </span>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="muted">
          {#if item.ownSavedSeed}
            {i18n.m.production.seedStock.detail.ownSavedNoPassportNote}
          {:else if item.passportRequirement === "Required"}
            {i18n.m.production.seedStock.detail.regulatedSeedNote}
          {:else if item.passportRequirement === "NeedsReview"}
            {i18n.m.production.seedStock.detail.needsReviewSeedNote}
          {:else}
            {i18n.m.production.seedStock.detail.notNormallyNeededNote}
          {/if}
        </p>
      {/if}

      {#if !showPassportForm}
        <div>
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={openPassportForm}
          >
            <ShieldCheck size={16} aria-hidden="true" />
            {i18n.m.production.seedStock.detail.recordReceivedPassport}
          </button>
        </div>
      {:else}
        <form class="stack" onsubmit={savePassport}>
          {#if isOwner}
            <fieldset class="stack tight">
              <legend class="field-label">
                {i18n.m.production.timeline.didPassportComeLegend}
              </legend>
              <label class="tick">
                <input
                  type="radio"
                  name="seed-pp-mode"
                  value="yes"
                  bind:group={ppMode}
                />
                {i18n.m.production.timeline.ppModeYes}
              </label>
              <label class="tick">
                <input
                  type="radio"
                  name="seed-pp-mode"
                  value="asked"
                  bind:group={ppMode}
                />
                {i18n.m.production.timeline.ppModeAsked}
              </label>
              {#if !item.phytosanitaryCertificateNumber}
                <label class="tick">
                  <input
                    type="radio"
                    name="seed-pp-mode"
                    value="phyto"
                    bind:group={ppMode}
                  />
                  {i18n.m.production.timeline.ppModePhyto}
                </label>
              {/if}
            </fieldset>
          {/if}

          {#if ppMode === "asked"}
            <div class="card stack tight">
              <p class="muted">
                {i18n.m.production.timeline.messageToSupplierLabel}
              </p>
              <p>{supplierRequestText}</p>
              <div class="row">
                <button
                  type="button"
                  class="secondary"
                  onclick={() => void copySupplierRequest()}
                >
                  {i18n.m.production.timeline.copyMessage}
                </button>
                {#if ppCopiedNotice}
                  <span class="muted">{ppCopiedNotice}</span>
                {/if}
              </div>
            </div>
            <div class="field-row">
              <label>
                {i18n.m.production.timeline.dateYouAskedLabel}
                <input
                  type="date"
                  bind:value={ppAskedOn}
                  max={todayIso}
                  required
                />
              </label>
              <label>
                {i18n.m.production.timeline.noteOptionalLabel}
                <input
                  bind:value={ppAskedNote}
                  maxlength="500"
                  placeholder={i18n.m.production.timeline.askedNotePlaceholder}
                />
              </label>
            </div>
            <p class="muted">
              {i18n.m.production.timeline.askedStaysOpenNote}
            </p>
          {:else if ppMode === "phyto"}
            <div class="field-row">
              <label>
                {i18n.m.production.timeline.phytoNumberLabel}
                <input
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
                  max={todayIso}
                  required
                />
              </label>
            </div>
          {:else}
            <div class="field-row">
              <label>
                {i18n.m.production.lifecycles.supplierHeading}
                <select bind:value={ppSupplierId} required>
                  <option value="">
                    {i18n.m.production.seedStock.detail.chooseSupplierEllipsis}
                  </option>
                  {#each suppliers as sup (sup.id)}
                    <option value={sup.id}>{sup.name}</option>
                  {/each}
                </select>
              </label>
              <label>
                {i18n.m.production.timeline.dateReceivedLabel}
                <input type="date" bind:value={ppReceivedOn} required />
              </label>
            </div>
            <div class="field-row">
              <label>
                {i18n.m.production.seedStock.detail.partALabel}
                <input
                  bind:value={ppPartA}
                  required
                  placeholder={i18n.m.production.seedStock.detail
                    .partAPlaceholder}
                />
              </label>
              <label>
                {i18n.m.production.seedStock.detail.partBLabel}
                <input
                  bind:value={ppPartB}
                  required
                  placeholder={i18n.m.production.seedStock.detail
                    .partBPlaceholder}
                  aria-describedby="seed-passport-part-b-note"
                />
              </label>
            </div>
            <p class="muted part-b-note" id="seed-passport-part-b-note">
              {helpCopy.terms.receivedPartB}
              {#if ppPartBHint}
                {i18n.t(i18n.m.production.timeline.partBHintNote, {
                  hint: ppPartBHint,
                })}
              {/if}
            </p>
            <div class="field-row">
              <label>
                {i18n.m.production.seedStock.detail.partCLabel}
                <input
                  bind:value={ppPartC}
                  placeholder={i18n.m.production.seedStock.detail
                    .partCPlaceholder}
                />
              </label>
              <label>
                {i18n.m.production.seedStock.detail.partDLabel}
                <input
                  bind:value={ppPartD}
                  required
                  maxlength="2"
                  placeholder={i18n.m.production.timeline.partDPlaceholder}
                  autocapitalize="characters"
                />
              </label>
            </div>
            <label>
              {i18n.m.production.timeline.partELabel}
              <input bind:value={ppPartE} />
            </label>
            <label class="tick">
              <input type="checkbox" bind:checked={ppCopiedFromLabel} />
              {i18n.m.production.timeline.copiedFromLabelCheckbox}
            </label>
          {/if}
          <div class="row">
            <button
              type="submit"
              disabled={busy || (ppMode === "yes" && !ppCopiedFromLabel)}
            >
              {ppMode === "asked"
                ? i18n.m.production.timeline.saveDateAsked
                : ppMode === "phyto"
                  ? i18n.m.production.timeline.saveCertificate
                  : i18n.m.production.timeline.savePassport}
            </button>
            <button
              type="button"
              class="secondary"
              onclick={() => (showPassportForm = false)}
            >
              {i18n.m.common.cancel}
            </button>
          </div>
          {#if !busy && ppMode === "yes" && !ppCopiedFromLabel}
            <p class="muted">
              {i18n.m.production.timeline.tickCopiedBeforeSaving}
            </p>
          {/if}
        </form>
      {/if}
    </section>
  {/if}

  <section
    class="card stack"
    aria-label={i18n.m.production.seedStock.detail.batchesSownSectionLabel}
  >
    <h2>
      {i18n.t(i18n.m.production.seedStock.detail.batchesSownHeading, {
        count: detail.batches.length,
      })}
    </h2>
    {#if detail.batches.length === 0}
      <p class="muted">
        {i18n.m.production.seedStock.detail.noBatchesSownYet}
      </p>
    {:else}
      <ul class="detail-list">
        {#each detail.batches as batch (batch.batchId)}
          {@const remainingCue = batchLedgers[batch.batchId]}
          <li class="detail-row">
            <div class="row detail-icon-row">
              <span class="detail-row-icon">
                <TimelineEventIcon icon="sown" size={16} />
              </span>
              <div>
                <strong>{batch.traceabilityCode} · {batch.plantName}</strong>
                <p class="muted">
                  {batch.used != null
                    ? formatSeedAmount(batch.used, item.unit)
                    : i18n.m.production.seedStock.detail.amountNotMeasured}
                  {#if remainingCue}· {remainingCue}{/if}
                  {#if batch.sownAt}· {momentLabel(batch.sownAt)}{/if}
                </p>
              </div>
            </div>
            {#if isOwner && onTrace}
              <button
                type="button"
                class="secondary"
                onclick={() => onTrace(batch.batchId)}
              >
                {i18n.m.production.seedStock.detail.traceBatch}
              </button>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  {#if detail.adjustments.length > 0}
    <section
      class="card stack"
      aria-label={i18n.m.production.seedStock.detail.stockHistoryHeading}
    >
      <h2>{i18n.m.production.seedStock.detail.stockHistoryHeading}</h2>
      <ul class="detail-list">
        {#each detail.adjustments as adj (adj.id)}
          {@const adjIcon =
            adj.kind === "Finish"
              ? "finish"
              : adj.kind === "Discard"
                ? "discard"
                : adj.kind === "Confirm"
                  ? "confirm"
                  : "adjust"}
          <li class="detail-row">
            <div class="row detail-icon-row">
              <span class="detail-row-icon">
                <TimelineEventIcon icon={adjIcon} size={16} />
              </span>
              <div>
                <strong>
                  {adj.kind === "Finish"
                    ? i18n.m.production.seedStock.detail.adjMarkedFinished
                    : adj.kind === "Discard"
                      ? i18n.m.production.seedStock.detail.adjMarkedDiscarded
                      : adj.kind === "Confirm"
                        ? adj.amount != null
                          ? i18n.t(
                              i18n.m.production.seedStock.detail
                                .adjConfirmedLeft,
                              {
                                amount: formatSeedAmount(adj.amount, item.unit),
                              },
                            )
                          : i18n.m.production.seedStock.detail
                              .adjConfirmedGeneric
                        : i18n.t(
                            i18n.m.production.seedStock.detail.adjAdjustedBy,
                            {
                              delta: `${Number(adj.amount) > 0 ? "+" : ""}${adj.amount}`,
                            },
                          )}
                </strong>
                <p class="muted">
                  {adj.recordedBy} · {momentLabel(adj.recordedAt)}{adj.note
                    ? ` · ${adj.note}`
                    : ""}
                </p>
              </div>
            </div>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if active}
    <section
      class="card stack tight finish-packet-card"
      aria-label={i18n.m.production.seedStock.detail.finishOrDiscardLabel}
    >
      <h2>{i18n.m.production.seedStock.detail.finishedWithPacketHeading}</h2>
      <p class="muted">
        {i18n.m.production.seedStock.detail.finishedWithPacketBody}
      </p>
      <div class="row">
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => reconcile("Finish")}
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          {i18n.m.production.seedStock.detail.markPacketFinished}
        </button>
        <button
          type="button"
          class="secondary destructive"
          disabled={busy}
          onclick={() => reconcile("Discard")}
        >
          <Trash2 size={16} aria-hidden="true" />
          {i18n.m.production.seedStock.detail.markAsDiscarded}
        </button>
      </div>
    </section>
  {/if}
</div>

<style>
  .part-b-note {
    margin: 0;
  }

  .detail-back,
  .detail-actions button,
  .row button {
    width: auto;
  }

  .detail-head-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 1.25rem;
    justify-content: space-between;
    align-items: flex-start;
  }

  .detail-identity {
    display: flex;
    align-items: flex-start;
    gap: 1rem 1.2rem;
    flex: 1 1 20rem;
    min-width: 0;
  }

  .detail-hero-packet {
    flex: none;
  }

  .detail-title {
    flex: 1 1 12rem;
    min-width: 0;
    display: grid;
    gap: 0.3rem;
    align-content: start;
  }

  .detail-title p {
    margin: 0;
  }

  /* With large text on a phone, the name goes under the packet rather than off the side. */
  @container page (max-width: 17em) {
    .detail-identity {
      flex-wrap: wrap;
      flex-basis: 100%;
    }

    .detail-title {
      flex-basis: 100%;
    }
  }

  .detail-botanical {
    color: var(--muted);
    font-size: 0.98rem;
  }

  .title-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .title-pills h1 {
    margin: 0;
    font-size: min(1.5rem, 10.5vw);
    line-height: 1.2;
  }

  .detail-amount {
    display: grid;
    text-align: right;
    justify-items: end;
    gap: 0.15rem;
    padding: 0.75rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    min-width: min(100%, 11.5rem);
    font-variant-numeric: tabular-nums;
  }

  .amount-label {
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .detail-amount strong {
    font-size: 1.35rem;
    line-height: 1.2;
  }

  .amount-started {
    font-size: 0.85rem;
  }

  .detail-bar {
    width: 100%;
    height: 0.34rem;
    border-radius: 999px;
    background: var(--track);
    margin: 0.25rem 0 0.1rem;
    overflow: hidden;
  }

  .detail-bar div {
    height: 100%;
    border-radius: inherit;
    background: var(--primary);
  }

  .reason-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.25rem;
  }

  .detail-actions-wrap {
    display: grid;
    gap: 0.65rem;
    padding-top: 0.85rem;
    border-top: 1px solid var(--line);
  }

  .detail-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .detail-ask-slot {
    margin-left: auto;
    display: inline-flex;
  }

  .detail-ask-slot:empty,
  .detail-ask-slot:not(:has(> *)) {
    display: none;
  }

  .facts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr));
    gap: 0.9rem 1.35rem;
    margin: 0;
    padding-top: 0.85rem;
    border-top: 1px solid var(--line);
  }

  .facts-grid > div {
    min-width: 0;
  }

  .facts-grid dt {
    font-size: 0.82rem;
    color: var(--muted);
  }

  .facts-grid dd {
    margin: 0.18rem 0 0;
    font-weight: 600;
    overflow-wrap: anywhere;
    display: grid;
    gap: 0.1rem;
  }

  .cost-breakdown {
    font-size: 0.82rem;
    font-weight: 400;
  }

  .detail-notes {
    padding: 0.7rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    display: grid;
    gap: 0.15rem;
  }

  .notes-label {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--muted);
  }

  .detail-notes p {
    margin: 0;
    font-size: 0.92rem;
    color: var(--text);
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    justify-content: space-between;
  }

  .section-head h2,
  section h2 {
    margin: 0;
    font-size: 1.1rem;
  }

  .detail-list {
    display: grid;
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .detail-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
    padding: 0.7rem 0.85rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .detail-row > div {
    flex: 1 1 14rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  @container page (max-width: 38rem) {
    .detail-hero-packet :global(.packet-visual.is-hero) {
      width: 5rem;
      height: 6.35rem;
    }

    .detail-amount {
      width: 100%;
      justify-items: start;
      text-align: left;
    }

    /* Two short buttons share a line, and one left over takes the whole of its own. */
    .detail-actions button {
      flex: 1 1 calc(50% - 0.3rem);
      padding-inline: 0.6rem;
    }

    .detail-ask-slot,
    .detail-actions > button:not(.secondary),
    .detail-actions button.detail-action-wide {
      flex: 1 1 100%;
    }

    .detail-ask-slot {
      margin-left: 0;
    }

    .detail-ask-slot > :global(button) {
      width: 100%;
    }
  }

  .detail-row p {
    margin: 0.2rem 0 0;
    font-size: 0.9rem;
  }

  .detail-icon-row {
    align-items: center;
    gap: 0.65rem;
    flex-wrap: nowrap;
  }

  .detail-row-icon {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--accent-text);
    display: grid;
    place-items: center;
    flex-shrink: 0;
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
