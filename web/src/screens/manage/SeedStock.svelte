<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Plus from "@lucide/svelte/icons/plus";
  import Search from "@lucide/svelte/icons/search";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { originCountries } from "../../lib/countries";
  import { isoDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import {
    filterSeedStock,
    formatSeedAmount,
    isActiveSeedStock,
    needsChecking,
    needsCheckingReasons,
    seedStatusLabel,
    seedStockPrefill,
    type SeedStockDetail as SeedStockDetailModel,
    type SeedStockFilter,
    type SeedStockItem,
  } from "../../lib/seedStock";
  import { sowByWords } from "../../lib/sowBy";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import type { BatchPrefill } from "../../lib/work";
  import HubNav from "../HubNav.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import ReadLabel from "../work/ReadLabel.svelte";
  import SeedPlantPicker from "../work/SeedPlantPicker.svelte";
  import SowByPicker from "../work/SowByPicker.svelte";
  import LifecyclePathway from "./LifecyclePathway.svelte";
  import SeedStockDetail from "./SeedStockDetail.svelte";

  let {
    isOwner = true,
    seedStockId = null,
    onBack,
    onStartBatch,
    onTrace,
    onOpenPurchase,
    onOpenPurchases,
    onOpenLifecycle,
  }: {
    isOwner?: boolean;
    seedStockId?: string | null;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onTrace?: (batchId: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onOpenPurchases?: () => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
  } = $props();

  const todayIso = isoDay(new Date());

  let items = $state<SeedStockItem[]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let locations = $state<Schemas["LocationResponse"][]>([]);
  let mode = $state<"list" | "add" | "detail">("list");
  let detail = $state<SeedStockDetailModel | null>(null);
  let busy = $state(false);
  let problem = $state("");
  const setProblem = (message: string) => (problem = message);

  // Filters
  let filter = $state<SeedStockFilter>("in-stock");
  let query = $state("");
  let locationFilter = $state("");

  const inStockCount = $derived(items.filter(isActiveSeedStock).length);
  const checkingCount = $derived(
    items.filter((item) => needsChecking(item, todayIso)).length,
  );
  const finishedCount = $derived(
    items.filter((item) => !isActiveSeedStock(item)).length,
  );
  const visible = $derived(
    filterSeedStock(items, {
      filter,
      query,
      locationId: locationFilter,
      todayIso,
    }),
  );

  // Add form state
  let description = $state("");
  let plantId = $state("");
  let supplierId = $state("");
  let locationId = $state("");
  let unit = $state<Schemas["SeedStockUnit"]>("Packets");
  let initialAmount = $state("1");
  let seedsPerPacket = $state("");
  let packetSays = $state("");
  let sourceReference = $state("");
  let sowBy = $state("");
  let originCountry = $state("GB");
  let notes = $state("");
  let costAmount = $state("");
  let costNothing = $state(false);

  async function loadAll() {
    const [stockRes, plantsRes, suppliersRes, locationsRes] = await Promise.all(
      [
        api.GET("/api/seed-stock", {
          params: { query: { includeFinished: true } },
        }),
        api.GET("/api/plants"),
        api.GET("/api/suppliers"),
        api.GET("/api/locations"),
      ],
    );
    items = stockRes.data ?? [];
    plants = plantsRes.data ?? [];
    suppliers = suppliersRes.data ?? [];
    locations = locationsRes.data ?? [];
  }

  async function openDetail(id: string) {
    busy = true;
    problem = "";
    try {
      const { data } = await api.GET("/api/seed-stock/{id}", {
        params: { path: { id } },
      });
      if (data) {
        detail = data;
        mode = "detail";
      } else {
        problem = "That seed stock entry could not be found.";
      }
    } finally {
      busy = false;
    }
  }

  async function refreshDetail() {
    await loadAll();
    if (detail) {
      await openDetail(detail.item.id);
    }
  }

  onMount(() =>
    attempt(async () => {
      await loadAll();
      if (seedStockId) {
        lastLinkedSeedStockId = seedStockId;
        await openDetail(seedStockId);
      }
    }, setProblem),
  );

  let lastLinkedSeedStockId = "";
  $effect(() => {
    if (seedStockId && seedStockId !== lastLinkedSeedStockId) {
      lastLinkedSeedStockId = seedStockId;
      void attempt(() => openDetail(seedStockId), setProblem);
    }
  });

  crumbs(() => {
    if (mode === "detail" && detail) {
      return [{ label: detail.item.plantName ?? detail.item.description }];
    }
    if (mode === "add") {
      return [{ label: "Add seed stock" }];
    }
    return [];
  });

  function startAdd() {
    description = "";
    plantId = "";
    supplierId = "";
    locationId = "";
    unit = "Packets";
    initialAmount = "1";
    seedsPerPacket = "";
    packetSays = "";
    sourceReference = "";
    sowBy = "";
    originCountry = "GB";
    notes = "";
    costAmount = "";
    costNothing = false;
    addStep = 1;
    problem = "";
    mode = "add";
  }

  let addStep = $state<1 | 2 | 3>(1);
  let stepHeading = $state<HTMLHeadingElement>();
  const addSteps: readonly string[] = [
    "What seed is this?",
    "Storage and packet details",
    "Origin, sow-by and cost",
  ];
  const seedUnits: ("Packets" | "Seeds" | "Grams")[] = [
    "Packets",
    "Seeds",
    "Grams",
  ];

  function numericText(raw: string | number | null | undefined): string {
    return raw == null ? "" : String(raw).trim();
  }

  function isValidInitialAmount(
    raw: string | number | null | undefined,
  ): boolean {
    const trimmed = numericText(raw);
    if (!trimmed) return false;
    const value = Number(trimmed);
    return Number.isFinite(value) && value >= 0.001 && value <= 1_000_000;
  }

  function isValidMoney(raw: string | number | null | undefined): boolean {
    const trimmed = numericText(raw);
    if (!trimmed) return false;
    const value = Number(trimmed);
    return (
      Number.isFinite(value) &&
      value > 0 &&
      value <= 100_000_000 &&
      Math.abs(value * 100 - Math.round(value * 100)) < 1e-6
    );
  }

  const step1Ready = $derived(
    description.trim().length > 0 && isValidInitialAmount(initialAmount),
  );

  async function focusStepHeading() {
    await tick();
    stepHeading?.focus({ preventScroll: true });
  }

  function validateSeedDraft(upToStep: 1 | 2 | 3): {
    step: 1 | 2 | 3;
    message: string;
  } | null {
    if (!description.trim()) {
      return {
        step: 1,
        message: "Please enter a description for this seed stock.",
      };
    }
    if (!isValidInitialAmount(initialAmount)) {
      return {
        step: 1,
        message:
          "Please enter a starting amount of at least 0.001, up to 1,000,000.",
      };
    }
    const seedsText = numericText(seedsPerPacket);
    if (upToStep >= 2 && seedsText) {
      const count = Number(seedsText);
      if (!Number.isInteger(count) || count < 1 || count > 1_000_000) {
        return {
          step: 2,
          message:
            "Please enter a whole number of seeds per packet, or leave it blank.",
        };
      }
    }
    if (upToStep >= 3) {
      if (!/^[A-Za-z]{2}$/.test(originCountry.trim())) {
        return {
          step: 3,
          message: "Please choose a two-letter country of origin.",
        };
      }
      const costText = numericText(costAmount);
      if (isOwner && isOn("Costs") && !costNothing && costText) {
        if (!isValidMoney(costText)) {
          return {
            step: 3,
            message:
              "Please enter a cost greater than zero with up to two decimal places, or leave it blank.",
          };
        }
      }
    }
    return null;
  }

  function nextAddStep() {
    const issue = validateSeedDraft(addStep);
    if (issue) {
      addStep = issue.step;
      problem = issue.message;
      void focusStepHeading();
      return;
    }
    problem = "";
    if (addStep < 3) {
      addStep = (addStep + 1) as 1 | 2 | 3;
      void focusStepHeading();
    }
  }

  function prevAddStep() {
    problem = "";
    if (addStep > 1) {
      addStep = (addStep - 1) as 1 | 2 | 3;
      void focusStepHeading();
    }
  }

  function applyPacketRead(read: Schemas["LabelRead"]) {
    const labelName = [read.commonName, read.variety].filter(Boolean).join(" ");
    if (labelName && !description.trim()) {
      description = labelName;
    }
    if (read.plantMatches.length === 1) {
      plantId = read.plantMatches[0].id;
    }
    if (read.supplierId) {
      supplierId = read.supplierId;
    }
    if (read.seedCount) {
      seedsPerPacket = String(read.seedCount);
    }
    if (read.contentsAsPrinted) {
      packetSays = read.contentsAsPrinted.slice(0, 200);
    }
    if (read.lotOrReference) {
      sourceReference = read.lotOrReference;
    }
    if (read.sowBy) {
      sowBy = read.sowBy;
    }
    if (isOwner && read.price && !numericText(costAmount)) {
      costAmount = Number(read.price).toFixed(2);
    }
  }

  const saveDraft = () => {
    const issue = validateSeedDraft(3);
    if (issue) {
      addStep = issue.step;
      problem = issue.message;
      void focusStepHeading();
      return;
    }

    return attempt(async () => {
      busy = true;
      problem = "";
      try {
        const costText = numericText(costAmount);
        const seedsText = numericText(seedsPerPacket);
        const parsedCost =
          isOwner && isOn("Costs") && costNothing
            ? {
                eventId: crypto.randomUUID(),
                answer: "Free" as const,
                acquiredOn: todayIso,
                amount: null,
                vatBand: null,
                includesVat: null,
                note: null,
              }
            : isOwner && isOn("Costs") && costText
              ? {
                  eventId: crypto.randomUUID(),
                  answer: "Amount" as const,
                  acquiredOn: todayIso,
                  amount: Number(costText),
                  vatBand: "Zero" as const,
                  includesVat: true,
                  note: null,
                }
              : null;

        const { data, response } = await api.POST("/api/seed-stock", {
          body: {
            id: crypto.randomUUID(),
            description: description.trim(),
            plantId: plantId || null,
            supplierId: supplierId || null,
            locationId: locationId || null,
            unit,
            initialAmount: Number(numericText(initialAmount)),
            seedsPerPacket: seedsText ? Number(seedsText) : null,
            packetSays: optional(packetSays),
            sourceReference: optional(sourceReference),
            sowBy: sowBy || null,
            originCountry: originCountry.trim().toUpperCase(),
            supplierDocumentRef: null,
            notes: optional(notes),
            cost: parsedCost,
          },
        });

        if (data) {
          await loadAll();
          await openDetail(data.id);
        } else {
          problem =
            response.status === 400
              ? "Please check the description, starting amount and country code."
              : "That seed stock couldn't be saved just now. Please try again.";
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  const saveNew = (event: SubmitEvent) => {
    event.preventDefault();
    if (busy) return;
    if (addStep < 3) {
      nextAddStep();
      return;
    }
    return saveDraft();
  };
</script>

<main class="page-wide">
  {#if mode === "detail" && detail}
    <SeedStockDetail
      {detail}
      {isOwner}
      {plants}
      {suppliers}
      {locations}
      {onOpenLifecycle}
      onBack={() => {
        detail = null;
        mode = "list";
      }}
      onRefresh={refreshDetail}
      {onStartBatch}
      {onTrace}
      {onOpenPurchase}
      onPlantCreated={(plant) => {
        plants = [...plants.filter((p) => p.id !== plant.id), plant];
      }}
    />
  {:else if mode === "add"}
    <div class="stack seed-wizard">
      <div>
        <button
          type="button"
          class="secondary inline-btn"
          onclick={() => (mode = "list")}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to seed stock
        </button>
      </div>
      <h1>Add seed stock</h1>
      <WizardSteps
        steps={addSteps}
        current={addStep}
        label="Add seed stock steps"
        {busy}
        canVisit={(target) => target < addStep}
        onSelect={(target) => {
          problem = "";
          addStep = target as 1 | 2 | 3;
          void focusStepHeading();
        }}
      />

      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      <form class="form-card stack" onsubmit={saveNew} novalidate>
        {#key addStep}
          <div class="stack wizard-step">
            <h2 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
              {addSteps[addStep - 1]}
            </h2>
            {#if addStep === 1}
              <ReadLabel onUse={(read) => applyPacketRead(read)} />
              <label>
                Description (as on the packet or invoice)
                <input
                  bind:value={description}
                  required
                  maxlength="300"
                  placeholder="Tomato Moneymaker — 250 seeds"
                />
              </label>
              <SeedPlantPicker
                bind:plantId
                {plants}
                label="Plant (optional, can be linked later)"
                disabled={busy}
                onPlantCreated={(plant) => {
                  plants = [...plants.filter((p) => p.id !== plant.id), plant];
                }}
              />
              <div class="stack tight">
                <span class="field-label">Unit</span>
                <div class="segmented" role="group" aria-label="Unit">
                  {#each seedUnits as option (option)}
                    <button
                      type="button"
                      aria-pressed={unit === option}
                      onclick={() => (unit = option)}
                    >
                      {option}
                    </button>
                  {/each}
                </div>
              </div>
              <label>
                How much?
                <input
                  type="number"
                  step="any"
                  min="0.001"
                  bind:value={initialAmount}
                  required
                />
              </label>
            {:else if addStep === 2}
              <p class="muted">
                All of these are optional — add what's on the packet or skip
                straight to the last step.
              </p>
              <div class="field-row">
                <label>
                  Stored in (optional)
                  <select bind:value={locationId}>
                    <option value="">Not set</option>
                    {#each locations as loc (loc.id)}
                      <option value={loc.id}>{loc.path ?? loc.name}</option>
                    {/each}
                  </select>
                </label>
                <label>
                  Supplier (optional)
                  <select bind:value={supplierId}>
                    <option value="">Not listed</option>
                    {#each suppliers as sup (sup.id)}
                      <option value={sup.id}>{sup.name}</option>
                    {/each}
                  </select>
                </label>
              </div>
              <div class="field-row">
                <label>
                  Seeds per packet (optional)
                  <input type="number" min="1" bind:value={seedsPerPacket} />
                </label>
                <label>
                  Packet says (optional)
                  <input
                    bind:value={packetSays}
                    maxlength="200"
                    placeholder="approx. 250 seeds"
                  />
                </label>
              </div>
              <label>
                Lot or reference (optional)
                <input bind:value={sourceReference} maxlength="200" />
              </label>
            {:else}
              <label>
                Country of origin
                <select bind:value={originCountry}>
                  {#each originCountries as country (country.code)}
                    <option value={country.code}>{country.name}</option>
                  {/each}
                </select>
              </label>
              <SowByPicker bind:value={sowBy} />
              {#if isOwner && isOn("Costs")}
                <div class="field-row">
                  <label>
                    Cost paid (£, optional)
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      bind:value={costAmount}
                      disabled={costNothing}
                    />
                  </label>
                  <label class="tick">
                    <input type="checkbox" bind:checked={costNothing} />
                    It cost nothing (own seed or gift)
                  </label>
                </div>
              {/if}
              <label>
                Notes (optional)
                <textarea bind:value={notes} rows="2" maxlength="1000"
                ></textarea>
              </label>
            {/if}
          </div>
        {/key}

        <div class="row">
          {#if addStep > 1}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={prevAddStep}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back
            </button>
          {/if}
          {#if addStep < 3}
            <button type="submit" disabled={busy}>
              Next
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            {#if step1Ready}
              <button
                type="button"
                class="secondary"
                disabled={busy}
                onclick={saveDraft}
              >
                Skip details and save
              </button>
            {/if}
          {:else}
            <button type="submit" disabled={busy}>Save seed stock</button>
          {/if}
        </div>
      </form>
    </div>
  {:else}
    <div class="seed-head">
      <div>
        <h1>Seed stock</h1>
        <HubNav page="seed-stock" />
      </div>
      <button type="button" class="inline-btn" onclick={startAdd}>
        <Plus size={18} aria-hidden="true" />
        Add seed stock
      </button>
    </div>

    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    <LifecyclePathway
      current={2}
      summary="Seed from saved invoices lands here automatically. Check the plant, storage place and sow-by date, then sow straight from stock so balance and costs stay linked."
      {onOpenPurchases}
    />

    <div class="card toolbar">
      <label class="search-field">
        <span class="visually-hidden">Search seed stock</span>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          bind:value={query}
          placeholder="Search plant, variety, supplier or lot"
        />
      </label>

      <div class="filter-pills" role="group" aria-label="Filter seed stock">
        <button
          type="button"
          class={filter === "in-stock" ? "" : "secondary"}
          aria-pressed={filter === "in-stock"}
          onclick={() => (filter = "in-stock")}
        >
          In stock ({inStockCount})
        </button>
        <button
          type="button"
          class={filter === "needs-checking" ? "" : "secondary"}
          aria-pressed={filter === "needs-checking"}
          onclick={() => (filter = "needs-checking")}
        >
          Needs checking ({checkingCount})
        </button>
        <button
          type="button"
          class={filter === "finished" ? "" : "secondary"}
          aria-pressed={filter === "finished"}
          onclick={() => (filter = "finished")}
        >
          Finished ({finishedCount})
        </button>
      </div>

      {#if locations.length > 0}
        <label class="place-filter">
          <span class="visually-hidden">Filter by storage place</span>
          <select bind:value={locationFilter}>
            <option value="">All places</option>
            {#each locations as loc (loc.id)}
              <option value={loc.id}>{loc.path ?? loc.name}</option>
            {/each}
          </select>
        </label>
      {/if}
    </div>

    {#if visible.length === 0}
      <div class="card empty-state stack tight">
        <p class="muted">
          {#if items.length === 0}
            There is no seed in stock yet. Seed lines saved on Purchases appear
            here automatically, or you can add packets by hand.
          {:else}
            No seed stock matches those filters.
          {/if}
        </p>
        {#if items.length === 0}
          <div>
            <button type="button" class="inline-btn" onclick={startAdd}>
              <Plus size={16} aria-hidden="true" />
              Add seed stock
            </button>
          </div>
        {/if}
      </div>
    {:else}
      <ul class="stock-grid">
        {#each visible as item (item.id)}
          {@const active = isActiveSeedStock(item)}
          {@const reasons = needsCheckingReasons(item, todayIso)}
          <li class="card stock-card">
            <div class="stock-card-top">
              <div class="stock-card-main">
                <div class="stock-title-row">
                  <strong>{item.plantName ?? item.description}</strong>
                  <span
                    class="status-pill"
                    class:active
                    class:finished={!active}
                  >
                    {seedStatusLabel(item.status)}
                  </span>
                </div>
                {#if item.plantName && item.description !== item.plantName}
                  <p class="muted stock-desc">{item.description}</p>
                {/if}
                <p class="muted stock-meta">
                  <strong class="stock-qty"
                    >{formatSeedAmount(
                      item.remainingAmount,
                      item.unit,
                      item.remainingUncertain,
                    )} left</strong
                  >
                  {#if item.locationName}· {item.locationName}{/if}
                  {#if item.supplierName}· {item.supplierName}{/if}
                  {#if item.sowBy}· Sow by {sowByWords(item.sowBy)}{/if}
                </p>
                {#if active && Number(item.initialAmount) > 0 && !item.remainingUncertain}
                  {@const pct = Math.max(
                    0,
                    Math.min(
                      100,
                      Math.round(
                        (Number(item.remainingAmount) /
                          Number(item.initialAmount)) *
                          100,
                      ),
                    ),
                  )}
                  <div class="stock-progress" aria-hidden="true">
                    <div
                      class="stock-progress-fill"
                      class:low={pct <= 25}
                      style={`width: ${pct}%`}
                    ></div>
                  </div>
                {/if}
                {#if reasons.length > 0 || item.hasValidPassport}
                  <div class="stock-pills">
                    {#if item.hasValidPassport}
                      <span class="passport-pill">Passport held</span>
                    {/if}
                    {#each reasons as reason (reason)}
                      <span class="check-pill">{reason}</span>
                    {/each}
                  </div>
                {/if}
              </div>
              <div class="stock-card-actions">
                {#if active}
                  <button
                    type="button"
                    class="inline-btn"
                    onclick={() => onStartBatch(seedStockPrefill(item))}
                  >
                    <Sprout size={16} aria-hidden="true" />
                    Sow from this
                  </button>
                {/if}
                <button
                  type="button"
                  class="secondary inline-btn"
                  onclick={() => openDetail(item.id)}
                >
                  Open details
                </button>
              </div>
            </div>
          </li>
        {/each}
      </ul>
    {/if}

    <div class="back-row">
      <button type="button" class="secondary inline-btn" onclick={onBack}>
        Back
      </button>
    </div>
  {/if}
</main>

<style>
  .seed-wizard {
    max-width: var(--page-focused);
  }

  .seed-head {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 1rem;
  }

  .inline-btn,
  .filter-pills button,
  .row button {
    width: auto;
  }

  .toolbar {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    margin-bottom: 1rem;
  }

  .search-field {
    flex: 1 1 15rem;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;
    padding: 0 0.75rem;
    border: 1px solid color-mix(in srgb, var(--border) 68%, var(--line));
    border-radius: var(--radius);
    background: var(--surface);
  }

  .search-field :global(svg) {
    flex: none;
    color: var(--muted);
  }

  .search-field:focus-within {
    border-color: var(--accent);
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }

  .search-field input {
    border: 0;
    background: transparent;
    padding: 0.55rem 0;
    min-height: 2.5rem;
  }

  .search-field input:focus,
  .search-field input:focus-visible {
    outline: none;
  }

  .filter-pills {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    padding: 0.25rem;
    border: 1px solid var(--line);
    border-radius: 0.72rem;
    background: var(--track);
  }

  .filter-pills button {
    padding: 0.35rem 0.75rem;
    min-height: 2.25rem;
    border: 1px solid transparent;
    border-radius: 0.5rem;
    background: transparent;
    box-shadow: none;
    color: var(--muted);
    font-size: 0.88rem;
    font-weight: 600;
  }

  .filter-pills button:hover:not(:disabled) {
    border-color: transparent;
    background: color-mix(in srgb, var(--surface) 60%, transparent);
    color: var(--text);
  }

  .filter-pills button[aria-pressed="true"],
  .filter-pills button[aria-pressed="true"]:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--primary) 26%, var(--line));
    background: var(--surface);
    box-shadow: 0 1px 3px rgb(24 38 28 / 12%);
    color: var(--text);
    font-weight: 700;
  }

  .place-filter {
    min-width: 11rem;
  }

  .stock-grid {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .stock-card-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
    align-items: center;
    justify-content: space-between;
  }

  .stock-card-main {
    flex: 1 1 18rem;
    min-width: 0;
    display: grid;
    gap: 0.25rem;
  }

  .stock-title-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .stock-desc,
  .stock-meta {
    margin: 0;
    font-size: 0.92rem;
  }

  .stock-qty {
    color: var(--text);
    font-variant-numeric: tabular-nums;
  }

  .stock-progress {
    height: 0.35rem;
    max-width: 14rem;
    margin-top: 0.2rem;
    overflow: hidden;
    border-radius: 999px;
    background: var(--line);
  }

  .stock-progress-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--primary);
    transition: width 0.2s ease;
  }

  .stock-progress-fill.low {
    background: var(--warning);
  }

  .stock-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.2rem;
  }

  .stock-card-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .status-pill,
  .passport-pill,
  .check-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    padding: 0.16rem 0.58rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-pill::before,
  .passport-pill::before,
  .check-pill::before {
    content: "";
    width: 0.42rem;
    height: 0.42rem;
    border-radius: 999px;
    flex: none;
  }

  .status-pill.active,
  .passport-pill {
    border-color: color-mix(in srgb, var(--success) 32%, var(--line));
    background: color-mix(in srgb, var(--success) 8%, var(--surface));
  }

  .status-pill.active::before,
  .passport-pill::before {
    background: var(--success);
  }

  .status-pill.finished {
    color: var(--muted);
  }

  .status-pill.finished::before {
    background: var(--muted);
  }

  .check-pill {
    border-color: color-mix(in srgb, var(--warning) 36%, var(--line));
    background: color-mix(in srgb, var(--warning) 9%, var(--surface));
  }

  .check-pill::before {
    background: var(--warning);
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

  .empty-state {
    padding: 2rem 1.25rem;
    text-align: center;
    align-items: center;
  }

  .back-row {
    margin-top: 1.25rem;
  }
</style>
