<script lang="ts">
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import { shortCredit } from "../../lib/work";

  // Decorative: the plant's name is always written next to it.
  let {
    url,
    credit,
    usingSpeciesPhoto = false,
  }: {
    url?: string | null;
    credit?: string | null;
    usingSpeciesPhoto?: boolean;
  } = $props();

  let failedUrl = $state<string | null>(null);
  const caption = $derived.by(() => {
    const cleanCredit = credit ? shortCredit(credit) : "";
    if (usingSpeciesPhoto) {
      return cleanCredit
        ? `Online species photo (${cleanCredit})`
        : "Online species photo";
    }
    return cleanCredit;
  });
</script>

<figure class="plant-hero">
  {#if url && failedUrl !== url}
    <img src={url} alt="" onerror={() => (failedUrl = url)} />
  {:else}
    <span class="plant-hero-empty"><Flower2 size={56} /></span>
  {/if}
  {#if caption}<figcaption class="muted credit">
      {caption}
    </figcaption>{/if}
</figure>
