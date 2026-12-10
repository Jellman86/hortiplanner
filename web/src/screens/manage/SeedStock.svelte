<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import { seedStockShowing } from "../../lib/pageShowing";
  import { plantThumbUrl } from "../../lib/photo";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import GitCommitVertical from "@lucide/svelte/icons/git-commit-vertical";
  import Plus from "@lucide/svelte/icons/plus";
  import Search from "@lucide/svelte/icons/search";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import {
    parentBatchOptionLabel,
    sortParentBatchOptions,
    type ParentBatchOption,
  } from "../../lib/batchPurpose";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { originCountries } from "../../lib/countries";
  import { isoDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import {
    filterSeedStock,
    formatSeedRemaining,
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
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import type { BatchPrefill } from "../../lib/work";
  import HubNav from "../HubNav.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";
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
    onOpenPlant,
    onAsk,
  }: {
    isOwner?: boolean;
    seedStockId?: string | null;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onTrace?: (batchId: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onOpenPurchases?: () => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onOpenPlant?: (plantId: string) => void;
    onAsk?: (about: import("../../lib/assistant.svelte").AskAbout) => void;
  } = $props();

  const todayIso = isoDay(new Date());

  let items = $state<SeedStockItem[]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let locations = $state<Schemas["LocationResponse"][]>([]);
  let parentBatches = $state<ParentBatchOption[]>([]);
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
  const plantById = $derived(new Map(plants.map((p) => [p.id, p])));

  function seedRowMeta(item: SeedStockItem) {
    const active = isActiveSeedStock(item);
    const plant = item.plantId ? plantById.get(item.plantId) : undefined;
    const photoUrl =
      plant?.hasPhoto && item.plantId ? plantThumbUrl(item.plantId) : null;
    const botanical = item.botanicalName ?? plant?.botanicalName ?? null;
    const extraDescription =
      item.plantName && item.description !== item.plantName
        ? item.description
        : null;
    const unsownUnmatched =
      active && !item.plantId && Number(item.batchCount) === 0;
    const allReasons = needsCheckingReasons(item, todayIso);
    const alertReasons = unsownUnmatched
      ? allReasons.filter((reason) => reason !== "No plant linked")
      : allReasons;
    const initial = Number(item.initialAmount);
    const pct =
      initial > 0
        ? Math.max(
            0,
            Math.min(
              100,
              Math.round((Number(item.remainingAmount) / initial) * 100),
            ),
          )
        : 0;
    const showProgress = active && initial > 0 && !item.remainingUncertain;
    return {
      active,
      photoUrl,
      botanical,
      extraDescription,
      unsownUnmatched,
      alertReasons,
      pct,
      showProgress,
    };
  }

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
  let ownSavedSeed = $state(false);
  let parentBatchId = $state("");

  const sortedParentBatches = $derived(
    sortParentBatchOptions(parentBatches, plantId || null),
  );

  async function loadAll() {
    const [stockRes, plantsRes, suppliersRes, locationsRes, parentsRes] =
      await Promise.all([
        api.GET("/api/seed-stock", {
          params: { query: { includeFinished: true } },
        }),
        api.GET("/api/plants"),
        api.GET("/api/suppliers"),
        api.GET("/api/locations"),
        api
          .GET("/api/seed-stock/parent-batches")
          .catch(() => ({ data: [] as ParentBatchOption[] })),
      ]);
    items = stockRes.data ?? [];
    plants = plantsRes.data ?? [];
    suppliers = suppliersRes.data ?? [];
    locations = locationsRes.data ?? [];
    parentBatches = parentsRes.data ?? [];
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
      if (seedStockId && seedStockId !== lastLinkedSeedStockId) {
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
    ownSavedSeed = false;
    parentBatchId = "";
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
            supplierId: ownSavedSeed ? null : supplierId || null,
            locationId: locationId || null,
            unit,
            initialAmount: Number(numericText(initialAmount)),
            seedsPerPacket: seedsText ? Number(seedsText) : null,
            packetSays: optional(packetSays),
            sourceReference: optional(sourceReference),
            sowBy: sowBy || null,
            originCountry: (
              originCountry.trim() || (ownSavedSeed ? "GB" : "")
            ).toUpperCase(),
            supplierDocumentRef: null,
            notes: optional(notes),
            cost: parsedCost,
            ownSavedSeed,
            parentBatchId: ownSavedSeed ? parentBatchId || null : null,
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
  const storage = $derived(
    locations.find((location) => location.id === locationFilter),
  );
  describePage(() => ({
    page: "Seed store",
    showing: seedStockShowing({
      filter,
      location: storage?.path ?? storage?.name ?? "",
      query,
    }),
  }));
</script>

<main class="page-wide">
  {#if mode === "detail" && detail}
    <SeedStockDetail
      {detail}
      {isOwner}
      {plants}
      {suppliers}
      {locations}
      {parentBatches}
      {onOpenLifecycle}
      {onOpenPlant}
      {onAsk}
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
                  placeholder="Tomato Moneymaker, 250 seeds"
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
              <label class="tick">
                <input
                  type="checkbox"
                  bind:checked={ownSavedSeed}
                  onchange={() => {
                    if (ownSavedSeed) {
                      supplierId = "";
                      if (!originCountry.trim()) originCountry = "GB";
                      if (!numericText(costAmount)) costNothing = true;
                    } else {
                      parentBatchId = "";
                    }
                  }}
                />
                Saved from our own plants
              </label>
              {#if ownSavedSeed}
                <p class="muted">
                  No received supplier UK Plant Passport is needed for seed
                  saved from your own plants. If you grow plants from it to
                  sell, follow the usual crop health checks and issue your own
                  UK Plant Passport with country of origin GB.
                </p>
                <label>
                  Parent batch it was saved from (optional)
                  <select bind:value={parentBatchId}>
                    <option value="">Not linked to a specific batch</option>
                    {#each sortedParentBatches as batch (batch.id)}
                      <option value={batch.id}
                        >{parentBatchOptionLabel(batch)}</option
                      >
                    {/each}
                  </select>
                </label>
              {/if}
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
                All of these are optional. Add what's on the packet, or skip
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
                {#if !ownSavedSeed}
                  <label>
                    Supplier (optional)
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
      <div class="search-field">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search seed stock"
          bind:value={query}
          placeholder="Search plant, variety, supplier or lot"
        />
      </div>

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
          use:tooltip={helpCopy.seedStock.needsChecking}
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
      {#snippet seedTitle(item: SeedStockItem)}
        <button
          type="button"
          class="seed-row-title"
          onclick={() =>
            onOpenLifecycle
              ? onOpenLifecycle({ kind: "seed-stock", id: item.id })
              : openDetail(item.id)}
          use:tooltip={onOpenLifecycle
            ? helpCopy.seedStock.openLifecycle
            : helpCopy.seedStock.openDetails}
        >
          {item.plantName ?? item.description}
        </button>
      {/snippet}

      {#snippet seedSubtitle(
        botanical: string | null,
        extraDescription: string | null,
      )}
        {#if botanical || extraDescription}
          <p class="muted stock-desc">
            {#if botanical}<em>{botanical}</em
              >{/if}{#if botanical && extraDescription}
              ·
            {/if}{#if extraDescription}{extraDescription}{/if}
          </p>
        {/if}
      {/snippet}

      {#snippet seedProgress(showProgress: boolean, pct: number)}
        {#if showProgress}
          <div class="stock-progress" aria-hidden="true">
            <div
              class="stock-progress-fill"
              class:low={pct <= 25}
              style={`width: ${pct}%`}
            ></div>
          </div>
        {/if}
      {/snippet}

      {#snippet seedPills(
        item: SeedStockItem,
        row: ReturnType<typeof seedRowMeta>,
      )}
        {#if item.ownSavedSeed || item.hasValidPassport || row.unsownUnmatched || row.alertReasons.length > 0}
          <div class="stock-pills">
            {#if item.ownSavedSeed}
              <span class="passport-pill">Own-saved seed</span>
            {/if}
            {#if item.hasValidPassport}
              <span class="passport-pill">Passport held</span>
            {/if}
            {#if row.unsownUnmatched}
              <span class="calm-pill">Not matched to a plant yet</span>
            {/if}
            {#each row.alertReasons as reason (reason)}
              <span class="check-pill">{reason}</span>
            {/each}
          </div>
        {/if}
      {/snippet}

      {#snippet seedActions(
        item: SeedStockItem,
        active: boolean,
        btnClass: string,
      )}
        {#if active}
          <button
            type="button"
            class={`inline-btn ${btnClass}`}
            onclick={() => onStartBatch(seedStockPrefill(item))}
            use:tooltip={helpCopy.seedStock.sowFromThis}
          >
            <Sprout size={16} aria-hidden="true" />
            Sow from this
          </button>
        {/if}
        {#if onOpenLifecycle}
          <button
            type="button"
            class={`secondary inline-btn ${btnClass}`}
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
            class={`secondary inline-btn ${btnClass}`}
            onclick={() => onOpenPlant(item.plantId!)}
            use:tooltip={helpCopy.seedStock.plantInfo}
          >
            <Flower2 size={16} aria-hidden="true" />
            Plant info
          </button>
        {/if}
        <button
          type="button"
          class={`secondary inline-btn ${btnClass}`}
          onclick={() => openDetail(item.id)}
          use:tooltip={helpCopy.seedStock.openDetails}
        >
          Open details
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      {/snippet}

      <div class="wide-only">
        <div class="card table-wrap seed-table-wrap">
          <table class="data-table seed-table">
            <caption class="visually-hidden">Seed stock</caption>
            <thead>
              <tr>
                <th scope="col" class="col-seed">Seed &amp; plant</th>
                <th scope="col" class="col-balance">Stock &amp; balance</th>
                <th scope="col" class="col-origin">Supplier &amp; place</th>
                <th scope="col" class="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {#each visible as item (item.id)}
                {@const row = seedRowMeta(item)}
                <tr>
                  <td>
                    <div class="seed-identity">
                      <PlantThumb url={row.photoUrl} />
                      <div class="seed-identity-body">
                        {@render seedTitle(item)}
                        {@render seedSubtitle(
                          row.botanical,
                          row.extraDescription,
                        )}
                        {@render seedPills(item, row)}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="seed-balance-cell">
                      <span
                        class="status-pill"
                        class:active={row.active}
                        class:finished={!row.active}
                      >
                        {seedStatusLabel(item.status)}
                      </span>
                      <strong class="stock-qty"
                        >{formatSeedRemaining(
                          item.remainingAmount,
                          item.unit,
                          item.remainingUncertain,
                        )}</strong
                      >
                      {@render seedProgress(row.showProgress, row.pct)}
                    </div>
                  </td>
                  <td>
                    <div class="seed-origin-cell">
                      {#if item.supplierName}
                        <span class="seed-supplier">{item.supplierName}</span>
                      {/if}
                      {#if item.locationName}
                        <span class="muted seed-place">{item.locationName}</span
                        >
                      {/if}
                      {#if item.sowBy}
                        <span class="muted seed-sowby"
                          >Sow by {sowByWords(item.sowBy)}</span
                        >
                      {/if}
                      {#if !item.supplierName && !item.locationName && !item.sowBy}
                        <span class="muted">Not recorded yet</span>
                      {/if}
                    </div>
                  </td>
                  <td>
                    <div class="seed-table-actions">
                      {@render seedActions(item, row.active, "seed-action-btn")}
                    </div>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>

      <div class="narrow-only">
        <ul class="stock-grid">
          {#each visible as item (item.id)}
            {@const row = seedRowMeta(item)}
            <li class="card stock-card">
              <div class="stock-card-head">
                <PlantThumb url={row.photoUrl} />
                <div class="stock-card-main">
                  <div class="stock-title-row">
                    {@render seedTitle(item)}
                    <span
                      class="status-pill"
                      class:active={row.active}
                      class:finished={!row.active}
                    >
                      {seedStatusLabel(item.status)}
                    </span>
                  </div>
                  {@render seedSubtitle(row.botanical, row.extraDescription)}
                </div>
              </div>
              <p class="muted stock-meta">
                <strong class="stock-qty"
                  >{formatSeedRemaining(
                    item.remainingAmount,
                    item.unit,
                    item.remainingUncertain,
                  )}</strong
                >
                {#if item.locationName}· {item.locationName}{/if}
                {#if item.supplierName}· {item.supplierName}{/if}
                {#if item.sowBy}· Sow by {sowByWords(item.sowBy)}{/if}
              </p>
              {@render seedProgress(row.showProgress, row.pct)}
              {@render seedPills(item, row)}
              <div class="stock-card-actions">
                {@render seedActions(item, row.active, "stock-card-btn")}
              </div>
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    <button class="back mobile-only" onclick={onBack}>Back</button>
  {/if}
</main>

<style>
  .seed-wizard {
    max-width: var(--page-focused);
  }

  .seed-head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
    align-items: flex-start;
    justify-content: space-between;
  }

  .seed-head > div {
    flex: 1 1 14rem;
    min-width: 0;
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
  }

  .search-field {
    flex: 1 1 16rem;
    min-width: 0;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.55rem;
    min-height: 2.75rem;
    padding: 0 0.85rem;
    border: 1px solid color-mix(in srgb, var(--border) 72%, var(--line));
    border-radius: var(--radius);
    background: var(--surface);
    transition:
      border-color 0.12s ease,
      box-shadow 0.12s ease;
  }

  .search-field :global(svg) {
    flex: none;
    color: var(--muted);
    pointer-events: none;
  }

  .search-field:focus-within {
    border-color: var(--accent);
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }

  .search-field input {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    min-height: 2.55rem;
    padding: 0.4rem 0;
    border: 0;
    background: transparent;
    box-shadow: none;
  }

  .search-field input:focus,
  .search-field input:focus-visible {
    outline: none;
  }

  .filter-pills {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    max-width: 100%;
    padding: 0.25rem;
    border: 1px solid var(--line);
    border-radius: 0.72rem;
    background: var(--track);
  }

  .filter-pills button {
    padding: 0.35rem 0.75rem;
    min-height: 2.5rem;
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
    flex: 0 1 14rem;
    min-width: min(100%, 11rem);
    max-width: 100%;
  }

  .place-filter select {
    min-height: 2.75rem;
  }

  .seed-table-wrap {
    display: block;
    padding: 0;
    gap: 0;
    overflow-x: auto;
  }

  .seed-table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }

  .seed-table .col-seed {
    width: 34%;
    min-width: 16rem;
  }

  .seed-table .col-balance {
    width: 17%;
    min-width: 8.5rem;
  }

  .seed-table .col-origin {
    width: 21%;
    min-width: 10rem;
  }

  .seed-table .col-actions {
    width: 28%;
    min-width: 14rem;
  }

  .seed-table th {
    padding: 0.65rem 0.9rem;
    vertical-align: middle;
  }

  .seed-table td {
    padding: 0.85rem 0.9rem;
    vertical-align: top;
  }

  .seed-identity {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    min-width: 0;
  }

  .seed-identity-body {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
    gap: 0.25rem;
  }

  .seed-identity :global(.plant-thumb),
  .stock-card-head :global(.plant-thumb) {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.5rem;
  }

  .seed-identity :global(.plant-thumb svg),
  .stock-card-head :global(.plant-thumb svg) {
    width: 1.25rem;
    height: 1.25rem;
  }

  .seed-row-title {
    display: inline-flex;
    align-items: baseline;
    justify-content: flex-start;
    justify-self: start;
    width: auto;
    max-width: 100%;
    min-height: 0;
    margin: -0.15rem -0.3rem;
    padding: 0.15rem 0.3rem;
    border: 1px solid transparent;
    border-radius: 0.45rem;
    background: transparent;
    box-shadow: none;
    color: var(--text);
    font-weight: 700;
    line-height: 1.3;
    text-align: left;
    overflow-wrap: anywhere;
  }

  .seed-row-title:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--primary) 28%, var(--line));
    background: color-mix(in srgb, var(--primary) 7%, var(--surface));
    color: var(--primary);
  }

  .seed-balance-cell,
  .seed-origin-cell {
    display: grid;
    justify-items: start;
    gap: 0.28rem;
    min-width: 0;
  }

  .seed-supplier {
    color: var(--text);
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .seed-place,
  .seed-sowby {
    font-size: 0.88rem;
    overflow-wrap: anywhere;
  }

  .seed-table-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
  }

  .seed-action-btn {
    width: auto;
    min-height: 2.5rem;
    padding: 0.32rem 0.68rem;
    font-size: 0.84rem;
    white-space: nowrap;
  }

  .stock-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .stock-card-head {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
    min-width: 0;
  }

  .stock-card-main {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
    gap: 0.25rem;
  }

  .stock-title-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 0.55rem;
    align-items: center;
    justify-content: space-between;
  }

  .stock-desc,
  .stock-meta {
    margin: 0;
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .stock-qty {
    color: var(--text);
    font-variant-numeric: tabular-nums;
  }

  .stock-progress {
    width: 100%;
    height: 0.35rem;
    max-width: 9rem;
    margin-top: 0.1rem;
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

  .stock-card .stock-progress {
    max-width: none;
  }

  .stock-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.15rem;
  }

  .stock-card-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.45rem;
    padding-top: 0.55rem;
    border-top: 1px solid var(--line);
  }

  .stock-card-actions > :first-child:nth-last-child(3),
  .stock-card-actions > :only-child {
    grid-column: 1 / -1;
  }

  .stock-card-btn {
    width: 100%;
    min-width: 0;
    min-height: 2.65rem;
    padding: 0.4rem 0.55rem;
    font-size: 0.85rem;
  }

  @container page (max-width: 32rem) {
    .filter-pills {
      width: 100%;
    }

    .filter-pills button {
      flex: 1 1 auto;
    }

    .place-filter {
      flex: 1 1 100%;
    }
  }

  @container page (min-width: 38rem) {
    .stock-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: stretch;
    }

    .stock-card {
      height: 100%;
    }

    .stock-card-actions {
      margin-top: auto;
    }
  }

  .status-pill,
  .passport-pill,
  .calm-pill,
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
  .calm-pill::before,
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

  .status-pill.finished,
  .calm-pill {
    color: var(--muted);
  }

  .status-pill.finished::before,
  .calm-pill::before {
    background: var(--border);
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
</style>
