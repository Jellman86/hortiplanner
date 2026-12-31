<script lang="ts">
  import Globe from "@lucide/svelte/icons/globe";
  import { i18n, LOCALE_CATALOG } from "../lib/i18n";

  let {
    compact = false,
  }: {
    /** Compact inline style for pre-sign-in screens; full section heading in Settings > My account. */
    compact?: boolean;
  } = $props();

  // Normal visitors only ever see offered locales. When tests activate an unoffered locale via
  // the test hook, include the active locale so the select displays its endonym cleanly.
  const options = $derived(
    i18n.available.some((option) => option.code === i18n.locale)
      ? i18n.available
      : [...i18n.available, LOCALE_CATALOG[i18n.locale]],
  );

  const onChange = (event: Event) => {
    const select = event.currentTarget as HTMLSelectElement;
    void i18n.set(select.value);
  };
</script>

{#if compact}
  <div class="language-picker-inline">
    <label class="language-picker-compact">
      <span class="language-picker-label">
        <Globe size={17} aria-hidden="true" />
        <span>{i18n.m.common.language.label}</span>
      </span>
      <select
        value={i18n.locale}
        disabled={i18n.loading}
        onchange={onChange}
        aria-label={i18n.m.common.language.label}
      >
        {#each options as option (option.code)}
          <option value={option.code} lang={option.bcp47}>{option.name}</option>
        {/each}
      </select>
    </label>
    {#if i18n.loading}
      <p class="muted" role="status">{i18n.m.common.language.switching}</p>
    {:else if i18n.error}
      <p class="problem" role="alert">{i18n.error}</p>
    {/if}
  </div>
{:else}
  <section class="form-card stack language-picker-section">
    <h2 class="form-heading language-picker-heading">
      <Globe size={19} aria-hidden="true" />
      <span>{i18n.m.common.language.heading}</span>
    </h2>
    <p class="muted">{i18n.m.common.language.hint}</p>
    <label>
      {i18n.m.common.language.label}
      <select value={i18n.locale} disabled={i18n.loading} onchange={onChange}>
        {#each options as option (option.code)}
          <option value={option.code} lang={option.bcp47}>{option.name}</option>
        {/each}
      </select>
    </label>
    {#if i18n.loading}
      <p class="muted" role="status">{i18n.m.common.language.switching}</p>
    {:else if i18n.error}
      <p class="problem" role="alert">{i18n.error}</p>
    {/if}
  </section>
{/if}

<style>
  .language-picker-heading {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .language-picker-inline {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    align-self: flex-end;
    max-width: 100%;
  }

  .language-picker-compact {
    display: inline-flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 0.45rem;
    font-size: 0.9rem;
  }

  .language-picker-label {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: var(--muted);
  }

  .language-picker-compact select {
    width: auto;
    min-width: 9rem;
    min-height: 2.6rem;
    padding-block: 0.25rem;
  }
</style>
