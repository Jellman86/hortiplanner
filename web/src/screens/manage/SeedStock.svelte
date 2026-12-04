<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Plus from "@lucide/svelte/icons/plus";
  import Search from "@lucide/svelte/icons/search";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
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
  import { plantName, type BatchPrefill } from "../../lib/work";
  import HubNav from "../HubNav.svelte";
  import ReadLabel from "../work/ReadLabel.svelte";
  import SowByPicker from "../work/SowByPicker.svelte";
  import SeedStockDetail from "./SeedStockDetail.svelte";

  let {
    isOwner = true,
    seedStockId = null,
    onBack,
    onStartBatch,
    onTrace,
    onOpenPurchase,
  }: {
    isOwner?: boolean;
    seedStockId?: string | null;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onTrace?: (batchId: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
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
        await openDetail(seedStockId);
      }
    }, setProblem),
  );

  $effect(() => {
    if (seedStockId && detail?.item.id !== seedStockId) {
      void attempt(() => openDetail(seedStockId), setProblem);
    }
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
    problem = "";
    mode = "add";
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
    if (isOwner && read.price && !costAmount.trim()) {
      costAmount = Number(read.price).toFixed(2);
    }
  }

  const saveNew = (event: SubmitEvent) => {
    event.preventDefault();
    return attempt(async () => {
      busy = true;
      problem = "";
      try {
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
            : isOwner && isOn("Costs") && costAmount.trim()
              ? {
                  eventId: crypto.randomUUID(),
                  answer: "Amount" as const,
                  acquiredOn: todayIso,
                  amount: Number(costAmount),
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
            initialAmount: Number(initialAmount),
            seedsPerPacket: seedsPerPacket.trim()
              ? Number(seedsPerPacket)
              : null,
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
</script>

<main class="page-wide">
  {#if mode === "detail" && detail}
    <SeedStockDetail
      {detail}
      {isOwner}
      {plants}
      {suppliers}
      {locations}
      onBack={() => {
        detail = null;
        mode = "list";
      }}
      onRefresh={refreshDetail}
      {onStartBatch}
      {onTrace}
      {onOpenPurchase}
    />
  {:else if mode === "add"}
    <div class="stack">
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
      <p class="muted">
        Add seed packets, counted seeds or grams you hold in stock so anyone can
        sow straight from them.
      </p>

      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      <ReadLabel onUse={(read) => applyPacketRead(read)} />

      <form class="card stack" onsubmit={saveNew}>
        <label>
          Description (as on the packet or invoice)
          <input
            bind:value={description}
            required
            maxlength="300"
            placeholder="Tomato Moneymaker — 250 seeds"
          />
        </label>
        <label>
          Plant (optional — can be linked later)
          <select bind:value={plantId}>
            <option value="">Not linked yet</option>
            {#each plants as plant (plant.id)}
              <option value={plant.id}
                >{plantName(plant.commonName, plant.variety)}</option
              >
            {/each}
          </select>
        </label>
        <div class="field-row">
          <label>
            Unit
            <select bind:value={unit}>
              <option value="Packets">Packets</option>
              <option value="Seeds">Seeds</option>
              <option value="Grams">Grams</option>
            </select>
          </label>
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
        </div>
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
        <div class="field-row">
          <label>
            Lot or reference (optional)
            <input bind:value={sourceReference} maxlength="200" />
          </label>
          <label>
            Country of origin
            <select bind:value={originCountry}>
              {#each originCountries as country (country.code)}
                <option value={country.code}>{country.name}</option>
              {/each}
            </select>
          </label>
        </div>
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
          <textarea bind:value={notes} rows="2" maxlength="1000"></textarea>
        </label>
        <div class="row">
          <button type="submit" disabled={busy}>Save seed stock</button>
          <button
            type="button"
            class="secondary"
            onclick={() => (mode = "list")}>Cancel</button
          >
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
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .filter-pills button {
    padding: 0.45rem 0.85rem;
    min-height: 2.4rem;
    font-size: 0.9rem;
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
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-pill.active,
  .passport-pill {
    border: 1px solid color-mix(in srgb, var(--success) 45%, var(--line));
    background: color-mix(in srgb, var(--success) 12%, var(--surface));
    color: var(--text);
  }

  .status-pill.finished {
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--muted);
  }

  .check-pill {
    border: 1px solid color-mix(in srgb, var(--warning) 55%, var(--line));
    background: color-mix(in srgb, var(--warning) 14%, var(--surface));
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

  .empty-state {
    padding: 2rem 1.25rem;
    text-align: center;
    align-items: center;
  }

  .back-row {
    margin-top: 1.25rem;
  }
</style>
