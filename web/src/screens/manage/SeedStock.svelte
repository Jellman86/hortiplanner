<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import { seedStockShowing } from "../../lib/pageShowing";
  import { seedPlaces, withEverythingInside } from "../../lib/places";
  import {
    groupChoices,
    readSeedPreference,
    saveSeedPreference,
    seedGroupLabel,
    type SeedGrouping,
  } from "../../lib/seedDisplay";
  import { i18n } from "../../lib/i18n";
  import { productionLayouts } from "../../lib/productionLayout";
  import { uploadPacket, type PendingPhoto } from "../../lib/packetPhoto";
  import SeedRows from "./SeedRows.svelte";
  import SeedPutAway from "./SeedPutAway.svelte";
  import HelpTip from "../HelpTip.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import {
    parentBatchOptionLabel,
    sortParentBatchOptions,
    type ParentBatchOption,
  } from "../../lib/batchPurpose";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { originCountries } from "../../lib/countries";
  import { isoDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import { homeCountry, rememberHomeCountry } from "../../lib/homeCountry";
  import {
    filterSeedStock,
    isActiveSeedStock,
    needsChecking,
    type SeedStockDetail as SeedStockDetailModel,
    type SeedStockFilter,
    type SeedStockItem,
  } from "../../lib/seedStock";
  import { helpCopy } from "../../lib/helpCopy";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { listWords } from "../../lib/familyTree";
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import type { BatchPrefill } from "../../lib/work";
  import { getHubNav } from "../../lib/hubNav";
  import Package from "@lucide/svelte/icons/package";
  import FormFooter from "../FormFooter.svelte";
  import HubNav from "../HubNav.svelte";
  import ListToolbar from "../ListToolbar.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import ReadLabel from "../work/ReadLabel.svelte";
  import SeedPlantPicker from "../work/SeedPlantPicker.svelte";
  import SowByPicker from "../work/SowByPicker.svelte";
  import SeedStockDetail from "./SeedStockDetail.svelte";

  let {
    isOwner = true,
    startNew = false,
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
    startNew?: boolean;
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
      void (async () => {
        try {
          const { data, response } = await api.GET("/api/consumables");
          if (response.ok && data) {
            uncounted = data.filter((c) => c.needsCount).length;
          }
        } catch {
          // Optional badge count; sowing works without it.
        }
      })();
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
  let addSessionSeq = 0;
  let activeAddSession = 0;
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
  let shownCount = $state(25);

  $effect(() => {
    void filter;
    void query;
    void locationFilter;
    shownCount = 25;
    selected = [];
  });

  async function moved(path: string) {
    const count = moving.length;
    moving = [];
    selected = [];
    notice = i18n.plural(i18n.m.production.seedStock.movedNotice, count, {
      path,
    });
    try {
      await loadAll();
    } catch {
      problem = i18n.m.production.seedStock.movedReloadFailed;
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
  const pagedVisible = $derived(visible.slice(0, shownCount));
  const activeFilters = $derived(
    (filter !== "in-stock" ? 1 : 0) + (locationFilter ? 1 : 0),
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
  let originCountry = $state(homeCountry());
  let otherCountry = $state(false);
  let notes = $state("");
  let costAmount = $state("");
  let costNothing = $state(false);
  let ownSavedSeed = $state(false);
  let parentBatchId = $state("");

  const sortedParentBatches = $derived(
    sortParentBatchOptions(parentBatches, plantId || null),
  );

  const loader = createLoader(() => i18n.m.production.seedStock.loadFailed);
  let lookupsFailed = $state<
    Array<"plants" | "suppliers" | "places" | "parentBatches">
  >([]);

  async function loadAll(reset = false) {
    await loader.run(
      async () => {
        const [stockRes, plantsRes, suppliersRes, locationsRes, parentsRes] =
          await Promise.all([
            api.GET("/api/seed-stock", {
              params: { query: { includeFinished: true } },
            }),
            api.GET("/api/plants"),
            api.GET("/api/suppliers"),
            api.GET("/api/locations"),
            api.GET("/api/seed-stock/parent-batches").catch(() => null),
          ]);
        items = expectLoaded(stockRes, i18n.m.production.seedStock.loadFailed);
        const failed: Array<
          "plants" | "suppliers" | "places" | "parentBatches"
        > = [];
        if (plantsRes.response.ok) {
          plants = plantsRes.data ?? [];
        } else {
          plants = [];
          failed.push("plants");
        }
        if (suppliersRes.response.ok) {
          suppliers = suppliersRes.data ?? [];
        } else {
          suppliers = [];
          failed.push("suppliers");
        }
        if (locationsRes.response.ok) {
          locations = seedPlaces(locationsRes.data ?? []);
        } else {
          locations = [];
          failed.push("places");
        }
        if (parentsRes?.response.ok) {
          parentBatches = parentsRes.data ?? [];
        } else {
          parentBatches = [];
          failed.push("parentBatches");
        }
        lookupsFailed = failed;
      },
      { reset },
    );
  }

  async function openDetail(id: string, file?: File, push = true) {
    busy = true;
    problem = "";
    try {
      const { data, response } = await api.GET("/api/seed-stock/{id}", {
        params: { path: { id } },
      });
      if (response.ok && data) {
        initialFile = file ?? null;
        detail = data;
        activeAddSession = 0;
        mode = "detail";
        if (push) {
          pushSteps({
            seedView: "detail",
            seedStep: null,
            seedTrail: null,
            seedId: id,
            seedAddSession: null,
          });
        }
      } else {
        problem =
          response.status === 404
            ? i18n.m.production.seedStock.notFound
            : i18n.m.production.newWizard.seedReloadFailed;
      }
    } finally {
      busy = false;
    }
  }

  async function refreshDetail() {
    await loadAll();
    if (detail) {
      await openDetail(detail.item.id, undefined, false);
    }
  }

  function closeToList(syncHistory = true) {
    const hasStep = syncHistory && stepOf<string>("seedView") !== null;
    detail = null;
    activeAddSession = 0;
    mode = "list";
    problem = "";
    if (hasStep) {
      addHistory.clear({
        seedView: null,
        seedId: null,
        seedAddSession: null,
      });
    }
  }

  onMount(() =>
    onStepChange(() => {
      const nextView = stepOf<"list" | "add" | "detail">("seedView");
      const nextId = stepOf<string>("seedId");
      const session = stepOf<number>("seedAddSession");

      if (nextView === "add") {
        if (activeAddSession > 0 && session === activeAddSession) {
          const target = addHistory.readStep(1);
          const changed = mode !== "add" || addStep !== target;
          mode = "add";
          addStep = target;
          problem = "";
          if (changed) {
            void focusStepHeading();
          }
        } else {
          history.back();
        }
        return;
      }

      if (nextView === "detail" && nextId) {
        if (detail?.item.id === nextId) {
          mode = "detail";
          problem = "";
        } else {
          void attempt(() => openDetail(nextId, undefined, false), setProblem);
        }
        return;
      }

      if (mode !== "list") {
        closeToList(false);
      }
    }),
  );

  onMount(async () => {
    if (startNew && !seedStockId && mode === "list") {
      startAdd(false);
    }
    await loadAll();
    if (loader.loaded && seedStockId && seedStockId !== lastLinkedSeedStockId) {
      lastLinkedSeedStockId = seedStockId;
      await attempt(
        () => openDetail(seedStockId, undefined, false),
        setProblem,
      );
    }
  });

  let lastLinkedSeedStockId = "";
  $effect(() => {
    if (seedStockId && seedStockId !== lastLinkedSeedStockId) {
      lastLinkedSeedStockId = seedStockId;
      void attempt(() => openDetail(seedStockId, undefined, false), setProblem);
    }
  });

  crumbs(() => {
    if (mode === "detail" && detail) {
      return [{ label: detail.item.plantName ?? detail.item.description }];
    }
    if (mode === "add") {
      return [{ label: i18n.m.production.seedStock.addSeedPacket }];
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
    const s = i18n.m.production.seedStock;
    try {
      if (!savedId && request) {
        const { data, response } = await api.POST("/api/seed-stock", {
          body: request,
        });
        if (!data) {
          if (response.status >= 400 && response.status < 500) request = null;
          problem = response.status === 400 ? s.saveBadRequest : s.saveFailed;
          return;
        }
        savedId = data.id;
        request = null;
        rememberHomeCountry(originCountry);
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
      await openDetail(savedId, undefined, false);
      replaceSteps({
        seedView: "detail",
        seedStep: null,
        seedTrail: null,
        seedId: savedId,
        seedAddSession: null,
      });
    } catch {
      problem = savedId
        ? kept
          ? s.photoRetryOffline
          : s.detailReloadOffline
        : s.confirmSaveOffline;
    } finally {
      busy = false;
    }
  }

  function startAdd(push = true) {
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
    originCountry = homeCountry();
    otherCountry = false;
    notes = "";
    costAmount = "";
    costNothing = false;
    ownSavedSeed = false;
    parentBatchId = "";
    addStep = 1;
    problem = "";
    activeAddSession = ++addSessionSeq;
    mode = "add";
    addHistory.start(1, push);
    void tick().then(() => stepHeading?.focus());
  }

  let addStep = $state<1 | 2 | 3>(1);
  const addHistory = createWizardHistory<1 | 2 | 3>({
    stepKey: "seedStep",
    trailKey: "seedTrail",
    initialStep: 1,
    extra: () => ({
      seedView: "add",
      seedId: null,
      seedAddSession: activeAddSession,
    }),
  });
  let stepHeading = $state<HTMLHeadingElement>();
  const addSteps = $derived<readonly string[]>([
    i18n.m.production.seedStock.addSteps.whatSeed,
    i18n.m.production.seedStock.addSteps.storageAndDetails,
    i18n.m.production.seedStock.addSteps.originSowByCost,
  ]);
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

  type DraftField = "description" | "amount" | "seeds" | "origin" | "cost";
  // The box the message is about shows it underneath and takes the cursor, until the message changes or goes.
  let draftIssue = $state<SeedDraftIssue | null>(null);
  const problemField = $derived(
    problem && draftIssue?.message === problem ? draftIssue.field : null,
  );

  interface SeedDraftIssue {
    step: 1 | 2 | 3;
    field: DraftField;
    message: string;
  }

  async function showDraftIssue(issue: SeedDraftIssue) {
    if (issue.step !== addStep) {
      replaceAddStep(issue.step);
    }
    problem = issue.message;
    draftIssue = issue;
    await tick();
    document
      .querySelector<HTMLElement>(`[data-seed-field="${issue.field}"]`)
      ?.focus();
  }

  function clearFieldProblem(field: DraftField) {
    if (problemField === field) problem = "";
  }

  function validateSeedDraft(upToStep: 1 | 2 | 3): SeedDraftIssue | null {
    const s = i18n.m.production.seedStock;
    if (!description.trim()) {
      return {
        step: 1,
        field: "description",
        message: s.validateDescription,
      };
    }
    if (!isValidInitialAmount(initialAmount)) {
      return {
        step: 1,
        field: "amount",
        message: s.validateInitialAmount,
      };
    }
    const seedsText = numericText(seedsPerPacket);
    if (upToStep >= 2 && seedsText) {
      const count = Number(seedsText);
      if (!Number.isInteger(count) || count < 1 || count > 1_000_000) {
        return {
          step: 2,
          field: "seeds",
          message: s.validateSeedsPerPacket,
        };
      }
    }
    if (upToStep >= 3) {
      if (!/^[A-Za-z]{2}$/.test(originCountry.trim())) {
        return {
          step: 3,
          field: "origin",
          message: s.validateOriginCountry,
        };
      }
      const costText = numericText(costAmount);
      if (isOwner && isOn("Costs") && !costNothing && costText) {
        if (!isValidMoney(costText)) {
          return {
            step: 3,
            field: "cost",
            message: s.validateCost,
          };
        }
      }
    }
    return null;
  }

  function replaceAddStep(next: 1 | 2 | 3) {
    addStep = next;
    addHistory.replace(next);
  }

  function jumpToAddStep(target: 1 | 2 | 3) {
    problem = "";
    const mode = addHistory.jumpTo(target, addStep);
    if (mode !== "history") {
      addStep = target;
    }
    void focusStepHeading();
  }

  function nextAddStep() {
    const issue = validateSeedDraft(addStep);
    if (issue) {
      void showDraftIssue(issue);
      return;
    }
    problem = "";
    if (addStep < 3) {
      const next = (addStep + 1) as 1 | 2 | 3;
      addStep = next;
      addHistory.push(next);
      void focusStepHeading();
    }
  }

  function prevAddStep() {
    problem = "";
    if (addStep > 1) {
      const target = (addStep - 1) as 1 | 2 | 3;
      const mode = addHistory.back(target);
      if (mode !== "history") {
        addStep = target;
      }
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
      void showDraftIssue(issue);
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
        originCountry.trim() || (ownSavedSeed ? homeCountry() : "")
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
    page: i18n.m.production.seedStock.title,
    showing: seedStockShowing({
      filter,
      location: storage?.path ?? storage?.name ?? "",
      query,
    }),
  }));
</script>

{#snippet fieldProblem(field: DraftField)}
  {#if problemField === field}
    <p class="problem" role="alert">{problem}</p>
  {/if}
{/snippet}

<main class="page-wide">
  {#if mode === "detail" && detail}
    {#if problem}
      <LoadError
        message={problem}
        onRetry={() => detail && void refreshDetail()}
      />
    {/if}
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
      onBack={() => closeToList()}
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
      <h1>
        {savedId
          ? i18n.m.production.seedStock.savedHeading
          : i18n.m.production.seedStock.addSeedPacket}
      </h1>
      {#if busy}<p role="status">
          {savedId && kept
            ? i18n.m.production.seedStock.savingPhotoStatus
            : i18n.m.production.seedStock.checkingDetailsStatus}
        </p>
      {:else}
        {#if problem}<p role="alert" class="problem">{problem}</p>{/if}
        <button onclick={finishAdd}>
          {savedId
            ? kept
              ? i18n.m.production.seedStock.retryPhoto
              : i18n.m.production.seedStock.openSavedPacket
            : i18n.m.production.seedStock.retrySave}
        </button>
        {#if savedId && kept}<button
            class="secondary"
            onclick={() => {
              kept = null;
              void finishAdd();
            }}
          >
            {i18n.m.production.seedStock.continueWithoutPhoto}
          </button>{/if}
        <button
          class="secondary"
          onclick={() => {
            closeToList();
            void attempt(loadAll, setProblem);
          }}
        >
          {i18n.m.production.seedStock.backToSeedStore}
        </button>
      {/if}
    </div>
  {:else if mode === "add"}
    <div class="stack seed-wizard">
      <div>
        <button
          type="button"
          class="secondary inline-btn detail-back"
          onclick={() => closeToList()}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {i18n.m.production.seedStock.backToSeedStore}
        </button>
      </div>
      <h1>{i18n.m.production.seedStock.addSeedPacket}</h1>
      <WizardSteps
        steps={addSteps}
        current={addStep}
        label={i18n.m.production.seedStock.addSteps.ariaLabel}
        {busy}
        canVisit={(target) => target < addStep}
        onSelect={(target) => jumpToAddStep(target as 1 | 2 | 3)}
      />

      {#if problem && !problemField}<p class="problem" role="alert">
          {problem}
        </p>{/if}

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
                  {i18n.m.production.seedStock.photoWillBeSaved}
                </p>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (kept = null)}
                >
                  {i18n.m.production.seedStock.leaveOutPhoto}
                </button>
              {/if}
              <label>
                {i18n.m.production.seedStock.descriptionPacketLabel}
                <input
                  bind:value={description}
                  data-seed-field="description"
                  aria-invalid={problemField === "description"}
                  oninput={() => clearFieldProblem("description")}
                  required
                  maxlength="300"
                  placeholder={i18n.m.production.seedStock
                    .descriptionPacketPlaceholder}
                />
              </label>
              {@render fieldProblem("description")}
              <SeedPlantPicker
                bind:plantId
                {plants}
                label={i18n.m.production.seedStock.plantPickerOptionalLabel}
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
                        originCountry = homeCountry();
                        otherCountry = false;
                      }
                      if (!numericText(costAmount)) costNothing = true;
                    } else {
                      parentBatchId = "";
                    }
                  }}
                />
                {i18n.m.production.timeline.savedFromOwnPlants}
              </label>
              {#if ownSavedSeed}
                {#if isOn("Passports")}
                  <p class="muted">
                    {i18n.m.production.seedStock.ownSavedPassportExplainer}
                  </p>
                {/if}
                <label>
                  {i18n.m.production.timeline.parentBatchLabel}
                  <select bind:value={parentBatchId}>
                    <option value="">
                      {i18n.m.production.timeline.parentBatchNone}
                    </option>
                    {#each sortedParentBatches as batch (batch.id)}
                      <option value={batch.id}>
                        {parentBatchOptionLabel(batch)}
                      </option>
                    {/each}
                  </select>
                </label>
              {/if}
              <div class="stack tight">
                <span class="field-label">
                  {i18n.m.production.timeline.unitLabel}
                </span>
                <div
                  class="segmented"
                  role="group"
                  aria-label={i18n.m.production.timeline.unitLabel}
                >
                  {#each seedUnits as option (option)}
                    <button
                      type="button"
                      aria-pressed={unit === option}
                      onclick={() => (unit = option)}
                    >
                      {i18n.m.production.timeline.units[option]}
                    </button>
                  {/each}
                </div>
              </div>
              <label>
                {i18n.m.production.seedStock.howMuchLabel}
                <input
                  type="number"
                  step="any"
                  min="0.001"
                  bind:value={initialAmount}
                  data-seed-field="amount"
                  aria-invalid={problemField === "amount"}
                  oninput={() => clearFieldProblem("amount")}
                  required
                />
              </label>
              {@render fieldProblem("amount")}
            {:else if addStep === 2}
              <p class="muted">
                {i18n.m.production.seedStock.step2OptionalHint}
              </p>
              <div class="field-row">
                <label>
                  {i18n.m.production.seedStock.storedInOptional}
                  <select bind:value={locationId}>
                    <option value="">
                      {i18n.m.production.timeline.notSet}
                    </option>
                    {#each locations as loc (loc.id)}
                      <option value={loc.id}>{loc.path ?? loc.name}</option>
                    {/each}
                  </select>
                </label>
                {#if !ownSavedSeed}
                  <label>
                    {i18n.m.production.seedStock.supplierOptional}
                    <select bind:value={supplierId}>
                      <option value="">
                        {i18n.m.production.timeline.notListed}
                      </option>
                      {#each suppliers as sup (sup.id)}
                        <option value={sup.id}>{sup.name}</option>
                      {/each}
                    </select>
                  </label>
                {/if}
              </div>
              <div class="field-row">
                <label>
                  {i18n.m.production.seedStock.seedsPerPacketOptional}
                  <input
                    type="number"
                    min="1"
                    bind:value={seedsPerPacket}
                    data-seed-field="seeds"
                    aria-invalid={problemField === "seeds"}
                    oninput={() => clearFieldProblem("seeds")}
                  />
                </label>
                <label>
                  {i18n.m.production.seedStock.packetSaysOptional}
                  <input
                    bind:value={packetSays}
                    maxlength="200"
                    placeholder={i18n.m.production.seedStock
                      .packetSaysPlaceholder}
                  />
                </label>
              </div>
              {@render fieldProblem("seeds")}
              <label>
                {i18n.m.production.seedStock.lotOptional}
                <input
                  bind:value={sourceReference}
                  maxlength="200"
                  placeholder={i18n.m.production.seedStock.lotPlaceholder}
                  aria-describedby="seed-lot-note"
                />
              </label>
              <p class="muted seed-lot-note" id="seed-lot-note">
                {i18n.m.production.seedStock.lotHelpNote}
              </p>
            {:else}
              <label>
                {i18n.m.production.timeline.countryOfOriginLabel}
                <select
                  data-seed-field={otherCountry ? undefined : "origin"}
                  aria-invalid={problemField === "origin" && !otherCountry}
                  value={otherCountry
                    ? "other"
                    : originCountries.some(
                          (country) => country.code === originCountry,
                        )
                      ? originCountry
                      : originCountry
                        ? "other"
                        : ""}
                  onchange={(event) => {
                    const chosen = event.currentTarget.value;
                    otherCountry = chosen === "other";
                    originCountry = chosen === "other" ? "" : chosen;
                    clearFieldProblem("origin");
                  }}
                >
                  {#if !originCountry && !otherCountry}
                    <option value="">
                      {i18n.m.work.startBatch.choosePlaceholder}
                    </option>
                  {/if}
                  {#each originCountries as country (country.code)}
                    <option value={country.code}>{country.name}</option>
                  {/each}
                  <option value="other">
                    {i18n.m.production.timeline.somewhereElse}
                  </option>
                </select>
              </label>
              <p class="muted">
                {i18n.m.production.seedStock.originHelpNote}
              </p>
              {#if otherCountry}
                <label>
                  {i18n.m.production.seedStock.twoLetterPassportCode}
                  <input
                    bind:value={originCountry}
                    data-seed-field="origin"
                    aria-invalid={problemField === "origin"}
                    oninput={() => clearFieldProblem("origin")}
                    maxlength="2"
                    autocapitalize="characters"
                  />
                </label>
              {/if}
              {@render fieldProblem("origin")}
              <SowByPicker bind:value={sowBy} />
              {#if isOwner && isOn("Costs")}
                <div class="field-row">
                  <label>
                    {i18n.m.production.seedStock.costPaidOptional}
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      bind:value={costAmount}
                      data-seed-field="cost"
                      aria-invalid={problemField === "cost"}
                      oninput={() => clearFieldProblem("cost")}
                      disabled={costNothing}
                    />
                  </label>
                  <label class="tick">
                    <input type="checkbox" bind:checked={costNothing} />
                    {i18n.m.production.seedStock.costNothingCheckbox}
                  </label>
                </div>
                {@render fieldProblem("cost")}
              {/if}
              <label>
                {i18n.m.production.seedStock.notesOptional}
                <textarea bind:value={notes} rows="2" maxlength="1000"
                ></textarea>
              </label>
            {/if}
          </div>
        {/key}

        {#if addStep < 3 && step1Ready}
          <div class="seed-skip-row">
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={saveDraft}
            >
              {i18n.m.production.seedStock.skipDetailsAndSave}
            </button>
          </div>
        {/if}

        <FormFooter
          backLabel={addStep > 1 ? i18n.m.common.back : ""}
          onBack={addStep > 1 ? prevAddStep : undefined}
          backDisabled={busy}
          cancelLabel={i18n.m.common.cancel}
          onCancel={() => closeToList()}
          cancelDisabled={busy}
          primaryLabel={addStep < 3
            ? i18n.m.common.next
            : i18n.m.production.seedStock.saveSeedPacket}
          primaryType="submit"
          primaryDisabled={busy}
        />
      </form>
    </div>
  {:else}
    <PageHeader
      title={i18n.m.production.seedStock.title}
      actionLabel={!loader.failed
        ? i18n.m.production.seedStock.addSeedPacket
        : ""}
      actionDisabled={!loader.loaded}
      onAction={() => startAdd()}
    />
    <HubNav page="seed-stock" />
    {#if loader.loading}
      <Loading text={i18n.m.production.seedStock.loading} />
    {:else if loader.failed}
      <LoadError message={loader.problem} onRetry={() => void loadAll(true)} />
    {:else}
      {#if loader.reloadFailed}
        <LoadError message={loader.problem} onRetry={() => void loadAll()} />
      {/if}
      {#if lookupsFailed.length > 0}
        {@const missingText = listWords(
          lookupsFailed.map((key) => i18n.m.production.seedStock.lookups[key]),
        )}
        <LoadError
          message={i18n.t(i18n.m.production.seedStock.lookups.loadFailed, {
            missing: `${missingText[0].toUpperCase()}${missingText.slice(1)}`,
          })}
          onRetry={() => void loadAll()}
        />
      {/if}
      {#if uncounted && nav && isOwner}
        <div>
          <button class="link-button" onclick={() => nav.open("consumables")}>
            <Package size={16} aria-hidden="true" />
            {i18n.plural(
              i18n.m.production.seedStock.consumablesNeedCount,
              uncounted,
            )}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      {/if}

      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      {#if notice}<p class="card done" role="status">{notice}</p>{/if}
      <ListToolbar
        bind:query
        searchLabel={i18n.m.production.seedStock.searchLabel}
        searchPlaceholder={i18n.m.production.seedStock.searchPlaceholder}
        activeFilterCount={activeFilters}
      >
        {#snippet filters()}
          <div
            class="filter-pills"
            role="group"
            aria-label={i18n.m.production.seedStock.filterGroupLabel}
          >
            <button
              type="button"
              class={filter === "in-stock" ? "" : "secondary"}
              aria-pressed={filter === "in-stock"}
              onclick={() => showFilter("in-stock")}
            >
              {i18n.t(i18n.m.production.seedStock.filterInStock, {
                count: inStockCount,
              })}
            </button>
            <button
              type="button"
              class={filter === "needs-checking" ? "" : "secondary"}
              aria-pressed={filter === "needs-checking"}
              onclick={() => showFilter("needs-checking")}
            >
              {i18n.t(i18n.m.production.seedStock.filterNeedsChecking, {
                count: checkingCount,
              })}
            </button>
            <button
              type="button"
              class={filter === "finished" ? "" : "secondary"}
              aria-pressed={filter === "finished"}
              onclick={() => showFilter("finished")}
            >
              {i18n.t(i18n.m.production.seedStock.filterFinished, {
                count: finishedCount,
              })}
            </button>
          </div>

          {#if locations.length > 0}
            <label class="place-filter">
              <span class="visually-hidden">
                {i18n.m.production.seedStock.filterPlaceLabel}
              </span>
              <select
                bind:value={locationFilter}
                onchange={() => (selected = [])}
              >
                <option value="">
                  {i18n.m.production.lifecycles.allPlaces}
                </option>
                {#each locations as loc (loc.id)}
                  <option value={loc.id}>{loc.path ?? loc.name}</option>
                {/each}
              </select>
            </label>
          {/if}

          <div class="options">
            <label class="grouping">
              {i18n.m.production.seedStock.groupByLabel}
              <select
                value={by}
                onchange={(e) => {
                  preference = e.currentTarget.value as SeedGrouping;
                  saveSeedPreference("group", preference);
                }}
              >
                {#each groupChoices as option (option)}<option value={option}>
                    {seedGroupLabel(option)}
                  </option>{/each}
              </select>
            </label>
            <div
              class="segmented"
              role="group"
              aria-label={i18n.m.production.lifecycles.layoutGroupLabel}
            >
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
            <HelpTip
              topic={i18n.m.production.seedStock.layoutHelpTopic}
              text={helpCopy.seedStock.layout}
            />
          </div>
        {/snippet}
      </ListToolbar>
      {#if filter === "needs-checking"}
        <p class="muted">{helpCopy.seedStock.needsChecking}</p>
      {/if}
      {#if chosen.length}
        <div class="card options selection">
          <button class="inline-btn" onclick={() => (moving = chosen)}>
            {i18n.t(i18n.m.production.seedStock.putAwayCount, {
              count: chosen.length,
            })}
          </button>
          <button class="secondary inline-btn" onclick={() => (selected = [])}>
            {i18n.m.production.seedStock.clearSelection}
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
        <p class="note-empty muted">
          {#if items.length === 0}
            {i18n.m.production.seedStock.emptyNone}
          {:else}
            {i18n.m.production.seedStock.emptyFiltered}
          {/if}
        </p>
      {:else}
        <SeedRows
          items={pagedVisible}
          {locations}
          {plants}
          {by}
          {cards}
          {todayIso}
          bind:selected
          {onStartBatch}
          {onOpenPlant}
          {onOpenLifecycle}
          onDetail={(id, file) =>
            attempt(() => openDetail(id, file), setProblem)}
          onPutAway={(item) => (moving = [item])}
        />
        <ShowMore
          total={visible.length}
          shown={pagedVisible.length}
          noun={i18n.m.production.seedStock.entriesNoun}
          onMore={() => (shownCount += 25)}
        />
      {/if}
    {/if}

    <button class="back mobile-only" onclick={onBack}>
      {i18n.m.common.back}
    </button>
  {/if}
</main>

<style>
  .seed-lot-note {
    margin: 0;
  }

  .seed-wizard {
    max-width: var(--page-focused);
  }

  .seed-skip-row {
    display: flex;
    flex-wrap: wrap;
    padding-top: 0.25rem;
  }

  .seed-skip-row > button {
    width: auto;
  }

  .inline-btn,
  .filter-pills button {
    width: auto;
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
    border-color: var(--accent);
    background: var(--accent);
    box-shadow: 0 1px 3px rgb(24 38 28 / 12%);
    color: var(--on-accent);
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
</style>
