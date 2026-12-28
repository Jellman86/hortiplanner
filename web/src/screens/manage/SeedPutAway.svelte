<script lang="ts">
  import { onMount, tick } from "svelte";
  import Box from "@lucide/svelte/icons/box";
  import Plus from "@lucide/svelte/icons/plus";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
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
    const p = i18n.m.production.seedStock.putAway;
    const { data, response } = await api.POST("/api/locations", {
      body: { kind: creating, name: name.trim(), parentId },
    });
    if (!data) {
      problem = response.status === 409 ? p.placeConflict : p.placeAddFailed;
      return;
    }
    creating = null;
    const list = await api.GET("/api/locations").catch(() => null);
    if (!list?.response.ok || !list.data) {
      problem = p.placeAddedReopen;
      return;
    }
    onPlaces(list.data);
    await tick();
    choose(data.id);
  }
  async function move() {
    const p = i18n.m.production.seedStock.putAway;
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
          ? p.movePlaceUnavailable
          : p.moveFailed;
      return;
    }
    await onSaved(
      locations.find((loc) => loc.id === destination)?.path ??
        p.chosenPlaceFallback,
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
      <h2 id="put-title">{i18n.m.production.seedStock.putAway.title}</h2>
      <HelpTip
        topic={i18n.m.production.seedStock.putAway.helpTopic}
        text={helpCopy.seedStock.putAway}
      />
    </div>
    <p>
      {items.length === 1
        ? (items[0].plantName ?? items[0].description)
        : i18n.plural(
            i18n.m.production.seedStock.putAway.entriesSelected,
            items.length,
          )}
    </p>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if creating}
      <label>
        {creating === "SeedBox"
          ? i18n.m.production.seedStock.putAway.boxNameLabel
          : i18n.m.production.seedStock.putAway.seedStoreNameLabel}<input
          required
          bind:value={name}
          disabled={busy}
        />
      </label>
      <label>
        {i18n.m.production.seedStock.putAway.insideLabel}<select
          bind:value={parentId}
          required
          disabled={busy}
        >
          {#each parents as place (place.id)}<option value={place.id}>
              {place.path || place.name}
            </option>{/each}
        </select>
      </label>
      <button disabled={busy || !name.trim() || !parentId} type="submit">
        {creating === "SeedBox"
          ? i18n.m.production.seedStock.putAway.addThisBox
          : i18n.m.production.seedStock.putAway.addThisSeedStore}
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
        {i18n.m.common.back}
      </button>
    {:else}
      <label>
        {i18n.m.production.seedStock.putAway.putInLabel}<select
          value={destination}
          onchange={(e) => choose(e.currentTarget.value)}
          required
          disabled={busy}
        >
          <option value="">
            {i18n.m.production.seedStock.putAway.chooseBoxOrPlace}
          </option>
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
              <Plus size={16} aria-hidden="true" />{i18n.m.production.seedStock
                .putAway.addBoxBtn}
            </button>
          {/if}
          {#if locations.some((p) => !seedOnly(p.kind))}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={() => start("SeedStore")}
            >
              <Plus size={16} aria-hidden="true" />{i18n.m.production.seedStock
                .putAway.addSeedStoreBtn}
            </button>
          {:else}<p>{i18n.m.production.seedStock.putAway.addSiteFirst}</p>{/if}
        </div>
      {/if}
      <button type="submit" disabled={!destination || busy}>
        <Box size={16} aria-hidden="true" />{i18n.m.production.seedStock.putAway
          .putAwayHere}
      </button>
      <button
        class="secondary"
        disabled={busy}
        type="button"
        onclick={onCancel}
      >
        {i18n.m.common.cancel}
      </button>
    {/if}
  </form>
</dialog>
