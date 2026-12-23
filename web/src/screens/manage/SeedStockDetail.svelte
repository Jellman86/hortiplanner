<script lang="ts">
  import { tick } from "svelte";
  import SeedPacketVisual from "./SeedPacketVisual.svelte";
  import SeedPhotos from "./SeedPhotos.svelte";
  import { packetNames, seedThumb } from "../../lib/seedDisplay";
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import Check from "@lucide/svelte/icons/check";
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
  import { originCountries } from "../../lib/countries";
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
        out[step.batchId] = "Usage unmeasured";
      } else {
        running = Math.max(0, Math.round((running - step.used) * 1000) / 1000);
        out[step.batchId] =
          running <= 0
            ? "0 left (used up)"
            : `${formatSeedAmount(running, item.unit)} left`;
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
    const savedOrigin = (item.originCountry ?? "GB").trim().toUpperCase();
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
      problem = "Please enter a positive starting amount.";
      return;
    }
    const normalizedOrigin = (
      originCountry.trim() || (ownSavedSeed ? "GB" : "")
    ).toUpperCase();
    if (!/^[A-Za-z]{2}$/.test(normalizedOrigin)) {
      problem = "Please enter a two-letter country of origin.";
      return;
    }
    const shouldSyncInvoice = canSyncPurchaseQty && syncPurchaseLineQuantity;
    if (shouldSyncInvoice && !initialAmountIsWhole) {
      problem =
        "Linked invoice quantities must be a whole number of packets. Enter a whole number or untick the invoice sync option.";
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
            ? "Seed stock details and linked invoice quantity saved."
            : "Seed stock details saved.";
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
    if (
      kind === "Discard" &&
      !confirm(
        "Mark this seed as discarded? Remaining seed will be written off and won't appear in stock.",
      )
    ) {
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
                ? "Marked finished from seed stock"
                : "Marked discarded from seed stock",
          },
        });
        if (response.ok) {
          notice =
            kind === "Finish" ? "Marked as finished." : "Marked as discarded.";
          await onRefresh();
        } else {
          problem = "That couldn't be saved just now. Please try again.";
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
                remainingAmount === 0
                  ? "Confirmed empty from seed stock"
                  : null,
            },
          },
        );
        if (response.status === 409) {
          showBalanceForm = false;
          notice = "This seed packet's balance has already been confirmed.";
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
              ? "Please check the remaining amount and seeds per packet."
              : "That balance couldn't be saved just now. Please try again.";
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
        ? "Marked empty and finished."
        : `Remaining balance confirmed as ${formatSeedAmount(parsedAmount.value, item.unit)}.`;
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
        const { response } = await api.POST("/api/seed-stock/{id}/cost", {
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
        });
        if (response.ok) {
          showCostForm = false;
          notice = "Seed stock cost saved.";
          await onRefresh();
        } else {
          problem = "Please check the amount and date.";
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  // Received plant passport form
  let showPassportForm = $state(false);
  let ppSupplierId = $state("");
  let ppReceivedOn = $state(isoDay(new Date()));
  let ppPartA = $state("");
  let ppPartB = $state("");
  let ppPartC = $state("");
  let ppPartD = $state("GB");
  let ppPartE = $state("");

  const openPassportForm = () =>
    attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { data } = await api.GET(
          "/api/seed-stock/{id}/received-passport-draft",
          {
            params: { path: { id: item.id } },
          },
        );
        ppSupplierId = data?.supplierId ?? item.supplierId ?? "";
        ppReceivedOn = item.acquiredOn ?? todayIso;
        ppPartA = data?.partA ?? item.botanicalName ?? "";
        ppPartB = data?.partB ?? "";
        ppPartC = data?.partC ?? item.sourceReference ?? "";
        ppPartD = data?.partD ?? item.originCountry ?? "GB";
        ppPartE = "";
        showPassportForm = true;
      } finally {
        busy = false;
      }
    }, setProblem);

  const savePassport = (event: SubmitEvent) => {
    event.preventDefault();
    return attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { response } = await api.POST("/api/received-passports", {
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
          },
        });
        if (response.ok) {
          showPassportForm = false;
          notice = "Received plant passport recorded.";
          void loadNeeds();
          await onRefresh();
        } else {
          problem =
            "Please check the supplier, received date and passport parts (A, B and D are required).";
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
      Back to seed stock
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
                ? `Open packet photo for ${names.title}`
                : `Go to packet photos for ${names.title}`
              : undefined}
            onclick={handleHeroClick}
          />
        </div>
        <div class="detail-title">
          <div class="title-pills">
            <h1>{item.plantName ?? item.description}</h1>
            <span class="status-pill" class:active class:finished={!active}>
              {seedStatusLabel(item.status)}
            </span>
            {#if item.ownSavedSeed}
              <span class="status-pill active">Own-saved seed</span>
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
                <span class="check-pill">{reason}</span>
              {/each}
            </div>
          {/if}
        </div>
      </div>
      <div class="detail-amount">
        <span class="amount-label">Remaining</span>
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
          Started with {formatSeedAmount(item.initialAmount, item.unit)}
        </span>
      </div>
    </div>

    {#if item.financialVoided}
      <p class="muted">
        The linked purchase was voided. The seed stays in stock, and the owner
        can add a replacement cost if needed.
      </p>
    {/if}

    <div class="detail-actions-wrap">
      <div class="detail-actions detail-actions-primary">
        {#if active}
          <button
            type="button"
            disabled={busy}
            onclick={() => onStartBatch(seedStockPrefill(item))}
            use:tooltip={helpCopy.seedStock.sowFromThis}
          >
            <Sprout size={16} aria-hidden="true" />
            Sow from this
          </button>
          {#if item.remainingUncertain}
            <button
              type="button"
              class="secondary"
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
              Confirm how much is left
            </button>
          {/if}
        {/if}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          aria-expanded={editing}
          onclick={openEdit}
        >
          <Pencil size={16} aria-hidden="true" />
          Edit details
        </button>
        {#if onOpenLifecycle}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={() => onOpenLifecycle({ kind: "seed-stock", id: item.id })}
            use:tooltip={helpCopy.seedStock.openLifecycle}
          >
            <GitCommitVertical size={16} aria-hidden="true" />
            Open lifecycle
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
            Plant info
          </button>
        {/if}
        <span class="detail-ask-slot">
          <AskAboutButton about={subject} {onAsk} />
        </span>
      </div>

      <div class="detail-actions detail-actions-secondary">
        {#if item.status !== "Discarded" && !hasClosingAdjustment}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            aria-expanded={showAdjustForm}
            onclick={toggleAdjustForm}
          >
            <ArrowUpDown size={16} aria-hidden="true" />
            Adjust stock
          </button>
        {/if}
        {#if isOwner && item.purchaseId && onOpenPurchase}
          <button
            type="button"
            class="secondary"
            onclick={() => onOpenPurchase(item.purchaseId!)}
          >
            <ReceiptText size={16} aria-hidden="true" />
            Open purchase
          </button>
        {:else if isOwner && !item.ownSavedSeed && (!item.purchaseLineId || item.financialVoided)}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            aria-expanded={linkingInvoice}
            onclick={openLinkInvoice}
          >
            <Link2 size={16} aria-hidden="true" />
            Link to a purchase invoice
          </button>
        {/if}
        {#if isOwner && isOn("Costs") && (!item.purchaseLineId || item.financialVoided)}
          <button
            type="button"
            class="secondary"
            aria-expanded={showCostForm}
            onclick={toggleCostForm}
          >
            <PoundSterling size={16} aria-hidden="true" />
            {item.costAnswer ? "Change cost" : "Set cost"}
          </button>
        {/if}
        {#if active}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={() => reconcile("Finish")}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            Mark packet finished
          </button>
          <button
            type="button"
            class="link-button danger-link discard-action"
            disabled={busy}
            onclick={() => reconcile("Discard")}
          >
            <Trash2 size={16} aria-hidden="true" />
            Mark as discarded
          </button>
        {/if}
      </div>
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
        <dt>Stored in</dt>
        <dd>{item.locationPath ?? item.locationName ?? "Not set"}</dd>
      </div>
      {#if item.ownSavedSeed}
        <div>
          <dt>Source</dt>
          <dd>Saved from our own plants</dd>
        </div>
        {#if item.parentBatchId && item.parentBatchCode}
          <div>
            <dt>Parent batch</dt>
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
          <dt>Supplier</dt>
          <dd>{item.supplierName ?? "Not set"}</dd>
        </div>
      {/if}
      <div>
        <dt>Lot or reference</dt>
        <dd>{item.sourceReference ?? "None"}</dd>
      </div>
      <div>
        <dt>Sow by</dt>
        <dd>{item.sowBy ? sowByWords(item.sowBy) : "Not set"}</dd>
      </div>
      <div>
        <dt>Origin country</dt>
        <dd>{item.originCountry}</dd>
      </div>
      {#if item.packetSays}
        <div>
          <dt>Packet says</dt>
          <dd>{item.packetSays}</dd>
        </div>
      {/if}
      {#if item.seedsPerPacket}
        <div>
          <dt>Seeds per packet</dt>
          <dd>{item.seedsPerPacket}</dd>
        </div>
      {/if}
      {#if isOwner && isOn("Costs")}
        <div>
          <dt>Cost</dt>
          <dd>
            {#if item.netCost !== null && item.netCost !== undefined}
              <span>{money(Number(item.netCost) + Number(item.vat ?? 0))}</span>
              <span class="muted cost-breakdown">
                {money(Number(item.netCost))} + VAT {money(
                  Number(item.vat ?? 0),
                )}
              </span>
            {:else if item.costAnswer === "Free"}
              Nothing (own seed or gift)
            {:else if item.costAnswer === "NotKnown"}
              Not known
            {:else}
              Not set
            {/if}
          </dd>
        </div>
      {/if}
    </dl>

    {#if item.notes}
      <div class="detail-notes">
        <span class="notes-label">Notes</span>
        <p>{item.notes}</p>
      </div>
    {/if}
  </header>
  {#key item.id}
    <SeedPhotos bind:this={seedPhotosRef} {initialFile} {item} {onRefresh} />
  {/key}

  {#if showAdjustForm && item.status !== "Discarded" && !hasClosingAdjustment}
    <section
      class="card stack"
      aria-label="Adjust seed stock balance"
      bind:this={adjustSectionEl}
    >
      <h2>Adjust seed stock balance</h2>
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
      <h2>Confirm how much is left</h2>
      <p class="muted">
        {helpCopy.resolve.confirmBalance}
      </p>
      <div class="row">
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => submitBalance(0, null, "Marked empty and finished.")}
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          Empty, mark finished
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
                `Remaining balance confirmed as ${formatSeedAmount(preset.value, item.unit)}.`,
              )}
          >
            {preset.label}
          </button>
        {/each}
      </div>
      <div class="field-row">
        <label>
          Amount left ({seedUnitLabel(item.unit, 2)})
          <input
            bind:value={balanceRemaining}
            inputmode="decimal"
            autocomplete="off"
            placeholder="e.g. 0.5"
          />
        </label>
        <label>
          Approx. seeds per packet (optional)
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
          Save balance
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
          Cancel
        </button>
      </div>
    </form>
  {/if}

  {#if showCostForm && isOwner}
    <form class="card stack" onsubmit={saveCost} bind:this={costFormEl}>
      <h2>Set seed stock cost</h2>
      <label>
        Cost answer
        <select bind:value={costAnswer}>
          <option value="Amount">Paid an amount</option>
          <option value="Free">Cost nothing (own seed or gift)</option>
          <option value="NotKnown">Not known</option>
        </select>
      </label>
      {#if costAnswer === "Amount"}
        <div class="field-row">
          <label>
            Amount paid (£, including VAT)
            <input
              type="number"
              step="0.01"
              min="0.01"
              bind:value={costAmount}
              required
            />
          </label>
          <label>
            VAT rate
            <select bind:value={costVatBand}>
              <option value="Zero">No VAT (0%)</option>
              <option value="Standard">Standard rate</option>
              <option value="Reduced">Reduced rate</option>
            </select>
          </label>
        </div>
      {/if}
      <label>
        Date acquired
        <input type="date" bind:value={costAcquiredOn} required />
      </label>
      <div class="row">
        <button type="submit" disabled={busy}>Save cost</button>
        <button
          type="button"
          class="secondary"
          onclick={() => (showCostForm = false)}
        >
          Cancel
        </button>
      </div>
    </form>
  {/if}

  {#if editing}
    <form class="card stack" onsubmit={saveEdit} bind:this={editFormEl}>
      <h2>Edit seed stock details</h2>
      <label>
        Description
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
                originCountry = "GB";
                otherCountry = false;
              }
            } else {
              parentBatchId = "";
            }
          }}
        />
        Saved from our own plants
      </label>
      {#if hasActivePurchaseLink}
        <p class="muted">
          This seed stock is linked to a supplier purchase invoice, so it cannot
          be marked as own-saved seed.
        </p>
      {:else if ownSavedSeed}
        <p class="muted">
          No received supplier UK Plant Passport is needed for own-saved seed.
        </p>
        <label>
          Parent batch it was saved from (optional)
          <select bind:value={parentBatchId}>
            <option value="">Not linked to a specific batch</option>
            {#each sortedParentBatches as batch (batch.id)}
              <option value={batch.id}>{parentBatchOptionLabel(batch)}</option>
            {/each}
          </select>
        </label>
      {/if}
      <div class="field-row">
        <label>
          Stored in
          <select bind:value={locationId}>
            <option value="">Not set</option>
            {#each locations as loc (loc.id)}
              <option value={loc.id}>{loc.path ?? loc.name}</option>
            {/each}
          </select>
        </label>
        {#if !ownSavedSeed}
          <label>
            Supplier
            <select bind:value={supplierId}>
              <option value="">Not listed</option>
              {#each suppliers as sup (sup.id)}
                <option value={sup.id}>{sup.name}</option>
              {/each}
            </select>
          </label>
        {/if}
      </div>
      <div class="field-row">
        <label>
          Unit
          <select bind:value={unit} disabled={item.unitLocked}>
            <option value="Packets">Packets</option>
            <option value="Seeds">Seeds</option>
            <option value="Grams">Grams</option>
          </select>
        </label>
        <label>
          Starting amount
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
            The starting amount cannot change after a balance check. Use Adjust
            stock instead.
          {:else}
            The starting amount cannot change once a seed lot has been marked
            finished or discarded.
          {/if}
        </p>
      {:else if item.unitLocked}
        <p class="muted">
          The unit stays locked once seed has been sown or adjusted, though you
          can still adjust the starting amount.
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
            Also update the linked invoice quantity
          </label>
          <p class="muted">
            {#if !initialAmountIsWhole}
              Enter a whole number of packets to update the linked invoice
              quantity as well.
            {:else}
              Updating the linked invoice changes only the packet quantity on
              that line while keeping the line total and VAT as paid.
            {/if}
          </p>
        </div>
      {/if}
      <div class="field-row">
        <label>
          Seeds per packet (optional)
          <input type="number" min="1" bind:value={seedsPerPacket} />
        </label>
        <label>
          Packet says (optional)
          <input bind:value={packetSays} maxlength="200" />
        </label>
      </div>
      <div class="field-row">
        <label>
          Lot or reference
          <input
            bind:value={sourceReference}
            maxlength="200"
            placeholder="The lot or batch number on the packet"
          />
        </label>
        <label>
          Country of origin
          <select
            value={otherCountry
              ? "other"
              : originCountries.some(
                    (country) => country.code === originCountry,
                  )
                ? originCountry
                : "other"}
            onchange={(event) => {
              const chosen = event.currentTarget.value;
              otherCountry = chosen === "other";
              originCountry = chosen === "other" ? "" : chosen;
            }}
          >
            {#each originCountries as country (country.code)}
              <option value={country.code}>{country.name}</option>
            {/each}
            <option value="other">Somewhere else…</option>
          </select>
        </label>
      </div>
      {#if otherCountry}
        <label>
          Two-letter country code, as on the passport
          <input
            bind:value={originCountry}
            maxlength="2"
            autocapitalize="characters"
          />
        </label>
      {/if}
      <SowByPicker bind:value={sowBy} />
      <label>
        Notes
        <textarea bind:value={notes} rows="2" maxlength="1000"></textarea>
      </label>
      <div class="row">
        <button type="submit" disabled={busy}>
          <Check size={16} aria-hidden="true" />
          Save details
        </button>
        <button
          type="button"
          class="secondary"
          onclick={() => (editing = false)}
        >
          Cancel
        </button>
      </div>
    </form>
  {/if}

  {#if isOn("Passports")}
    <section class="card stack" aria-label="Plant passport">
      <div class="section-head">
        <h2>Received plant passport</h2>
        {#if item.ownSavedSeed}
          <span class="status-pill active">Own-saved seed</span>
        {:else if item.hasValidPassport}
          <span class="status-pill active">Passport held</span>
        {:else if item.passportRequirement === "Required"}
          <span class="check-pill">Passport required</span>
        {:else if item.passportRequirement === "NeedsReview"}
          <span class="kind-pill">Check if required</span>
        {:else}
          <span class="kind-pill">Not normally required</span>
        {/if}
      </div>

      {#if detail.passports.length > 0}
        <ul class="detail-list">
          {#each detail.passports as passport (passport.id)}
            <li class="detail-row">
              <div>
                <strong><em>{passport.partA}</em></strong>
                <p class="muted">
                  Received {dayLabel(passport.receivedOn)} · B {passport.partB}{passport.partC
                    ? ` · C ${passport.partC}`
                    : ""} · D {passport.partD}{passport.partE
                    ? ` · E ${passport.partE}`
                    : ""}
                </p>
              </div>
              <span class="kind-pill">{passport.status}</span>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="muted">
          {#if item.ownSavedSeed}
            No received supplier plant passport is needed for seed saved from
            your own plants. Plants grown from it for trade or distance sale
            still follow regular crop health checks and carry your own UK Plant
            Passport with country of origin GB.
          {:else if item.passportRequirement === "Required"}
            This seed species is on the GB regulated seed list. Record the
            supplier's plant passport here so every batch sown from it inherits
            the record automatically.
          {:else}
            No received plant passport has been recorded for this seed yet.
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
            Record received passport
          </button>
        </div>
      {:else}
        <form class="stack" onsubmit={savePassport}>
          <div class="field-row">
            <label>
              Supplier
              <select bind:value={ppSupplierId} required>
                <option value="">Choose a supplier…</option>
                {#each suppliers as sup (sup.id)}
                  <option value={sup.id}>{sup.name}</option>
                {/each}
              </select>
            </label>
            <label>
              Date received
              <input type="date" bind:value={ppReceivedOn} required />
            </label>
          </div>
          <div class="field-row">
            <label>
              Part A (botanical name)
              <input
                bind:value={ppPartA}
                required
                placeholder="Solanum lycopersicum"
              />
            </label>
            <label>
              Part B (supplier registration)
              <input
                bind:value={ppPartB}
                required
                placeholder="UK-12345"
                aria-describedby="seed-passport-part-b-note"
              />
            </label>
          </div>
          <p class="muted part-b-note" id="seed-passport-part-b-note">
            {helpCopy.terms.receivedPartB}
          </p>
          <div class="field-row">
            <label>
              Part C (traceability code)
              <input bind:value={ppPartC} placeholder="Lot number" />
            </label>
            <label>
              Part D (country of origin)
              <input
                bind:value={ppPartD}
                required
                maxlength="2"
                autocapitalize="characters"
              />
            </label>
          </div>
          <label>
            Part E (optional, if shown)
            <input bind:value={ppPartE} />
          </label>
          <div class="row">
            <button type="submit" disabled={busy}>Save passport</button>
            <button
              type="button"
              class="secondary"
              onclick={() => (showPassportForm = false)}
            >
              Cancel
            </button>
          </div>
        </form>
      {/if}
    </section>
  {/if}

  <section class="card stack" aria-label="Batches sown from this seed">
    <h2>Batches sown ({detail.batches.length})</h2>
    {#if detail.batches.length === 0}
      <p class="muted">No batches have been sown from this seed yet.</p>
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
                    : "Amount not measured"}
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
                Trace batch
              </button>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  {#if detail.adjustments.length > 0}
    <section class="card stack" aria-label="Stock history">
      <h2>Stock history</h2>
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
                    ? "Marked finished"
                    : adj.kind === "Discard"
                      ? "Marked discarded"
                      : adj.kind === "Confirm"
                        ? adj.amount != null
                          ? `Confirmed ${formatSeedAmount(adj.amount, item.unit)} left`
                          : "Confirmed remaining balance"
                        : `Adjusted by ${Number(adj.amount) > 0 ? "+" : ""}${adj.amount}`}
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
    font-size: 1.5rem;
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
    min-width: 11.5rem;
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

  .detail-actions-secondary {
    padding-top: 0.65rem;
    border-top: 1px dashed var(--line);
  }

  .detail-actions-secondary button {
    font-size: 0.88rem;
  }

  .detail-ask-slot {
    margin-left: auto;
    display: inline-flex;
  }

  .discard-action {
    margin-left: auto;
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

  .field-row {
    display: grid;
    gap: 0.75rem;
  }

  @media (min-width: 40rem) {
    .field-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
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

    .detail-ask-slot,
    .discard-action {
      margin-left: 0;
    }

    .detail-actions button {
      flex: 1 1 8rem;
    }

    .detail-actions-primary > button:first-child {
      flex: 1 1 100%;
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

  .status-pill,
  .check-pill,
  .kind-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.18rem 0.55rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-pill.active {
    border: 1px solid color-mix(in srgb, var(--success) 45%, var(--line));
    background: color-mix(in srgb, var(--success) 12%, var(--surface));
    color: var(--text);
  }

  .status-pill.finished,
  .kind-pill {
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--muted);
  }

  .check-pill {
    border: 1px solid color-mix(in srgb, var(--warning) 55%, var(--line));
    background: color-mix(in srgb, var(--warning) 14%, var(--surface));
    color: var(--text);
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
