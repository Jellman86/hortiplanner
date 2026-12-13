<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { api } from "../../api/client";
  import { manyTraysResult } from "../../lib/manyTrays";
  import { recordForCurrentPerson } from "../../lib/queue";
  import {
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
    }[];
    /** True while work is being recorded, so the list can't change the choice underneath it. */
    busy?: boolean;
    onDone: (message: string) => void;
    onLabels: (labelCodes: string[]) => void;
    onClear: () => void;
    /** After some couldn't be done: keep just these trays chosen. */
    onKeepOnly: (ids: string[]) => void;
  } = $props();

  type Doing = "germinated" | "ready" | "move" | "treat" | null;

  let doing = $state<Doing>(untrack(() => startWith ?? null));
  // On a phone the bar stays one line until its actions are wanted, so it doesn't hide the list being chosen from.
  let expanded = $state(untrack(() => startWith === "treat"));
  let places = $state<{ id: string; label: string }[]>([]);
  let placeId = $state("");
  let product = $state("");
  let dose = $state("");
  let area = $state("");
  let problem = $state("");

  onMount(async () => {
    try {
      places = workPlaces((await api.GET("/api/locations")).data ?? []);
      placeId = places[0]?.id ?? "";
    } catch {
      places = [];
    }
  });

  async function forEachTray(
    make: (id: string) => WorkRequest,
    done: (trays: string, count: number) => string,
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
      onDone(result.message);
    } else {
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
      <button class="secondary" disabled={busy} onclick={() => (doing = null)}>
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
      <button class="secondary" disabled={busy} onclick={() => (doing = null)}>
        Cancel
      </button>
    </div>
  {:else if doing === "move"}
    <label>
      Move {count} to
      <select bind:value={placeId} disabled={busy}>
        {#each places as item (item.id)}
          <option value={item.id}>{item.label}</option>
        {/each}
      </select>
    </label>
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
      <button class="secondary" disabled={busy} onclick={() => (doing = null)}>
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
      <button class="secondary" disabled={busy} onclick={() => (doing = null)}>
        Cancel
      </button>
    </div>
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
