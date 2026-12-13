<script lang="ts">
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import { assistant, type AskAbout } from "../lib/assistant.svelte";

  // "Ask about this …", the same everywhere: shown only to someone who can ask, and for a photo only when the model
  // reads photos and the photo is small enough to send.
  let {
    about,
    onAsk,
    askable = true,
    before,
    name,
    compact = false,
  }: {
    about: AskAbout;
    onAsk?: (about: AskAbout) => void;
    /** For a photo: whether it's small enough to send. */
    askable?: boolean;
    /** Done first, such as closing the photo viewer. */
    before?: () => void;
    /** What a screen reader says, when the label alone would be the same for several buttons. */
    name?: string;
    compact?: boolean;
  } = $props();

  const label = $derived(
    about.kind === "photo"
      ? "Ask about this photo"
      : about.kind === "place"
        ? "Ask about this place"
        : about.kind === "tray"
          ? "Ask about this tray"
          : about.kind === "money"
            ? "Ask Hortiplanner about finances"
            : about.kind === "figures"
              ? "Ask Hortiplanner about figures"
              : about.kind === "seed-stock"
                ? "Ask Hortiplanner about this seed"
                : about.kind === "lifecycle"
                  ? "Ask Hortiplanner about this lifecycle"
                  : about.kind === "batch"
                    ? "Ask Hortiplanner about this batch"
                    : about.kind === "purchase"
                      ? "Ask Hortiplanner about this purchase"
                      : about.kind === "supplier"
                        ? "Ask Hortiplanner about this supplier"
                        : "Ask about this plant",
  );
  const shown = $derived(
    !!onAsk &&
      assistant.canAsk &&
      (about.kind !== "photo" || (assistant.readsImages && askable)),
  );
</script>

{#if shown}
  <button
    type="button"
    class={compact ? "link-button" : "secondary"}
    aria-label={name ?? (compact ? label : undefined)}
    onclick={() => {
      // Taken first: closing a photo viewer can clear the photo that "about" is worked out from.
      const asked = about;
      before?.();
      onAsk?.(asked);
    }}
  >
    <Sparkles size={compact ? 16 : 18} aria-hidden="true" />
    {compact ? "Ask" : label}
  </button>
{/if}
