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
  import { originCountryWords } from "../../lib/countries";
  import {
    costDay,
    costSubject,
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
    supplierPassportRequestText,
  } from "../../lib/resolve";
  import { useScreenWork } from "../../lib/screenWork";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    seedUnitLabel,
  } from "../../lib/seedStock";
  import { sowByWords } from "../../lib/sowBy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { i18n } from "../../lib/i18n";
  import { certificateProblem } from "../../lib/passports";
  import { optional, type Schemas } from "../../lib/types";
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
  const screenWork = useScreenWork();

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
  let ppMode = $state<"yes" | "asked" | "phyto">("yes");
  let ppSupplierId = $state("");
  let ppReceivedOn = $state(todayIso);
  let ppPartA = $state("");
  let ppPartB = $state("");
  let ppPartC = $state("");
  let ppPartD = $state("");
  let ppPartE = $state("");
  let ppHintPartB = $state("");
  let ppHintPartD = $state("");
  let ppCopiedConfirmed = $state(false);
  let ppAskedOn = $state(todayIso);
  let ppAskedNote = $state("");
  let ppCopiedNotice = $state("");
  let ppCertNumber = $state("");
  let ppCertDate = $state(todayIso);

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
              note: i18n.m.compliance.resolveQueue
                .bulkConfirmedEmptyInMissingDetails,
            },
          },
        );
        if (response.ok || response.status === 409) {
          confirmedCount += 1;
        } else {
          problem = i18n.m.compliance.resolve.bulkEmptyError;
          break;
        }
      }

      bulkEmptyConfirm = false;
      await load();
      void loadNeeds();
      if (confirmedCount > 0 && !problem) {
        said = i18n.plural(
          i18n.m.compliance.resolveQueue.markedSinglePacketLotsAsEmpty,
          confirmedCount,
        );
      }
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      bulkBusy = false;
    }
  }

  async function load() {
    try {
      const { data, response } = await api.GET("/api/resolve");
      if (!response.ok) {
        problem = i18n.m.compliance.resolve.loadError;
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
      problem = i18n.m.common.offline;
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
        return (
          item.plantName ??
          item.description ??
          i18n.m.compliance.resolveQueue.seedPacket
        );
      case "SeedPlantUnmatched":
        return (
          item.description ??
          i18n.m.compliance.resolve.fallbacks.unmatchedSeedPacket
        );
      case "SeedPassportMissing":
        return (
          item.plantName ??
          item.description ??
          i18n.m.compliance.resolveQueue.seedLot
        );
      case "TrayUncounted":
        return i18n.t(i18n.m.compliance.resolveQueue.tray, {
          plantName: item.plantName ?? i18n.m.compliance.resolveQueue.seedlings,
          containerLabel: item.containerLabel ?? "",
        });
      case "BatchProvenanceGap":
      case "BatchCostMissing":
        return i18n.t(i18n.m.compliance.resolveQueue.batch2, {
          plantName: item.plantName ?? i18n.m.compliance.resolveQueue.batch,
          traceabilityCode: item.traceabilityCode ?? "",
        });
      case "PlantBotanicalMissing":
      case "PlantXylellaUnchecked":
        return item.plantName ?? i18n.m.compliance.resolveQueue.plant;
    }
  }

  function formatUnmeasuredList(item: ResolveQueueItem): string {
    const batches = item.unmeasuredBatches ?? [];
    if (batches.length === 0) {
      return i18n.m.compliance.resolve.unmeasuredFallback;
    }

    const parts = batches.map((batch) =>
      batch.sownAt
        ? `${batch.traceabilityCode} (${costDay(batch.sownAt)})`
        : batch.traceabilityCode,
    );
    return i18n.plural(
      i18n.m.compliance.resolveQueue.unmeasuredSowings,
      batches.length,
      { parts: parts.join(", "), part: parts[0] },
    );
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
        await resolved(item, i18n.m.compliance.resolve.alreadyUpdated);
        return;
      }

      if (response.status === 400) {
        problems[item.id] = i18n.m.compliance.resolve.balanceBadRequest;
        return;
      }

      if (!response.ok) {
        problems[item.id] = i18n.m.compliance.resolve.balanceSaveError;
        return;
      }

      otherBalanceOpen[item.id] = false;
      await resolved(item, doneMessage);
    } catch {
      problems[item.id] = i18n.m.common.offline;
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
        ? i18n.t(i18n.m.compliance.resolve.markedEmptyDone, {
            label,
          })
        : i18n.t(i18n.m.compliance.resolveQueue.updatedToLeft, {
            label,
            parsedAmount: formatSeedAmount(parsedAmount.value, unit),
          });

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
    if (!confirm(i18n.m.compliance.resolve.confirmDiscard)) {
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
          note: i18n.m.compliance.resolveQueue.discardedFromMissingDetails,
        },
      });

      if (!response.ok) {
        problems[item.id] = i18n.m.compliance.resolve.discardError;
        return;
      }

      await resolved(
        item,
        i18n.t(i18n.m.compliance.resolveQueue.isMarkedAsDiscarded, {
          item: itemHeading(item),
        }),
      );
    } catch {
      problems[item.id] = i18n.m.common.offline;
    } finally {
      busyId = null;
    }
  }

  async function savePlantMatch(item: ResolveQueueItem) {
    if (!item.seedStockId) return;
    const plantId = selectedPlants[item.id] ?? "";
    if (!plantId) {
      problems[item.id] = i18n.m.compliance.resolve.choosePlantFirst;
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
            ? i18n.m.compliance.resolve.plantMatchBadRequest
            : i18n.m.compliance.resolve.plantMatchError;
        return;
      }

      await resolved(
        item,
        i18n.t(i18n.m.compliance.resolveQueue.isNowMatchedToAPlant, {
          item: itemHeading(item),
        }),
      );
    } catch {
      problems[item.id] = i18n.m.common.offline;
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
            .catch(() => null),
        ]);
        if (!draftRes.response.ok || (stockRes && !stockRes.response.ok)) {
          problems[item.id] = i18n.m.compliance.passports.draftLoadError;
          return;
        }
        data = draftRes.data;
        acquiredOn = stockRes?.response.ok
          ? stockRes.data?.item?.acquiredOn
          : undefined;
      } else if (item.batchId) {
        const draftRes = await api.GET(
          "/api/batches/{id}/received-passport-draft",
          {
            params: { path: { id: item.batchId } },
          },
        );
        if (!draftRes.response.ok) {
          problems[item.id] = i18n.m.compliance.passports.draftLoadError;
          return;
        }
        data = draftRes.data;
        acquiredOn = item.startedAt ? isoDay(new Date(item.startedAt)) : null;
      }
      ppMode = "yes";
      ppSupplierId = data?.supplierId ?? item.supplierId ?? "";
      ppReceivedOn = acquiredOn ?? todayIso;
      ppPartA = data?.partA ?? item.botanicalName ?? "";
      ppPartB = "";
      ppPartC = data?.partC ?? item.sourceReference ?? "";
      ppPartD = "";
      ppPartE = "";
      ppHintPartB = data?.partB ?? "";
      ppHintPartD = data?.partD ?? item.originCountry ?? "";
      ppCopiedConfirmed = false;
      ppAskedOn = item.supplierPassportAskedOn ?? todayIso;
      ppAskedNote = item.supplierPassportAskedNote ?? "";
      ppCopiedNotice = "";
      ppCertNumber = "";
      ppCertDate = acquiredOn ?? todayIso;
      passportOpenId = item.id;
    } catch {
      problems[item.id] = i18n.m.common.offline;
    } finally {
      busyId = null;
    }
  }

  async function copySupplierRequest(item: ResolveQueueItem) {
    try {
      await navigator.clipboard?.writeText(supplierPassportRequestText(item));
      ppCopiedNotice = i18n.m.compliance.resolveQueue.messageCopied;
    } catch {
      ppCopiedNotice = i18n.m.compliance.resolve.copyFallback;
    }
  }

  async function savePassport(event: SubmitEvent, item: ResolveQueueItem) {
    event.preventDefault();
    if (!item.seedStockId && !item.batchId) return;

    if (ppMode === "asked" || ppMode === "phyto") {
      if (ppMode === "phyto" && (!ppCertNumber.trim() || !ppCertDate)) {
        problems[item.id] = i18n.m.compliance.resolve.phytoRequired;
        return;
      }

      busyId = item.id;
      said = "";
      problems[item.id] = "";
      try {
        const body =
          ppMode === "asked"
            ? {
                action: "AskedSupplier",
                askedOn: ppAskedOn,
                note: optional(ppAskedNote),
              }
            : {
                action: "PhytosanitaryCertificate",
                certificateNumber: ppCertNumber.trim(),
                certificateDate: ppCertDate,
              };
        const { error, response } = item.seedStockId
          ? await api.POST("/api/seed-stock/{id}/missing-passport", {
              params: { path: { id: item.seedStockId } },
              body,
            })
          : await api.POST("/api/batches/{id}/missing-passport", {
              params: { path: { id: item.batchId! } },
              body,
            });
        if (!response.ok) {
          problems[item.id] =
            ppMode === "asked"
              ? i18n.m.compliance.passports.askedValidationError
              : certificateProblem(
                  response.status,
                  (error as { problem?: string } | undefined)?.problem,
                );
          return;
        }

        passportOpenId = null;
        if (ppMode === "asked") {
          said = i18n.t(
            i18n.m.compliance.resolveQueue.recordedThatYouAskedTheSupplier,
            { item: itemHeading(item) },
          );
          await load();
        } else {
          await resolved(
            item,
            i18n.t(
              i18n.m.compliance.resolveQueue
                .recordedPhytosanitaryCertificateFor,
              { ppCertNumber: ppCertNumber.trim(), item: itemHeading(item) },
            ),
          );
        }
      } catch {
        problems[item.id] = i18n.m.common.offline;
      } finally {
        busyId = null;
      }
      return;
    }

    if (
      !ppSupplierId ||
      !ppPartA.trim() ||
      !ppPartB.trim() ||
      !ppPartD.trim() ||
      !ppCopiedConfirmed
    ) {
      problems[item.id] = !ppCopiedConfirmed
        ? i18n.m.compliance.passports.copiedConfirmError
        : i18n.m.compliance.resolve.passportFieldsRequired;
      return;
    }

    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const { response, error } = await api.POST("/api/received-passports", {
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
          copiedFromLabelConfirmed: ppCopiedConfirmed,
        },
      });

      if (!response.ok) {
        problems[item.id] =
          (error as { message?: string } | undefined)?.message ??
          i18n.m.compliance.resolve.passportSaveError;
        return;
      }

      passportOpenId = null;
      await resolved(
        item,
        i18n.t(
          i18n.m.compliance.resolveQueue.recordedTheReceivedPlantPassportFor,
          { item: itemHeading(item) },
        ),
      );
    } catch {
      problems[item.id] = i18n.m.common.offline;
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
      problems[item.id] = i18n.m.compliance.resolve.countInvalid;
      await tick();
      document.getElementById(`resolve-count-${item.id}`)?.focus();
      return;
    }

    busyId = item.id;
    said = "";
    problems[item.id] = "";

    try {
      const label = item.containerLabel ?? "tray";
      const outcome = await screenWork.record(
        work.count(item.containerId, {
          batchId: item.batchId,
          counted,
          rough: false,
        }),
        i18n.plural(i18n.m.compliance.resolveQueue.countedPlantsIn, counted, {
          label,
        }),
      );

      if (!screenWork.isOpen()) {
        return;
      }

      if (!isRecorded(outcome)) {
        problems[item.id] = outcomeProblem(outcome);
        return;
      }

      const message =
        outcome.kind === "queued"
          ? i18n.plural(
              i18n.m.compliance.resolveQueue.savedPlantsInTrayOnThis,
              counted,
              { label },
            )
          : i18n.plural(
              i18n.m.compliance.resolveQueue.savedPlantsInTray,
              counted,
              { label },
            );
      await resolved(item, message);
    } catch {
      problems[item.id] = i18n.m.common.offline;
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
          i18n.t(
            i18n.m.compliance.resolveQueue.someoneElseHasAlreadyAnsweredFor,
            { traceabilityCode: item.traceabilityCode },
          ),
        );
        return;
      }

      if (!response.ok) {
        problems[item.id] = i18n.t(
          i18n.m.compliance.resolveQueue.theCostForBatchCouldntBe,
          { traceabilityCode: item.traceabilityCode },
        );
        return;
      }

      await resolved(item, doneMessage);
    } catch {
      problems[item.id] = i18n.m.common.offline;
    } finally {
      busyId = null;
    }
  }

  async function saveBatchCost(event: SubmitEvent, item: ResolveQueueItem) {
    event.preventDefault();
    const paid = readMoney(costInputs[item.id] ?? "");

    if (paid === null) {
      problems[item.id] = moneyProblem();
      await tick();
      document.getElementById(`resolve-cost-${item.id}`)?.focus();
      return;
    }

    await answerBatchCost(
      item,
      paid === 0 ? { answer: "Free" } : { answer: "Amount", amount: paid },
      paid === 0
        ? i18n.t(i18n.m.compliance.resolveQueue.batchIsSavedAsCostingNothing, {
            traceabilityCode: item.traceabilityCode,
          })
        : i18n.t(i18n.m.compliance.resolveQueue.theCostOfBatchIsSaved, {
            traceabilityCode: item.traceabilityCode,
          }),
    );
  }

  function batchCostNotKnown(item: ResolveQueueItem) {
    const trays = item.trays ?? [];
    if (
      trays.length === 0 &&
      !confirm(i18n.m.compliance.resolve.confirmNotKnown)
    ) {
      return;
    }

    void answerBatchCost(
      item,
      { answer: "NotKnown" },
      i18n.t(i18n.m.compliance.resolveQueue.youveSaidNobodyKnowsWhatBatch, {
        traceabilityCode: item.traceabilityCode,
      }),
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
        problem = i18n.m.compliance.resolve.enrichError;
        return;
      }

      await load();
      void loadNeeds();

      const updated = Number(data.updatedCount ?? 0);
      const remaining = Number(data.remainingCount ?? 0);
      if (updated > 0 && remaining === 0) {
        said = i18n.plural(
          i18n.m.compliance.resolveQueue.filledInBotanicalNamesForAll,
          updated,
        );
      } else if (updated > 0) {
        said = [
          i18n.plural(i18n.m.compliance.resolveQueue.updatedPlants, updated),
          i18n.plural(
            i18n.m.compliance.resolveQueue.stillNeedASpeciesCheck,
            remaining,
          ),
        ].join(" ");
      } else {
        said = i18n.plural(
          i18n.m.compliance.resolve.enrichNoneFound,
          remaining,
        );
      }
    } catch {
      problem = i18n.m.common.offline;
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
      problems[item.id] = i18n.m.compliance.resolve.botanicalValidation;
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
            ? i18n.m.compliance.resolve.botanicalValidation
            : i18n.m.compliance.resolve.botanicalSaveError;
        return;
      }

      botanicalSearchOpen[item.id] = false;
      await resolved(
        item,
        i18n.t(i18n.m.compliance.resolveQueue.botanicalNameSavedAs, {
          item: itemHeading(item),
          raw,
        }),
      );
    } catch {
      problems[item.id] = i18n.m.common.offline;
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
        problems[item.id] = i18n.m.compliance.resolve.speciesLinkError;
        return;
      }

      botanicalSearchOpen[item.id] = false;
      await resolved(
        item,
        i18n.t(i18n.m.compliance.resolveQueue.matchedTo, {
          item: itemHeading(item),
          scientificName: picked.scientificName,
        }),
      );
    } catch {
      problems[item.id] = i18n.m.common.offline;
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
        problems[item.id] = i18n.m.compliance.resolve.xylellaSaveError;
        return;
      }

      await resolved(
        item,
        xylellaHost
          ? i18n.t(i18n.m.compliance.resolveQueue.markedAsAXylellaHost, {
              item: itemHeading(item),
            })
          : i18n.t(i18n.m.compliance.resolveQueue.markedAsNotAXylellaHost, {
              item: itemHeading(item),
            }),
      );
    } catch {
      problems[item.id] = i18n.m.common.offline;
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
        problem = i18n.m.compliance.resolve.xylellaBulkError;
        return;
      }

      bulkXylellaConfirm = false;
      await load();
      void loadNeeds();

      const count = Number(data?.updatedCount ?? ids.length);
      said = i18n.plural(
        i18n.m.compliance.resolveQueue.confirmedNonHighRiskPlantsAs,
        count,
      );
    } catch {
      problem = i18n.m.common.offline;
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
        problem = i18n.m.compliance.resolve.xylellaAutoError;
        return;
      }

      bulkXylellaConfirm = false;
      await load();
      void loadNeeds();

      const updated = Number(data.updatedCount ?? 0);
      const remaining = Number(data.remainingUncheckedCount ?? 0);
      if (updated === 1 && remaining === 0) {
        said = i18n.m.compliance.resolveQueue.markedWhether1PlantIsA;
      } else if (updated > 1 && remaining === 0) {
        said = i18n.t(
          i18n.m.compliance.resolveQueue.markedWhetherAllPlantsAreXylella,
          { updated },
        );
      } else if (updated > 0) {
        said = [
          i18n.plural(
            i18n.m.compliance.resolveQueue.markedWhetherPlantsAreXylellaHosts,
            updated,
          ),
          i18n.plural(
            i18n.m.compliance.resolveQueue.stillNeedASpeciesCheck,
            remaining,
          ),
        ].join(" ");
      } else if (remaining === 0) {
        said = i18n.m.compliance.resolve.xylellaAutoAlreadyDone;
      } else {
        said = i18n.plural(
          i18n.m.compliance.resolve.xylellaAutoNoneFound,
          remaining,
        );
      }
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      xylellaAutoBusy = false;
    }
  }
</script>

<section class="resolve-queue stack" aria-labelledby="resolve-queue-heading">
  <h2
    id="resolve-queue-heading"
    class="visually-hidden"
    tabindex="-1"
    bind:this={queueHeading}
  >
    {i18n.m.compliance.resolveQueue.missingDetails}
  </h2>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if said}<p class="card done" role="status">{said}</p>{/if}

  {#if linkingItem && linkingItem.batchId && linkingItem.plantId && linkingItem.source}
    <LinkBatchWizard
      batchId={linkingItem.batchId}
      traceabilityCode={linkingItem.traceabilityCode ?? ""}
      plantId={linkingItem.plantId}
      plantLabel={linkingItem.plantName ?? i18n.m.compliance.resolveQueue.batch}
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
    <p class="muted">
      {i18n.m.compliance.resolve.checkingMissing}
    </p>
  {:else if queue && queue.totalCount === 0}
    <p class="note-empty muted">
      {isOwner
        ? i18n.m.compliance.resolve.emptyOwner
        : i18n.m.compliance.resolve.emptyStaff}
    </p>
  {:else if queue}
    <p class="muted page-intro">
      {i18n.m.compliance.resolve.intro}
    </p>

    <div
      class="filter-pills"
      role="group"
      aria-label={i18n.m.compliance.resolve.filterAria}
    >
      <button
        type="button"
        class="pill-filter"
        aria-pressed={filter === "all"}
        onclick={() => (filter = "all")}
      >
        {i18n.t(i18n.m.compliance.resolveQueue.all, {
          totalCount: queue.totalCount,
        })}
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
          {i18n.t(
            i18n.m.compliance.resolveQueue.singlePacketSowingsNeedTheirEmpty,
            { count: singlePacketUncertainItems.length },
          )}
        </span>
        {#if bulkEmptyConfirm}
          <div class="row">
            <button
              type="button"
              disabled={bulkBusy}
              onclick={confirmAllSinglePacketsEmpty}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              {i18n.t(i18n.m.compliance.resolve.confirmAllEmpty, {
                count: singlePacketUncertainItems.length,
              })}
            </button>
            <button
              type="button"
              class="secondary"
              disabled={bulkBusy}
              onclick={() => (bulkEmptyConfirm = false)}
            >
              {i18n.m.common.cancel}
            </button>
          </div>
        {:else}
          <button
            type="button"
            class="secondary"
            disabled={bulkBusy || !!busyId}
            onclick={() => (bulkEmptyConfirm = true)}
          >
            {i18n.t(i18n.m.compliance.resolve.markAllSingleEmpty, {
              count: singlePacketUncertainItems.length,
            })}
          </button>
        {/if}
      </div>
    {/if}

    {#if (filter === "all" || filter === "PlantBotanicalMissing") && botanicalMissingItems.length > 0}
      <div class="card row resolve-bulk-bar">
        <span>
          {i18n.plural(
            i18n.m.compliance.resolveQueue.growingPlantsNeedAFullBotanical,
            botanicalMissingItems.length,
          )}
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
            ? i18n.m.compliance.resolve.enrichingBotanical
            : i18n.m.compliance.resolve.autoFillBotanical}
        </button>
      </div>
    {/if}

    {#if (filter === "all" || filter === "PlantXylellaUnchecked") && autoCheckableXylellaItems.length > 0}
      <div class="card row resolve-bulk-bar">
        <span>
          {i18n.plural(
            i18n.m.compliance.resolveQueue.plantsHaveClearBotanicalNamesSo,
            autoCheckableXylellaItems.length,
          )}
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
            ? i18n.m.compliance.resolve.checkingXylella
            : i18n.m.compliance.resolve.autoCheckXylella}
        </button>
      </div>
    {/if}

    {#if (filter === "all" || filter === "PlantXylellaUnchecked") && nonHighRiskXylellaItems.length >= 2}
      <div class="card stack resolve-bulk-bar">
        <div class="row resolve-bulk-row">
          <span>
            {i18n.t(i18n.m.compliance.resolveQueue.unmarkedPlantsAreNotOnThe, {
              count: nonHighRiskXylellaItems.length,
            })}
          </span>
          {#if bulkXylellaConfirm}
            <div class="row">
              <button
                type="button"
                disabled={bulkBusy || enrichBusy || xylellaAutoBusy}
                onclick={confirmNonHighRiskNotXylella}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {i18n.t(i18n.m.compliance.resolve.confirmAllNotXylella, {
                  count: nonHighRiskXylellaItems.length,
                })}
              </button>
              <button
                type="button"
                class="secondary"
                disabled={bulkBusy}
                onclick={() => (bulkXylellaConfirm = false)}
              >
                {i18n.m.common.cancel}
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
              {i18n.t(i18n.m.compliance.resolve.markNonHighRiskNotHosts, {
                count: nonHighRiskXylellaItems.length,
              })}
            </button>
          {/if}
        </div>
        <p class="muted resolve-bulk-note">
          {i18n.t(i18n.m.compliance.resolveQueue.excludesHighRiskXylellaHosts, {
            GB_HIGH_RISK_XYLELLA_SUMMARY,
          })}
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
                  {Number(item.usedAmount ?? 0) > 0
                    ? i18n.t(
                        i18n.m.compliance.resolveQueue
                          .startedWithAlreadyMeasured,
                        {
                          initialAmount: formatSeedAmount(
                            Number(item.initialAmount ?? 0),
                            unit,
                          ),
                          usedAmount: formatSeedAmount(
                            Number(item.usedAmount),
                            unit,
                          ),
                        },
                      )
                    : i18n.t(i18n.m.compliance.resolveQueue.startedWith, {
                        initialAmount: formatSeedAmount(
                          Number(item.initialAmount ?? 0),
                          unit,
                        ),
                      })}
                  {formatUnmeasuredList(item)}
                </p>
                {#if item.supplierName || item.sourceReference || item.locationName}
                  <p class="muted">
                    {[
                      item.supplierName,
                      item.sourceReference
                        ? i18n.t(i18n.m.compliance.resolveQueue.lot, {
                            sourceReference: item.sourceReference,
                          })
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
                    item.sourceReference
                      ? i18n.t(i18n.m.compliance.resolveQueue.lot, {
                          sourceReference: item.sourceReference,
                        })
                      : null,
                    item.sowBy
                      ? i18n.t(i18n.m.compliance.resolveQueue.sowBy, {
                          sowBy: sowByWords(item.sowBy),
                        })
                      : null,
                    item.originCountry
                      ? originCountryWords(item.originCountry)
                      : null,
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
                    item.supplierName ??
                      i18n.m.compliance.resolve.supplierNotSet,
                    item.sourceReference
                      ? i18n.t(i18n.m.compliance.resolveQueue.lot, {
                          sourceReference: item.sourceReference,
                        })
                      : null,
                    originCountryWords(item.originCountry ?? "GB"),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {#if item.supplierPassportAskedOn}
                  <p class="muted">
                    {item.supplierPassportAskedNote
                      ? i18n.t(i18n.m.compliance.resolveQueue.askedSupplierOn, {
                          supplierPassportAskedOn: costDay(
                            item.supplierPassportAskedOn,
                          ),
                          supplierPassportAskedNote:
                            item.supplierPassportAskedNote,
                        })
                      : i18n.t(
                          i18n.m.compliance.resolveQueue.askedSupplierOn2,
                          {
                            supplierPassportAskedOn: costDay(
                              item.supplierPassportAskedOn,
                            ),
                          },
                        )}
                  </p>
                {/if}
              {:else if item.category === "TrayUncounted"}
                <p class="muted">
                  {item.stageSince
                    ? item.sownSummary
                      ? item.locationName
                        ? item.traceabilityCode
                          ? i18n.t(
                              i18n.m.compliance.resolveQueue.sinceSownBatch,
                              {
                                stage: trayStageLabel(item.stage),
                                stageSince: costDay(item.stageSince),
                                sownSummary: item.sownSummary,
                                locationName: item.locationName,
                                traceabilityCode: item.traceabilityCode,
                              },
                            )
                          : i18n.t(i18n.m.compliance.resolveQueue.sinceSown, {
                              stage: trayStageLabel(item.stage),
                              stageSince: costDay(item.stageSince),
                              sownSummary: item.sownSummary,
                              locationName: item.locationName,
                            })
                        : item.traceabilityCode
                          ? i18n.t(
                              i18n.m.compliance.resolveQueue.sinceSownBatch2,
                              {
                                stage: trayStageLabel(item.stage),
                                stageSince: costDay(item.stageSince),
                                sownSummary: item.sownSummary,
                                traceabilityCode: item.traceabilityCode,
                              },
                            )
                          : i18n.t(i18n.m.compliance.resolveQueue.sinceSown2, {
                              stage: trayStageLabel(item.stage),
                              stageSince: costDay(item.stageSince),
                              sownSummary: item.sownSummary,
                            })
                      : item.locationName
                        ? item.traceabilityCode
                          ? i18n.t(i18n.m.compliance.resolveQueue.sinceBatch, {
                              stage: trayStageLabel(item.stage),
                              stageSince: costDay(item.stageSince),
                              locationName: item.locationName,
                              traceabilityCode: item.traceabilityCode,
                            })
                          : i18n.t(i18n.m.compliance.resolveQueue.since, {
                              stage: trayStageLabel(item.stage),
                              stageSince: costDay(item.stageSince),
                              locationName: item.locationName,
                            })
                        : item.traceabilityCode
                          ? i18n.t(i18n.m.compliance.resolveQueue.sinceBatch2, {
                              stage: trayStageLabel(item.stage),
                              stageSince: costDay(item.stageSince),
                              traceabilityCode: item.traceabilityCode,
                            })
                          : i18n.t(i18n.m.compliance.resolveQueue.since2, {
                              stage: trayStageLabel(item.stage),
                              stageSince: costDay(item.stageSince),
                            })
                    : item.sownSummary
                      ? item.locationName
                        ? item.traceabilityCode
                          ? i18n.t(i18n.m.compliance.resolveQueue.sownBatch, {
                              stage: trayStageLabel(item.stage),
                              sownSummary: item.sownSummary,
                              locationName: item.locationName,
                              traceabilityCode: item.traceabilityCode,
                            })
                          : i18n.t(i18n.m.compliance.resolveQueue.sown, {
                              stage: trayStageLabel(item.stage),
                              sownSummary: item.sownSummary,
                              locationName: item.locationName,
                            })
                        : item.traceabilityCode
                          ? i18n.t(i18n.m.compliance.resolveQueue.sownBatch2, {
                              stage: trayStageLabel(item.stage),
                              sownSummary: item.sownSummary,
                              traceabilityCode: item.traceabilityCode,
                            })
                          : i18n.t(i18n.m.compliance.resolveQueue.sown2, {
                              stage: trayStageLabel(item.stage),
                              sownSummary: item.sownSummary,
                            })
                      : item.locationName
                        ? item.traceabilityCode
                          ? i18n.t(i18n.m.compliance.resolveQueue.batch3, {
                              stage: trayStageLabel(item.stage),
                              locationName: item.locationName,
                              traceabilityCode: item.traceabilityCode,
                            })
                          : `${trayStageLabel(item.stage)} · ${item.locationName}`
                        : item.traceabilityCode
                          ? i18n.t(i18n.m.compliance.resolveQueue.batch4, {
                              stage: trayStageLabel(item.stage),
                              traceabilityCode: item.traceabilityCode,
                            })
                          : `${trayStageLabel(item.stage)}`}
                </p>
              {:else if item.category === "BatchProvenanceGap"}
                <p class="muted">
                  {provenanceGapCopy(item.gapReason, item.source)}
                </p>
                <p class="muted">
                  {item.supplierName
                    ? i18n.t(i18n.m.compliance.resolveQueue.supplier, {
                        startedAt: batchDetailSentence(
                          item.startedAt,
                          item.source,
                          item.trays ?? [],
                        ),
                        supplierName: item.supplierName,
                      })
                    : `${batchDetailSentence(
                        item.startedAt,
                        item.source,
                        item.trays ?? [],
                      )}`}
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
                    ? (item.trays?.length ?? 0) > 0
                      ? i18n.plural(
                          i18n.m.compliance.resolveQueue
                            .currentlyOnlyOneWordGrowingIn,
                          item.trays!.length,
                          {
                            botanicalName: item.botanicalName.trim(),
                            trays: trayListText(item.trays!),
                          },
                        )
                      : i18n.t(
                          i18n.m.compliance.resolveQueue.currentlyOnlyOneWord,
                          { botanicalName: item.botanicalName.trim() },
                        )
                    : (item.trays?.length ?? 0) > 0
                      ? i18n.plural(
                          i18n.m.compliance.resolve.botanicalNoneInTrays,
                          item.trays!.length,
                          { trays: trayListText(item.trays!) },
                        )
                      : i18n.m.compliance.resolve.botanicalNone}
                </p>
              {:else if item.category === "PlantXylellaUnchecked"}
                <p class="muted">
                  {item.botanicalName?.trim()
                    ? (item.trays?.length ?? 0) > 0
                      ? i18n.plural(
                          i18n.m.compliance.resolveQueue.growingInTrays,
                          item.trays!.length,
                          {
                            botanicalName: item.botanicalName.trim(),
                            trays: trayListText(item.trays!),
                          },
                        )
                      : i18n.t(i18n.m.compliance.resolveQueue.inYourPlantList, {
                          botanicalName: item.botanicalName.trim(),
                        })
                    : (item.trays?.length ?? 0) > 0
                      ? i18n.plural(
                          i18n.m.compliance.resolve.growingInTrays,
                          item.trays!.length,
                          { trays: trayListText(item.trays!) },
                        )
                      : i18n.m.compliance.resolve.inYourPlantList}
                </p>
                {#if item.xylellaHighRisk}
                  <p class="xylella-risk-note">
                    {i18n.m.compliance.resolve.highRiskNote}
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
                    i18n.m.compliance.resolveQueue
                      .confirmedEmptyInMissingDetails,
                    i18n.t(i18n.m.compliance.resolve.markedEmptyDone, {
                      label: itemHeading(item),
                    }),
                  )}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {i18n.m.compliance.resolve.emptyMarkFinished}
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
                      i18n.t(i18n.m.compliance.resolveQueue.updatedToLeft, {
                        label: itemHeading(item),
                        parsedAmount: formatSeedAmount(
                          preset.value,
                          asSeedUnit(item.unit),
                        ),
                      }),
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
                {i18n.m.compliance.resolve.otherAmountLeft}
              </button>
              <button
                type="button"
                class="link-button danger-link"
                disabled={itemBusy}
                onclick={() => discardSeedStock(item)}
              >
                <Trash2 size={16} aria-hidden="true" />
                {i18n.m.compliance.resolveQueue.discardPacket}
              </button>
              {#if onOpenSeedStock && item.seedStockId}
                <button
                  type="button"
                  class="link-button"
                  disabled={itemBusy}
                  onclick={() => onOpenSeedStock!(item.seedStockId!)}
                >
                  {i18n.m.compliance.resolve.openSeedDetails}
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
                    {i18n.t(i18n.m.compliance.resolve.amountLeftUnit, {
                      unit: seedUnitLabel(asSeedUnit(item.unit), 2),
                    })}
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
                    {i18n.m.compliance.resolve.approxSeedsPerPacket}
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
                    {i18n.m.compliance.resolveQueue.saveBalance}
                  </button>
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => (otherBalanceOpen[item.id] = false)}
                  >
                    {i18n.m.common.cancel}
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
                    {i18n.t(i18n.m.compliance.resolve.searchForDescription, {
                      description: item.description,
                    })}
                  </button>
                </div>
              {/if}
              {#key prefillPlantQuery[item.id] ?? ""}
                <SeedPlantPicker
                  bind:plantId={selectedPlants[item.id]}
                  {plants}
                  label={i18n.m.compliance.resolve.matchToPlantLabel}
                  searchLabel={i18n.m.compliance.resolve.matchToPlantSearch}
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
                  {i18n.m.compliance.resolveQueue.savePlant}
                </button>
                {#if onOpenSeedStock && item.seedStockId}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => onOpenSeedStock!(item.seedStockId!)}
                  >
                    {i18n.m.compliance.resolve.openSeedDetails}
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
                    {i18n.m.compliance.resolveQueue.openBatch}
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
                <fieldset class="stack tight">
                  <legend class="field-label">
                    {i18n.m.compliance.passports.receivedQuestion}
                  </legend>
                  <label class="tick">
                    <input
                      type="radio"
                      name="pp-mode-{item.id}"
                      value="yes"
                      bind:group={ppMode}
                    />
                    {i18n.m.compliance.passports.modeYes}
                  </label>
                  <label class="tick">
                    <input
                      type="radio"
                      name="pp-mode-{item.id}"
                      value="asked"
                      bind:group={ppMode}
                    />
                    {i18n.m.compliance.passports.modeAsked}
                  </label>
                  <label class="tick">
                    <input
                      type="radio"
                      name="pp-mode-{item.id}"
                      value="phyto"
                      bind:group={ppMode}
                    />
                    {i18n.m.compliance.passports.modePhyto}
                  </label>
                </fieldset>

                {#if ppMode === "asked"}
                  <div class="card stack tight">
                    <p class="muted">
                      {i18n.m.compliance.resolve.supplierMessageIntro}
                    </p>
                    <p>{supplierPassportRequestText(item)}</p>
                    <div>
                      <button
                        type="button"
                        class="secondary"
                        onclick={() => void copySupplierRequest(item)}
                      >
                        {i18n.m.compliance.resolveQueue.copyMessage}
                      </button>
                      {#if ppCopiedNotice}
                        <span class="muted">{ppCopiedNotice}</span>
                      {/if}
                    </div>
                  </div>
                  <label>
                    {i18n.m.compliance.resolveQueue.dateYouAsked}
                    <input
                      type="date"
                      bind:value={ppAskedOn}
                      max={todayIso}
                      required
                    />
                  </label>
                  <label>
                    {i18n.m.compliance.resolveQueue.noteOptional}
                    <input
                      bind:value={ppAskedNote}
                      maxlength="500"
                      placeholder={i18n.m.compliance.resolve
                        .askedNotePlaceholder}
                    />
                  </label>
                  <p class="muted">
                    {i18n.m.compliance.resolve.staysOpenUntilArrives}
                  </p>
                {:else if ppMode === "phyto"}
                  <div class="field-row">
                    <label>
                      {i18n.m.compliance.passports.phytoNumberLabel}
                      <input
                        bind:value={ppCertNumber}
                        maxlength="100"
                        required
                        placeholder={i18n.m.compliance.resolve.phytoPlaceholder}
                      />
                    </label>
                    <label>
                      {i18n.m.compliance.passports.phytoDateLabel}
                      <input
                        type="date"
                        bind:value={ppCertDate}
                        max={todayIso}
                        required
                      />
                    </label>
                  </div>
                {:else}
                  <p class="muted">
                    {i18n.m.compliance.resolve.copyPartBDNote}
                  </p>
                  <div class="field-row">
                    <label>
                      {i18n.m.compliance.resolveQueue.supplier2}
                      <select bind:value={ppSupplierId} required>
                        <option value="">
                          {i18n.m.compliance.resolve.chooseSupplierOption}
                        </option>
                        {#each suppliers as sup (sup.id)}
                          <option value={sup.id}>{sup.name}</option>
                        {/each}
                      </select>
                    </label>
                    <label>
                      {i18n.m.compliance.resolveQueue.dateReceived}
                      <input type="date" bind:value={ppReceivedOn} required />
                    </label>
                  </div>
                  <div class="field-row">
                    <label>
                      {i18n.m.compliance.resolve.partALabel}
                      <input
                        bind:value={ppPartA}
                        required
                        placeholder={i18n.m.compliance.resolve.partAPlaceholder}
                      />
                    </label>
                    <label>
                      {i18n.m.compliance.resolve.partBLabel}
                      <input
                        bind:value={ppPartB}
                        required
                        placeholder={i18n.m.compliance.resolveQueue
                          .copyFromLabel}
                        aria-describedby="resolve-passport-part-b-note"
                      />
                      {#if ppHintPartB}
                        <span class="muted">
                          {i18n.t(
                            i18n.m.compliance.resolveQueue
                              .supplierRecordSaysCheckTheLabel,
                            { ppHintPartB },
                          )}
                        </span>
                      {/if}
                    </label>
                  </div>
                  <p
                    class="muted part-b-note"
                    id="resolve-passport-part-b-note"
                  >
                    {helpCopy.terms.receivedPartB}
                  </p>
                  <div class="field-row">
                    <label>
                      {i18n.m.compliance.resolve.partCLabel}
                      <input
                        bind:value={ppPartC}
                        placeholder={i18n.m.compliance.resolveQueue.lotNumber}
                      />
                    </label>
                    <label>
                      {i18n.m.compliance.resolve.partDLabel}
                      <input
                        bind:value={ppPartD}
                        required
                        maxlength="2"
                        autocapitalize="characters"
                        placeholder={i18n.m.compliance.resolveQueue.eGGbOrNl}
                      />
                      {#if ppHintPartD}
                        <span class="muted">
                          {i18n.t(
                            i18n.m.compliance.resolveQueue
                              .batchRecordSaysCheckTheLabel,
                            { ppHintPartD },
                          )}
                        </span>
                      {/if}
                    </label>
                  </div>
                  <label>
                    {i18n.m.compliance.resolve.partELabel}
                    <input bind:value={ppPartE} />
                  </label>
                  <label class="tick">
                    <input type="checkbox" bind:checked={ppCopiedConfirmed} />
                    {i18n.m.compliance.passports.copiedConfirmTick}
                  </label>
                {/if}
                <div class="row">
                  <button
                    type="submit"
                    disabled={itemBusy ||
                      (ppMode === "yes" && !ppCopiedConfirmed)}
                  >
                    <ShieldCheck size={16} aria-hidden="true" />
                    {ppMode === "asked"
                      ? i18n.m.compliance.resolveQueue.saveDateAsked
                      : ppMode === "phyto"
                        ? i18n.m.compliance.passports.saveCertificate
                        : i18n.m.compliance.resolveQueue.savePassport}
                  </button>
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => (passportOpenId = null)}
                  >
                    {i18n.m.common.cancel}
                  </button>
                </div>
                {#if !itemBusy && ppMode === "yes" && !ppCopiedConfirmed}
                  <p class="muted">
                    {i18n.m.compliance.passports.copiedBlockedStatus}
                  </p>
                {/if}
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
                  {i18n.m.compliance.resolve.recordReceivedPassport}
                </button>
                {#if onOpenSeedStock && item.seedStockId}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => onOpenSeedStock!(item.seedStockId!)}
                  >
                    {i18n.m.compliance.resolve.openSeedDetails}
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
                    {i18n.m.compliance.resolveQueue.openBatch}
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
                {i18n.m.compliance.resolve.howManyPlantsLabel}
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
                  {i18n.m.compliance.resolveQueue.saveCount}
                </button>
                {#if onOpenTray && item.containerLabel}
                  <button
                    type="button"
                    class="secondary"
                    disabled={itemBusy}
                    onclick={() => onOpenTray!(item.containerLabel!)}
                  >
                    {i18n.m.compliance.resolveQueue.openTray}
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
                  {i18n.m.compliance.resolve.sayWhereFrom}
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
                  {i18n.m.compliance.resolveQueue.openBatch}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              {:else if onOpenSeedStock && item.seedStockId}
                <button
                  type="button"
                  class="secondary"
                  disabled={itemBusy}
                  onclick={() => onOpenSeedStock!(item.seedStockId!)}
                >
                  {i18n.m.compliance.resolve.openSeedDetails}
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
                {i18n.t(i18n.m.compliance.resolveQueue.whatTheCostWithVat, {
                  source: costSubject(item.source ?? "SeedLot"),
                })}
              </label>
              <div class="resolve-entry">
                <input
                  id="resolve-cost-{item.id}"
                  bind:value={costInputs[item.id]}
                  inputmode="decimal"
                  autocomplete="off"
                  placeholder="e.g. 2.99"
                  aria-invalid={problems[item.id] === moneyProblem()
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
                  {i18n.m.compliance.resolveQueue.saveCost}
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
                  {i18n.m.compliance.resolve.sayWhereFrom}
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
                    i18n.t(
                      i18n.m.compliance.resolveQueue
                        .batchIsSavedAsCostingNothing,
                      { traceabilityCode: item.traceabilityCode },
                    ),
                  )}
              >
                <Gift size={16} aria-hidden="true" />
                {i18n.m.compliance.resolveQueue.itCostNothing}
              </button>
              <button
                type="button"
                class="link-button"
                disabled={itemBusy}
                onclick={() => batchCostNotKnown(item)}
              >
                <CircleHelp size={16} aria-hidden="true" />
                {i18n.m.compliance.resolveQueue.iDontKnow}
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
                  {i18n.t(i18n.m.compliance.resolveQueue.use, {
                    suggestedBotanicalName: item.suggestedBotanicalName,
                  })}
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
                {i18n.m.compliance.resolve.matchFromPlantLists}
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
                  label={i18n.m.compliance.resolve.chooseSpeciesLabel}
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
                {i18n.m.compliance.resolve.botanicalInputLabel}
              </label>
              <div class="resolve-entry">
                <input
                  id="resolve-botanical-{item.id}"
                  bind:value={botanicalInputs[item.id]}
                  autocomplete="off"
                  placeholder={i18n.m.compliance.resolve
                    .botanicalInputPlaceholder}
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
                  {i18n.m.compliance.resolve.saveBotanicalName}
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
                {i18n.m.compliance.resolveQueue.noNotAHost}
              </button>
              <button
                type="button"
                class={item.xylellaHighRisk ? undefined : "secondary"}
                disabled={itemBusy}
                onclick={() => savePlantXylella(item, true)}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                {i18n.m.compliance.resolve.yesXylellaHost}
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

  @media (max-width: 899.98px), (pointer: coarse) {
    .pill-filter {
      min-height: 2.75rem;
    }
  }

  /* The three names fit on one line of an ordinary phone. */
  @media (max-width: 639.98px) {
    .pill-filter {
      padding-inline: 0.45rem;
    }
  }

  .pill-filter:hover:not(:disabled) {
    border-color: transparent;
    background: color-mix(in srgb, var(--surface) 60%, transparent);
    color: var(--text);
  }

  .pill-filter[aria-pressed="true"],
  .pill-filter[aria-pressed="true"]:hover:not(:disabled) {
    border-color: var(--accent);
    background: var(--accent);
    box-shadow: 0 1px 3px rgb(24 38 28 / 12%);
    color: var(--on-accent);
    font-weight: 700;
  }

  .resolve-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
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

  /* With large text on a phone, the words go under the picture. */
  @container page (max-width: 17em) {
    .resolve-card-head {
      flex-wrap: wrap;
    }

    .resolve-card-copy {
      flex-basis: 100%;
    }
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
