<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import { seedStockShowing } from "../../lib/pageShowing";
  import { seedPlaces, withEverythingInside } from "../../lib/places";
  import {
    groupChoices,
    readSeedPreference,
    saveSeedPreference,
    type SeedGrouping,
  } from "../../lib/seedDisplay";
  import { productionLayouts } from "../../lib/productionLayout";
  import { uploadPacket, type PendingPhoto } from "../../lib/packetPhoto";
  import SeedRows from "./SeedRows.svelte";
  import SeedPutAway from "./SeedPutAway.svelte";
  import HelpTip from "../HelpTip.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Plus from "@lucide/svelte/icons/plus";
  import Search from "@lucide/svelte/icons/search";
  import { onMount, tick, untrack } from "svelte";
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
    isActiveSeedStock,
    needsChecking,
    type SeedStockDetail as SeedStockDetailModel,
    type SeedStockFilter,
    type SeedStockItem,
  } from "../../lib/seedStock";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import type { BatchPrefill } from "../../lib/work";
  import { getHubNav } from "../../lib/hubNav";
  import Package from "@lucide/svelte/icons/package";
  import HubNav from "../HubNav.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import ReadLabel from "../work/ReadLabel.svelte";
  import SeedPlantPicker from "../work/SeedPlantPicker.svelte";
  import SowByPicker from "../work/SowByPicker.svelte";
  import SeedStockDetail from "./SeedStockDetail.svelte";

  let {
    isOwner = true,
    seedStockId = null,
    initialPlaceId = null,
    onBack,
    onStartBatch,
    onTrace,
    onOpenPurchase,
    onOpenLifecycle,
    onOpenPlant,
    onAsk,
  }: {
    isOwner?: boolean;
    initialPlaceId?: string | null;
    seedStockId?: string | null;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onTrace?: (batchId: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onOpenPlant?: (plantId: string) => void;
    onAsk?: (about: import("../../lib/assistant.svelte").AskAbout) => void;
  } = $props();

  const nav = getHubNav();
  let uncounted = $state(0);
  onMount(() => {
    if (isOwner && nav && !nav.atBench) {
      // An optional reminder must never slow down or interrupt sowing.
      void api
        .GET("/api/consumables")
        .then(({ data }) => {
          uncounted = data?.filter((c) => c.needsCount).length ?? 0;
        })
        .catch(() => {});
    }
  });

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
  let locationFilter = $state(untrack(() => initialPlaceId ?? ""));
  const within = $derived(
    locationFilter
      ? withEverythingInside(locationFilter, locations)
      : undefined,
  );
  let cards = $state(readSeedPreference("layout") === "cards");
  const savedGroup = readSeedPreference("group");
  let preference = $state<SeedGrouping | undefined>(
    groupChoices.find((g) => g === savedGroup),
  );
  const by = $derived(
    preference ??
      (locations.some((p) => p.kind === "SeedBox") ? "Box" : "Type of plant"),
  );
  let selected = $state<string[]>([]);
  let moving = $state<SeedStockItem[]>([]);
  let notice = $state("");
  let initialFile = $state<File | null>(null);

  async function moved(path: string) {
    const count = moving.length;
    moving = [];
    selected = [];
    notice =
      count === 1
        ? "The seed is now in " + path + "."
        : count + " entries are now in " + path + ".";
    try {
      await loadAll();
    } catch {
      problem = "The seed was put away. Reopen Seed store to see the changes.";
    }
  }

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
      within,
      todayIso,
    }),
  );
  const chosen = $derived(
    visible.filter(
      (item) => selected.includes(item.id) && isActiveSeedStock(item),
    ),
  );
  function showFilter(next: SeedStockFilter) {
    selected = [];
    filter = next;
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
  let otherCountry = $state(false);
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
    if (!stockRes.data) throw new Error();
    items = stockRes.data;
    plants = plantsRes.data ?? [];
    suppliers = suppliersRes.data ?? [];
    locations = seedPlaces(locationsRes.data ?? []);
    parentBatches = parentsRes.data ?? [];
  }

  async function openDetail(id: string, file?: File) {
    busy = true;
    problem = "";
    try {
      const { data } = await api.GET("/api/seed-stock/{id}", {
        params: { path: { id } },
      });
      if (data) {
        initialFile = file ?? null;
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

  // The create, upload and reload have separate retry points. A lost response
  // must replay the same body (including its cost event and packet identifiers).
  let savedId = $state("");
  let kept = $state<PendingPhoto | null>(null);
  let request = $state.raw<Schemas["AddSeedStockRequest"] | null>(null);
  async function finishAdd() {
    if (busy) return;
    busy = true;
    problem = "";
    try {
      if (!savedId && request) {
        const { data, response } = await api.POST("/api/seed-stock", {
          body: request,
        });
        if (!data) {
          if (response.status >= 400 && response.status < 500) request = null;
          problem =
            response.status === 400
              ? "Please check the description, starting amount and country code."
              : "That seed couldn't be saved just now. Please try again.";
          return;
        }
        savedId = data.id;
        request = null;
      }
      if (kept) {
        const refusal = await uploadPacket(savedId, kept);
        if (refusal) {
          problem = refusal;
          return;
        }
        kept = null;
      }
      await loadAll();
      await openDetail(savedId);
    } catch {
      problem = savedId
        ? kept
          ? "The photo couldn't be saved. Check the connection and retry the photo."
          : "The details couldn't be loaded. Check the connection and try again."
        : "We couldn't confirm the save. Check the connection and retry.";
    } finally {
      busy = false;
    }
  }

  function startAdd() {
    request = null;
    savedId = "";
    kept = null;
    notice = "";
    description = "";
    plantId = "";
    supplierId = "";
    locationId = locationFilter;
    unit = "Packets";
    initialAmount = "1";
    seedsPerPacket = "";
    packetSays = "";
    sourceReference = "";
    sowBy = "";
    originCountry = "GB";
    otherCountry = false;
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
          message: "Please choose or enter a two-letter country of origin.",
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

  function applyPacketRead(
    read: Schemas["LabelRead"],
    photo: Blob,
    keep: boolean,
  ) {
    kept = keep ? { blob: photo, photoId: crypto.randomUUID() } : null;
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
      sourceReference = read.lotOrReference.slice(0, 200);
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

    if (busy) return;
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

    request = {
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
    };
    return finishAdd();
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
      {initialFile}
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
  {:else if mode === "add" && (savedId || request)}
    <div class="card stack">
      <h1>{savedId ? "Your seed stock has been saved." : "Add seed stock"}</h1>
      {#if busy}<p role="status">
          {savedId && kept
            ? "The packet photo is being saved."
            : "Please wait while we check the details."}
        </p>
      {:else}
        {#if problem}<p role="alert" class="problem">{problem}</p>{/if}
        <button onclick={finishAdd}>
          {savedId
            ? kept
              ? "Retry photo"
              : "Open saved seed stock"
            : "Retry save"}
        </button>
        {#if savedId && kept}<button
            class="secondary"
            onclick={() => {
              kept = null;
              void finishAdd();
            }}
          >
            Continue without the photo
          </button>{/if}
        <button
          class="secondary"
          onclick={() => {
            mode = "list";
            problem = "";
            void attempt(loadAll, setProblem);
          }}
        >
          Back to seed stock
        </button>
      {/if}
    </div>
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
              <ReadLabel stock onUse={applyPacketRead} />
              {#if kept}
                <p role="status">
                  This photo will be saved with the seed stock.
                </p>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (kept = null)}
                >
                  Leave out the photo
                </button>
              {/if}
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
                      if (!originCountry.trim()) {
                        originCountry = "GB";
                        otherCountry = false;
                      }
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
                      <option value={batch.id}>
                        {parentBatchOptionLabel(batch)}
                      </option>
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
                <input
                  bind:value={sourceReference}
                  maxlength="200"
                  placeholder="The lot or batch number on the packet"
                  aria-describedby="seed-lot-note"
                />
              </label>
              <p class="muted seed-lot-note" id="seed-lot-note">
                The lot number printed on the packet lets you trace seed that
                didn't come with a plant passport.
              </p>
            {:else}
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
      <h1>Seed stock</h1>
      <button type="button" class="inline-btn" onclick={startAdd}>
        <Plus size={18} aria-hidden="true" />
        Add seed stock
      </button>
    </div>
    <HubNav page="seed-stock" />
    {#if uncounted && nav && isOwner}
      <div>
        <button class="link-button" onclick={() => nav.open("consumables")}>
          <Package size={16} aria-hidden="true" />
          {uncounted === 1
            ? "1 consumable needs a count"
            : `${uncounted} consumables need a count`}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    {/if}

    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    {#if notice}<p class="card done" role="status">{notice}</p>{/if}
    <div class="card toolbar">
      <div class="search-field">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search seed stock"
          bind:value={query}
          oninput={() => (selected = [])}
          placeholder="Search plant, variety, supplier or lot"
        />
      </div>

      <div class="filter-pills" role="group" aria-label="Filter seed stock">
        <button
          type="button"
          class={filter === "in-stock" ? "" : "secondary"}
          aria-pressed={filter === "in-stock"}
          onclick={() => showFilter("in-stock")}
        >
          In stock ({inStockCount})
        </button>
        <button
          type="button"
          class={filter === "needs-checking" ? "" : "secondary"}
          aria-pressed={filter === "needs-checking"}
          onclick={() => showFilter("needs-checking")}
          use:tooltip={helpCopy.seedStock.needsChecking}
        >
          Needs checking ({checkingCount})
        </button>
        <button
          type="button"
          class={filter === "finished" ? "" : "secondary"}
          aria-pressed={filter === "finished"}
          onclick={() => showFilter("finished")}
        >
          Finished ({finishedCount})
        </button>
      </div>

      {#if locations.length > 0}
        <label class="place-filter">
          <span class="visually-hidden">Filter by storage place</span>
          <select bind:value={locationFilter} onchange={() => (selected = [])}>
            <option value="">All places</option>
            {#each locations as loc (loc.id)}
              <option value={loc.id}>{loc.path ?? loc.name}</option>
            {/each}
          </select>
        </label>
      {/if}
    </div>

    <div class="options">
      <label class="grouping">
        Group by
        <select
          value={by}
          onchange={(e) => {
            preference = e.currentTarget.value as SeedGrouping;
            saveSeedPreference("group", preference);
          }}
        >
          {#each groupChoices as option (option)}<option value={option}>
              {option}
            </option>{/each}
        </select>
      </label>
      <div class="segmented" role="group" aria-label="Layout">
        {#each productionLayouts.filter((o) => o.layout !== "table") as option (option.layout)}
          <button
            type="button"
            aria-pressed={cards === (option.layout === "cards")}
            onclick={() => {
              cards = option.layout === "cards";
              saveSeedPreference("layout", option.layout);
            }}
          >
            {option.label}
          </button>
        {/each}
      </div>
      <HelpTip topic="the Seed stock list" text={helpCopy.seedStock.layout} />
    </div>
    {#if chosen.length}
      <div class="card options selection">
        <button class="inline-btn" onclick={() => (moving = chosen)}>
          Put away ({chosen.length})
        </button>
        <button class="secondary inline-btn" onclick={() => (selected = [])}>
          Clear selection
        </button>
      </div>
    {/if}
    {#if moving.length}
      <SeedPutAway
        items={moving}
        {locations}
        canManage={isOwner}
        onCancel={() => (moving = [])}
        onSaved={moved}
        onPlaces={(places) => (locations = seedPlaces(places))}
      />
    {/if}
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
      </div>
    {:else}
      <SeedRows
        items={visible}
        {locations}
        {plants}
        {by}
        {cards}
        {todayIso}
        bind:selected
        {onStartBatch}
        {onOpenPlant}
        {onOpenLifecycle}
        onDetail={(id, file) => attempt(() => openDetail(id, file), setProblem)}
        onPutAway={(item) => (moving = [item])}
      />
    {/if}

    <button class="back mobile-only" onclick={onBack}>Back</button>
  {/if}
</main>

<style>
  .seed-lot-note {
    margin: 0;
  }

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

  .seed-head > h1 {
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

  .options,
  .grouping {
    display: flex;
    align-items: center;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0.55rem;
    min-width: 0;
  }
  .selection {
    position: sticky;
    top: calc(var(--topbar-height, 4rem) + env(safe-area-inset-top));
    z-index: 2;
    padding: 0.55rem;
    justify-content: space-between;
  }
  .grouping select {
    width: auto;
    max-width: 100%;
  }
  .options .segmented {
    width: auto;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .row {
    flex-wrap: wrap;
  }
  @container page (max-width:32rem) {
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
