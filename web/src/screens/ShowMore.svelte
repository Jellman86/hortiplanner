<script lang="ts">
  import { formatNumber, i18n } from "../lib/i18n";

  // Keeps long lists fast and short on screen by showing 25 at a time with "Show more".
  let {
    shown,
    total,
    step = 25,
    noun,
    buttonLabel,
    onMore,
    onAll,
  }: {
    shown: number;
    total: number;
    step?: number;
    noun?: string;
    buttonLabel?: string;
    onMore: () => void;
    onAll?: () => void;
  } = $props();

  const remaining = $derived(Math.max(0, total - shown));
  const nextCount = $derived(Math.min(step, remaining));
  const resolvedNoun = $derived(noun ?? i18n.m.common.items);
</script>

{#if remaining > 0}
  <div class="show-more no-print">
    <p class="muted">
      {i18n.t(i18n.m.common.showingOf, {
        shown: formatNumber(shown, i18n.locale),
        total: formatNumber(total, i18n.locale),
        noun: resolvedNoun,
      })}
    </p>
    <div class="row show-more-actions">
      <button type="button" class="secondary" onclick={onMore}>
        {buttonLabel ??
          i18n.t(i18n.m.common.showMore, {
            count: formatNumber(nextCount, i18n.locale),
          })}
      </button>
      {#if onAll && remaining > step}
        <button type="button" class="link-button" onclick={onAll}>
          {i18n.t(i18n.m.common.showAll, {
            total: formatNumber(total, i18n.locale),
          })}
        </button>
      {/if}
    </div>
  </div>
{/if}

<style>
  .show-more {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding: 0.7rem 0.9rem;
    border: 1px dashed var(--border);
    border-radius: var(--radius);
  }

  .show-more p {
    margin: 0;
  }

  .show-more-actions {
    align-items: center;
  }
</style>
