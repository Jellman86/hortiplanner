<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import Link2 from "@lucide/svelte/icons/link-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isOn } from "../../lib/features.svelte";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    seedUnitLabel,
    sowingUsedAmount,
    type SeedStockItem,
  } from "../../lib/seedStock";
  import { sowingWords } from "../../lib/sowing";
  import { attempt, type Schemas } from "../../lib/types";
  import { money } from "../../lib/work";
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

  const steps = [
    "Choose source",
    "Pick stock or invoice",
    "Amount and details",
    "Check and link",
  ] as const;

  let step = $state<WizardStep>(1);
  let stepHeading = $state<HTMLHeadingElement>();
  let opener: HTMLElement | null = null;
  let loading = $state(true);
  let busy = $state(false);
  let problem = $state("");

  let seedStock = $state<SeedStockItem[]>([]);
  let purchases = $state<Schemas["PurchaseResponse"][]>([]);
  let batchSupplierId = $state<string | null>(null);
  let batchDetails = $state<Schemas["BatchDetails"] | null>(null);

  let chosenKind = $state<SourceChoice>("SeedStock");
  let query = $state("");
  let selectedStockId = $state("");
  let selectedLineId = $state("");
  let seedUsed = $state("");
  let leaveUnmeasured = $state(false);
  let userEditedSeedUsed = $state(false);
  let fillMissingDetails = $state(true);
  let replaceSupplier = $state(false);

  const canUseSeedStock = $derived(source === "SeedLot");
  const canUsePurchaseLine = $derived(
    isOwner && isOn("Purchases") && source !== "Cuttings",
  );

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
        if (line.kind !== wantedKind) continue;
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
          label: `All left (${formatSeedAmount(remaining, selectedStock.unit)})`,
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
          label: `Half left (${formatSeedAmount(half, selectedStock.unit)})`,
        });
      }
      list.push({
        value: remaining,
        label: `All left (${formatSeedAmount(remaining, selectedStock.unit)})`,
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

  onMount(() => {
    opener =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;
    chosenKind = source === "BoughtIn" ? "PurchaseLine" : "SeedStock";
    return attempt(
      async () => {
        loading = true;
        try {
          const [batchRes, stockRes, purchaseRes] = await Promise.all([
            api.GET("/api/batches/{id}", { params: { path: { id: batchId } } }),
            canUseSeedStock
              ? api.GET("/api/seed-stock", {
                  params: { query: { includeFinished: true } },
                })
              : Promise.resolve({ data: [] as SeedStockItem[] }),
            canUsePurchaseLine
              ? api.GET("/api/purchases")
              : Promise.resolve({
                  data: [] as Schemas["PurchaseResponse"][],
                }),
          ]);
          batchSupplierId = batchRes.data?.supplierId ?? null;
          batchDetails = batchRes.data ?? null;
          seedStock = stockRes.data ?? [];
          purchases = purchaseRes.data ?? [];
        } finally {
          loading = false;
          void focusHeading();
        }
      },
      (message) => (problem = message),
    );
  });

  function cancelWizard() {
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
      return "Enter a positive amount used (at least 0.001), or leave it blank if you are not sure.";
    }
    if (selectedStock && rounded > Number(selectedStock.remainingAmount)) {
      return `There ${Number(selectedStock.remainingAmount) === 1 ? "is" : "are"} only ${formatSeedAmount(selectedStock.remainingAmount, selectedStock.unit)} left in that seed stock entry.`;
    }
    return "";
  }

  function nextStep() {
    problem = "";
    if (step === 1) {
      if (chosenKind === "SeedStock" && !canUseSeedStock) {
        problem = "Only seed batches can be linked to seed stock.";
        return;
      }
      if (chosenKind === "PurchaseLine" && !canUsePurchaseLine) {
        problem = "Only the owner can link directly to a purchase invoice.";
        return;
      }
      step = 2;
      void focusHeading();
      return;
    }

    if (step === 2) {
      if (!step2Valid()) {
        problem =
          chosenKind === "SeedStock"
            ? "Please choose a seed stock entry before continuing."
            : "Please choose a purchase line before continuing.";
        void focusHeading();
        return;
      }
      step = 3;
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
      void focusHeading();
    }
  }

  function prevStep() {
    problem = "";
    if (step > 1) {
      step = (step - 1) as WizardStep;
      void focusHeading();
    }
  }

  function goToStep(target: number) {
    if (target < step) {
      problem = "";
      step = target as WizardStep;
      void focusHeading();
    }
  }

  const refusalMessage = (reason?: string | null): string => {
    switch (reason) {
      case "AlreadyLinked":
        return "This batch is already linked to a source.";
      case "CuttingsCannotLink":
        return "Cuttings batches come from a mother plant and can't be linked to seed stock or a purchase.";
      case "SeedProvenanceCycle":
        return "Choose seed stock that was saved from a different batch. This stock was saved from this batch or one that grew from it.";
      case "PlantMismatch":
        return "That seed stock entry is set to a different plant than this batch.";
      case "SeedStockDiscarded":
        return "That seed stock entry was marked as discarded and can't be linked.";
      case "ExceedsRemainingSeed":
        return "That amount is more than the remaining seed recorded in stock. Enter a smaller amount or leave it blank.";
      case "UseSeedStock":
        return "That invoice line already has a seed stock entry. Please link to the seed stock instead.";
      case "SourceKindMismatch":
      case "NotSeedBatch":
        return "That source doesn't match whether this batch was sown from seed or bought in.";
      case "SupplierMismatch":
        return "This batch currently has a different supplier. Tick the box to update its supplier to match the invoice, or choose the right purchase.";
      default:
        return "This batch couldn't be linked just now. Please try again.";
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
            onLinked(
              chosenKind === "SeedStock"
                ? `Batch ${traceabilityCode} is now linked to seed stock.`
                : `Batch ${traceabilityCode} is now linked to the purchase invoice.`,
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
  aria-label={`Link source for batch ${traceabilityCode}`}
>
  <div class="wizard-header">
    <div>
      <h2 class="wizard-title">
        <Link2 size={18} aria-hidden="true" />
        Link batch {traceabilityCode}
      </h2>
      <p class="muted">
        {plantLabel} · Connect this batch to its seed stock or supplier invoice so
        costs and passport records stay together.
      </p>
    </div>
    <button
      type="button"
      class="secondary compact"
      disabled={busy}
      onclick={cancelWizard}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Cancel
    </button>
  </div>

  <WizardSteps
    {steps}
    current={step}
    label="Link batch steps"
    {busy}
    onSelect={goToStep}
  />

  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}

  {#if loading}
    <p class="muted">Loading seed stock and purchases…</p>
  {:else}
    {#key step}
      <div class="stack wizard-step">
        {#if step === 1}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            Where did this batch come from?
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
                <strong>Seed stock</strong>
                <span class="muted">
                  Link this tray to a packet or lot already in Seed stock. Its
                  cost and remaining balance will update automatically.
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
                <strong>Purchase invoice line</strong>
                <span class="muted">
                  {source === "BoughtIn"
                    ? "Link these bought-in plants straight to their supplier invoice line."
                    : "Link directly to an older seed purchase line that isn't in Seed stock."}
                </span>
              </button>
            {/if}
          </div>
        {:else if step === 2}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            {chosenKind === "SeedStock"
              ? "Choose the seed stock entry"
              : "Choose the purchase invoice line"}
          </h3>
          <label>
            Filter
            <input
              type="search"
              bind:value={query}
              placeholder={chosenKind === "SeedStock"
                ? "Search by plant, supplier or lot"
                : "Search by supplier, reference or item"}
            />
          </label>

          {#if chosenKind === "SeedStock"}
            {#if matchingStock.length === 0}
              <p class="muted">
                No matching seed stock entries were found for {plantLabel}. Add
                the purchase invoice or seed stock first, then come back here.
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
                        {formatSeedRemaining(
                          item.remainingAmount,
                          item.unit,
                          item.remainingUncertain,
                        )} · {formatSeedAmount(item.initialAmount, item.unit)} bought
                        {item.supplierName ? ` · ${item.supplierName}` : ""}
                        {item.sourceReference
                          ? ` · Lot ${item.sourceReference}`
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
          {:else if eligibleLines.length === 0}
            <p class="muted">
              No matching purchase invoice lines were found. Make sure the
              purchase has been recorded with the right item type.
            </p>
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
                      · {money(Number(entry.line.netCost))} net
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
            Confirm amount and details
          </h3>
          {#if chosenKind === "SeedStock" && selectedStock}
            <label>
              How much seed was used for this batch? (optional, in {seedUnitLabel(
                selectedStock.unit,
                2,
              )})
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
                Worked out from how this batch was sown ({sowingSummary ||
                  `${batchDetails?.quantity ?? 0} seeds`}). Change it if needed.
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
                Not sure
              </button>
            </div>
          {/if}

          <label class="checkbox-row">
            <input type="checkbox" bind:checked={fillMissingDetails} />
            <span>
              Fill in any blank supplier, lot/reference or sow-by details on
              this batch from the linked source.
            </span>
          </label>
          {#if supplierDiffers && selectedPurchaseEntry}
            <label class="checkbox-row">
              <input type="checkbox" bind:checked={replaceSupplier} />
              <span>
                Replace this batch's current supplier with {selectedPurchaseEntry
                  .purchase.supplierName} to match this invoice.
              </span>
            </label>
          {/if}
        {:else}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            Check before linking
          </h3>
          <dl class="facts">
            <div>
              <dt>Batch</dt>
              <dd>{traceabilityCode} ({plantLabel})</dd>
            </div>
            {#if chosenKind === "SeedStock" && selectedStock}
              <div>
                <dt>Seed stock</dt>
                <dd>{selectedStock.description}</dd>
              </div>
              <div>
                <dt>Amount used</dt>
                <dd>
                  {String(seedUsed ?? "").trim()
                    ? formatSeedAmount(Number(seedUsed), selectedStock.unit)
                    : "Not specified (balance unchanged)"}
                </dd>
              </div>
            {:else if selectedPurchaseEntry}
              <div>
                <dt>Purchase</dt>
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
                <dt>Invoice line</dt>
                <dd>{selectedPurchaseEntry.line.description}</dd>
              </div>
            {/if}
            <div>
              <dt>Fill missing details</dt>
              <dd>{fillMissingDetails ? "Yes" : "No, keep batch as it is"}</dd>
            </div>
          </dl>
          <p class="muted">
            This link is recorded in the batch's correction history so your
            trace and plant passport audit trail stays complete.
          </p>
        {/if}
      </div>
    {/key}

    <div class="row wizard-actions">
      {#if step > 1}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={prevStep}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
      {/if}
      {#if step < 4}
        <button type="button" disabled={busy} onclick={nextStep}>
          Continue
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      {:else}
        <button type="button" disabled={busy} onclick={submitLink}>
          <Link2 size={16} aria-hidden="true" />
          {busy ? "Linking…" : "Link this batch"}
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
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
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
