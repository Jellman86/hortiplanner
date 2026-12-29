<script lang="ts">
  import { tick, type Snippet } from "svelte";
  import { i18n } from "../../lib/i18n";

  // The box a label's code goes into, whether a handheld scanner types it or a person does. A scanner ends with Enter.
  let {
    onOpen,
    value = $bindable(""),
    input = $bindable(null),
    beside = false,
    more,
  }: {
    onOpen: (code: string) => void;
    value?: string;
    input?: HTMLInputElement | null;
    /** On a phone the button sits beside the box and is the quieter one, because the camera comes first there. */
    beside?: boolean;
    /** Another way in, after the button. */
    more?: Snippet;
  } = $props();

  let blank = $state(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const code = value.trim();

    if (code) {
      blank = false;
      onOpen(code);
      return;
    }

    // Taken away and put back, so pressing it again is said again.
    blank = false;
    input?.focus();
    await tick();
    blank = true;
  }
</script>

<form class="label-code-form" class:beside onsubmit={submit}>
  <label for="scan-label-input">{i18n.m.home.lookup.codeLabel}</label>
  <input
    id="scan-label-input"
    bind:this={input}
    bind:value
    oninput={() => (blank = false)}
    autocomplete="off"
    autocapitalize="characters"
    autocorrect="off"
    spellcheck="false"
    enterkeyhint="go"
    placeholder={beside
      ? i18n.m.home.lookup.codePlaceholderShort
      : i18n.m.home.lookup.codePlaceholderLong}
    aria-invalid={blank || undefined}
    aria-describedby={blank ? "scan-label-hint" : undefined}
  />
  {#if blank}
    <p id="scan-label-hint" class="problem" role="alert">
      {i18n.m.home.lookup.codeEmptyAlert}
    </p>
  {/if}
  <button type="submit" class:secondary={beside}>
    {i18n.m.home.lookup.openLabelButton}
  </button>
  {@render more?.()}
</form>

<style>
  .label-code-form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  label,
  input,
  .problem {
    flex: 1 1 100%;
    min-width: 0;
  }

  .problem {
    margin: 0;
    font-size: 0.92rem;
  }

  .label-code-form > :global(button) {
    flex: 1 1 auto;
    width: auto;
  }

  .beside input {
    flex: 1 1 9rem;
  }

  .beside > button[type="submit"] {
    flex: 0 1 auto;
  }

  /* The hint reads straight after the box it's about, and is drawn beneath the row the box shares with its button. */
  .beside .problem {
    order: 1;
  }
</style>
