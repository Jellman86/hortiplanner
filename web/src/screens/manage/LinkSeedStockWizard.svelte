<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import Link2 from "@lucide/svelte/icons/link-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import type { SeedStockItem } from "../../lib/seedStock";
  import { attempt, type Schemas } from "../../lib/types";
  import { money } from "../../lib/work";
  import WizardSteps from "../WizardSteps.svelte";

  type WizardStep = 1 | 2 | 3;

  let {
    stockItem,
    onLinked,
    onCancel,
  }: {
    stockItem: SeedStockItem;
    onLinked: (message: string) => void;
    onCancel: () => void;
  } = $props();

  const steps = ["Pick purchase", "Pick seed line", "Check and link"] as const;

  let step = $state<WizardStep>(1);
  let stepHeading = $state<HTMLHeadingElement>();
  let opener: HTMLElement | null = null;
  let loading = $state(true);
  let busy = $state(false);
  let problem = $state("");

  let purchases = $state<Schemas["PurchaseResponse"][]>([]);
  let query = $state("");
  let selectedPurchaseId = $state("");
  let selectedLineId = $state("");
  let fillMissingDetails = $state(true);

  const eligiblePurchases = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return purchases
      .filter((purchase) => !purchase.voided)
      .filter((purchase) => purchase.lines.some((line) => line.kind === "Seed"))
      .filter((purchase) => {
        if (!q) return true;
        return [
          purchase.supplierName,
          purchase.reference ?? "",
          ...purchase.lines.map((line) => line.description),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      });
  });

  const selectedPurchase = $derived(
    purchases.find((purchase) => purchase.id === selectedPurchaseId) ?? null,
  );
  const seedLines = $derived(
    selectedPurchase?.lines.filter((line) => line.kind === "Seed") ?? [],
  );
  const selectedLine = $derived(
    seedLines.find((line) => line.id === selectedLineId) ?? null,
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
    return attempt(
      async () => {
        loading = true;
        try {
          const { data } = await api.GET("/api/purchases");
          purchases = data ?? [];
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

  function nextStep() {
    problem = "";
    if (step === 1) {
      if (!selectedPurchase) {
        problem = "Please choose a purchase before continuing.";
        void focusHeading();
        return;
      }
      if (seedLines.length === 1) {
        selectedLineId = seedLines[0].id;
      } else if (!seedLines.some((line) => line.id === selectedLineId)) {
        selectedLineId = "";
      }
      step = 2;
      void focusHeading();
      return;
    }

    if (step === 2) {
      if (!selectedLine) {
        problem = "Please choose the matching seed line before continuing.";
        void focusHeading();
        return;
      }
      step = 3;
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

  const refusalMessage = (code?: string | null): string => {
    switch (code) {
      case "AlreadyLinked":
        return "This seed stock entry is already linked to a purchase.";
      case "LineAlreadyUsed":
        return "That invoice line's own seed stock has already been sown or adjusted, so it can't be merged.";
      case "LineHasDirectBatches":
        return "That invoice line already has batches linked directly to it.";
      case "PurchaseLineUnavailable":
        return "That purchase line is no longer active.";
      default:
        return "This seed stock couldn't be linked just now. Please try again.";
    }
  };

  const submitLink = () =>
    attempt(
      async () => {
        busy = true;
        problem = "";
        try {
          const { response, data, error } = await api.POST(
            "/api/seed-stock/{id}/link-purchase-line",
            {
              params: { path: { id: stockItem.id } },
              body: {
                purchaseLineId: selectedLineId,
                fillMissingDetails,
              },
            },
          );
          if (response.ok) {
            onLinked(
              data?.replacedPlaceholder
                ? "This seed stock is now linked to the invoice, and the unused duplicate entry was merged."
                : "This seed stock is now linked to the purchase invoice.",
            );
            return;
          }
          const code =
            error && typeof error === "object" && "problem" in error
              ? String((error as { problem?: string }).problem ?? "")
              : null;
          problem = refusalMessage(code);
        } finally {
          busy = false;
        }
      },
      (message) => (problem = message),
    );
</script>

<section class="card stack link-wizard" aria-label="Link seed stock to invoice">
  <div class="wizard-header">
    <div>
      <h2 class="wizard-title">
        <Link2 size={18} aria-hidden="true" />
        Link to a supplier invoice
      </h2>
      <p class="muted">
        {stockItem.description} · Connect this seed stock to its invoice line so it
        inherits the purchase cost, supplier and retained invoice without affecting
        trays already sown from it.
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
    label="Link seed stock steps"
    {busy}
    onSelect={goToStep}
  />

  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}

  {#if loading}
    <p class="muted">Loading purchases…</p>
  {:else}
    {#key step}
      <div class="stack wizard-step">
        {#if step === 1}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            Choose the supplier purchase
          </h3>
          <label>
            Filter purchases
            <input
              type="search"
              bind:value={query}
              placeholder="Search by supplier, reference or seed name"
            />
          </label>
          {#if eligiblePurchases.length === 0}
            <p class="muted">
              No purchases with seed lines were found. Record the supplier
              invoice under Purchases first.
            </p>
          {:else}
            <div class="pick-list stack tight">
              {#each eligiblePurchases as purchase (purchase.id)}
                {@const seedCount = purchase.lines.filter(
                  (line) => line.kind === "Seed",
                ).length}
                <button
                  type="button"
                  class="pick-row"
                  class:selected={selectedPurchaseId === purchase.id}
                  aria-pressed={selectedPurchaseId === purchase.id}
                  onclick={() => (selectedPurchaseId = purchase.id)}
                >
                  <span class="pick-main">
                    <strong>
                      {purchase.supplierName}
                      {purchase.reference ? ` · ${purchase.reference}` : ""}
                    </strong>
                    <span class="muted">
                      {dayLabel(purchase.purchasedOn)} · {seedCount} seed
                      {seedCount === 1 ? "line" : "lines"}
                    </span>
                  </span>
                  {#if selectedPurchaseId === purchase.id}
                    <Check size={16} aria-hidden="true" />
                  {/if}
                </button>
              {/each}
            </div>
          {/if}
        {:else if step === 2}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            Choose the matching seed line
          </h3>
          <div class="pick-list stack tight">
            {#each seedLines as line (line.id)}
              <button
                type="button"
                class="pick-row"
                class:selected={selectedLineId === line.id}
                aria-pressed={selectedLineId === line.id}
                onclick={() => (selectedLineId = line.id)}
              >
                <span class="pick-main">
                  <strong>{line.description}</strong>
                  <span class="muted">
                    {line.quantity ? `Qty ${line.quantity} · ` : ""}
                    {money(Number(line.netCost))} net
                    {Number(line.vat) > 0
                      ? ` + ${money(Number(line.vat))} VAT`
                      : " (0% VAT)"}
                    {line.seedStockId
                      ? " · Will merge unused duplicate stock if untouched"
                      : ""}
                  </span>
                </span>
                {#if selectedLineId === line.id}
                  <Check size={16} aria-hidden="true" />
                {/if}
              </button>
            {/each}
          </div>
        {:else}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            Check before linking
          </h3>
          <dl class="facts">
            <div>
              <dt>Seed stock</dt>
              <dd>{stockItem.description}</dd>
            </div>
            {#if selectedPurchase}
              <div>
                <dt>Purchase</dt>
                <dd>
                  {selectedPurchase.supplierName} · {dayLabel(
                    selectedPurchase.purchasedOn,
                  )}
                  {selectedPurchase.reference
                    ? ` · ${selectedPurchase.reference}`
                    : ""}
                </dd>
              </div>
            {/if}
            {#if selectedLine}
              <div>
                <dt>Seed line</dt>
                <dd>
                  {selectedLine.description} ({money(
                    Number(selectedLine.netCost),
                  )} net)
                </dd>
              </div>
            {/if}
          </dl>
          <label class="checkbox-row">
            <input type="checkbox" bind:checked={fillMissingDetails} />
            <span>
              Fill in blank supplier and invoice reference fields on this seed
              stock entry from the purchase.
            </span>
          </label>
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
      {#if step < 3}
        <button type="button" disabled={busy} onclick={nextStep}>
          Continue
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      {:else}
        <button type="button" disabled={busy} onclick={submitLink}>
          <Link2 size={16} aria-hidden="true" />
          {busy ? "Linking…" : "Link to this invoice"}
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

  /* The chosen row keeps its tint when hovered, rather than turning the solid blue of a chosen button. */
  .pick-row.selected,
  .pick-row.selected:hover:not(:disabled) {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 10%, var(--surface));
    color: var(--text);
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--primary) 30%, transparent);
  }

  .pick-main {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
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
