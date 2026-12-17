<script lang="ts">
  import FileText from "@lucide/svelte/icons/file-text";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, untrack } from "svelte";
  import { api } from "../../api/client";
  import { manyTraysResult } from "../../lib/manyTrays";
  import {
    rememberContainers,
    rememberPlaces,
    rememberedContainers,
    rememberedPlaces,
    rememberedProduction,
  } from "../../lib/offline";
  import { recordForCurrentPerson } from "../../lib/queue";
  import type { Schemas } from "../../lib/types";
  import {
    isRecorded,
    lossReasons,
    work,
    workPlaces,
    type Outcome,
    type WorkRequest,
  } from "../../lib/work";

  // One piece of work for several trays at once. Each tray is recorded on its own, so each waits on the device
  // without a signal, and one refused doesn't stop the rest.
  let {
    trays,
    startWith,
    busy = $bindable(false),
    onDone,
    onLabels,
    onClear,
    onKeepOnly,
  }: {
    startWith?: "treat";
    /** `sown` is true only when every row for the tray is still at the Sown stage. `forSale` is false if any batch is not for sale. */
    trays: {
      id: string;
      labelCode: string;
      sown: boolean;
      forSale?: boolean;
      batchIds?: string[];
    }[];
    /** True while work is being recorded, so the list can't change the choice underneath it. */
    busy?: boolean;
    onDone: (message: string) => void;
    onLabels: (labelCodes: string[]) => void;
    onClear: () => void;
    /** After some couldn't be done: keep just these trays chosen. */
    onKeepOnly: (ids: string[]) => void;
  } = $props();

  type Doing =
    "germinated" | "ready" | "move" | "treat" | "note" | "lost" | null;

  let doing = $state<Doing>(untrack(() => startWith ?? null));
  // On a phone the bar stays one line until its actions are wanted, so it doesn't hide the list being chosen from.
  let expanded = $state(untrack(() => startWith === "treat"));
  let places = $state<{ id: string; label: string }[]>([]);
  let placeId = $state("");
  let product = $state("");
  let dose = $state("");
  let area = $state("");
  let noteText = $state("");
  let lossReason = $state<Schemas["LossReason"]>(lossReasons[0].reason);
  let lossNote = $state("");
  let confirmingLoss = $state(false);
  let problem = $state("");

  const selectionKey = $derived(trays.map((tray) => tray.id).join(","));

  $effect(() => {
    void selectionKey;
    confirmingLoss = false;
  });

  onMount(async () => {
    try {
      const { data } = await api.GET("/api/locations");
      if (data) {
        rememberPlaces(data);
        places = workPlaces(data);
      } else {
        places = workPlaces(rememberedPlaces());
      }
    } catch {
      places = workPlaces(rememberedPlaces());
    }
    placeId = places[0]?.id ?? "";
  });

  function cancelDoing() {
    doing = null;
    confirmingLoss = false;
    problem = "";
  }

  async function forEachTray(
    make: (id: string) => WorkRequest,
    done: (trays: string, count: number) => string,
    afterDone?: () => void,
  ) {
    if (busy) return;
    busy = true;
    problem = "";
    // The choice is fixed when the work starts, so trays tapped meanwhile aren't half included.
    const chosen = trays.map(({ id, labelCode }) => ({ id, labelCode }));
    const results: { id: string; labelCode: string; outcome: Outcome }[] = [];
    const record = recordForCurrentPerson();

    for (const tray of chosen) {
      results.push({ ...tray, outcome: await record(make(tray.id)) });
    }

    busy = false;
    const result = manyTraysResult(done, results);

    if (result.allDone) {
      doing = null;
      expanded = false;
      afterDone?.();
      onDone(result.message);
    } else {
      problem = result.message;
      onKeepOnly(result.failed);
    }
  }

  /** Finds active batch IDs for each tray, falling back to cached device data when offline. */
  async function loadBatchMap(): Promise<{
    byContainer: Record<string, string[]>;
    online: boolean;
  }> {
    const byContainer: Record<string, string[]> = {};
    const add = (containerId: string, batchId: string) => {
      const list = byContainer[containerId] ?? [];
      if (!list.includes(batchId)) {
        list.push(batchId);
        byContainer[containerId] = list;
      }
    };

    try {
      const { data } = await api.GET("/api/containers/active");
      if (data) {
        rememberContainers(data);
        for (const container of data) {
          for (const line of container.contents) {
            if (line.notCounted || Number(line.quantity) > 0) {
              add(container.id, line.batchId);
            }
          }
        }
        return { byContainer, online: true };
      }
    } catch {
      // Offline or unreachable: fall back to what this device already remembers.
    }

    for (const container of rememberedContainers()) {
      for (const line of container.contents) {
        if (line.notCounted || Number(line.quantity) > 0) {
          add(container.id, line.batchId);
        }
      }
    }

    for (const row of rememberedProduction()) {
      if (row.notCounted || Number(row.quantity) > 0) {
        add(row.containerId, row.batchId);
      }
    }

    return { byContainer, online: false };
  }

  async function recordBulkLoss() {
    if (busy) return;
    busy = true;
    problem = "";
    const chosen = trays.map(({ id, labelCode, batchIds }) => ({
      id,
      labelCode,
      batchIds,
    }));
    const reason = lossReason;
    const reasonLabel =
      lossReasons.find((item) => item.reason === reason)?.label ?? reason;
    const trimmedNote = lossNote.trim();
    const record = recordForCurrentPerson();

    const needsLookup = chosen.some(
      (tray) => !tray.batchIds || tray.batchIds.length === 0,
    );
    const { byContainer, online } = needsLookup
      ? await loadBatchMap()
      : { byContainer: {} as Record<string, string[]>, online: true };

    const results: { id: string; labelCode: string; outcome: Outcome }[] = [];

    for (const tray of chosen) {
      const batchIds =
        tray.batchIds && tray.batchIds.length > 0
          ? tray.batchIds
          : (byContainer[tray.id] ?? []);

      if (batchIds.length === 0) {
        results.push({
          id: tray.id,
          labelCode: tray.labelCode,
          outcome: online
            ? { kind: "refused", problem: "BelowZero" }
            : { kind: "unreachable" },
        });
        continue;
      }

      let trayOutcome: Outcome | null = null;
      for (const batchId of batchIds) {
        const outcome = await record(
          work.lose(tray.id, {
            batchId,
            quantity: 0,
            reason,
            all: true,
          }),
        );
        if (!isRecorded(outcome)) {
          trayOutcome = outcome;
          break;
        }
        if (!trayOutcome || outcome.kind === "queued") {
          trayOutcome = outcome;
        }
      }

      if (trayOutcome && isRecorded(trayOutcome) && trimmedNote) {
        const noteOutcome = await record(
          work.note(tray.id, { note: trimmedNote }),
        );
        if (noteOutcome.kind === "queued" && trayOutcome.kind === "stored") {
          trayOutcome = noteOutcome;
        }
      }

      results.push({
        id: tray.id,
        labelCode: tray.labelCode,
        outcome: trayOutcome ?? { kind: "refused", problem: "BelowZero" },
      });
    }

    busy = false;
    const result = manyTraysResult(
      (n, doneCount) =>
        `${n} ${doneCount === 1 ? "was" : "were"} marked lost (${reasonLabel})`,
      results,
    );

    if (result.allDone) {
      doing = null;
      expanded = false;
      confirmingLoss = false;
      lossNote = "";
      onDone(result.message);
    } else {
      confirmingLoss = false;
      problem = result.message;
      onKeepOnly(result.failed);
    }
  }

  const allSown = $derived(
    trays.length > 0 && trays.every((tray) => tray.sown),
  );
  const allForSale = $derived(
    trays.length > 0 && trays.every((tray) => tray.forSale !== false),
  );
  const someSown = $derived(trays.some((tray) => tray.sown));
  const place = $derived(places.find((item) => item.id === placeId));
  const lossReasonLabel = $derived(
    lossReasons.find((item) => item.reason === lossReason)?.label ?? lossReason,
  );
  const count = $derived(
    `${trays.length} tray${trays.length === 1 ? "" : "s"}`,
  );
</script>

<section
  class="many-trays form-card stack"
  class:collapsed={!expanded && !doing && !problem}
  aria-label="Work on the chosen trays"
>
  <div class="row many-trays-head">
    <strong>{count} chosen</strong>
    {#if !doing}
      <button
        class="many-trays-toggle mobile-only"
        aria-expanded={expanded}
        aria-controls="many-trays-actions"
        onclick={() => (expanded = !expanded)}
      >
        {expanded ? "Hide" : "Actions"}
      </button>
    {/if}
    <button class="link-button" disabled={busy} onclick={onClear}>Clear</button>
  </div>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if doing === "germinated"}
    <p>
      Record {count} as germinated without a count? No plants are counted now, so
      count each tray later when you can.
    </p>
    {#if !allSown}
      <p class="muted">
        Some of the chosen trays aren't at the Sown stage any more, so this
        can't be recorded for them.
      </p>
    {/if}
    <div class="row">
      <button
        disabled={busy || !allSown}
        onclick={() =>
          forEachTray(
            (id) => work.germinatedWithoutCount(id),
            (n, count) =>
              `${n} ${count === 1 ? "was" : "were"} recorded as germinated without a count`,
          )}
      >
        Record germination
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        Cancel
      </button>
    </div>
  {:else if doing === "ready"}
    <p>Mark {count} ready for sale?</p>
    <div class="row">
      <button
        disabled={busy}
        onclick={() =>
          forEachTray(
            (id) => work.ready(id),
            (n, count) => `${n} ${count === 1 ? "was" : "were"} marked ready`,
          )}
      >
        Mark ready
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        Cancel
      </button>
    </div>
  {:else if doing === "move"}
    <label>
      Move {count} to
      <select bind:value={placeId} disabled={busy || places.length === 0}>
        {#each places as item (item.id)}
          <option value={item.id}>{item.label}</option>
        {/each}
      </select>
    </label>
    {#if places.length === 0}
      <p class="muted">
        No places are saved on this device yet. Reconnect to load your places
        before moving trays.
      </p>
    {/if}
    <div class="row">
      <button
        disabled={busy || !placeId}
        onclick={() =>
          forEachTray(
            (id) => work.move(id, { locationId: placeId }),
            (n, count) =>
              `${n} ${count === 1 ? "was" : "were"} moved to ${place?.label ?? "the new place"}`,
          )}
      >
        Move them
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        Cancel
      </button>
    </div>
  {:else if doing === "treat"}
    <label>
      Product <input bind:value={product} autocomplete="off" disabled={busy} />
    </label>
    <label>
      Dose <input bind:value={dose} autocomplete="off" disabled={busy} />
    </label>
    <label>
      Area or crop treated <input
        bind:value={area}
        autocomplete="off"
        disabled={busy}
      />
    </label>
    <div class="row">
      <button
        disabled={busy || !product.trim() || !dose.trim() || !area.trim()}
        onclick={() =>
          forEachTray(
            (id) =>
              work.treat(id, {
                product: product.trim(),
                dose: dose.trim(),
                area: area.trim(),
              }),
            (n) => `${product.trim()} was recorded on ${n}`,
          )}
      >
        Record treatment
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        Cancel
      </button>
    </div>
  {:else if doing === "note"}
    <label>
      Note
      <input bind:value={noteText} autocomplete="off" disabled={busy} />
    </label>
    <p class="muted">
      Notes are kept permanently. Please don't include anyone's name or contact
      details.
    </p>
    <div class="row">
      <button
        disabled={busy || !noteText.trim()}
        onclick={() =>
          forEachTray(
            (id) => work.note(id, { note: noteText.trim() }),
            (n) => `A note was added to ${n}`,
            () => (noteText = ""),
          )}
      >
        <FileText size={16} aria-hidden="true" />
        Record note
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        Cancel
      </button>
    </div>
  {:else if doing === "lost"}
    <p>
      Mark all plants in {count} as lost? This empties {trays.length === 1
        ? "the tray"
        : "each tray"}.
    </p>
    <label>
      Why were they lost?
      <select bind:value={lossReason} disabled={busy || confirmingLoss}>
        {#each lossReasons as option (option.reason)}
          <option value={option.reason}>{option.label}</option>
        {/each}
      </select>
    </label>
    <label>
      Note (optional)
      <input
        bind:value={lossNote}
        autocomplete="off"
        disabled={busy || confirmingLoss}
      />
    </label>
    <p class="muted">
      Notes are kept permanently. Please don't include anyone's name or contact
      details.
    </p>
    {#if confirmingLoss}
      <div class="card caution stack tight" role="alert">
        <p>
          <strong>
            Record all plants in {count} as lost ({lossReasonLabel})?
          </strong>
          This will empty {trays.length === 1
            ? "this tray"
            : "every chosen tray"}.
          {#if lossNote.trim()}
            Your note will also be added to {trays.length === 1
              ? "it"
              : "each one"}.
          {/if}
        </p>
        <div class="row">
          <button class="danger" disabled={busy} onclick={recordBulkLoss}>
            <Trash2 size={16} aria-hidden="true" />
            Yes, mark {count} lost
          </button>
          <button
            class="secondary"
            disabled={busy}
            onclick={() => (confirmingLoss = false)}
          >
            Go back
          </button>
        </div>
      </div>
    {:else}
      <div class="row">
        <button
          class="danger"
          disabled={busy || !lossReason}
          onclick={() => {
            confirmingLoss = true;
            problem = "";
          }}
        >
          <Trash2 size={16} aria-hidden="true" />
          Mark {count} lost
        </button>
        <button class="secondary" disabled={busy} onclick={cancelDoing}>
          Cancel
        </button>
      </div>
    {/if}
  {:else}
    <div class="many-trays-actions" id="many-trays-actions">
      {#if allSown}
        <button onclick={() => (doing = "germinated")}>Germinated</button>
      {/if}
      {#if allForSale}
        <button onclick={() => (doing = "ready")}>Mark ready</button>
      {/if}
      <button onclick={() => (doing = "move")}>Move</button>
      <button onclick={() => (doing = "treat")}>Treated</button>
      <button
        onclick={() => {
          doing = "note";
          problem = "";
        }}
      >
        <FileText size={16} aria-hidden="true" />
        Note
      </button>
      <button
        class="secondary"
        onclick={() => {
          doing = "lost";
          confirmingLoss = false;
          problem = "";
        }}
      >
        <Trash2 size={16} aria-hidden="true" />
        Lost
      </button>
      <button
        class="secondary"
        onclick={() => onLabels(trays.map((tray) => tray.labelCode))}
      >
        Print labels
      </button>
    </div>
    {#if !allForSale}
      <p class="muted many-trays-note">
        Mark ready is hidden because one or more chosen containers hold display,
        seed saving or personal use stock.
      </p>
    {/if}
    {#if someSown && !allSown}
      <p class="muted many-trays-note">
        Germinated is only for trays still at the Sown stage. To record it,
        clear these, pick Sown above and choose from there.
      </p>
    {/if}
  {/if}
  {#if busy}<p class="muted" role="status">Recording…</p>{/if}
</section>

<style>
  .many-trays .many-trays-actions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .many-trays .many-trays-actions > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }

  @media (min-width: 640px) {
    .many-trays .many-trays-actions {
      grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
    }

    .many-trays .many-trays-actions > :last-child:nth-child(odd) {
      grid-column: auto;
    }
  }
</style>
