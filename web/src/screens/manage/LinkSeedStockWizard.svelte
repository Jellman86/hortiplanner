<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import Link2 from "@lucide/svelte/icons/link-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { i18n } from "../../lib/i18n";
  import type { SeedStockItem } from "../../lib/seedStock";
  import { onStepChange } from "../../lib/steps";
  import { attempt, type Schemas } from "../../lib/types";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import { money } from "../../lib/work";
  import LoadError from "../LoadError.svelte";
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

  const steps = $derived([
    i18n.m.production.seedStock.linkWizard.steps.pickInvoice,
    i18n.m.production.seedStock.linkWizard.steps.pickLine,
    i18n.m.production.seedStock.linkWizard.steps.checkAndLink,
  ] as const);

  let step = $state<WizardStep>(1);
  const wizardHistory = createWizardHistory<WizardStep>({
    stepKey: "linkSeedStep",
    trailKey: "linkSeedTrail",
    initialStep: 1,
  });
  let stepHeading = $state<HTMLHeadingElement>();
  let opener: HTMLElement | null = null;
  let loading = $state(true);
  let loadFailed = $state(false);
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

  async function loadPurchases() {
    loading = true;
    loadFailed = false;
    problem = "";
    try {
      const { data, response } = await api.GET("/api/purchases");
      if (response.ok && data) {
        purchases = data;
      } else {
        purchases = [];
        loadFailed = true;
      }
    } catch {
      purchases = [];
      loadFailed = true;
    } finally {
      loading = false;
      void focusHeading();
    }
  }

  onMount(() => {
    opener =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;
    wizardHistory.start(1, false);
    const stop = onStepChange(() => {
      const kept = wizardHistory.readStep(1);
      if (kept >= 1 && kept <= 3 && kept !== step) {
        step = kept;
        problem = "";
        void focusHeading();
      }
    });
    void loadPurchases();
    return stop;
  });

  function cancelWizard() {
    wizardHistory.clear();
    onCancel();
    if (opener?.isConnected) {
      opener.focus();
    }
  }

  function nextStep() {
    problem = "";
    const w = i18n.m.production.seedStock.linkWizard;
    if (step === 1) {
      if (!selectedPurchase) {
        problem = w.chooseInvoiceError;
        void focusHeading();
        return;
      }
      if (seedLines.length === 1) {
        selectedLineId = seedLines[0].id;
      } else if (!seedLines.some((line) => line.id === selectedLineId)) {
        selectedLineId = "";
      }
      step = 2;
      wizardHistory.push(2);
      void focusHeading();
      return;
    }

    if (step === 2) {
      if (!selectedLine) {
        problem = w.chooseLineError;
        void focusHeading();
        return;
      }
      step = 3;
      wizardHistory.push(3);
      void focusHeading();
    }
  }

  function prevStep() {
    problem = "";
    if (step > 1) {
      const target = (step - 1) as WizardStep;
      const mode = wizardHistory.back(target);
      if (mode !== "history") {
        step = target;
      }
      void focusHeading();
    }
  }

  function goToStep(target: number) {
    if (target < step) {
      problem = "";
      const next = target as WizardStep;
      const mode = wizardHistory.jumpTo(next, step);
      if (mode !== "history") {
        step = next;
      }
      void focusHeading();
    }
  }

  const refusalMessage = (code?: string | null): string => {
    const r = i18n.m.production.seedStock.linkWizard.refusals;
    switch (code) {
      case "AlreadyLinked":
        return r.AlreadyLinked;
      case "SeedStockSetAside":
        return r.SeedStockSetAside;
      case "LineAlreadyUsed":
        return r.LineAlreadyUsed;
      case "LineHasDirectBatches":
        return r.LineHasDirectBatches;
      case "PurchaseLineUnavailable":
        return r.PurchaseLineUnavailable;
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
                ? i18n.m.production.seedStock.linkWizard.linkedMergedNotice
                : i18n.m.production.seedStock.linkWizard.linkedNotice,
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

<section
  class="card stack link-wizard"
  aria-label={i18n.m.production.seedStock.linkWizard.sectionLabel}
>
  <div class="wizard-header">
    <div>
      <h2 class="wizard-title">
        <Link2 size={18} aria-hidden="true" />
        {i18n.m.production.seedStock.linkWizard.title}
      </h2>
      <p class="muted">
        {i18n.t(i18n.m.production.seedStock.linkWizard.subtitle, {
          description: stockItem.description,
        })}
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
    current={step}
    label={i18n.m.production.seedStock.linkWizard.stepsLabel}
    {busy}
    onSelect={goToStep}
  />

  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}

  {#if loading}
    <p class="muted">
      {i18n.m.production.seedStock.linkWizard.loadingInvoices}
    </p>
  {:else if loadFailed}
    <LoadError
      message={i18n.m.production.seedStock.linkWizard.loadInvoicesFailed}
      onRetry={() => void loadPurchases()}
    />
  {:else}
    {#key step}
      <div class="stack wizard-step">
        {#if step === 1}
          <h3 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
            {i18n.m.production.seedStock.linkWizard.step1Heading}
          </h3>
          <label>
            {i18n.m.production.seedStock.linkWizard.filterInvoicesLabel}
            <input
              type="search"
              bind:value={query}
              placeholder={i18n.m.production.seedStock.linkWizard
                .filterInvoicesPlaceholder}
            />
          </label>
          {#if eligiblePurchases.length === 0}
            <p class="muted">
              {i18n.m.production.seedStock.linkWizard.noEligibleInvoices}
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
                      {dayLabel(purchase.purchasedOn)} · {i18n.plural(
                        i18n.m.production.seedStock.linkWizard.seedLinesCount,
                        seedCount,
                      )}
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
            {i18n.m.production.seedStock.linkWizard.step2Heading}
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
                    {line.quantity
                      ? i18n.t(
                          i18n.m.production.seedStock.linkWizard.qtyPrefix,
                          { qty: line.quantity },
                        )
                      : ""}{Number(line.vat) > 0
                      ? i18n.t(
                          i18n.m.production.seedStock.linkWizard.netPlusVat,
                          {
                            net: money(Number(line.netCost)),
                            vat: money(Number(line.vat)),
                          },
                        )
                      : i18n.t(
                          i18n.m.production.seedStock.linkWizard.netZeroVat,
                          { net: money(Number(line.netCost)) },
                        )}{line.seedStockId
                      ? i18n.m.production.seedStock.linkWizard
                          .willMergeDuplicate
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
            {i18n.m.production.seedStock.linkWizard.step3Heading}
          </h3>
          <dl class="facts">
            <div>
              <dt>{i18n.m.production.seedStock.linkWizard.factSeedPacket}</dt>
              <dd>{stockItem.description}</dd>
            </div>
            {#if selectedPurchase}
              <div>
                <dt>
                  {i18n.m.production.seedStock.linkWizard.factSupplierInvoice}
                </dt>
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
                <dt>{i18n.m.production.seedStock.linkWizard.factSeedLine}</dt>
                <dd>
                  {i18n.t(
                    i18n.m.production.seedStock.linkWizard.seedLineSummary,
                    {
                      description: selectedLine.description,
                      net: money(Number(selectedLine.netCost)),
                    },
                  )}
                </dd>
              </div>
            {/if}
          </dl>
          <label class="checkbox-row">
            <input type="checkbox" bind:checked={fillMissingDetails} />
            <span>
              {i18n.m.production.seedStock.linkWizard.fillMissingCheckbox}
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
          {i18n.m.common.back}
        </button>
      {/if}
      {#if step < 3}
        <button type="button" disabled={busy} onclick={nextStep}>
          {i18n.m.common.continue}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      {:else}
        <button type="button" disabled={busy} onclick={submitLink}>
          <Link2 size={16} aria-hidden="true" />
          {busy
            ? i18n.m.production.seedStock.linkWizard.linking
            : i18n.m.production.seedStock.linkWizard.linkToThisInvoice}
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
