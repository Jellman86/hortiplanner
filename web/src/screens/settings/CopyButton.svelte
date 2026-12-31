<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Copy from "@lucide/svelte/icons/copy";
  import { i18n } from "../../lib/i18n";

  // Copies some text and says whether it worked, on the button itself or just under it.
  let {
    text,
    label,
    copiedLabel,
    main = false,
  }: {
    text: string;
    label: string;
    copiedLabel?: string;
    /** The one thing to do next, such as copying a key that is only shown once. */
    main?: boolean;
  } = $props();

  let copiedText = $state<string | null>(null);
  let failed = $state(false);
  const copied = $derived(copiedText === text);

  async function copy() {
    failed = false;
    try {
      await navigator.clipboard.writeText(text);
      copiedText = text;
    } catch {
      copiedText = null;
      failed = true;
    }
  }
</script>

<button type="button" class:secondary={!main} onclick={() => void copy()}>
  {#if copied}
    <Check size={16} aria-hidden="true" />
    {copiedLabel ?? i18n.m.settings.staff.copied}
  {:else}
    <Copy size={16} aria-hidden="true" />
    {label}
  {/if}
</button>
{#if failed}
  <p class="problem copy-failed" role="alert">
    {i18n.m.settings.apiAccess.yourBrowserCouldNotCopyThat}
  </p>
{/if}

<style>
  /* Under the button, when the button is one of a row. */
  .copy-failed {
    flex: 1 1 100%;
  }
</style>
