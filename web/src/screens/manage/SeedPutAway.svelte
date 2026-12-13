<script lang="ts">
  import { onMount, tick } from "svelte";
  import Box from "@lucide/svelte/icons/box";
  import Plus from "@lucide/svelte/icons/plus";
  import { api } from "../../api/client";
  import { attempt } from "../../lib/types";
  import { seedOnly, type Place } from "../../lib/places";
  import type { SeedStockItem } from "../../lib/seedStock";
  import { helpCopy } from "../../lib/helpCopy";
  import HelpTip from "../HelpTip.svelte";
  let {
    items,
    locations,
    canManage,
    onCancel,
    onSaved,
    onPlaces,
  }: {
    items: SeedStockItem[];
    locations: Place[];
    canManage: boolean;
    onCancel: () => void;
    onSaved: (destination: string) => Promise<void>;
    onPlaces: (places: Place[]) => void;
  } = $props();
  let dialog = $state<HTMLDialogElement>();
  let destination = $state("");
  let requestId = crypto.randomUUID();
  let creating = $state<"SeedStore" | "SeedBox" | null>(null);
  let parentId = $state("");
  let name = $state("");
  let problem = $state("");
  let busy = $state(false);
  const parents = $derived(
    locations.filter((p) => seedOnly(p.kind) === (creating === "SeedBox")),
  );
  onMount(() => {
    dialog?.showModal();
  });
  function choose(id: string) {
    destination = id;
    requestId = crypto.randomUUID();
    problem = "";
  }
  function start(kind: "SeedStore" | "SeedBox") {
    creating = kind;
    parentId =
      parents.find((p) => p.id === destination)?.id ?? parents[0]?.id ?? "";
    problem = "";
    name = "";
  }
  async function create() {
    if (!creating || !parentId || !name.trim()) return;
    const { data, response } = await api.POST("/api/locations", {
      body: { kind: creating, name: name.trim(), parentId },
    });
    if (!data) {
      problem =
        response.status === 409
          ? "That name or place isn't available. Check where it belongs or choose another name."
          : "The place couldn't be added. Check the name and where it belongs.";
      return;
    }
    creating = null;
    const list = await api.GET("/api/locations").catch(() => null);
    if (!list?.data) {
      problem = "The place was added. Reopen Seed store to see it.";
      return;
    }
    onPlaces(list.data);
    await tick();
    choose(data.id);
  }
  async function move() {
    const { data, error } = await api.POST("/api/seed-stock/put-away", {
      body: {
        requestId,
        locationId: destination,
        seedStockIds: items.map((i) => i.id),
      },
    });
    if (!data) {
      problem =
        error?.problem === "PlaceUnavailable"
          ? "Nothing moved. That place is no longer available. Choose another place."
          : "Nothing moved. Check that all the packets are still in stock and try again.";
      return;
    }
    await onSaved(
      locations.find((p) => p.id === destination)?.path ?? "the chosen place",
    );
  }
  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    busy = true;
    try {
      await attempt(creating ? create : move, (message) => (problem = message));
    } finally {
      busy = false;
    }
  }
</script>

<dialog
  class="photo-viewer"
  aria-labelledby="put-title"
  bind:this={dialog}
  oncancel={(e) => {
    if (busy) e.preventDefault();
  }}
  onclose={onCancel}
>
  <form class="stack" onsubmit={submit}>
    <div class="heading-with-help">
      <h2 id="put-title">Put away</h2>
      <HelpTip topic="putting seed away" text={helpCopy.seedStock.putAway} />
    </div>
    <p>
      {items.length === 1
        ? (items[0].plantName ?? items[0].description)
        : items.length + " entries selected"}
    </p>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if creating}
      <label>
        {creating === "SeedBox" ? "Box name" : "Seed store name"}<input
          required
          bind:value={name}
          disabled={busy}
        />
      </label>
      <label>
        Inside<select bind:value={parentId} required disabled={busy}>
          {#each parents as place (place.id)}<option value={place.id}>
              {place.path || place.name}
            </option>{/each}
        </select>
      </label>
      <button disabled={busy || !name.trim() || !parentId} type="submit">
        {creating === "SeedBox" ? "Add this box" : "Add this seed store"}
      </button>
      <button
        class="secondary"
        disabled={busy}
        type="button"
        onclick={() => {
          creating = null;
          problem = "";
        }}
      >
        Back
      </button>
    {:else}
      <label>
        Put in<select
          value={destination}
          onchange={(e) => choose(e.currentTarget.value)}
          required
          disabled={busy}
        >
          <option value="">Choose a box or place…</option>
          {#each locations as place (place.id)}<option value={place.id}>
              {place.path || place.name}
            </option>{/each}
        </select>
      </label>
      {#if canManage}
        <div class="row">
          {#if locations.some((p) => seedOnly(p.kind))}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={() => start("SeedBox")}
            >
              <Plus size={16} aria-hidden="true" />Add a box
            </button>
          {/if}
          {#if locations.some((p) => !seedOnly(p.kind))}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={() => start("SeedStore")}
            >
              <Plus size={16} aria-hidden="true" />Add a seed store
            </button>
          {:else}<p>Add a site in Places first.</p>{/if}
        </div>
      {/if}
      <button type="submit" disabled={!destination || busy}>
        <Box size={16} aria-hidden="true" />Put away here
      </button>
      <button
        class="secondary"
        disabled={busy}
        type="button"
        onclick={onCancel}
      >
        Cancel
      </button>
    {/if}
  </form>
</dialog>
