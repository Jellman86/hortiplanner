<script lang="ts">
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import { i18n } from "../../lib/i18n";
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
        ? i18n.t(i18n.m.work.plantCard.heroOnlinePhotoCredit, {
            credit: cleanCredit,
          })
        : i18n.m.work.plantCard.heroOnlinePhoto;
    }
    return cleanCredit;
  });
</script>

<figure class="plant-hero">
  {#if url && failedUrl !== url}
    <img src={url} alt="" onerror={() => (failedUrl = url)} />
  {:else}
    <span class="plant-hero-empty"><Flower2 size={36} /></span>
  {/if}
  {#if caption}<figcaption class="muted credit">
      {caption}
    </figcaption>{/if}
</figure>
