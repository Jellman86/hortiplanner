<script lang="ts">
  import { plantThumbUrl } from "../../lib/photo";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import CircleHelp from "@lucide/svelte/icons/circle-help";
  import Gift from "@lucide/svelte/icons/gift";
  import Link2 from "@lucide/svelte/icons/link-2";
  import Search from "@lucide/svelte/icons/search";
  import SearchCheck from "@lucide/svelte/icons/search-check";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import {
    costDay,
    materialWord,
    moneyProblem,
    readMoney,
  } from "../../lib/costs";
  import { isoDay } from "../../lib/days";
  import { helpCopy } from "../../lib/helpCopy";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import { loadNeeds } from "../../lib/needs.svelte";
  import {
    activeCategories,
    asSeedUnit,
    balancePresets,
    batchDetailSentence,
    categoryCount,
    filterResolveItems,
    normalizeResolveQueue,
    parseRemainingAmount,
    parseSeedsPerPacket,
    provenanceGapCopy,
    resolveCategoryMeta,
    trayListText,
    trayStageLabel,
    type NormalizedResolveQueue,
    type ResolveFilter,
    type ResolveQueueItem,
  } from "../../lib/resolve";
  import { recordWork } from "../../lib/queue";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    seedUnitLabel,
  } from "../../lib/seedStock";
  import { sowByWords } from "../../lib/sowBy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { optional, unreachable, type Schemas } from "../../lib/types";
  import {
    hasFullBotanicalName,
    isRecorded,
    outcomeProblem,
    work,
    type PickedPlant,
  } from "../../lib/work";
  import {
    GB_HIGH_RISK_XYLELLA_SUMMARY,
    tryDetermineXylellaHost,
  } from "../../lib/xylella";
  import LinkBatchWizard from "./LinkBatchWizard.svelte";
  import PlantSearch from "./PlantSearch.svelte";
  import PlantThumb from "./PlantThumb.svelte";
  import ResolveFilterGuide from "./ResolveFilterGuide.svelte";
  import SeedPlantPicker from "./SeedPlantPicker.svelte";

  let {
    isOwner = false,
    initialFilter = "all",
    onCountChanged,
    onOpenTray,
    onOpenLifecycle,
    onOpenSeedStock,
  }: {
    isOwner?: boolean;
    initialFilter?: ResolveFilter;
    onCountChanged?: (count: number) => void;
    onOpenTray?: (containerLabel: string) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onOpenSeedStock?: (seedStockId: string) => void;
  } = $props();

  const todayIso = isoDay(new Date());

  let queue = $state<NormalizedResolveQueue | null>(null);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let plantsLoaded = false;
  let suppliersLoaded = false;

  let filter = $derived<ResolveFilter>(initialFilter);
  let loading = $state(true);
  let busyId = $state<string | null>(null);
  let problem = $state("");
  let said = $state("");
  let problems = $state<Record<string, string>>({});
  let queueHeading = $state<HTMLHeadingElement>();

  // Per-item form state
  let otherBalanceOpen = $state<Record<string, boolean>>({});
  let remainingInputs = $state<Record<string, string>>({});
  let seedsPerPacketInputs = $state<Record<string, string>>({});
  let selectedPlants = $state<Record<string, string>>({});
  let prefillPlantQuery = $state<Record<string, string>>({});
  let trayCounts = $state<Record<string, string>>({});
  let costInputs = $state<Record<string, string>>({});
  let botanicalInputs = $state<Record<string, string>>({});
  let botanicalSearchOpen = $state<Record<string, boolean>>({});
  let linkingItem = $state<ResolveQueueItem | null>(null);

  // Inline received plant passport form (one open at a time)
  let passportOpenId = $state<string | null>(null);
  let ppSupplierId = $state("");
  let ppReceivedOn = $state(todayIso);
  let ppPartA = $state("");
  let ppPartB = $state("");
  let ppPartC = $state("");
  let ppPartD = $state("GB");
  let ppPartE = $state("");

  const categories = $derived(queue ? activeCategories(queue) : []);
  const visibleItems = $derived(
    queue ? filterResolveItems(queue.items, filter) : [],
  );
  const singlePacketUncertainItems = $derived(
    queue
      ? queue.items.filter(
          (item) =>
            item.category === "SeedBalanceUncertain" &&
            item.unit === "Packets" &&
            Number(item.initialAmount) === 1,
        )
      : [],
  );
  const botanicalMissingItems = $derived(
    queue
      ? queue.items.filter((item) => item.category === "PlantBotanicalMissing")
      : [],
  );
  const nonHighRiskXylellaItems = $derived(
    queue
      ? queue.items.filter(
          (item) =>
            item.category === "PlantXylellaUnchecked" &&
            !item.xylellaHighRisk &&
            !!item.plantId,
        )
      : [],
  );
  const autoCheckableXylellaItems = $derived(
    queue
      ? queue.items.filter(
          (item) =>
            item.category === "PlantXylellaUnchecked" &&
            !!item.plantId &&
            tryDetermineXylellaHost(item.botanicalName) !== null,
        )
      : [],
  );

  let bulkEmptyConfirm = $state(false);
  let bulkXylellaConfirm = $state(false);
  let bulkBusy = $state(false);
  let enrichBusy = $state(false);
  let xylellaAutoBusy = $state(false);

  async function confirmAllSinglePacketsEmpty() {
    if (singlePacketUncertainItems.length === 0) return;
    bulkBusy = true;
    problem = "";
    said = "";
    let confirmedCount = 0;

    try {
      for (const item of singlePacketUncertainItems) {
        if (!item.seedStockId) continue;
        const { response } = await api.POST(
          "/api/seed-stock/{id}/confirm-balance",
          {
            params: { path: { id: item.seedStockId } },
            body: {
              requestId: crypto.randomUUID(),
              remainingAmount: 0,
              seedsPerPacket: null,
              note: "Bulk confirmed empty in Missing details",
            },
          },
        );
        if (response.ok || response.status === 409) {
          confirmedCount += 1;
        } else {
          problem =
            "One of the seed packets couldn't be updated just now. Refreshing the list.";
          break;
        }
      }

      bulkEmptyConfirm = false;
      await load();
      void loadNeeds();
      if (confirmedCount > 0 && !problem) {
        said = `Marked ${confirmedCount} single-packet ${confirmedCount === 1 ? "lot" : "lots"} as empty and finished.`;
      }
    } catch {
      problem = unreachable;
    } finally {
      bulkBusy = false;
    }
  }

  async function load() {
    try {
      const { data, response } = await api.GET("/api/resolve");
      if (!response.ok) {
        problem =
          "Missing details couldn't be fetched just now. Please try again in a minute.";
        return;
      }

      const normalized = normalizeResolveQueue(data);
      queue = normalized;
      problem = "";
      onCountChanged?.(normalized.totalCount);

      for (const item of normalized.items) {
        if (
          item.category === "SeedPlantUnmatched" &&
          !(item.id in selectedPlants)
        ) {
          selectedPlants[item.id] = "";
        }
        if (
          item.category === "PlantBotanicalMissing" &&
          !(item.id in botanicalInputs)
        ) {
          botanicalInputs[item.id] =
            item.suggestedBotanicalName ?? item.botanicalName ?? "";
        }
      }

      if (filter !== "all" && categoryCount(normalized.counts, filter) === 0) {
        filter = "all";
      }

      if (normalized.counts.seedPlantUnmatched > 0 && !plantsLoaded) {
        const res = await api.GET("/api/plants");
        if (res.response.ok && Array.isArray(res.data)) {
          plants = res.data;
          plantsLoaded = true;
        }
      }

      if (
        isOwner &&
        normalized.counts.seedPassportMissing > 0 &&
        !suppliersLoaded
      ) {
        const res = await api.GET("/api/suppliers");
        if (res.response.ok && Array.isArray(res.data)) {
          suppliers = res.data;
          suppliersLoaded = true;
        }
      }
    } catch {
      problem = unreachable;
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    void load();
  });

  async function resolved(item: ResolveQueueItem, message: string) {
    const currentVisible = filterResolveItems(queue?.items ?? [], filter);
    const index = currentVisible.findIndex((row) => row.id === item.id);

    if (queue) {
      const remaining = queue.items.filter((row) => row.id !== item.id);
      const nextQueue = normalizeResolveQueue({ items: remaining });
      queue = nextQueue;
      onCountChanged?.(nextQueue.totalCount);
      if (filter !== "all" && categoryCount(nextQueue.counts, filter) === 0) {
        filter = "all";
      }
    }

    said = message;
    problems[item.id] = "";
    void loadNeeds();
    await load();
    await tick();

    const afterVisible = filterResolveItems(queue?.items ?? [], filter);
    const nextItem =
      afterVisible[Math.min(Math.max(0, index), afterVisible.length - 1)];
    (nextItem
      ? document.getElementById(`resolve-${nextItem.id}`)
      : queueHeading
    )?.focus();
  }

  function itemHeading(item: ResolveQueueItem): string {
    switch (item.category) {
      case "SeedBalanceUncertain":
        return item.plantName ?? item.description ?? "Seed packet";
      case "SeedPlantUnmatched":
        return item.description ?? "Unmatched seed packet";
      case "SeedPassportMissing":
        return item.plantName ?? item.description ?? "Seed lot";
      case "TrayUncounted":
        return `${item.plantName ?? "Seedlings"}, tray ${item.containerLabel ?? ""}`;
      case "BatchProvenanceGap":
      case "BatchCostMissing":
        return `${item.plantName ?? "Batch"}, batch ${item.traceabilityCode ?? ""}`;
      case "PlantBotanicalMissing":
      case "PlantXylellaUnchecked":
        return item.plantName ?? "Plant";
    }
  }

  function formatUnmeasuredList(item: ResolveQueueItem): string {
    const batches = item.unmeasuredBatches ?? [];
    if (batches.length === 0) {
      return "An unmeasured sowing was taken from this packet.";
    }

    const parts = batches.map((batch) =>
      batch.sownAt
        ? `${batch.traceabilityCode} (${costDay(batch.sownAt)})`
        : batch.traceabilityCode,
    );
    return batches.length === 1
      ? `Unmeasured sowing: ${parts[0]}.`
      : `Unmeasured sowings: ${parts.join(", ")}.`;
  }

  function maxRemainingFor(item: ResolveQueueItem): number {
    return Math.max(
      0,
      Number(
        item.remainingAmount ??
          Math.max(
            0,
            Number(item.initialAmount ?? 0) - Number(item.usedAmount ?? 0),
          ),
      ),
    );
  }

  async function confirmBalance(
    item: ResolveQueueItem,
    remainingAmount: number,
    seedsPerPacket: number | null,
    note: string | null,
    doneMessage: string,
  ) {
    if (!item.seedStockId) return;
    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.POST(
        "/api/seed-stock/{id}/confirm-balance",
        {
          params: { path: { id: item.seedStockId } },
          body: {
            requestId: crypto.randomUUID(),
            remainingAmount,
            seedsPerPacket,
            note,
          },
        },
      );

      if (response.status === 409) {
        await resolved(
          item,
          "This seed packet was already updated, so it is no longer on this list.",
        );
        return;
      }

      if (response.status === 400) {
        problems[item.id] =
          "Check the amount left and seeds per packet, then try again.";
        return;
      }

      if (!response.ok) {
        problems[item.id] =
          "That seed balance couldn't be saved just now. Please try again in a minute.";
        return;
      }

      otherBalanceOpen[item.id] = false;
      await resolved(item, doneMessage);
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function submitCustomBalance(
    event: SubmitEvent,
    item: ResolveQueueItem,
  ) {
    event.preventDefault();
    const unmeasuredCount = Math.max(1, item.unmeasuredBatches?.length ?? 1);
    const parsedAmount = parseRemainingAmount(
      remainingInputs[item.id] ?? "",
      maxRemainingFor(item),
      unmeasuredCount,
    );

    if ("error" in parsedAmount) {
      problems[item.id] = parsedAmount.error;
      await tick();
      document.getElementById(`resolve-balance-${item.id}`)?.focus();
      return;
    }

    const parsedSeeds = parseSeedsPerPacket(
      seedsPerPacketInputs[item.id] ?? "",
    );
    if ("error" in parsedSeeds) {
      problems[item.id] = parsedSeeds.error;
      await tick();
      document.getElementById(`resolve-seeds-${item.id}`)?.focus();
      return;
    }

    const label = itemHeading(item);
    const unit = asSeedUnit(item.unit);
    const doneMessage =
      parsedAmount.value === 0
        ? `${label} is marked empty and finished.`
        : `Updated ${label} to ${formatSeedAmount(parsedAmount.value, unit)} left.`;

    await confirmBalance(
      item,
      parsedAmount.value,
      parsedSeeds.value,
      null,
      doneMessage,
    );
  }

  async function discardSeedStock(item: ResolveQueueItem) {
    if (!item.seedStockId) return;
    if (
      !confirm(
        "Mark this seed packet as discarded? It will leave your active seed stock.",
      )
    ) {
      return;
    }

    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.POST("/api/seed-stock/{id}/adjust", {
        params: { path: { id: item.seedStockId } },
        body: {
          adjustmentId: crypto.randomUUID(),
          kind: "Discard",
          amount: null,
          note: "Discarded from Missing details",
        },
      });

      if (!response.ok) {
        problems[item.id] =
          "That packet couldn't be marked discarded just now. Please try again.";
        return;
      }

      await resolved(item, `${itemHeading(item)} is marked as discarded.`);
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function savePlantMatch(item: ResolveQueueItem) {
    if (!item.seedStockId) return;
    const plantId = selectedPlants[item.id] ?? "";
    if (!plantId) {
      problems[item.id] = "Choose a plant from your list first.";
      return;
    }

    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.POST("/api/seed-stock/{id}/match-plant", {
        params: { path: { id: item.seedStockId } },
        body: { plantId },
      });

      if (!response.ok) {
        problems[item.id] =
          response.status === 400
            ? "That plant couldn't be linked. Choose an active plant and try again."
            : "That plant match couldn't be saved just now. Please try again.";
        return;
      }

      await resolved(item, `${itemHeading(item)} is now matched to a plant.`);
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function openPassportForm(item: ResolveQueueItem) {
    if (!item.seedStockId && !item.batchId) return;
    busyId = item.id;
    problems[item.id] = "";

    try {
      let data: Schemas["PassportDraft"] | undefined;
      let acquiredOn: string | null | undefined;
      if (item.seedStockId) {
        const [draftRes, stockRes] = await Promise.all([
          api.GET("/api/seed-stock/{id}/received-passport-draft", {
            params: { path: { id: item.seedStockId } },
          }),
          api
            .GET("/api/seed-stock/{id}", {
              params: { path: { id: item.seedStockId } },
            })
            .catch(() => ({ data: undefined })),
        ]);
        data = draftRes.data;
        acquiredOn = stockRes.data?.item?.acquiredOn;
      } else if (item.batchId) {
        const draftRes = await api.GET(
          "/api/batches/{id}/received-passport-draft",
          {
            params: { path: { id: item.batchId } },
          },
        );
        data = draftRes.data;
        acquiredOn = item.startedAt ? isoDay(new Date(item.startedAt)) : null;
      }
      ppSupplierId = data?.supplierId ?? item.supplierId ?? "";
      ppReceivedOn = acquiredOn ?? todayIso;
      ppPartA = data?.partA ?? item.botanicalName ?? "";
      ppPartB = data?.partB ?? "";
      ppPartC = data?.partC ?? item.sourceReference ?? "";
      ppPartD = data?.partD ?? item.originCountry ?? "GB";
      ppPartE = "";
      passportOpenId = item.id;
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function savePassport(event: SubmitEvent, item: ResolveQueueItem) {
    event.preventDefault();
    if (!item.seedStockId && !item.batchId) return;

    if (
      !ppSupplierId ||
      !ppPartA.trim() ||
      !ppPartB.trim() ||
      !ppPartD.trim()
    ) {
      problems[item.id] =
        "Please check the supplier, received date and passport parts A, B and D.";
      return;
    }

    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.POST("/api/received-passports", {
        body: {
          batchId: item.seedStockId ? null : (item.batchId ?? null),
          seedStockId: item.seedStockId ?? null,
          supplierId: ppSupplierId,
          receivedOn: ppReceivedOn,
          partA: ppPartA.trim(),
          partB: ppPartB.trim(),
          partC: optional(ppPartC),
          partD: ppPartD.trim().toUpperCase(),
          partE: optional(ppPartE),
        },
      });

      if (!response.ok) {
        problems[item.id] =
          "Please check the supplier, received date and passport parts (A, B and D are required).";
        return;
      }

      passportOpenId = null;
      await resolved(
        item,
        `Recorded the received plant passport for ${itemHeading(item)}.`,
      );
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function saveTrayCount(event: SubmitEvent, item: ResolveQueueItem) {
    event.preventDefault();
    if (!item.containerId || !item.batchId) return;

    const raw = (trayCounts[item.id] ?? "").trim();
    const counted = Number(raw);
    if (
      !raw ||
      !Number.isInteger(counted) ||
      counted < 1 ||
      counted > 1_000_000
    ) {
      problems[item.id] =
        "Enter a whole number of at least 1 plant, or open the tray to record all plants lost.";
      await tick();
      document.getElementById(`resolve-count-${item.id}`)?.focus();
      return;
    }

    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const outcome = await recordWork(
        work.count(item.containerId, {
          batchId: item.batchId,
          counted,
          rough: false,
        }),
      );

      if (!isRecorded(outcome)) {
        problems[item.id] = outcomeProblem(outcome);
        return;
      }

      const label = item.containerLabel ?? "tray";
      const message =
        outcome.kind === "queued"
          ? `Saved ${counted} ${counted === 1 ? "plant" : "plants"} in tray ${label} on this device.`
          : `Saved ${counted} ${counted === 1 ? "plant" : "plants"} in tray ${label}.`;
      await resolved(item, message);
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function answerBatchCost(
    item: ResolveQueueItem,
    body: { answer: Schemas["CostAnswer"]; amount?: number | null },
    doneMessage: string,
  ) {
    if (!item.batchId) return;
    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.POST("/api/batches/{id}/costs", {
        params: { path: { id: item.batchId } },
        body: {
          eventId: crypto.randomUUID(),
          occurredAt: new Date().toISOString(),
          kind: "Material",
          ...body,
        },
      });

      if (response.status === 409) {
        await resolved(
          item,
          `Someone else has already answered for batch ${item.traceabilityCode}, so it is no longer on this list.`,
        );
        return;
      }

      if (!response.ok) {
        problems[item.id] =
          `The cost for batch ${item.traceabilityCode} couldn't be saved. Please try again in a minute.`;
        return;
      }

      await resolved(item, doneMessage);
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function saveBatchCost(event: SubmitEvent, item: ResolveQueueItem) {
    event.preventDefault();
    const paid = readMoney(costInputs[item.id] ?? "");

    if (paid === null) {
      problems[item.id] = moneyProblem;
      await tick();
      document.getElementById(`resolve-cost-${item.id}`)?.focus();
      return;
    }

    await answerBatchCost(
      item,
      paid === 0 ? { answer: "Free" } : { answer: "Amount", amount: paid },
      paid === 0
        ? `Batch ${item.traceabilityCode} is saved as costing nothing.`
        : `The cost of batch ${item.traceabilityCode} is saved.`,
    );
  }

  function batchCostNotKnown(item: ResolveQueueItem) {
    const trays = item.trays ?? [];
    if (
      trays.length === 0 &&
      !confirm(
        "Say that nobody knows what this batch cost? It'll be left out of the cost and profit figures, and as it isn't in a tray now, this can't be changed afterwards.",
      )
    ) {
      return;
    }

    void answerBatchCost(
      item,
      { answer: "NotKnown" },
      `You've said nobody knows what batch ${item.traceabilityCode} cost.`,
    );
  }

  async function enrichAllBotanicalNames() {
    enrichBusy = true;
    problem = "";
    said = "";

    try {
      const { data, response } = await api.POST(
        "/api/plants/enrich-botanical",
        {
          body: {},
        },
      );

      if (!response.ok || !data) {
        problem =
          "Botanical names couldn't be enriched just now. Please try again in a minute.";
        return;
      }

      await load();
      void loadNeeds();

      const updated = Number(data.updatedCount ?? 0);
      const remaining = Number(data.remainingCount ?? 0);
      if (updated > 0 && remaining === 0) {
        said = `Filled in botanical names for all ${updated} ${updated === 1 ? "plant" : "plants"}.`;
      } else if (updated > 0) {
        said = `Updated ${updated} ${updated === 1 ? "plant" : "plants"}. ${remaining} still ${remaining === 1 ? "needs" : "need"} a species check.`;
      } else {
        said = `No automatic species match was found for ${remaining === 1 ? "this plant" : `these ${remaining} plants`}. Match from the plant lists or enter genus and species below.`;
      }
    } catch {
      problem = unreachable;
    } finally {
      enrichBusy = false;
    }
  }

  async function savePlantBotanical(
    item: ResolveQueueItem,
    overrideName?: string,
  ) {
    if (!item.plantId) return;
    const raw = (overrideName ?? botanicalInputs[item.id] ?? "").trim();
    if (!hasFullBotanicalName(raw)) {
      problems[item.id] =
        'Enter genus and species, or genus followed by "sp.".';
      await tick();
      document.getElementById(`resolve-botanical-${item.id}`)?.focus();
      return;
    }

    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.PATCH("/api/plants/{id}/compliance", {
        params: { path: { id: item.plantId } },
        body: {
          setBotanicalName: true,
          botanicalName: raw,
          setXylellaHost: false,
        },
      });

      if (!response.ok) {
        problems[item.id] =
          response.status === 400
            ? 'Enter genus and species, or genus followed by "sp.".'
            : "That botanical name couldn't be saved just now. Please try again.";
        return;
      }

      botanicalSearchOpen[item.id] = false;
      await resolved(
        item,
        `${itemHeading(item)} botanical name saved as ${raw}.`,
      );
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function linkPlantSpecies(item: ResolveQueueItem, picked: PickedPlant) {
    if (picked.kind !== "species" || !item.plantId) return;
    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.PUT("/api/plants/{id}/species", {
        params: { path: { id: item.plantId } },
        body: { speciesId: picked.id },
      });

      if (!response.ok) {
        problems[item.id] =
          "That species couldn't be linked just now. Please try again.";
        return;
      }

      botanicalSearchOpen[item.id] = false;
      await resolved(
        item,
        `Matched ${itemHeading(item)} to ${picked.scientificName}.`,
      );
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function savePlantXylella(
    item: ResolveQueueItem,
    xylellaHost: boolean,
  ) {
    if (!item.plantId) return;
    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response } = await api.PATCH("/api/plants/{id}/compliance", {
        params: { path: { id: item.plantId } },
        body: {
          setBotanicalName: false,
          setXylellaHost: true,
          xylellaHost,
        },
      });

      if (!response.ok) {
        problems[item.id] =
          "That Xylella check couldn't be saved just now. Please try again.";
        return;
      }

      await resolved(
        item,
        `${itemHeading(item)} marked as ${xylellaHost ? "a Xylella host" : "not a Xylella host"}.`,
      );
    } catch {
      problems[item.id] = unreachable;
    } finally {
      busyId = null;
    }
  }

  async function confirmNonHighRiskNotXylella() {
    const ids = nonHighRiskXylellaItems
      .map((item) => item.plantId)
      .filter((id): id is string => Boolean(id));
    if (ids.length === 0) return;

    bulkBusy = true;
    problem = "";
    said = "";

    try {
      const { data, response } = await api.POST("/api/plants/confirm-xylella", {
        body: { plantIds: ids, xylellaHost: false },
      });

      if (!response.ok) {
        problem =
          "Xylella checks couldn't be saved just now. Please try again.";
        return;
      }

      bulkXylellaConfirm = false;
      await load();
      void loadNeeds();

      const count = Number(data?.updatedCount ?? ids.length);
      said = `Confirmed ${count} non-high-risk ${count === 1 ? "plant" : "plants"} as not Xylella hosts.`;
    } catch {
      problem = unreachable;
    } finally {
      bulkBusy = false;
    }
  }

  async function autoCheckXylellaFromBotanical() {
    xylellaAutoBusy = true;
    problem = "";
    said = "";

    try {
      const { data, response } = await api.POST(
        "/api/plants/auto-check-xylella",
      );

      if (!response.ok || !data) {
        problem =
          "Automatic Xylella checks couldn't run just now. Please try again in a minute.";
        return;
      }

      bulkXylellaConfirm = false;
      await load();
      void loadNeeds();

      const updated = Number(data.updatedCount ?? 0);
      const remaining = Number(data.remainingUncheckedCount ?? 0);
      if (updated === 1 && remaining === 0) {
        said = "Checked Xylella host rules automatically for 1 plant.";
      } else if (updated > 1 && remaining === 0) {
        said = `Checked Xylella host rules automatically for all ${updated} plants.`;
      } else if (updated > 0) {
        said = `Checked Xylella host rules automatically for ${updated} ${updated === 1 ? "plant" : "plants"}. ${remaining} still ${remaining === 1 ? "needs" : "need"} a species check.`;
      } else if (remaining === 0) {
        said = "Every active plant has already been checked for Xylella.";
      } else {
        said = `No automatic Xylella decision was available for ${remaining === 1 ? "this plant" : `these ${remaining} plants`}. Please confirm each one below.`;
      }
    } catch {
      problem = unreachable;
    } finally {
      xylellaAutoBusy = false;
    }
  }
</script>

<section class="resolve-queue stack" aria-labelledby="resolve-queue-heading">
  <h2
    id="resolve-queue-heading"
    class="resolve-heading"
    tabindex="-1"
    bind:this={queueHeading}
  >
    Resolve missing details
  </h2>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if said}<p class="card done" role="status">{said}</p>{/if}

  {#if linkingItem && linkingItem.batchId && linkingItem.plantId && linkingItem.source}
    <LinkBatchWizard
      batchId={linkingItem.batchId}
      traceabilityCode={linkingItem.traceabilityCode ?? ""}
      plantId={linkingItem.plantId}
      plantLabel={linkingItem.plantName ?? "Batch"}
      source={linkingItem.source}
      {isOwner}
      onLinked={async (message) => {
        const linked = linkingItem!;
        linkingItem = null;
        await resolved(linked, message);
      }}
      onCancel={() => (linkingItem = null)}
    />
  {:else if loading && !queue}
    <p class="muted">Checking for missing details…</p>
  {:else if queue && queue.totalCount === 0}
    <p class="note-empty muted">
      Everything is filled in. There are no missing details to resolve just now.
    </p>
  {:else if queue}
    <p class="muted page-intro">
      Work straight down the list to fill in missing packet balances, plant
      matches, regulated seed passports, tray counts, provenance gaps, batch
      costs, botanical names and Xylella checks without switching screens.
    </p>

    <div
      class="filter-pills"
      role="group"
      aria-label="Filter missing details by kind"
    >
      <button
        type="button"
        class="pill-filter"
        aria-pressed={filter === "all"}
        onclick={() => (filter = "all")}
      >
        All ({queue.totalCount})
      </button>
      {#each categories as cat (cat.category)}
        <button
          type="button"
          class="pill-filter"
          aria-pressed={filter === cat.category}
          onclick={() => (filter = cat.category)}
        >
          {cat.shortLabel} ({cat.count})
        </button>
      {/each}
    </div>

    {#if filter !== "all"}
      {#key filter}
        <ResolveFilterGuide category={filter} />
      {/key}
    {/if}

    {#if (filter === "all" || filter === "SeedBalanceUncertain") && singlePacketUncertainItems.length >= 2}
      <div class="card row resolve-bulk-bar">
        <span>
          {singlePacketUncertainItems.length} single-packet sowings need their empty
          packet confirming.
        </span>
        {#if bulkEmptyConfirm}
          <div class="row">
            <button
              type="button"
              disabled={bulkBusy}
              onclick={confirmAllSinglePacketsEmpty}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              Confirm all {singlePacketUncertainItems.length} empty
            </button>
            <button
              type="button"
              class="secondary"
              disabled={bulkBusy}
              onclick={() => (bulkEmptyConfirm = false)}
            >
              Cancel
            </button>
          </div>
        {:else}
          <button
            type="button"
            class="secondary"
            disabled={bulkBusy || !!busyId}
            onclick={() => (bulkEmptyConfirm = true)}
          >
            Mark all single packets empty ({singlePacketUncertainItems.length})
          </button>
        {/if}
      </div>
    {/if}

    {#if (filter === "all" || filter === "PlantBotanicalMissing") && botanicalMissingItems.length > 0}
      <div class="card row resolve-bulk-bar">
        <span>
          {botanicalMissingItems.length} growing {botanicalMissingItems.length ===
          1
            ? "plant needs"
            : "plants need"} a full botanical name for UK Plant Passports.
        </span>
        <button
          type="button"
          class="secondary"
          disabled={bulkBusy || enrichBusy || xylellaAutoBusy || !!busyId}
          use:tooltip={helpCopy.resolve.botanicalName}
          onclick={enrichAllBotanicalNames}
        >
          <SearchCheck size={16} aria-hidden="true" />
          {enrichBusy
            ? "Enriching botanical names…"
            : "Auto-fill botanical names"}
        </button>
      </div>
    {/if}

    {#if (filter === "all" || filter === "PlantXylellaUnchecked") && autoCheckableXylellaItems.length > 0}
      <div class="card row resolve-bulk-bar">
        <span>
          {autoCheckableXylellaItems.length}
          {autoCheckableXylellaItems.length === 1
            ? "plant has a clear botanical name for an automatic Xylella check."
            : "plants have clear botanical names for an automatic Xylella check."}
        </span>
        <button
          type="button"
          class="secondary"
          disabled={bulkBusy || enrichBusy || xylellaAutoBusy || !!busyId}
          use:tooltip={helpCopy.resolve.xylellaCheck}
          onclick={autoCheckXylellaFromBotanical}
        >
          <ShieldCheck size={16} aria-hidden="true" />
          {xylellaAutoBusy
            ? "Checking Xylella hosts…"
            : "Auto-check Xylella hosts"}
        </button>
      </div>
    {/if}

    {#if (filter === "all" || filter === "PlantXylellaUnchecked") && nonHighRiskXylellaItems.length >= 2}
      <div class="card stack resolve-bulk-bar">
        <div class="row resolve-bulk-row">
          <span>
            {nonHighRiskXylellaItems.length} unchecked plants are not on the GB high-risk
            Xylella host list.
          </span>
          {#if bulkXylellaConfirm}
            <div class="row">
              <button
                type="button"
                disabled={bulkBusy || enrichBusy || xylellaAutoBusy}
                onclick={confirmNonHighRiskNotXylella}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                Confirm all {nonHighRiskXylellaItems.length} not Xylella hosts
              </button>
              <button
                type="button"
                class="secondary"
                disabled={bulkBusy}
                onclick={() => (bulkXylellaConfirm = false)}
              >
                Cancel
              </button>
            </div>
          {:else}
            <button
              type="button"
              class="secondary"
              disabled={bulkBusy || enrichBusy || xylellaAutoBusy || !!busyId}
              use:tooltip={helpCopy.resolve.xylellaCheck}
              onclick={() => (bulkXylellaConfirm = true)}
            >
              Mark {nonHighRiskXylellaItems.length} non-high-risk plants as not hosts
            </button>
          {/if}
        </div>
        <p class="muted resolve-bulk-note">
          Excludes high-risk Xylella hosts: {GB_HIGH_RISK_XYLELLA_SUMMARY}.
        </p>
      </div>
    {/if}

    <ul class="plain-list resolve-list">
      {#each visibleItems as item (item.id)}
        {@const itemBusy = busyId === item.id}
        <li class="card resolve-card stack">
          <div class="resolve-card-head">
            <PlantThumb
              url={item.hasPhoto && item.plantId
                ? plantThumbUrl(item.plantId)
                : null}
            />
            <div class="resolve-card-copy">
              <div class="resolve-title-row">
                <h3 id="resolve-{item.id}" tabindex="-1">
                  {itemHeading(item)}
                </h3>
                <span class="kind-pill">
                  {resolveCategoryMeta[item.category].shortLabel}
                </span>
              </div>

              {#if item.category === "SeedBalanceUncertain"}
                {@const unit = asSeedUnit(item.unit)}
                {#if item.plantName && item.description && item.description !== item.plantName}
                  <p class="muted">{item.description}</p>
                {/if}
                <p class="muted">
                  Started with {formatSeedAmount(
                    Number(item.initialAmount ?? 0),
                    unit,
                  )}{Number(item.usedAmount ?? 0) > 0
                    ? ` · ${formatSeedAmount(Number(item.usedAmount), unit)} already measured`
                    : ""}. {formatUnmeasuredList(item)}
                </p>
                {#if item.supplierName || item.sourceReference || item.locationName}
                  <p class="muted">
                    {[
                      item.supplierName,
                      item.sourceReference
                        ? `Lot ${item.sourceReference}`
                        : null,
                      item.locationName,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                {/if}
              {:else if item.category === "SeedPlantUnmatched"}
                <p class="muted">
                  {formatSeedRemaining(
                    Number(item.remainingAmount ?? 0),
                    asSeedUnit(item.unit),
                    Boolean(item.remainingUncertain),
                  )}{[
                    item.supplierName,
                    item.sourceReference ? `Lot ${item.sourceReference}` : null,
                    item.sowBy ? `Sow by ${sowByWords(item.sowBy)}` : null,
                    item.originCountry ? `Origin ${item.originCountry}` : null,
                  ]
                    .filter(Boolean)
                    .map((part) => ` · ${part}`)
                    .join("")}
                </p>
              {:else if item.category === "SeedPassportMissing"}
                <p class="muted">
                  {[
                    item.description && item.description !== item.plantName
                      ? item.description
                      : null,
                    item.supplierName ?? "Supplier not set",
                    item.sourceReference ? `Lot ${item.sourceReference}` : null,
                    `Origin ${item.originCountry ?? "GB"}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              {:else if item.category === "TrayUncounted"}
                <p class="muted">
                  {trayStageLabel(item.stage)}{item.stageSince
                    ? ` since ${costDay(item.stageSince)}`
                    : ""}{item.sownSummary
                    ? ` · Sown: ${item.sownSummary}`
                    : ""}{item.locationName
                    ? ` · ${item.locationName}`
                    : ""}{item.traceabilityCode
                    ? ` · Batch ${item.traceabilityCode}`
                    : ""}
                </p>
              {:else if item.category === "BatchProvenanceGap"}
                <p class="muted">
                  {provenanceGapCopy(item.gapReason, item.source)}
                </p>
                <p class="muted">
                  {batchDetailSentence(
                    item.startedAt,
                    item.source,
                    item.trays ?? [],
                  )}{item.supplierName
                    ? ` Supplier: ${item.supplierName}.`
                    : ""}
                </p>
              {:else if item.category === "BatchCostMissing"}
                <p class="muted">
                  {batchDetailSentence(
                    item.startedAt,
                    item.source,
                    item.trays ?? [],
                  )}
                </p>
              {:else if item.category === "PlantBotanicalMissing"}
                <p class="muted">
                  {item.botanicalName?.trim()
                    ? `Currently "${item.botanicalName.trim()}" (only one word).`
                    : "No botanical name recorded yet."}{(item.trays?.length ??
                    0) > 0
                    ? ` Growing in ${item.trays!.length === 1 ? "tray" : "trays"} ${trayListText(item.trays!)}.`
                    : ""}
                </p>
              {:else if item.category === "PlantXylellaUnchecked"}
                <p class="muted">
                  {item.botanicalName?.trim()
                    ? `${item.botanicalName.trim()} · `
                    : ""}{(item.trays?.length ?? 0) > 0
                    ? `Growing in ${item.trays!.length === 1 ? "tray" : "trays"} ${trayListText(item.trays!)}`
                    : "In your plant list"}
                </p>
                {#if item.xylellaHighRisk}
                  <p class="xylella-risk-note">
                    GB high-risk Xylella fastidiosa host. Check and confirm
                    before issuing UK Plant Passports.
                  </p>
                {/if}
              {/if}
            </div>
          </div>

          {#if problems[item.id]}
            <p class="problem" role="alert" id="resolve-problem-{item.id}">
              {problems[item.id]}
            </p>
          {/if}

          {#if item.category === "SeedBalanceUncertain"}
            {@const presets = balancePresets(
              item,
              Math.max(1, item.unmeasuredBatches?.length ?? 1),
            )}
            <div class="resolve-actions">
              <button
                type="button"
                disabled={itemBusy}
                use:tooltip={helpCopy.resolve.confirmBalance}
                onclick={() =>
                  confirmBalance(
                    item,
                    0,
                    null,
                    "Confirmed empty in Missing details",
                    `${itemHeading(item)} is marked empty and finished.`,
                  )}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                Empty, mark finished
              </button>
              {#each presets as preset (preset.value)}
                <button
                  type="button"
                  class="secondary"
                  disabled={itemBusy}
                  onclick={() =>
                    confirmBalance(
                      item,
                      preset.value,
                      null,
                      null,
                      `Updated ${itemHeading(item)} to ${formatSeedAmount(preset.value, asSeedUnit(item.unit))} left.`,
                    )}
                >
                  {preset.label}
                </button>
              {/each}
              <button
                type="button"
                class="secondary"
                disabled={itemBusy}
                aria-expanded={Boolean(otherBalanceOpen[item.id])}
                onclick={() => {
                  const open = !otherBalanceOpen[item.id];
                  otherBalanceOpen[item.id] = open;
                  if (open && !(item.id in seedsPerPacketInputs)) {
                    seedsPerPacketInputs[item.id] =
                      item.seedsPerPacket != null
                        ? String(item.seedsPerPacket)
                        : "";
                  }
                }}
              >
                Other amount left
              </button>
              <button
                type="button"
                class="link-button danger-link"
                disabled={itemBusy}
                onclick={() => discardSeedStock(item)}
              >
                <Trash2 size={16} aria-hidden="true" />
                Discard packet
              </button>
              {#if onOpenSeedStock && item.seedStockId}
                <button
                  type="button"
                  class="link-button"
                  disabled={itemBusy}
                  onclick={() => onOpenSeedStock!(item.seedStockId!)}
                >
                  Open seed details
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              {/if}
            </div>

            {#if otherBalanceOpen[item.id]}
              <form
                class="resolve-subform stack"
                onsubmit={(event) => submitCustomBalance(event, item)}
              >
                <div class="field-row">
                  <label for="resolve-balance-{item.id}">
                    Amount left ({seedUnitLabel(asSeedUnit(item.unit), 2)})
                    <input
                      id="resolve-balance-{item.id}"
                      bind:value={remainingInputs[item.id]}
                      inputmode="decimal"
                      autocomplete="off"
                      aria-describedby={problems[item.id]
                        ? `resolve-problem-${item.id}`
                        : undefined}
                    />
                  </label>
                  <label for="resolve-seeds-{item.id}">
                    Approx. seeds per packet (optional)
                    <input
                      id="resolve-seeds-{item.id}"
                      bind:value={seedsPerPacketInputs[item.id]}
                      inputmode="numeric"
                      autocomplete="off"
                    />
                  </label>
                </div>
                <div class="row">
                  <button type="submit" disabled={itemBusy}>
                    <Check size={16} aria-hidden="true" />
                    Save balance
                  </button>
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => (otherBalanceOpen[item.id] = false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            {/if}
          {:else if item.category === "SeedPlantUnmatched"}
            <div class="resolve-subform stack">
              {#if item.description && !prefillPlantQuery[item.id]}
                <div class="resolve-actions">
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => {
                      prefillPlantQuery[item.id] = item.description ?? "";
                    }}
                  >
                    Search for "{item.description}"
                  </button>
                </div>
              {/if}
              {#key prefillPlantQuery[item.id] ?? ""}
                <SeedPlantPicker
                  bind:plantId={selectedPlants[item.id]}
                  {plants}
                  label="Match to a plant"
                  searchLabel="Search your plants or add one from the plant lists"
                  initialQuery={prefillPlantQuery[item.id] ?? ""}
                  disabled={itemBusy}
                  onPlantCreated={(plant) => {
                    plants = [
                      ...plants.filter((p) => p.id !== plant.id),
                      plant,
                    ];
                  }}
                />
              {/key}
              <div class="resolve-actions">
                <button
                  type="button"
                  disabled={itemBusy}
                  use:tooltip={helpCopy.resolve.matchPlant}
                  onclick={() => savePlantMatch(item)}
                >
                  <Sprout size={16} aria-hidden="true" />
                  Save plant
                </button>
                {#if onOpenSeedStock && item.seedStockId}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => onOpenSeedStock!(item.seedStockId!)}
                  >
                    Open seed details
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                {:else if onOpenLifecycle && item.batchId}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() =>
                      onOpenLifecycle!({
                        kind: "batch",
                        id: item.batchId!,
                      })}
                  >
                    Open batch
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                {/if}
              </div>
            </div>
          {:else if item.category === "SeedPassportMissing"}
            {#if passportOpenId === item.id}
              <form
                class="resolve-subform stack"
                onsubmit={(event) => savePassport(event, item)}
              >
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
                      aria-describedby="resolve-passport-part-b-note"
                    />
                  </label>
                </div>
                <p class="muted part-b-note" id="resolve-passport-part-b-note">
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
                  <button type="submit" disabled={itemBusy}>
                    <ShieldCheck size={16} aria-hidden="true" />
                    Save passport
                  </button>
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => (passportOpenId = null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            {:else}
              <div class="resolve-actions">
                <button
                  type="button"
                  disabled={itemBusy}
                  use:tooltip={helpCopy.resolve.recordPassport}
                  onclick={() => openPassportForm(item)}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  Record received passport
                </button>
                {#if onOpenSeedStock && item.seedStockId}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => onOpenSeedStock!(item.seedStockId!)}
                  >
                    Open seed details
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                {:else if onOpenLifecycle && item.batchId}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() =>
                      onOpenLifecycle!({
                        kind: "batch",
                        id: item.batchId!,
                      })}
                  >
                    Open batch
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                {/if}
              </div>
            {/if}
          {:else if item.category === "TrayUncounted"}
            <form
              class="resolve-inline-form"
              onsubmit={(event) => saveTrayCount(event, item)}
            >
              <label for="resolve-count-{item.id}">
                How many plants are there?
              </label>
              <div class="resolve-entry">
                <input
                  id="resolve-count-{item.id}"
                  bind:value={trayCounts[item.id]}
                  inputmode="numeric"
                  autocomplete="off"
                  placeholder="e.g. 48"
                  aria-describedby={problems[item.id]
                    ? `resolve-problem-${item.id}`
                    : undefined}
                />
                <button
                  type="submit"
                  disabled={itemBusy}
                  use:tooltip={helpCopy.resolve.countTray}
                >
                  <Check size={16} aria-hidden="true" />
                  Save count
                </button>
                {#if onOpenTray && item.containerLabel}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => onOpenTray!(item.containerLabel!)}
                  >
                    Open tray
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                {/if}
              </div>
            </form>
          {:else if item.category === "BatchProvenanceGap"}
            <div class="resolve-actions">
              {#if item.canLinkSource}
                <button
                  type="button"
                  disabled={itemBusy}
                  use:tooltip={helpCopy.resolve.linkSource}
                  onclick={() => (linkingItem = item)}
                >
                  <Link2 size={16} aria-hidden="true" />
                  Link supplier or seed
                </button>
              {/if}
              {#if onOpenLifecycle && item.batchId}
                <button
                  type="button"
                  class="secondary"
                  disabled={itemBusy}
                  onclick={() =>
                    onOpenLifecycle!({ kind: "batch", id: item.batchId! })}
                >
                  Open lifecycle
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              {:else if onOpenSeedStock && item.seedStockId}
                <button
                  type="button"
                  class="secondary"
                  disabled={itemBusy}
                  onclick={() => onOpenSeedStock!(item.seedStockId!)}
                >
                  Open seed details
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              {/if}
            </div>
          {:else if item.category === "BatchCostMissing"}
            <form
              class="resolve-inline-form"
              onsubmit={(event) => saveBatchCost(event, item)}
            >
              <label for="resolve-cost-{item.id}">
                What the {materialWord(item.source ?? "SeedLot")} cost, with VAT (£)
              </label>
              <div class="resolve-entry">
                <input
                  id="resolve-cost-{item.id}"
                  bind:value={costInputs[item.id]}
                  inputmode="decimal"
                  autocomplete="off"
                  placeholder="e.g. 2.99"
                  aria-invalid={problems[item.id] === moneyProblem
                    ? "true"
                    : undefined}
                  aria-describedby={problems[item.id]
                    ? `resolve-problem-${item.id}`
                    : undefined}
                />
                <button
                  type="submit"
                  disabled={itemBusy}
                  use:tooltip={helpCopy.resolve.batchCost}
                >
                  <Check size={16} aria-hidden="true" />
                  Save cost
                </button>
              </div>
            </form>
            <div class="resolve-actions">
              {#if item.canLinkSource}
                <button
                  type="button"
                  class="secondary"
                  disabled={itemBusy}
                  onclick={() => (linkingItem = item)}
                >
                  <Link2 size={16} aria-hidden="true" />
                  Link to purchase or seed
                </button>
              {/if}
              <button
                type="button"
                class="link-button"
                disabled={itemBusy}
                onclick={() =>
                  answerBatchCost(
                    item,
                    { answer: "Free" },
                    `Batch ${item.traceabilityCode} is saved as costing nothing.`,
                  )}
              >
                <Gift size={16} aria-hidden="true" />
                It cost nothing
              </button>
              <button
                type="button"
                class="link-button"
                disabled={itemBusy}
                onclick={() => batchCostNotKnown(item)}
              >
                <CircleHelp size={16} aria-hidden="true" />
                I don't know
              </button>
            </div>
          {:else if item.category === "PlantBotanicalMissing"}
            <div class="resolve-actions">
              {#if item.suggestedBotanicalName}
                <button
                  type="button"
                  disabled={itemBusy}
                  use:tooltip={helpCopy.resolve.botanicalName}
                  onclick={() =>
                    savePlantBotanical(item, item.suggestedBotanicalName!)}
                >
                  <Check size={16} aria-hidden="true" />
                  Use "{item.suggestedBotanicalName}"
                </button>
              {/if}
              <button
                type="button"
                class="secondary"
                disabled={itemBusy}
                aria-expanded={Boolean(botanicalSearchOpen[item.id])}
                onclick={() =>
                  (botanicalSearchOpen[item.id] =
                    !botanicalSearchOpen[item.id])}
              >
                <Search size={16} aria-hidden="true" />
                Match from plant lists
              </button>
            </div>

            {#if botanicalSearchOpen[item.id]}
              <div class="resolve-subform stack">
                <PlantSearch
                  recent={[]}
                  speciesOnly
                  embedded
                  initialQuery={item.botanicalName
                    ?.trim()
                    .replace(/\s+sp\.?$/i, "") ||
                    item.plantName ||
                    ""}
                  label="Choose the species for this plant"
                  onPick={(picked) => void linkPlantSpecies(item, picked)}
                />
              </div>
            {/if}

            <form
              class="resolve-inline-form"
              onsubmit={(event) => {
                event.preventDefault();
                void savePlantBotanical(item);
              }}
            >
              <label for="resolve-botanical-{item.id}">
                Botanical name (genus and species)
              </label>
              <div class="resolve-entry">
                <input
                  id="resolve-botanical-{item.id}"
                  bind:value={botanicalInputs[item.id]}
                  autocomplete="off"
                  placeholder="e.g. Rudbeckia hirta or Primula sp."
                  aria-describedby={problems[item.id]
                    ? `resolve-problem-${item.id}`
                    : undefined}
                />
                <button
                  type="submit"
                  class={item.suggestedBotanicalName ? "secondary" : undefined}
                  disabled={itemBusy}
                >
                  <Check size={16} aria-hidden="true" />
                  Save botanical name
                </button>
              </div>
            </form>
          {:else if item.category === "PlantXylellaUnchecked"}
            <div class="resolve-actions">
              <button
                type="button"
                class={item.xylellaHighRisk ? "secondary" : undefined}
                disabled={itemBusy}
                use:tooltip={helpCopy.resolve.xylellaCheck}
                onclick={() => savePlantXylella(item, false)}
              >
                <Check size={16} aria-hidden="true" />
                No, not a host
              </button>
              <button
                type="button"
                class={item.xylellaHighRisk ? undefined : "secondary"}
                disabled={itemBusy}
                onclick={() => savePlantXylella(item, true)}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                Yes, Xylella host
              </button>
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .part-b-note {
    margin: 0;
  }

  .resolve-heading {
    margin: 0;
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

  .pill-filter {
    width: auto;
    min-height: 2.5rem;
    padding: 0.35rem 0.75rem;
    border: 1px solid transparent;
    border-radius: 0.5rem;
    background: transparent;
    box-shadow: none;
    color: var(--muted);
    font-size: 0.88rem;
    font-weight: 600;
  }

  .pill-filter:hover:not(:disabled) {
    border-color: transparent;
    background: color-mix(in srgb, var(--surface) 60%, transparent);
    color: var(--text);
  }

  .pill-filter[aria-pressed="true"],
  .pill-filter[aria-pressed="true"]:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--primary) 26%, var(--line));
    background: var(--surface);
    box-shadow: 0 1px 3px rgb(24 38 28 / 12%);
    color: var(--text);
    font-weight: 700;
  }

  .resolve-list {
    display: grid;
    gap: 0.85rem;
  }

  .resolve-card {
    gap: 0.75rem;
  }

  .resolve-card-head {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
    min-width: 0;
  }

  .resolve-card-copy {
    flex: 1 1 0;
    min-width: 0;
    display: grid;
    gap: 0.25rem;
  }

  .resolve-card-copy p {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .resolve-title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem 0.65rem;
  }

  .resolve-title-row h3 {
    margin: 0;
    font-size: 1.05rem;
  }

  .kind-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--muted);
    font-size: 0.78rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .resolve-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .resolve-actions button,
  .resolve-entry button,
  .row button {
    width: auto;
  }

  .resolve-subform {
    padding: 0.8rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    gap: 0.65rem;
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

  .resolve-inline-form {
    display: grid;
    gap: 0.35rem;
  }

  .resolve-inline-form label {
    font-weight: 600;
  }

  .resolve-entry {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .resolve-entry input {
    flex: 1 1 8rem;
    max-width: 14rem;
    min-width: 0;
  }

  .resolve-bulk-row {
    justify-content: space-between;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
  }

  .resolve-bulk-note {
    margin: 0;
    font-size: 0.86rem;
    overflow-wrap: anywhere;
  }

  .xylella-risk-note {
    display: inline-block;
    margin: 0.25rem 0 0;
    padding: 0.25rem 0.55rem;
    border: 1px solid var(--callout-warm-border);
    border-radius: 0.45rem;
    background: var(--callout-warm);
    color: var(--text);
    font-size: 0.84rem;
    font-weight: 600;
  }

  @container page (max-width: 32rem) {
    .filter-pills {
      width: 100%;
    }

    .pill-filter {
      flex: 1 1 auto;
    }

    .resolve-actions button {
      flex: 1 1 10rem;
    }

    .resolve-entry input {
      max-width: none;
    }
  }
</style>
