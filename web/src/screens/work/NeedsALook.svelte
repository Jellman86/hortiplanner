<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { helpCopy } from "../../lib/helpCopy";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import { levelClass, placeNames, type Alert } from "../../lib/needs";
  import { loadNeeds, needs } from "../../lib/needs.svelte";
  import { normalizeResolveQueue, type ResolveFilter } from "../../lib/resolve";
  import { tooltip } from "../../lib/tooltip.svelte";
  import ResolveQueue from "./ResolveQueue.svelte";

  // Everything that needs this person's look, from any screen: the same list as Record work, worked out afresh on
  // the server, with anything recorded on this device that couldn't be saved first.
  let {
    alerts,
    isOwner = false,
    initialTab = "alerts",
    onGo,
    onOpenTray,
    onOpenLifecycle,
    onOpenSeedStock,
  }: {
    /** The list to show, including any work this device couldn't save. */
    alerts: Alert[];
    isOwner?: boolean;
    initialTab?: "alerts" | "resolve";
    onGo: (where: string) => void;
    onOpenTray?: (containerLabel: string) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onOpenSeedStock?: (seedStockId: string) => void;
  } = $props();

  let tab = $derived<"alerts" | "resolve">(initialTab);
  let resolveFilter = $state<ResolveFilter>("all");
  let resolveCount = $state(0);

  async function refreshResolveCount() {
    try {
      const { data, response } = await api.GET("/api/resolve");
      if (response.ok) {
        resolveCount = normalizeResolveQueue(data).totalCount;
      }
    } catch {
      // Keep quiet on the alerts tab when offline or unreachable.
    }
  }

  // Opening the list always checks both alerts and the missing-details count.
  onMount(() => {
    void loadNeeds();
    void refreshResolveCount();
  });

  // The time it was last checked, with the day too when that wasn't today.
  const checked = $derived.by(() => {
    if (needs.checkedAt === null) {
      return null;
    }

    const when = new Date(needs.checkedAt);
    const time = when.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return isoDay(when) === isoDay(new Date())
      ? time
      : `${dayLabel(isoDay(when))} at ${time}`;
  });

  function resolveFilterForAlert(kind: string): ResolveFilter {
    switch (kind) {
      case "SeedPassportMissing":
        return "SeedPassportMissing";
      case "BatchProvenanceGap":
        return "BatchProvenanceGap";
      case "BotanicalNamesMissing":
        return "PlantBotanicalMissing";
      case "XylellaChecksMissing":
        return "PlantXylellaUnchecked";
      default:
        return "all";
    }
  }

  function handleAlertAction(alert: Alert) {
    if (alert.where === "resolve") {
      resolveFilter = resolveFilterForAlert(alert.kind);
      tab = "resolve";
      return;
    }
    onGo(alert.where);
  }
</script>

<main class="page-wide needs-page stack">
  <h1>Needs a look</h1>

  <div
    class="segmented two needs-tabs"
    role="group"
    aria-label="Needs a look view"
  >
    <button
      type="button"
      aria-pressed={tab === "alerts"}
      onclick={() => (tab = "alerts")}
    >
      Alerts
    </button>
    <button
      type="button"
      aria-pressed={tab === "resolve"}
      use:tooltip={helpCopy.resolve.tab}
      onclick={() => {
        resolveFilter = "all";
        tab = "resolve";
      }}
    >
      Missing details
      {#if resolveCount > 0}
        <span class="tab-count">{resolveCount}</span>
      {/if}
    </button>
  </div>

  {#if tab === "resolve"}
    <ResolveQueue
      {isOwner}
      initialFilter={resolveFilter}
      onCountChanged={(count) => (resolveCount = count)}
      {onOpenTray}
      {onOpenLifecycle}
      {onOpenSeedStock}
    />
  {:else}
    {#if needs.failed && !needs.offline && alerts.length === 0}
      <p class="problem" role="alert">
        This list couldn't be checked just now. Please try again in a minute.
      </p>
    {/if}

    {#if needs.offline}
      <p class="card notice">
        {checked
          ? `This list was last checked at ${checked}, and there's no signal to check it again.`
          : "This list needs a signal."}
      </p>
    {/if}

    {#if alerts.length > 0}
      <div class="needs-list">
        {#each alerts as alert (alert.kind)}
          <div class="card alert-card {levelClass(alert)}">
            <strong>{alert.title}</strong>
            <span class="muted">{alert.why}</span>
            <button class="secondary" onclick={() => handleAlertAction(alert)}>
              Go to {placeNames[alert.where] ?? alert.where}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        {/each}
      </div>
    {:else if needs.loaded}
      <div class="stack">
        <p class="note-empty muted">Nothing needs a look just now.</p>
        {#if resolveCount > 0}
          <div>
            <button
              type="button"
              class="secondary"
              onclick={() => {
                resolveFilter = "all";
                tab = "resolve";
              }}
            >
              Open Missing details ({resolveCount})
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        {/if}
      </div>
    {/if}
  {/if}
</main>

<style>
  .needs-tabs {
    max-width: 28rem;
  }

  .tab-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.35rem;
    padding: 0.05rem 0.4rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--accent-surface);
    color: var(--accent-text);
    font-size: 0.78rem;
    font-weight: 700;
    line-height: 1.2;
  }
</style>
