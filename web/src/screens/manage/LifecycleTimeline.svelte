<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Check from "@lucide/svelte/icons/check";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import Link2 from "@lucide/svelte/icons/link-2";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import RouteIcon from "@lucide/svelte/icons/route";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { originCountries } from "../../lib/countries";
  import { dayLabel } from "../../lib/dates";
  import {
    asNum,
    elapsedDayLabel,
    formatLifecycleTitle,
    milestoneStops,
    provenanceGapMessage,
    type LifecycleDetail,
    type LifecycleTimelineItem,
  } from "../../lib/lifecycles";
  import { formatSeedAmount, seedStockPrefill } from "../../lib/seedStock";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { money, plantName, type BatchPrefill } from "../../lib/work";
  import EditBatch from "../work/EditBatch.svelte";
  import LinkBatchWizard from "../work/LinkBatchWizard.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";
  import LinkSeedStockWizard from "./LinkSeedStockWizard.svelte";

  let {
    detail,
    isOwner = false,
    onBack,
    onRefresh,
    onStartBatch,
    onOpenTray,
    onOpenPurchase,
    onTrace,
  }: {
    detail: LifecycleDetail;
    isOwner?: boolean;
    onBack: () => void;
    onRefresh: (notice?: string) => Promise<void>;
    onStartBatch: (prefill: BatchPrefill) => void;
    onOpenTray: (label: string) => void;
    onOpenPurchase?: (purchaseId: string) => void;
    onTrace?: (batchId: string) => void;
  } = $props();

  let notice = $state("");
  let problem = $state("");
  let busy = $state(false);

  // Active inline editor state (at most one event card open at a time).
  let openEditId = $state<string | null>(null);
  let linkingSeed = $state(false);
  let linkingBatchId = $state<string | null>(null);
  let editingBatchId = $state<string | null>(null);

  // Seed stock inline form state
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let locations = $state<Schemas["LocationResponse"][]>([]);
  let seedPlantId = $state("");
  let seedLocationId = $state("");
  let seedLot = $state("");
  let seedPerPacket = $state("");
  let seedOrigin = $state("GB");
  let seedNotes = $state("");

  // Container count / loss inline form state
  let countMode = $state<"count" | "loss">("count");
  let countValue = $state("");
  let lossReason = $state<Schemas["LossReason"]>("Disease");

  // Extra cost inline form state
  let costAmount = $state("");
  let costNote = $state("");

  // Optional batch filter when multiple sowings share one seed lot
  let batchFilter = $state<string>("all");

  const summary = $derived(detail.summary);
  const title = $derived(formatLifecycleTitle(summary));
  const stops = $derived(milestoneStops(summary));
  const visibleTimeline = $derived.by(() => {
    if (batchFilter === "all") return detail.timeline;
    return detail.timeline.filter(
      (item) => !item.batchId || item.batchId === batchFilter,
    );
  });

  const activeBatchForLink = $derived(
    linkingBatchId
      ? (detail.batches.find((b) => b.batchId === linkingBatchId) ?? null)
      : null,
  );

  onMount(async () => {
    const [plantsRes, placesRes] = await Promise.all([
      api.GET("/api/plants"),
      api.GET("/api/locations"),
    ]);
    plants = plantsRes.data ?? [];
    locations = placesRes.data ?? [];
  });

  function closeEditors() {
    openEditId = null;
    linkingSeed = false;
    linkingBatchId = null;
    editingBatchId = null;
    problem = "";
  }

  function startEditItem(item: LifecycleTimelineItem) {
    problem = "";
    notice = "";
    if (openEditId === item.id) {
      closeEditors();
      return;
    }

    if (
      item.editKind === "open-purchase" &&
      summary.purchaseId &&
      onOpenPurchase
    ) {
      onOpenPurchase(summary.purchaseId);
      return;
    }

    if (item.editKind === "link-seed-stock" && detail.seedStock) {
      closeEditors();
      linkingSeed = true;
      return;
    }

    if (item.editKind === "link-source") {
      const targetId = item.batchId ?? detail.batches[0]?.batchId ?? null;
      if (targetId) {
        closeEditors();
        linkingBatchId = targetId;
        return;
      }
    }

    if (item.editKind === "edit-batch" && item.batchId) {
      closeEditors();
      editingBatchId = item.batchId;
      openEditId = item.id;
      return;
    }

    if (item.editKind === "edit-seed-stock" && detail.seedStock) {
      const s = detail.seedStock;
      seedPlantId = s.plantId ?? "";
      seedLocationId = s.locationId ?? "";
      seedLot = s.sourceReference ?? "";
      seedPerPacket = s.seedsPerPacket != null ? String(s.seedsPerPacket) : "";
      seedOrigin = s.originCountry || "GB";
      seedNotes = s.notes ?? "";
      closeEditors();
      openEditId = item.id;
      return;
    }

    if (item.editKind === "count-container" && item.containerId) {
      const live = detail.containers.find(
        (c) => c.containerId === item.containerId,
      );
      countMode = "count";
      countValue = live
        ? String(live.quantity)
        : String(Math.abs(asNum(item.quantity)));
      lossReason = "Disease";
      closeEditors();
      openEditId = item.id;
      return;
    }

    if (item.editKind === "add-cost") {
      costAmount = "";
      costNote = "";
      closeEditors();
      openEditId = item.id;
    }
  }

  async function saveSeedStock(event: SubmitEvent) {
    event.preventDefault();
    const s = detail.seedStock;
    if (!s) return;

    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const parsedPerPkt = seedPerPacket.trim()
            ? Number.parseInt(seedPerPacket.trim(), 10)
            : null;
          const { response } = await api.PUT("/api/seed-stock/{id}", {
            params: { path: { id: s.id } },
            body: {
              description: s.description,
              unit: s.unit,
              initialAmount: s.initialAmount,
              plantId: optional(seedPlantId),
              supplierId: s.supplierId ?? null,
              locationId: optional(seedLocationId),
              seedsPerPacket:
                parsedPerPkt !== null &&
                Number.isFinite(parsedPerPkt) &&
                parsedPerPkt > 0
                  ? parsedPerPkt
                  : null,
              packetSays: s.packetSays ?? null,
              sourceReference: optional(seedLot),
              sowBy: s.sowBy ?? null,
              originCountry: seedOrigin || "GB",
              supplierDocumentRef: s.supplierDocumentRef ?? null,
              notes: optional(seedNotes),
            },
          });
          if (!response.ok) {
            problem =
              "Could not save those seed stock changes. Please check the fields and try again.";
            return;
          }
          closeEditors();
          notice = "Seed stock details saved.";
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveContainerAdjustment(
    event: SubmitEvent,
    item: LifecycleTimelineItem,
  ) {
    event.preventDefault();
    if (!item.containerId || !item.batchId) return;
    const parsed = Number.parseInt(countValue.trim(), 10);
    if (
      !Number.isFinite(parsed) ||
      parsed < 0 ||
      (countMode === "loss" && parsed <= 0)
    ) {
      problem = "Please enter a valid whole number.";
      return;
    }

    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const occurredAt = new Date().toISOString();
          const eventId = crypto.randomUUID();
          if (countMode === "count") {
            const { response } = await api.POST("/api/containers/{id}/count", {
              params: { path: { id: item.containerId! } },
              body: {
                eventId,
                occurredAt,
                batchId: item.batchId!,
                counted: parsed,
                rough: false,
              },
            });
            if (!response.ok) {
              problem = "Could not record that stock count.";
              return;
            }
            closeEditors();
            notice = `Count updated to ${parsed} on ${item.containerLabel ?? "this container"}.`;
          } else {
            const { response } = await api.POST("/api/containers/{id}/losses", {
              params: { path: { id: item.containerId! } },
              body: {
                eventId,
                occurredAt,
                batchId: item.batchId!,
                quantity: parsed,
                reason: lossReason,
                all: false,
              },
            });
            if (!response.ok) {
              problem =
                "Could not record that loss (check the quantity does not exceed the container count).";
              return;
            }
            closeEditors();
            notice = `Recorded loss of ${parsed} on ${item.containerLabel ?? "this container"}.`;
          }
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveExtraCost(event: SubmitEvent, batchId: string) {
    event.preventDefault();
    const parsed = Number.parseFloat(costAmount.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) {
      problem = "Please enter a cost greater than zero.";
      return;
    }
    if (!costNote.trim()) {
      problem = "Please describe what this cost was for.";
      return;
    }

    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const { response } = await api.POST("/api/batches/{id}/costs", {
            params: { path: { id: batchId } },
            body: {
              eventId: crypto.randomUUID(),
              occurredAt: new Date().toISOString(),
              kind: "Other",
              answer: "Amount",
              amount: Number(parsed.toFixed(2)),
              note: costNote.trim(),
            },
          });
          if (!response.ok) {
            problem = "Could not record that cost.";
            return;
          }
          closeEditors();
          notice = "Cost added to this lifecycle.";
          await onRefresh(notice);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  function sowFromSeed() {
    const s = detail.seedStock;
    if (!s) return;
    onStartBatch(seedStockPrefill(s));
  }

  function nodeTone(item: LifecycleTimelineItem): string {
    if (item.kind === "ProvenanceGap") return "gap";
    if (item.kind === "PassportIssued" || item.eventType === "Sold")
      return "sold";
    if (item.eventType === "PottedOn" || item.eventType === "Ready")
      return "current";
    return "done";
  }

  function canEdit(item: LifecycleTimelineItem): boolean {
    if (!item.editKind) return false;
    if (item.editKind === "open-purchase")
      return isOwner && !!summary.purchaseId && !!onOpenPurchase;
    if (item.editKind === "link-seed-stock")
      return isOwner && !!detail.seedStock;
    if (item.editKind === "link-source")
      return isOwner && detail.batches.length > 0;
    if (item.editKind === "add-cost") return isOwner && !!item.batchId;
    if (item.editKind === "edit-seed-stock") return !!detail.seedStock;
    if (item.editKind === "edit-batch") return !!item.batchId;
    if (item.editKind === "count-container")
      return !!item.containerId && !!item.batchId;
    return false;
  }

  function editLabel(item: LifecycleTimelineItem): string {
    if (item.editKind === "open-purchase") return "Open invoice";
    if (item.editKind === "link-seed-stock" || item.editKind === "link-source")
      return "Link now";
    if (item.editKind === "count-container") return "Update count";
    if (item.editKind === "add-cost") return "Add cost";
    return "Edit";
  }
</script>

<div class="stack lifecycle-detail">
  <div class="row lifecycle-detail-head">
    <button type="button" class="secondary" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      Back to lifecycles
    </button>
    {#if isOwner && detail.batches.length > 0 && onTrace}
      <button
        type="button"
        class="secondary"
        onclick={() => onTrace?.(detail.batches[0].batchId)}
      >
        <RouteIcon size={16} aria-hidden="true" />
        Open APHA trace
      </button>
    {/if}
  </div>

  {#if notice}
    <p class="status-banner" role="status">
      <Check size={16} aria-hidden="true" />
      <span>{notice}</span>
    </p>
  {/if}
  {#if problem}
    <p class="error-banner" role="alert">{problem}</p>
  {/if}

  {#if linkingSeed && detail.seedStock}
    <LinkSeedStockWizard
      stockItem={detail.seedStock}
      onLinked={async (msg) => {
        closeEditors();
        notice = msg;
        await onRefresh(msg);
      }}
      onCancel={closeEditors}
    />
  {:else if activeBatchForLink}
    <LinkBatchWizard
      batchId={activeBatchForLink.batchId}
      traceabilityCode={activeBatchForLink.traceabilityCode}
      plantId={activeBatchForLink.plantId}
      plantLabel={activeBatchForLink.plantName}
      source={activeBatchForLink.source}
      {isOwner}
      onLinked={async (msg) => {
        closeEditors();
        notice = msg;
        await onRefresh(msg);
      }}
      onCancel={closeEditors}
    />
  {:else}
    <!-- Header + Horizontal Milestone Rail -->
    <section class="card lifecycle-hero" aria-label="Lifecycle summary">
      <div class="lifecycle-hero-top">
        <div class="lifecycle-hero-id">
          <PlantThumb
            url={summary.hasPhoto && summary.plantId
              ? `/api/plants/${summary.plantId}/photo`
              : null}
          />
          <div>
            <h2>{title}</h2>
            <p class="muted lifecycle-hero-sub">
              {#if summary.supplierName}{summary.supplierName}{/if}
              {#if summary.purchaseReference}
                · Invoice {summary.purchaseReference}{/if}
              {#if summary.sourceReference}
                · Lot {summary.sourceReference}{/if}
              {#if summary.originCountry}
                · Origin {summary.originCountry}{/if}
            </p>
          </div>
        </div>
        <div class="row lifecycle-hero-pills">
          {#if summary.hasProvenanceGap}
            <span class="lifecycle-pill warn">
              {provenanceGapMessage(summary.provenanceGapReason)}
            </span>
          {:else if summary.passportReady}
            <span class="lifecycle-pill ok">Passport ready</span>
          {/if}
          {#if summary.seedRemainingAmount != null && summary.seedUnit}
            <span class="lifecycle-pill accent">
              {formatSeedAmount(
                summary.seedRemainingAmount,
                summary.seedUnit as Schemas["SeedStockUnit"],
              )} left in seed store
            </span>
          {/if}
        </div>
      </div>

      <div class="lifecycle-stats">
        {#if summary.seedInitialAmount != null && summary.seedUnit}
          <div class="lifecycle-stat">
            <span class="muted">Bought</span>
            <strong
              >{formatSeedAmount(
                summary.seedInitialAmount,
                summary.seedUnit as Schemas["SeedStockUnit"],
              )}</strong
            >
          </div>
        {/if}
        <div class="lifecycle-stat">
          <span class="muted">Batches</span>
          <strong>{summary.batchCount}</strong>
        </div>
        <div class="lifecycle-stat">
          <span class="muted">Growing now</span>
          <strong
            >{summary.notCounted && summary.growingNow === 0
              ? "Unmeasured"
              : summary.growingNow}</strong
          >
        </div>
        <div class="lifecycle-stat">
          <span class="muted">Lost</span>
          <strong>{summary.lostTotal}</strong>
        </div>
        <div class="lifecycle-stat">
          <span class="muted">Sold</span>
          <strong>{summary.soldTotal}</strong>
        </div>
        {#if isOwner && summary.unitCost != null}
          <div class="lifecycle-stat">
            <span class="muted">Unit cost</span>
            <strong>{money(asNum(summary.unitCost))}</strong>
          </div>
        {:else if isOwner && summary.totalCost != null}
          <div class="lifecycle-stat">
            <span class="muted">Total cost</span>
            <strong>{money(asNum(summary.totalCost))}</strong>
          </div>
        {/if}
      </div>

      <ol class="lifecycle-milestone-rail" aria-label="Lifecycle stages">
        {#each stops as stop (stop.label)}
          <li class="lifecycle-stop {stop.state}">
            <span class="lifecycle-stop-dot" aria-hidden="true"></span>
            <span class="lifecycle-stop-label">{stop.label}</span>
            <span class="lifecycle-stop-sub">{stop.sub}</span>
          </li>
        {/each}
      </ol>
    </section>

    {#if detail.batches.length > 1}
      <div
        class="row lifecycle-batch-filter"
        role="group"
        aria-label="Filter timeline by batch"
      >
        <button
          type="button"
          class="secondary"
          aria-pressed={batchFilter === "all"}
          onclick={() => (batchFilter = "all")}
        >
          All batches ({detail.batches.length})
        </button>
        {#each detail.batches as batch (batch.batchId)}
          <button
            type="button"
            class="secondary"
            aria-pressed={batchFilter === batch.batchId}
            onclick={() => (batchFilter = batch.batchId)}
          >
            {batch.traceabilityCode} ({batch.growingNow} growing)
          </button>
        {/each}
      </div>
    {/if}

    <!-- External vertical timeline spine + individual boxed event cards -->
    <ol class="lifecycle-timeline" aria-label="Crop lifecycle timeline">
      {#each visibleTimeline as item (item.id)}
        {@const tone = nodeTone(item)}
        <li class="lifecycle-t-row">
          <div class="lifecycle-t-date">
            {#if item.kind === "ProvenanceGap"}
              <span>Missing</span>
              <small>Origin</small>
            {:else}
              <span>{dayLabel(item.occurredAt.slice(0, 10))}</span>
              <small
                >{elapsedDayLabel(summary.startedAt, item.occurredAt)}</small
              >
            {/if}
          </div>

          <div class="lifecycle-t-rail" aria-hidden="true">
            <span class="lifecycle-t-node {tone}"></span>
          </div>

          <div class="lifecycle-t-slot">
            <article class="card lifecycle-event-card {tone}">
              <div class="lifecycle-event-top">
                <div class="lifecycle-event-title">
                  <span class="lifecycle-stage-tag {tone}"
                    >{item.stageLabel}</span
                  >
                  <strong>{item.headline}</strong>
                </div>
                <div class="row lifecycle-event-actions">
                  {#if item.delta}
                    <span class="lifecycle-delta">{item.delta}</span>
                  {/if}
                  {#if item.containerLabel}
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={() => onOpenTray(item.containerLabel!)}
                    >
                      <ExternalLink size={14} aria-hidden="true" />
                      {item.containerLabel}
                    </button>
                  {/if}
                  {#if canEdit(item)}
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={() => startEditItem(item)}
                    >
                      {#if item.editKind === "link-seed-stock" || item.editKind === "link-source"}
                        <Link2 size={14} aria-hidden="true" />
                      {:else}
                        <Pencil size={14} aria-hidden="true" />
                      {/if}
                      {openEditId === item.id ? "Close" : editLabel(item)}
                    </button>
                  {/if}
                </div>
              </div>

              {#if item.detail || item.actor}
                <p class="muted lifecycle-event-detail">
                  {item.detail}{#if item.detail && item.actor}
                    ·
                  {/if}{#if item.actor}Recorded by {item.actor}{/if}
                </p>
              {/if}

              {#if item.branches.length > 0}
                <div class="lifecycle-branches">
                  {#each item.branches as branch (branch.containerId)}
                    <button
                      type="button"
                      class="secondary compact-btn lifecycle-branch-chip"
                      onclick={() => onOpenTray(branch.labelCode)}
                    >
                      <code>{branch.labelCode}</code>
                      <span>
                        {branch.quantity}
                        {#if branch.potSizeName}
                          × {branch.potSizeName}{/if}
                        {#if branch.locationName}
                          · {branch.locationName}{/if}
                      </span>
                    </button>
                  {/each}
                </div>
              {/if}

              <!-- Inline editors -->
              {#if openEditId === item.id && item.editKind === "edit-seed-stock" && detail.seedStock}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={saveSeedStock}
                >
                  <div class="lifecycle-edit-grid">
                    <label>
                      Plant
                      <select bind:value={seedPlantId}>
                        <option value="">Not matched yet</option>
                        {#each plants as plant (plant.id)}
                          <option value={plant.id}
                            >{plantName(
                              plant.commonName,
                              plant.variety,
                            )}</option
                          >
                        {/each}
                      </select>
                    </label>
                    <label>
                      Storage place
                      <select bind:value={seedLocationId}>
                        <option value="">Not set</option>
                        {#each locations as place (place.id)}
                          <option value={place.id}>{place.name}</option>
                        {/each}
                      </select>
                    </label>
                    <label>
                      Lot reference
                      <input type="text" bind:value={seedLot} />
                    </label>
                    <label>
                      Seeds per packet
                      <input
                        type="text"
                        inputmode="numeric"
                        bind:value={seedPerPacket}
                      />
                    </label>
                    <label>
                      Origin country
                      <select bind:value={seedOrigin}>
                        {#each originCountries as country (country.code)}
                          <option value={country.code}
                            >{country.code} · {country.name}</option
                          >
                        {/each}
                      </select>
                    </label>
                    <label>
                      Notes
                      <input type="text" bind:value={seedNotes} />
                    </label>
                  </div>
                  <div class="row lifecycle-edit-foot">
                    <span class="muted"
                      >Changes are audited against this seed stock record.</span
                    >
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        Cancel
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        Save seed details
                      </button>
                    </div>
                  </div>
                </form>
              {:else if openEditId === item.id && item.editKind === "edit-batch" && editingBatchId}
                <div class="lifecycle-inline-edit">
                  <EditBatch
                    batchId={editingBatchId}
                    embedded={true}
                    canLinkPurchase={isOwner}
                    onSaved={async (msg) => {
                      closeEditors();
                      notice = msg;
                      await onRefresh(msg);
                    }}
                    onCancel={closeEditors}
                  />
                </div>
              {:else if openEditId === item.id && item.editKind === "count-container"}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={(e) => saveContainerAdjustment(e, item)}
                >
                  <div class="row">
                    <button
                      type="button"
                      class="secondary compact-btn"
                      aria-pressed={countMode === "count"}
                      onclick={() => (countMode = "count")}
                    >
                      Set stock count
                    </button>
                    <button
                      type="button"
                      class="secondary compact-btn"
                      aria-pressed={countMode === "loss"}
                      onclick={() => (countMode = "loss")}
                    >
                      Record loss
                    </button>
                  </div>
                  <div class="lifecycle-edit-grid">
                    <label>
                      {countMode === "count"
                        ? "Current live count"
                        : "Plants lost"}
                      <input
                        type="text"
                        inputmode="numeric"
                        bind:value={countValue}
                        required
                      />
                    </label>
                    {#if countMode === "loss"}
                      <label>
                        Reason
                        <select bind:value={lossReason}>
                          <option value="Disease">Disease</option>
                          <option value="Pests">Pests</option>
                          <option value="Weather">Weather</option>
                          <option value="Watering">Watering</option>
                          <option value="PoorQuality">Poor quality</option>
                          <option value="Other">Other</option>
                        </select>
                      </label>
                    {/if}
                  </div>
                  <div class="row lifecycle-edit-foot">
                    <span class="muted"
                      >Records a new auditable event on {item.containerLabel ??
                        "this container"}.</span
                    >
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        Cancel
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        {countMode === "count" ? "Save count" : "Record loss"}
                      </button>
                    </div>
                  </div>
                </form>
              {:else if openEditId === item.id && item.editKind === "add-cost" && item.batchId}
                <form
                  class="stack lifecycle-inline-edit"
                  onsubmit={(e) => saveExtraCost(e, item.batchId!)}
                >
                  <div class="lifecycle-edit-grid">
                    <label>
                      Amount (£)
                      <input
                        type="text"
                        inputmode="decimal"
                        bind:value={costAmount}
                        required
                      />
                    </label>
                    <label>
                      What it was for
                      <input
                        type="text"
                        bind:value={costNote}
                        placeholder="e.g. 9cm pots and peat-free compost"
                        required
                      />
                    </label>
                  </div>
                  <div class="row lifecycle-edit-foot">
                    <span class="muted"
                      >Adds an extra batch cost to unit costing.</span
                    >
                    <div class="row">
                      <button
                        type="button"
                        class="secondary compact-btn"
                        onclick={closeEditors}
                      >
                        Cancel
                      </button>
                      <button type="submit" class="compact-btn" disabled={busy}>
                        Save cost
                      </button>
                    </div>
                  </div>
                </form>
              {/if}
            </article>
          </div>
        </li>
      {/each}

      <!-- Final Next-Step Action Card on the external timeline -->
      <li class="lifecycle-t-row">
        <div class="lifecycle-t-date">
          <span>Next</span>
          <small>Live</small>
        </div>
        <div class="lifecycle-t-rail" aria-hidden="true">
          <span class="lifecycle-t-node next"></span>
        </div>
        <div class="lifecycle-t-slot">
          <div class="card lifecycle-event-card next-card">
            <div class="row lifecycle-next-actions">
              {#if detail.seedStock && asNum(detail.seedStock.remainingAmount) > 0}
                <button type="button" onclick={sowFromSeed}>
                  <Sprout size={16} aria-hidden="true" />
                  Sow from this seed
                </button>
              {/if}
              {#if detail.containers.length > 0}
                {#each detail.containers.slice(0, 3) as container (container.containerId)}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => onOpenTray(container.labelCode)}
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    Work on {container.labelCode} ({container.quantity})
                  </button>
                {/each}
              {/if}
              {#if isOwner && detail.seedStock && !detail.seedStock.purchaseLineId}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => {
                    closeEditors();
                    linkingSeed = true;
                  }}
                >
                  <Link2 size={15} aria-hidden="true" />
                  Link purchase invoice
                </button>
              {:else if isOwner && !detail.seedStock && detail.batches.length === 1 && !detail.batches[0].hasPurchaseLink}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => {
                    closeEditors();
                    linkingBatchId = detail.batches[0].batchId;
                  }}
                >
                  <Link2 size={15} aria-hidden="true" />
                  Link to seed stock or invoice
                </button>
              {/if}
              {#if isOwner && detail.batches.length > 0}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => {
                    const lastCost = detail.timeline.find(
                      (i) => i.editKind === "add-cost",
                    );
                    if (lastCost) {
                      startEditItem(lastCost);
                    } else {
                      costAmount = "";
                      costNote = "";
                      openEditId = "quick-add-cost";
                    }
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  Add cost
                </button>
              {/if}
            </div>

            {#if openEditId === "quick-add-cost" && detail.batches.length > 0}
              <form
                class="stack lifecycle-inline-edit"
                onsubmit={(e) => saveExtraCost(e, detail.batches[0].batchId)}
              >
                <div class="lifecycle-edit-grid">
                  <label>
                    Amount (£)
                    <input
                      type="text"
                      inputmode="decimal"
                      bind:value={costAmount}
                      required
                    />
                  </label>
                  <label>
                    What it was for
                    <input
                      type="text"
                      bind:value={costNote}
                      placeholder="e.g. Compost, pots or labels"
                      required
                    />
                  </label>
                </div>
                <div class="row lifecycle-edit-foot">
                  <span class="muted"
                    >Recorded on batch {detail.batches[0]
                      .traceabilityCode}.</span
                  >
                  <div class="row">
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={closeEditors}
                    >
                      Cancel
                    </button>
                    <button type="submit" class="compact-btn" disabled={busy}>
                      Save cost
                    </button>
                  </div>
                </div>
              </form>
            {/if}
          </div>
        </div>
      </li>
    </ol>
  {/if}
</div>

<style>
  .lifecycle-detail {
    gap: 1rem;
  }

  .lifecycle-detail-head {
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .lifecycle-detail-head button {
    width: auto;
  }

  .lifecycle-hero {
    display: grid;
    gap: 1rem;
  }

  .lifecycle-hero-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
  }

  .lifecycle-hero-id {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    min-width: 0;
  }

  .lifecycle-hero-id h2 {
    margin: 0;
  }

  .lifecycle-hero-sub {
    margin: 0.15rem 0 0;
    font-size: 0.9rem;
  }

  .lifecycle-hero-pills {
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lifecycle-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 600;
  }

  .lifecycle-pill.ok {
    border-color: var(--accent);
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .lifecycle-pill.accent {
    border-color: var(--line);
    background: var(--surface-subtle);
  }

  .lifecycle-pill.warn {
    border-color: var(--warning);
    color: var(--text);
  }

  .lifecycle-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.25rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }

  .lifecycle-stat {
    display: grid;
    gap: 0.1rem;
    font-variant-numeric: tabular-nums;
  }

  .lifecycle-stat span {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .lifecycle-stat strong {
    font-size: 1rem;
  }

  .lifecycle-milestone-rail {
    position: relative;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0.35rem;
    margin: 0;
    padding: 0.4rem 0 0;
    list-style: none;
  }

  @media (max-width: 40rem) {
    .lifecycle-milestone-rail {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      row-gap: 0.75rem;
    }

    .lifecycle-milestone-rail::before {
      display: none;
    }
  }

  .lifecycle-milestone-rail::before {
    content: "";
    position: absolute;
    left: 8%;
    right: 8%;
    top: 0.9rem;
    height: 2px;
    background: var(--line);
    z-index: 0;
  }

  .lifecycle-stop {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    text-align: center;
  }

  .lifecycle-stop-dot {
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    background: var(--surface);
    border: 2px solid var(--border);
  }

  .lifecycle-stop.done .lifecycle-stop-dot {
    background: var(--accent);
    border-color: var(--accent);
  }

  .lifecycle-stop.now .lifecycle-stop-dot {
    background: var(--surface);
    border: 3px solid var(--accent);
    box-shadow: 0 0 0 3px var(--accent-surface);
  }

  .lifecycle-stop.gap .lifecycle-stop-dot {
    background: var(--surface);
    border: 2px dashed var(--warning);
  }

  .lifecycle-stop-label {
    font-size: 0.78rem;
    font-weight: 600;
  }

  .lifecycle-stop-sub {
    font-size: 0.72rem;
    color: var(--muted);
  }

  .lifecycle-batch-filter {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .lifecycle-batch-filter button {
    width: auto;
  }

  /* External timeline spine + individual boxed event cards */
  .lifecycle-timeline {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lifecycle-t-row {
    display: grid;
    grid-template-columns: 5.25rem 2.25rem minmax(0, 1fr);
    align-items: stretch;
  }

  @media (max-width: 38rem) {
    .lifecycle-t-row {
      grid-template-columns: 3.75rem 1.75rem minmax(0, 1fr);
    }
  }

  .lifecycle-t-date {
    padding: 1rem 0.65rem 1rem 0;
    text-align: right;
    font-size: 0.82rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .lifecycle-t-date small {
    display: block;
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--muted);
    margin-top: 0.1rem;
  }

  .lifecycle-t-rail {
    position: relative;
  }

  .lifecycle-t-rail::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0.65rem;
    width: 2px;
    background: var(--line);
  }

  .lifecycle-t-row:first-child .lifecycle-t-rail::before {
    top: 1.45rem;
  }

  .lifecycle-t-row:last-child .lifecycle-t-rail::before {
    bottom: calc(100% - 1.45rem);
  }

  .lifecycle-t-rail::after {
    content: "";
    position: absolute;
    top: 1.4rem;
    left: 1rem;
    right: 0;
    height: 1.5px;
    background: var(--line);
  }

  .lifecycle-t-node {
    position: absolute;
    z-index: 1;
    top: 1rem;
    left: 0.25rem;
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 50%;
    background: var(--accent);
    border: 2px solid var(--bg);
    box-shadow: 0 0 0 1.5px var(--accent);
  }

  .lifecycle-t-node.current {
    background: var(--surface);
    box-shadow: 0 0 0 2px var(--accent);
  }

  .lifecycle-t-node.gap {
    background: var(--surface);
    box-shadow: 0 0 0 2px var(--warning);
  }

  .lifecycle-t-node.next {
    background: var(--surface);
    box-shadow: 0 0 0 1.5px var(--border);
  }

  .lifecycle-t-slot {
    padding-bottom: 0.8rem;
    min-width: 0;
  }

  .lifecycle-t-row:last-child .lifecycle-t-slot {
    padding-bottom: 0;
  }

  .lifecycle-event-card {
    display: grid;
    gap: 0.55rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--line);
  }

  .lifecycle-event-card.current {
    border-color: var(--accent);
  }

  .lifecycle-event-card.gap {
    border-style: dashed;
    border-color: var(--warning);
  }

  .lifecycle-event-card.next-card {
    border-style: dashed;
    background: transparent;
  }

  .lifecycle-event-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.75rem;
    align-items: center;
    justify-content: space-between;
  }

  .lifecycle-event-title {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    align-items: center;
    min-width: 0;
  }

  .lifecycle-stage-tag {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.5rem;
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .lifecycle-stage-tag.current,
  .lifecycle-stage-tag.sold {
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .lifecycle-stage-tag.gap {
    border: 1px solid var(--warning);
    color: var(--text);
  }

  .lifecycle-event-actions {
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
  }

  .lifecycle-delta {
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 0.8rem;
    padding: 0.18rem 0.5rem;
    border-radius: 0.35rem;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
  }

  .compact-btn {
    width: auto;
    min-height: 2rem;
    padding: 0.25rem 0.65rem;
    font-size: 0.85rem;
  }

  .lifecycle-event-detail {
    margin: 0;
    font-size: 0.88rem;
  }

  .lifecycle-branches {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lifecycle-branch-chip code {
    font-weight: 700;
  }

  .lifecycle-inline-edit {
    margin-top: 0.25rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
    gap: 0.75rem;
  }

  .lifecycle-edit-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.65rem;
  }

  .lifecycle-edit-foot {
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .lifecycle-next-actions {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .lifecycle-next-actions button {
    width: auto;
  }

  .status-banner {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--accent);
    border-radius: var(--radius);
    background: var(--accent-surface);
    color: var(--accent-text);
    margin: 0;
  }

  .error-banner {
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--danger, var(--warning));
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--danger, var(--text));
    margin: 0;
  }
</style>
