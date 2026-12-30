<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import { plantThumbUrl } from "../../lib/photo";
  import type { Schemas } from "../../lib/types";
  import { plantName, type PickedPlant } from "../../lib/work";
  import Loading from "./Loading.svelte";
  import PlantThumb from "./PlantThumb.svelte";

  type Own = Pick<
    Schemas["OwnPlantResult"],
    "id" | "commonName" | "variety" | "botanicalName" | "hasPhoto"
  >;

  export type SeedPacketSearchOption = {
    id: string;
    title: string;
    subtitle: string;
    remaining: string;
    thumbUrl: string | null;
    unlinked: boolean;
    searchText: string;
  };

  let {
    recent,
    onPick,
    seedPackets = [],
    onPickSeedPacket,
    label,
    showRecent = true,
    speciesOnly = false,
    initialQuery = "",
    embedded = false,
  }: {
    recent: Own[];
    onPick: (picked: PickedPlant) => void;
    seedPackets?: SeedPacketSearchOption[];
    onPickSeedPacket?: (id: string) => void;
    label?: string;
    showRecent?: boolean;
    speciesOnly?: boolean;
    /** Searched for straight away, such as the name read from a seed packet. */
    initialQuery?: string;
    /** True when rendered inside another form, avoiding nested forms and form submits. */
    embedded?: boolean;
  } = $props();

  const resolvedLabel = $derived(label ?? i18n.m.work.plantSearch.defaultLabel);

  const shortestSearch = 3;

  let query = $state("");
  let own = $state<Own[]>([]);
  let species = $state<Schemas["SpeciesResult"][]>([]);
  let searching = $state(false);
  let unavailable = $state(false);
  let byHand = $state(false);
  let byHandProblem = $state("");
  let commonName = $state("");
  let variety = $state("");
  let botanicalName = $state("");

  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest = 0;
  let inFlight: AbortController | undefined;

  const typed = $derived(query.trim().length >= shortestSearch);
  const anyTyped = $derived(query.trim().length > 0);
  const shown = $derived(
    speciesOnly ? [] : anyTyped ? own : showRecent ? recent.slice(0, 6) : [],
  );
  const matchingPackets = $derived.by(() => {
    if (speciesOnly || !onPickSeedPacket || seedPackets.length === 0) {
      return [];
    }
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
      // If the nursery has no saved plants yet, show up to 6 unlinked seed packets right away.
      return shown.length === 0
        ? seedPackets.filter((packet) => packet.unlinked).slice(0, 6)
        : [];
    }
    return seedPackets
      .filter((packet) => {
        const haystack = packet.searchText.toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      })
      .sort((a, b) => Number(b.unlinked) - Number(a.unlinked));
  });

  function matches(plant: Own, text: string) {
    return [plant.commonName, plant.variety, plant.botanicalName].some((name) =>
      name?.toLowerCase().includes(text),
    );
  }

  async function search(text: string, id: number, signal: AbortSignal) {
    try {
      const { data, response } = await api.GET("/api/species/search", {
        params: { query: { q: text } },
        signal,
      });

      if (id === latest) {
        if (response.ok && data && !Array.isArray(data)) {
          own = Array.isArray(data.plants) ? (data.plants as Own[]) : [];
          species = Array.isArray(data.species)
            ? (data.species as Schemas["SpeciesResult"][])
            : [];
          unavailable = Boolean(data.onlineUnavailable);
        } else {
          own = recent.filter((plant) => matches(plant, text.toLowerCase()));
          species = [];
          unavailable = true;
        }
      }
    } catch {
      // No connection: the plants already on this screen can still be chosen.
      if (id === latest) {
        own = recent.filter((plant) => matches(plant, text.toLowerCase()));
        species = [];
        unavailable = true;
      }
    } finally {
      if (id === latest) {
        searching = false;
      }
    }
  }

  onMount(() => {
    if (initialQuery.trim()) {
      query = initialQuery.trim();
      typing();
    }
  });

  function typing() {
    clearTimeout(timer);
    inFlight?.abort();
    latest += 1;
    const id = latest;

    // The nursery's own plants show straight away; the online lists follow.
    // Nothing from the last search is left showing, where it could be tapped by mistake.
    const text = query.trim().toLowerCase();
    own = text ? recent.filter((plant) => matches(plant, text)) : [];
    species = [];
    unavailable = false;

    if (!typed) {
      searching = false;
      return;
    }

    searching = true;
    inFlight = new AbortController();
    const { signal } = inFlight;
    const sent = query.trim();
    timer = setTimeout(() => void search(sent, id, signal), 400);
  }

  function pickOwn(plant: Own) {
    onPick({
      kind: "plant",
      id: plant.id,
      commonName: plant.commonName,
      variety: plant.variety ?? null,
      botanicalName: plant.botanicalName ?? null,
      photoUrl: plant.hasPhoto ? plantThumbUrl(plant.id) : null,
    });
  }

  function pickSpecies(item: Schemas["SpeciesResult"]) {
    onPick({
      kind: "species",
      id: item.id,
      commonName: item.commonName ?? null,
      scientificName: item.scientificName,
      rank: item.rank,
      photoUrl: item.hasPhoto ? `/api/species/${item.id}/photo` : null,
      credit: item.photoCredit ?? null,
    });
  }

  function startByHand() {
    commonName = query.trim();
    byHandProblem = "";
    byHand = true;
  }

  function submitByHand() {
    if (!commonName.trim()) {
      byHandProblem = i18n.m.work.plantSearch.commonNameRequired;
      return;
    }
    byHandProblem = "";
    onPick({
      kind: "new",
      commonName: commonName.trim(),
      variety: variety.trim() || null,
      botanicalName: botanicalName.trim() || null,
    });
  }

  function finishByHand(event: SubmitEvent) {
    event.preventDefault();
    submitByHand();
  }

  function blockOuterEnter(event: KeyboardEvent) {
    if (embedded && event.key === "Enter") {
      event.preventDefault();
    }
  }

  function handleByHandEnter(event: KeyboardEvent) {
    if (embedded && event.key === "Enter") {
      event.preventDefault();
      submitByHand();
    }
  }
</script>

{#if byHand}
  {#if embedded}
    <div class="stack">
      {#if byHandProblem}
        <p class="problem" role="alert">{byHandProblem}</p>
      {/if}
      <label>
        {i18n.m.work.plantSearch.commonNameLabel}
        <input bind:value={commonName} onkeydown={handleByHandEnter} />
      </label>
      <label>
        {i18n.m.work.plantSearch.varietyLabel}
        <input bind:value={variety} onkeydown={handleByHandEnter} />
      </label>
      <label>
        {i18n.m.work.plantSearch.botanicalNameLabel}
        <input bind:value={botanicalName} onkeydown={handleByHandEnter} />
      </label>
      <div class="row">
        <button type="button" onclick={submitByHand}>
          {i18n.m.work.plantSearch.addThisPlant}
        </button>
        <button
          type="button"
          class="secondary"
          onclick={() => {
            byHandProblem = "";
            byHand = false;
          }}
        >
          {i18n.m.work.plantSearch.searchInstead}
        </button>
      </div>
    </div>
  {:else}
    <form class="stack" onsubmit={finishByHand}>
      <label>
        {i18n.m.work.plantSearch.commonNameLabel}
        <input bind:value={commonName} required />
      </label>
      <label>
        {i18n.m.work.plantSearch.varietyLabel}
        <input bind:value={variety} />
      </label>
      <label>
        {i18n.m.work.plantSearch.botanicalNameLabel}
        <input bind:value={botanicalName} />
      </label>
      <button type="submit">{i18n.m.common.next}</button>
      <button type="button" class="secondary" onclick={() => (byHand = false)}>
        {i18n.m.work.plantSearch.searchInstead}
      </button>
    </form>
  {/if}
{:else}
  <label>
    {resolvedLabel}
    <input
      type="search"
      bind:value={query}
      oninput={typing}
      onkeydown={blockOuterEnter}
      autocomplete="off"
      placeholder={i18n.m.work.plantSearch.placeholder}
    />
  </label>

  {#if searching}
    <Loading text={i18n.m.work.plantSearch.searching} />
  {/if}
  {#if searching && shown.length === 0}
    <div class="card-grid" aria-hidden="true">
      {#each [1, 2, 3, 4, 5, 6] as slot (slot)}
        <div class="plant-card skeleton-card">
          <span class="plant-thumb skeleton"></span>
          <span class="skeleton-lines">
            <span class="skeleton"></span>
            <span class="skeleton short"></span>
          </span>
        </div>
      {/each}
    </div>
  {/if}
  {#if unavailable}
    <p class="muted">{i18n.m.work.plantSearch.onlineUnavailable}</p>
  {/if}

  {#if shown.length > 0}
    {#if embedded}
      <p class="plant-search-group-label">
        {anyTyped
          ? i18n.m.work.plantSearch.yourPlants
          : i18n.m.work.plantSearch.recentPlants}
      </p>
    {:else}
      <h2>
        {anyTyped
          ? i18n.m.work.plantSearch.yourPlants
          : i18n.m.work.plantSearch.recentPlants}
      </h2>
    {/if}
    <div class="card-grid appear">
      {#each shown as plant (plant.id)}
        <button type="button" class="plant-card" onclick={() => pickOwn(plant)}>
          <PlantThumb url={plant.hasPhoto ? plantThumbUrl(plant.id) : null} />
          <span class="plant-names">
            <strong>{plantName(plant.commonName, plant.variety)}</strong>
            {#if plant.botanicalName}<em>{plant.botanicalName}</em>{/if}
          </span>
        </button>
      {/each}
    </div>
  {/if}

  {#if matchingPackets.length > 0 && onPickSeedPacket}
    {#if embedded}
      <p class="plant-search-group-label">
        {i18n.m.work.plantSearch.inYourSeedStore}
      </p>
    {:else}
      <h2>{i18n.m.work.plantSearch.inYourSeedStore}</h2>
    {/if}
    <div class="stack tight appear">
      {#each matchingPackets as packet (packet.id)}
        <button
          type="button"
          class="secondary seed-packet-choice"
          onclick={() => onPickSeedPacket(packet.id)}
        >
          <PlantThumb url={packet.thumbUrl} />
          <span class="seed-packet-choice-body">
            <strong>{packet.title}</strong>
            {#if packet.subtitle}
              <span class="seed-packet-choice-sub">{packet.subtitle}</span>
            {/if}
            {#if packet.unlinked}
              <span class="species-rank-pill">
                {i18n.m.work.plantSearch.unlinkedPacketBadge}
              </span>
            {/if}
          </span>
          <span class="seed-packet-choice-meta">{packet.remaining}</span>
        </button>
      {/each}
    </div>
  {/if}

  {#if species.length > 0}
    {#if embedded}
      <p class="plant-search-group-label">
        {i18n.m.work.plantSearch.otherPlants}
      </p>
    {:else}
      <h2>{i18n.m.work.plantSearch.otherPlants}</h2>
    {/if}
    <div class="card-grid appear">
      {#each species as item (item.id)}
        <button
          type="button"
          class="plant-card"
          onclick={() => pickSpecies(item)}
        >
          <PlantThumb
            url={item.hasPhoto ? `/api/species/${item.id}/photo` : null}
          />
          <span class="plant-names">
            <strong>{item.commonName ?? item.scientificName}</strong>
            {#if item.commonName}<em>{item.scientificName}</em>{/if}
            {#if item.rank?.toLowerCase() === "genus"}
              <span class="species-rank-pill">
                {i18n.m.work.plantSearch.genusOnly}
              </span>
            {/if}
          </span>
        </button>
      {/each}
    </div>
  {/if}

  {#if typed && !searching}
    {#if shown.length === 0 && species.length === 0 && matchingPackets.length === 0}
      <p class="muted">
        {i18n.t(i18n.m.work.plantSearch.nothingFound, { query: query.trim() })}
      </p>
    {/if}
    {#if !speciesOnly}
      <button type="button" class="secondary" onclick={startByHand}>
        {i18n.m.work.plantSearch.addByHand}
      </button>
    {/if}
  {/if}
{/if}

<style>
  .plant-search-group-label {
    margin: 0.2rem 0 0;
    color: var(--muted);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .species-rank-pill {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    margin-top: 0.2rem;
    padding: 0.08rem 0.45rem;
    border: 1px solid var(--callout-warm-border);
    border-radius: 999px;
    background: var(--callout-warm);
    color: var(--text);
    font-size: 0.72rem;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;
  }

  .seed-packet-choice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.7rem;
    width: 100%;
    min-width: 0;
    padding: 0.65rem 0.8rem;
    text-align: left;
  }

  .seed-packet-choice :global(.plant-thumb) {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.45rem;
  }

  .seed-packet-choice :global(.plant-thumb svg) {
    width: 1.2rem;
    height: 1.2rem;
  }

  .seed-packet-choice-body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 0.14rem;
    min-width: 0;
  }

  .seed-packet-choice-body strong,
  .seed-packet-choice-sub {
    overflow-wrap: anywhere;
    white-space: normal;
  }

  .seed-packet-choice-sub {
    color: var(--muted);
    font-size: 0.84rem;
    font-weight: 400;
  }

  .seed-packet-choice-meta {
    flex: none;
    padding: 0.16rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }

  @container page (max-width: 30rem) {
    .seed-packet-choice {
      flex-wrap: wrap;
      gap: 0.4rem 0.7rem;
    }

    .seed-packet-choice-body {
      flex-basis: 60%;
    }

    .seed-packet-choice-meta {
      margin-left: auto;
    }
  }
</style>
