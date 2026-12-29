<script lang="ts">
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import { assistant, type AskAbout } from "../lib/assistant.svelte";
  import { i18n } from "../lib/i18n";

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
      ? i18n.m.ask.aboutButtons.photo
      : about.kind === "place"
        ? i18n.m.ask.aboutButtons.place
        : about.kind === "tray"
          ? i18n.m.ask.aboutButtons.tray
          : about.kind === "money"
            ? i18n.m.ask.aboutButtons.money
            : about.kind === "figures"
              ? i18n.m.ask.aboutButtons.figures
              : about.kind === "seed-stock"
                ? i18n.m.ask.aboutButtons.seedStock
                : about.kind === "lifecycle"
                  ? i18n.m.ask.aboutButtons.lifecycle
                  : about.kind === "batch"
                    ? i18n.m.ask.aboutButtons.batch
                    : about.kind === "purchase"
                      ? i18n.m.ask.aboutButtons.purchase
                      : about.kind === "supplier"
                        ? i18n.m.ask.aboutButtons.supplier
                        : i18n.m.ask.aboutButtons.plant,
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
    {compact ? i18n.m.ask.aboutButtons.compact : label}
  </button>
{/if}
