<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Send from "@lucide/svelte/icons/send";
  import { formatNumber, i18n } from "../../lib/i18n";
  import type { Reach } from "../../lib/reach";

  // The one place Record work says there's no signal, or that work is waiting to send. Everything else on the screen
  // that couldn't be fetched stays quiet while this is up.
  let {
    reach,
    waiting,
    blocked,
    items,
    sending,
    checksAlerts,
    onSend,
  }: {
    reach: Reach;
    /** How many things are waiting to send, and how many of them are behind one that couldn't be saved. */
    waiting: number;
    blocked: number;
    /** What is waiting, in the order it was recorded. */
    items: { id: string; description: string }[];
    sending: boolean;
    /** Alerts and jobs show on this screen, so it says they can't be checked. */
    checksAlerts: boolean;
    onSend: () => void;
  } = $props();

  let open = $state(false);
  const canSend = $derived(waiting > blocked && reach !== "noSignal");
</script>

{#if reach !== "ok" || waiting > 0}
  <div
    class="card notice signal-card"
    data-testid={reach === "ok" ? undefined : "offline"}
  >
    <div class="signal-words">
      {#if reach !== "ok"}
        <strong>
          {reach === "noSignal"
            ? i18n.m.home.signal.noSignal
            : i18n.m.home.signal.cantReach}
        </strong>
      {/if}
      {#if waiting === 0}
        <span>{i18n.m.home.signal.carryOn}</span>
      {:else}
        <span data-testid="waiting">
          {#if blocked >= waiting}
            {i18n.plural(i18n.m.home.waitingBlockedAll, waiting)}
          {:else if blocked > 0}
            {i18n.plural(i18n.m.home.waitingBlockedSome, waiting, {
              blocked: formatNumber(blocked, i18n.locale),
            })}
          {:else}
            {i18n.plural(i18n.m.home.signal.waiting, waiting)}
          {/if}
        </span>
      {/if}
      {#if reach !== "ok" && checksAlerts}
        <span class="muted">{i18n.m.home.signal.alertsNotChecked}</span>
      {/if}
    </div>
    {#if waiting > 0}
      <div class="row signal-actions">
        {#if items.length > 0}
          <button
            type="button"
            class="secondary"
            aria-expanded={open}
            onclick={() => (open = !open)}
          >
            {open ? i18n.m.home.signal.hide : i18n.m.home.signal.see}
            <span class="signal-chevron" class:open aria-hidden="true">
              <ChevronDown size={16} />
            </span>
          </button>
        {/if}
        {#if canSend}
          <button
            type="button"
            class="secondary"
            disabled={sending}
            onclick={onSend}
          >
            <Send size={16} aria-hidden="true" />
            {sending
              ? i18n.m.home.banners.sending
              : i18n.m.home.banners.sendNow}
          </button>
        {/if}
      </div>
      {#if open}
        <ul class="signal-list" aria-label={i18n.m.home.signal.listAria}>
          {#each items as item (item.id)}<li>{item.description}</li>{/each}
        </ul>
      {/if}
    {/if}
  </div>
{/if}

<style>
  .signal-card {
    display: flex;
    flex-flow: row wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem 1rem;
    padding: 0.8rem 1rem;
  }

  .signal-words {
    display: flex;
    flex: 1 1 14rem;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .signal-actions {
    flex: 0 0 auto;
  }

  .signal-chevron {
    display: inline-flex;
    transition: transform 0.14s ease;
  }

  .signal-chevron.open {
    transform: rotate(180deg);
  }

  .signal-list {
    flex: 1 1 100%;
    margin: 0;
    padding: 0.6rem 0 0 1.1rem;
    border-top: 1px solid var(--line);
  }

  .signal-list li + li {
    margin-top: 0.3rem;
  }
</style>
