<script lang="ts">
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import { cataloguePhotoUrl } from "../../lib/photo";
  import { placeIcon } from "../../lib/placeIcons";
  import { totalsWords } from "../../lib/placeTotals";
  import { seedOnly, kindLabel, type Place } from "../../lib/places";
  import type { ProductionRow } from "../../lib/production";

  // A place inside another: its newest photo, what kind of place it is, and what's growing in it.
  let {
    place,
    rows,
    onOpen,
  }: {
    place: Place;
    /** What's growing in it and in every place inside it. */
    rows: ProductionRow[];
    onOpen: () => void;
  } = $props();

  const photoId = $derived(place.photoIds.at(-1));
  const Icon = $derived(placeIcon(place.kind));
</script>

<button class="plant-card inside-place" onclick={onOpen}>
  {#if photoId}
    <img
      class="plant-thumb"
      src={cataloguePhotoUrl(photoId, "Small")}
      alt=""
      loading="lazy"
      decoding="async"
    />
  {:else}
    <span class="plant-thumb"><Icon size={24} aria-hidden="true" /></span>
  {/if}
  <span class="plant-names">
    <strong>{place.name}</strong>
    <em>{kindLabel(place.kind)}</em>
    {#if !seedOnly(place.kind)}<span class:muted={rows.length === 0}
        >{totalsWords(rows)}</span
      >{/if}
  </span>
  <ChevronRight size={18} aria-hidden="true" />
</button>
