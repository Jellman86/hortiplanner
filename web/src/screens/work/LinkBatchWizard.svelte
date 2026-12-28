<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import Link2 from "@lucide/svelte/icons/link-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    seedUnitLabel,
    sowingUsedAmount,
    type SeedStockItem,
  } from "../../lib/seedStock";
  import { sowingWords } from "../../lib/sowing";
  import { onStepChange } from "../../lib/steps";
  import { attempt, type Schemas } from "../../lib/types";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import { money } from "../../lib/work";
  import LoadError from "../LoadError.svelte";
  import WizardSteps from "../WizardSteps.svelte";

  type SourceChoice = "SeedStock" | "PurchaseLine";
  type WizardStep = 1 | 2 | 3 | 4;

  let {
    batchId,
    traceabilityCode,
    plantId,
    plantLabel,
    source,
    isOwner = false,
    onLinked,
    onCancel,
  }: {
    batchId: string;
    traceabilityCode: string;
    plantId: string;
    plantLabel: string;
    source: Schemas["BatchSource"];
    isOwner?: boolean;
    onLinked: (message: string) => void;
    onCancel: () => void;
  } = $props();

  const canUseSeedStock = $derived(source === "SeedLot");
  const canUsePurchaseLine = $derived(
    isOwner && isOn("Purchases") && source !== "Cuttings",
  );
  const skipSourceChoice = $derived(!(canUseSeedStock && canUsePurchaseLine));
  const firstStep = $derived<WizardStep>(skipSourceChoice ? 2 : 1);

  const steps = $derived.by(() => {
    const s = i18n.m.work.linkBatch.steps;
    const step3Label =
      chosenKind === "PurchaseLine" ? s.details : s.amountAndDetails;
    if (skipSourceChoice) {
      return [
        chosenKind === "PurchaseLine"
          ? s.chooseInvoiceLine
          : s.chooseSeedPacket,
        step3Label,
        s.checkAndLink,
      ] as const;
    }
    return [
      s.chooseSource,
      s.pickPacketOrInvoice,
      step3Label,
      s.checkAndLink,
    ] as const;
  });

  let step = $state<WizardStep>(1);
  const wizardHistory = createWizardHistory<WizardStep>({
    stepKey: "linkBatchStep",
    trailKey: "linkBatchTrail",
    initialStep: 1,
  });
  let stepHeading = $state<HTMLHeadingElement>();
  let opener: HTMLElement | null = null;
  let loading = $state(true);
  let busy = $state(false);
  let problem = $state("");

  let seedStock = $state<SeedStockItem[]>([]);
  let purchases = $state<Schemas["PurchaseResponse"][]>([]);
  let batchSupplierId = $state<string | null>(null);
  let batchDetails = $state<Schemas["BatchDetails"] | null>(null);
  let batchFailed = $state(false);
  let stockFailed = $state(false);
  let purchasesFailed = $state(false);

  let chosenKind = $state<SourceChoice>("SeedStock");
  let query = $state("");
  let selectedStockId = $state("");
  let selectedLineId = $state("");
  let seedUsed = $state("");
  let leaveUnmeasured = $state(false);
  let userEditedSeedUsed = $state(false);
  let fillMissingDetails = $state(true);
  let replaceSupplier = $state(false);

  const matchingStock = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return seedStock
      .filter((item) => item.status !== "Discarded")
      .filter((item) => !item.plantId || item.plantId === plantId)
      .filter((item) => {
        if (!q) return true;
        return [
          item.description,
          item.plantName ?? "",
          item.supplierName ?? "",
          item.sourceReference ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        const aExact = a.plantId === plantId ? 0 : 1;
        const bExact = b.plantId === plantId ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        return a.description.localeCompare(b.description);
      });
  });

  const eligibleLines = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const wantedKind = source === "BoughtIn" ? "Plants" : "Seed";
    const rows: {
      purchase: Schemas["PurchaseResponse"];
      line: Schemas["LineResponse"];
    }[] = [];

    for (const purchase of purchases) {
      if (purchase.voided) continue;
      for (const line of purchase.lines) {
        if (line.kind !== wantedKind || line.notForNursery) continue;
        // Seed lines that already have seed stock should be linked via Seed stock instead.
        if (wantedKind === "Seed" && line.seedStockId) continue;
        if (q) {
          const text = [
            purchase.supplierName,
            purchase.reference ?? "",
            line.description,
          ]
            .join(" ")
            .toLowerCase();
          if (!text.includes(q)) continue;
        }
        rows.push({ purchase, line });
      }
    }

    return rows;
  });

  const selectedStock = $derived(
    seedStock.find((item) => item.id === selectedStockId) ?? null,
  );
  const derivedSeedUsed = $derived.by(() => {
    if (!selectedStock || !batchDetails) return null;
    const sownAs = batchDetails.sownAs ?? "Counted";
    const packetCount =
      sownAs === "Packet" &&
      batchDetails.packetShare === "Whole" &&
      Number(batchDetails.sownAmount ?? 1) > 1
        ? Number(batchDetails.sownAmount)
        : 1;
    return sowingUsedAmount({
      unit: selectedStock.unit,
      sownAs,
      packetShare: batchDetails.packetShare ?? "Part",
      packetCount,
      quantity: Number(batchDetails.quantity ?? 0),
      aboutSeeds: Number(batchDetails.sownAmount ?? 0),
      grams: String(batchDetails.sownAmount ?? ""),
      seedsPerPacket:
        selectedStock.seedsPerPacket != null
          ? Number(selectedStock.seedsPerPacket)
          : null,
    });
  });
  const sowingSummary = $derived(
    batchDetails?.sownAs
      ? sowingWords({
          sownAs: batchDetails.sownAs,
          sownAmount: batchDetails.sownAmount,
          packetShare: batchDetails.packetShare,
          packetSays: batchDetails.packetSays,
        })
      : "",
  );
  const seedUsedPresets = $derived.by(() => {
    if (!selectedStock) return [] as { value: number; label: string }[];
    const remaining = Number(selectedStock.remainingAmount);
    if (selectedStock.unit === "Packets") {
      const shares =
        remaining <= 1
          ? [0.25, 0.5, 1]
          : Array.from(
              new Set([
                0.5,
                1,
                ...Array.from(
                  { length: Math.min(3, Math.floor(remaining)) },
                  (_, idx) => idx + 2,
                ).filter((v) => v <= remaining),
              ]),
            );
      const list = shares.map((value) => ({
        value,
        label: `${value} ${seedUnitLabel(selectedStock.unit, value)}`,
      }));
      if (
        !selectedStock.remainingUncertain &&
        remaining > 0 &&
        !shares.includes(remaining)
      ) {
        list.push({
          value: remaining,
          label: i18n.t(i18n.m.work.linkBatch.allLeftPreset, {
            amount: formatSeedAmount(remaining, selectedStock.unit),
          }),
        });
      }
      return list;
    }

    if (!selectedStock.remainingUncertain && remaining > 0) {
      const half = Math.round((remaining / 2) * 1000) / 1000;
      const list: { value: number; label: string }[] = [];
      if (half > 0 && half < remaining) {
        list.push({
          value: half,
          label: i18n.t(i18n.m.work.linkBatch.halfLeftPreset, {
            amount: formatSeedAmount(half, selectedStock.unit),
          }),
        });
      }
      list.push({
        value: remaining,
        label: i18n.t(i18n.m.work.linkBatch.allLeftPreset, {
          amount: formatSeedAmount(remaining, selectedStock.unit),
        }),
      });
      return list;
    }

    return [];
  });

  function selectSeedStock(item: SeedStockItem) {
    selectedStockId = item.id;
    userEditedSeedUsed = false;
    leaveUnmeasured = false;
    if (!batchDetails) {
      seedUsed = "";
      return;
    }
    const sownAs = batchDetails.sownAs ?? "Counted";
    const packetCount =
      sownAs === "Packet" &&
      batchDetails.packetShare === "Whole" &&
      Number(batchDetails.sownAmount ?? 1) > 1
        ? Number(batchDetails.sownAmount)
        : 1;
    const derived = sowingUsedAmount({
      unit: item.unit,
      sownAs,
      packetShare: batchDetails.packetShare ?? "Part",
      packetCount,
      quantity: Number(batchDetails.quantity ?? 0),
      aboutSeeds: Number(batchDetails.sownAmount ?? 0),
      grams: String(batchDetails.sownAmount ?? ""),
      seedsPerPacket:
        item.seedsPerPacket != null ? Number(item.seedsPerPacket) : null,
    });
    seedUsed =
      derived != null && derived <= Number(item.remainingAmount)
        ? String(derived)
        : "";
  }
  const selectedPurchaseEntry = $derived(
    eligibleLines.find((entry) => entry.line.id === selectedLineId) ?? null,
  );
  const supplierDiffers = $derived(
    chosenKind === "PurchaseLine" &&
      selectedPurchaseEntry !== null &&
      batchSupplierId !== null &&
      batchSupplierId !== selectedPurchaseEntry.purchase.supplierId,
  );

  async function focusHeading() {
    await tick();
    stepHeading?.focus({ preventScroll: true });
  }

  async function loadWizardData() {
    problem = "";
    batchFailed = false;
    stockFailed = false;
    purchasesFailed = false;
    await attempt(
      async () => {
        loading = true;
        try {
          const [batchRes, stockRes, purchaseRes] = await Promise.all([
            api.GET("/api/batches/{id}", { params: { path: { id: batchId } } }),
            canUseSeedStock
              ? api.GET("/api/seed-stock", {
                  params: { query: { includeFinished: true } },
                })
              : Promise.resolve({
                  data: [] as SeedStockItem[],
                  response: { ok: true },
                }),
            canUsePurchaseLine
              ? api.GET("/api/purchases")
              : Promise.resolve({
                  data: [] as Schemas["PurchaseResponse"][],
                  response: { ok: true },
                }),
          ]);
          batchFailed = !batchRes.response.ok || !batchRes.data;
          stockFailed = canUseSeedStock && !stockRes.response.ok;
          purchasesFailed = canUsePurchaseLine && !purchaseRes.response.ok;
          batchSupplierId = batchRes.response.ok
            ? (batchRes.data?.supplierId ?? null)
            : null;
          batchDetails = batchRes.response.ok ? (batchRes.data ?? null) : null;
          seedStock = stockRes.response.ok ? (stockRes.data ?? []) : [];
          purchases = purchaseRes.response.ok ? (purchaseRes.data ?? []) : [];
        } finally {
          loading = false;
          void focusHeading();
        }
      },
      (message) => (problem = message),
    );
  }

  onMount(() => {
    opener =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;
    chosenKind = source === "BoughtIn" ? "PurchaseLine" : "SeedStock";
    const startStep: WizardStep = !(canUseSeedStock && canUsePurchaseLine)
      ? 2
      : 1;
    step = startStep;
    wizardHistory.start(startStep, false);
    const stop = onStepChange(() => {
      const kept = wizardHistory.readStep(startStep);
      if (kept >= startStep && kept <= 4 && kept !== step) {
        step = kept;
        problem = "";
        void focusHeading();
      }
    });
    void loadWizardData();
    return stop;
  });

  function cancelWizard() {
    wizardHistory.clear();
    onCancel();
    if (opener?.isConnected) {
      opener.focus();
    }
  }

  function step2Valid(): boolean {
    return chosenKind === "SeedStock"
      ? selectedStock !== null
      : selectedPurchaseEntry !== null;
  }

  function step3Problem(): string {
    if (chosenKind !== "SeedStock") return "";
    const trimmed = String(seedUsed ?? "").trim();
    if (!trimmed) return "";
    const parsed = Number(trimmed);
    const rounded = Math.round(parsed * 1000) / 1000;
    if (!Number.isFinite(parsed) || rounded <= 0 || rounded > 1_000_000) {
      return i18n.m.work.linkBatch.positiveAmountError;
    }
    if (selectedStock && rounded > Number(selectedStock.remainingAmount)) {
      return i18n.plural(
        i18n.m.work.linkBatch.onlyAmountLeft,
        Number(selectedStock.remainingAmount),
        {
          amount: formatSeedAmount(
            selectedStock.remainingAmount,
            selectedStock.unit,
          ),
        },
      );
    }
    return "";
  }

  function nextStep() {
    problem = "";
    if (step === 1) {
      if (chosenKind === "SeedStock" && !canUseSeedStock) {
        problem = i18n.m.work.linkBatch.onlySeedBatches;
        return;
      }
      if (chosenKind === "PurchaseLine" && !canUsePurchaseLine) {
        problem = i18n.m.work.linkBatch.onlyOwnerInvoice;
        return;
      }
      step = 2;
      wizardHistory.push(2);
      void focusHeading();
      return;
    }

    if (step === 2) {
      if (!step2Valid()) {
        problem =
          chosenKind === "SeedStock"
            ? i18n.m.work.linkBatch.chooseSeedPacketFirst
            : i18n.m.work.linkBatch.chooseInvoiceLineFirst;
        void focusHeading();
        return;
      }
      step = 3;
      wizardHistory.push(3);
      void focusHeading();
      return;
    }

    if (step === 3) {
      const issue = step3Problem();
      if (issue) {
        problem = issue;
        void focusHeading();
        return;
      }
      step = 4;
      wizardHistory.push(4);
      void focusHeading();
    }
  }

  function prevStep() {
    problem = "";
    if (step > firstStep) {
      const target = (step - 1) as WizardStep;
      const mode = wizardHistory.back(target);
      if (mode !== "history") {
        step = target;
      }
      void focusHeading();
    }
  }

  function goToStep(displayStep: number) {
    const target = (
      skipSourceChoice ? displayStep + 1 : displayStep
    ) as WizardStep;
    if (target >= firstStep && target < step) {
      problem = "";
      const mode = wizardHistory.jumpTo(target, step);
      if (mode !== "history") {
        step = target;
      }
      void focusHeading();
    }
  }

  const refusalMessage = (reason?: string | null): string => {
    const r = i18n.m.work.linkBatch.refusals;
    switch (reason) {
      case "AlreadyLinked":
        return r.AlreadyLinked;
      case "CuttingsCannotLink":
        return r.CuttingsCannotLink;
      case "SeedProvenanceCycle":
        return r.SeedProvenanceCycle;
      case "PlantMismatch":
        return r.PlantMismatch;
      case "SeedStockDiscarded":
        return r.SeedStockDiscarded;
      case "ExceedsRemainingSeed":
        return r.ExceedsRemainingSeed;
      case "UseSeedStock":
        return r.UseSeedStock;
      case "SourceKindMismatch":
      case "NotSeedBatch":
        return r.SourceKindMismatch;
      case "SupplierMismatch":
        return r.SupplierMismatch;
      default:
        return r.generic;
    }
  };

  const submitLink = () =>
    attempt(
      async () => {
        busy = true;
        problem = "";
        try {
          const trimmedUsed = String(seedUsed ?? "").trim();
          const parsedUsed =
            chosenKind === "SeedStock" && trimmedUsed
              ? Math.round(Number(trimmedUsed) * 1000) / 1000
              : null;
          const { response, error } = await api.POST(
            "/api/batches/{id}/link-source",
            {
              params: { path: { id: batchId } },
              body:
                chosenKind === "SeedStock"
                  ? {
                      seedStockId: selectedStockId,
                      seedStockUsed: leaveUnmeasured ? null : parsedUsed,
                      leaveUnmeasured: leaveUnmeasured || parsedUsed === null,
                      purchaseLineId: null,
                      fillMissingDetails,
                      replaceSupplier: false,
                    }
                  : {
                      seedStockId: null,
                      seedStockUsed: null,
                      leaveUnmeasured: false,
                      purchaseLineId: selectedLineId,
                      fillMissingDetails,
                      replaceSupplier,
                    },
            },
          );
          if (response.ok) {
            window.scrollTo?.({ top: 0, behavior: "auto" });
            onLinked(
              chosenKind === "SeedStock"
                ? i18n.t(i18n.m.work.linkBatch.linkedSeedDone, {
                    code: traceabilityCode,
                  })
                : i18n.t(i18n.m.work.linkBatch.linkedInvoiceDone, {
                    code: traceabilityCode,
                  }),
            );
            return;
          }
          const reason =
            error && typeof error === "object" && "reason" in error
              ? String((error as { reason?: string }).reason ?? "")
              : null;
          problem = refusalMessage(reason);
        } finally {
          busy = false;
        }
      },
      (message) => (problem = message),
    );
</script>

<section
  class="card stack link-wizard"
  aria-label={i18n.t(i18n.m.work.linkBatch.sectionAria, {
    code: traceabilityCode,
  })}
>
  <div class="wizard-header">
    <div>
      <h2 class="wizard-title">
        <Link2 size={18} aria-hidden="true" />
        {i18n.t(i18n.m.work.linkBatch.heading, { code: traceabilityCode })}
      </h2>
      <p class="muted">
        {i18n.t(i18n.m.work.linkBatch.intro, { plant: plantLabel })}
      </p>
    </div>
    <button
      type="button"
      class="secondary compact"
      disabled={busy}
      onclick={cancelWizard}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      {i18n.m.common.cancel}
    </button>
  </div>

  <WizardSteps
    {steps}
    current={skipSourceChoice ? step - 1 : step}
    label={i18n.m.work.linkBatch.stepsAria}
    {busy}
    onSelect={goToStep}
  />

  {#if loading}
    <p class="muted">{i18n.m.work.linkBatch.loading}</p>
  {:else if batchFailed}
    <LoadError
      message={i18n.m.work.linkBatch.batchLoadFailed}
      onRetry={() => void loadWizardData()}
    />
  {:else}
    {#key step}
      <div class="stack wizard-step">
        {#if step === 1}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            {i18n.m.work.linkBatch.step1Heading}
          </h3>
          <div class="choice-grid">
            {#if canUseSeedStock}
              <button
                type="button"
                class="choice-card"
                class:selected={chosenKind === "SeedStock"}
                aria-pressed={chosenKind === "SeedStock"}
                onclick={() => {
                  chosenKind = "SeedStock";
                  replaceSupplier = false;
                }}
              >
                <strong>{i18n.m.work.linkBatch.seedStoreTitle}</strong>
                <span class="muted">
                  {i18n.m.work.linkBatch.seedStoreDescription}
                </span>
              </button>
            {/if}
            {#if canUsePurchaseLine}
              <button
                type="button"
                class="choice-card"
                class:selected={chosenKind === "PurchaseLine"}
                aria-pressed={chosenKind === "PurchaseLine"}
                onclick={() => (chosenKind = "PurchaseLine")}
              >
                <strong>{i18n.m.work.linkBatch.invoiceLineTitle}</strong>
                <span class="muted">
                  {source === "BoughtIn"
                    ? i18n.m.work.linkBatch.invoiceLineBoughtInDescription
                    : i18n.m.work.linkBatch.invoiceLineSeedDescription}
                </span>
              </button>
            {/if}
          </div>
        {:else if step === 2}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            {chosenKind === "SeedStock"
              ? i18n.m.work.linkBatch.step2SeedHeading
              : i18n.m.work.linkBatch.step2InvoiceHeading}
          </h3>
          <label>
            {i18n.m.work.linkBatch.filterLabel}
            <input
              type="search"
              bind:value={query}
              placeholder={chosenKind === "SeedStock"
                ? i18n.m.work.linkBatch.filterSeedPlaceholder
                : i18n.m.work.linkBatch.filterInvoicePlaceholder}
            />
          </label>

          {#if chosenKind === "SeedStock"}
            {#if stockFailed}
              <LoadError
                message={i18n.m.work.linkBatch.stockLoadFailed}
                onRetry={() => void loadWizardData()}
              />
            {:else if matchingStock.length === 0}
              <p class="muted">
                {i18n.t(i18n.m.work.linkBatch.noMatchingStock, {
                  plant: plantLabel,
                })}
              </p>
            {:else}
              <div class="pick-list stack tight">
                {#each matchingStock as item (item.id)}
                  <button
                    type="button"
                    class="pick-row"
                    class:selected={selectedStockId === item.id}
                    aria-pressed={selectedStockId === item.id}
                    onclick={() => selectSeedStock(item)}
                  >
                    <span class="pick-main">
                      <strong>{item.description}</strong>
                      <span class="muted">
                        {i18n.t(i18n.m.work.linkBatch.stockBoughtMeta, {
                          remaining: formatSeedRemaining(
                            item.remainingAmount,
                            item.unit,
                            item.remainingUncertain,
                          ),
                          bought: formatSeedAmount(
                            item.initialAmount,
                            item.unit,
                          ),
                        })}
                        {item.supplierName ? ` · ${item.supplierName}` : ""}
                        {item.sourceReference
                          ? ` · ${i18n.t(i18n.m.work.linkBatch.lotSuffix, { reference: item.sourceReference })}`
                          : ""}
                      </span>
                    </span>
                    {#if selectedStockId === item.id}
                      <Check size={16} aria-hidden="true" />
                    {/if}
                  </button>
                {/each}
              </div>
            {/if}
          {:else if purchasesFailed}
            <LoadError
              message={i18n.m.work.linkBatch.purchasesLoadFailed}
              onRetry={() => void loadWizardData()}
            />
          {:else if eligibleLines.length === 0}
            <p class="muted">{i18n.m.work.linkBatch.noMatchingLines}</p>
          {:else}
            <div class="pick-list stack tight">
              {#each eligibleLines as entry (entry.line.id)}
                <button
                  type="button"
                  class="pick-row"
                  class:selected={selectedLineId === entry.line.id}
                  aria-pressed={selectedLineId === entry.line.id}
                  onclick={() => {
                    if (selectedLineId !== entry.line.id) {
                      selectedLineId = entry.line.id;
                      replaceSupplier = false;
                    }
                  }}
                >
                  <span class="pick-main">
                    <strong>{entry.line.description}</strong>
                    <span class="muted">
                      {entry.purchase.supplierName} · {dayLabel(
                        entry.purchase.purchasedOn,
                      )}
                      {entry.purchase.reference
                        ? ` · ${entry.purchase.reference}`
                        : ""}
                      · {i18n.t(i18n.m.work.linkBatch.netCostMeta, {
                        amount: money(Number(entry.line.netCost)),
                      })}
                    </span>
                  </span>
                  {#if selectedLineId === entry.line.id}
                    <Check size={16} aria-hidden="true" />
                  {/if}
                </button>
              {/each}
            </div>
          {/if}
        {:else if step === 3}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            {chosenKind === "PurchaseLine"
              ? i18n.m.work.linkBatch.step3InvoiceHeading
              : i18n.m.work.linkBatch.step3SeedHeading}
          </h3>
          {#if chosenKind === "SeedStock" && selectedStock}
            <label>
              {i18n.t(i18n.m.work.linkBatch.seedUsedLabel, {
                unit: seedUnitLabel(selectedStock.unit, 2),
              })}
              <input
                type="text"
                inputmode="decimal"
                autocomplete="off"
                bind:value={seedUsed}
                oninput={() => {
                  userEditedSeedUsed = true;
                  leaveUnmeasured = false;
                }}
                placeholder={`${formatSeedRemaining(selectedStock.remainingAmount, selectedStock.unit, selectedStock.remainingUncertain)}`}
              />
            </label>
            {#if derivedSeedUsed !== null && !userEditedSeedUsed && !leaveUnmeasured}
              <p class="muted" style="margin: 0">
                {i18n.t(i18n.m.work.linkBatch.derivedFromSowing, {
                  summary:
                    sowingSummary ||
                    i18n.plural(
                      i18n.m.work.linkBatch.seedsCountFallback,
                      Number(batchDetails?.quantity ?? 0),
                    ),
                })}
              </p>
            {/if}
            <div class="row preset-row">
              {#each seedUsedPresets as preset (preset.value)}
                <button
                  type="button"
                  class="secondary compact"
                  onclick={() => {
                    seedUsed = String(preset.value);
                    leaveUnmeasured = false;
                    userEditedSeedUsed = true;
                  }}
                >
                  {preset.label}
                </button>
              {/each}
              <button
                type="button"
                class="secondary compact"
                aria-pressed={leaveUnmeasured}
                onclick={() => {
                  seedUsed = "";
                  leaveUnmeasured = true;
                  userEditedSeedUsed = true;
                }}
              >
                {i18n.m.work.linkBatch.notSure}
              </button>
            </div>
          {/if}

          <label class="checkbox-row">
            <input type="checkbox" bind:checked={fillMissingDetails} />
            <span>{i18n.m.work.linkBatch.fillMissingDetailsLabel}</span>
          </label>
          {#if supplierDiffers && selectedPurchaseEntry}
            <label class="checkbox-row">
              <input type="checkbox" bind:checked={replaceSupplier} />
              <span>
                {i18n.t(i18n.m.work.linkBatch.replaceSupplierLabel, {
                  supplier: selectedPurchaseEntry.purchase.supplierName,
                })}
              </span>
            </label>
          {/if}
        {:else}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            {i18n.m.work.linkBatch.step4Heading}
          </h3>
          <dl class="facts">
            <div>
              <dt>{i18n.m.work.linkBatch.batchFact}</dt>
              <dd>{traceabilityCode} ({plantLabel})</dd>
            </div>
            {#if chosenKind === "SeedStock" && selectedStock}
              <div>
                <dt>{i18n.m.work.linkBatch.seedPacketFact}</dt>
                <dd>{selectedStock.description}</dd>
              </div>
              <div>
                <dt>{i18n.m.work.linkBatch.amountUsedFact}</dt>
                <dd>
                  {String(seedUsed ?? "").trim()
                    ? formatSeedAmount(Number(seedUsed), selectedStock.unit)
                    : i18n.m.work.linkBatch.amountNotSpecified}
                </dd>
              </div>
            {:else if selectedPurchaseEntry}
              <div>
                <dt>{i18n.m.work.linkBatch.supplierInvoiceFact}</dt>
                <dd>
                  {selectedPurchaseEntry.purchase.supplierName} · {dayLabel(
                    selectedPurchaseEntry.purchase.purchasedOn,
                  )}
                  {selectedPurchaseEntry.purchase.reference
                    ? ` · ${selectedPurchaseEntry.purchase.reference}`
                    : ""}
                </dd>
              </div>
              <div>
                <dt>{i18n.m.work.linkBatch.invoiceLineFact}</dt>
                <dd>{selectedPurchaseEntry.line.description}</dd>
              </div>
            {/if}
            <div>
              <dt>{i18n.m.work.linkBatch.fillMissingFact}</dt>
              <dd>
                {fillMissingDetails
                  ? i18n.m.common.yes
                  : i18n.m.work.linkBatch.keepBatchAsIs}
              </dd>
            </div>
          </dl>
          <p class="muted">{i18n.m.work.linkBatch.historyNote}</p>
        {/if}
      </div>
    {/key}

    {#if problem}
      <p class="problem" role="alert">{problem}</p>
    {/if}

    <div class="row wizard-actions">
      {#if step > firstStep}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={prevStep}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {i18n.m.common.back}
        </button>
      {/if}
      {#if step < 4}
        <button type="button" disabled={busy} onclick={nextStep}>
          {i18n.m.common.continue}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      {:else}
        <button type="button" disabled={busy} onclick={submitLink}>
          <Link2 size={16} aria-hidden="true" />
          {busy
            ? i18n.m.work.linkBatch.linking
            : i18n.m.work.linkBatch.linkThisBatch}
        </button>
      {/if}
    </div>
  {/if}
</section>

<style>
  .link-wizard {
    border-color: color-mix(in srgb, var(--primary) 30%, var(--line));
  }

  .wizard-header {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: flex-start;
    justify-content: space-between;
  }

  .wizard-title {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    margin: 0 0 0.25rem;
    font-size: 1.1rem;
  }

  .wizard-header p {
    margin: 0;
  }

  .choice-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 0.65rem;
  }

  .choice-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.3rem;
    padding: 0.85rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    text-align: left;
  }

  /* The chosen card or row keeps its tint when hovered, rather than turning the solid blue of a chosen button. */
  .choice-card.selected,
  .pick-row.selected,
  .choice-card.selected:hover:not(:disabled),
  .pick-row.selected:hover:not(:disabled) {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 10%, var(--surface));
    color: var(--text);
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--primary) 30%, transparent);
  }

  .pick-list {
    max-height: 18rem;
    overflow-y: auto;
  }

  .pick-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    text-align: left;
  }

  .pick-main {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .preset-row {
    flex-wrap: wrap;
  }

  .checkbox-row {
    display: flex;
    flex-direction: row;
    gap: 0.6rem;
    align-items: flex-start;
  }

  .checkbox-row input {
    width: auto;
    margin-top: 0.2rem;
  }

  .wizard-actions {
    justify-content: space-between;
  }
</style>
