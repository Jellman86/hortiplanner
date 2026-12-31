<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import PageHeader from "../PageHeader.svelte";
  import Bell from "@lucide/svelte/icons/bell";
  import Bug from "@lucide/svelte/icons/bug";
  import CalendarClock from "@lucide/svelte/icons/calendar-clock";
  import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
  import DatabaseBackup from "@lucide/svelte/icons/database-backup";
  import Link2 from "@lucide/svelte/icons/link-2";
  import Package from "@lucide/svelte/icons/package";
  import PoundSterling from "@lucide/svelte/icons/pound-sterling";
  import Receipt from "@lucide/svelte/icons/receipt";
  import ScrollText from "@lucide/svelte/icons/scroll-text";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Stamp from "@lucide/svelte/icons/stamp";
  import Thermometer from "@lucide/svelte/icons/thermometer";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { onMount, type Component } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { helpCopy } from "../../lib/helpCopy";
  import { formatNumber, formatTimeUk, i18n } from "../../lib/i18n";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import {
    alertDestination,
    alertMeta,
    levelClass,
    type Alert,
    type AlertIconKey,
  } from "../../lib/needs";
  import { loadNeeds, needs } from "../../lib/needs.svelte";
  import { normalizeResolveQueue, type ResolveFilter } from "../../lib/resolve";
  import { tooltip } from "../../lib/tooltip.svelte";
  import ResolveQueue from "./ResolveQueue.svelte";

  const iconComponents: Record<AlertIconKey, Component<{ size?: number }>> = {
    "triangle-alert": TriangleAlert,
    "database-backup": DatabaseBackup,
    stamp: Stamp,
    "calendar-clock": CalendarClock,
    "clipboard-check": ClipboardCheck,
    "scroll-text": ScrollText,
    sprout: Sprout,
    bug: Bug,
    "link-2": Link2,
    "pound-sterling": PoundSterling,
    receipt: Receipt,
    package: Package,
    thermometer: Thermometer,
    bell: Bell,
  };

  // Everything that needs this person's look, from any screen: the same list as Record work, worked out afresh on
  // the server, with anything recorded on this device that couldn't be saved first.
  let {
    alerts,
    isOwner = false,
    initialTab = "alerts",
    initialFilter = "all",
    onGo,
    onOpenTray,
    onOpenLifecycle,
    onOpenSeedStock,
  }: {
    /** The list to show, including any work this device couldn't save. */
    alerts: Alert[];
    isOwner?: boolean;
    initialTab?: "alerts" | "resolve";
    initialFilter?: ResolveFilter;
    onGo: (where: string) => void;
    onOpenTray?: (containerLabel: string) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onOpenSeedStock?: (seedStockId: string) => void;
  } = $props();

  let tab = $derived<"alerts" | "resolve">(initialTab);
  let resolveFilter = $derived<ResolveFilter>(initialFilter);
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
    const time = formatTimeUk(when, i18n.locale);
    return isoDay(when) === isoDay(new Date())
      ? time
      : i18n.t(i18n.m.common.dates.dayAt, {
          day: dayLabel(isoDay(when)),
          time,
        });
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
    onGo(alertDestination(alert));
  }

  const urgentAlerts = $derived(
    alerts.filter((alert) => alertMeta(alert).urgent),
  );
  const tidyAlerts = $derived(
    alerts.filter((alert) => !alertMeta(alert).urgent),
  );
  const hasBothGroups = $derived(
    urgentAlerts.length > 0 && tidyAlerts.length > 0,
  );
</script>

{#snippet alertCard(alert: Alert, nested: boolean)}
  {@const meta = alertMeta(alert)}
  {@const Icon = iconComponents[meta.icon]}
  {@const titleId = `alert-title-${alert.kind}`}
  <article
    class="card alert-card needs-alert-card {levelClass(alert)}"
    aria-labelledby={titleId}
  >
    <div class="alert-card-head">
      <span class="alert-card-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <span class="alert-card-kicker">{meta.kicker}</span>
      {#if Number(alert.count) > 1}
        <span class="alert-card-count" aria-hidden="true">{alert.count}</span>
      {/if}
    </div>
    <div class="alert-card-body">
      {#if nested}
        <h3 id={titleId} class="alert-card-title">{alert.title}</h3>
      {:else}
        <h2 id={titleId} class="alert-card-title">{alert.title}</h2>
      {/if}
      <p class="alert-card-why muted">{alert.why}</p>
    </div>
    <div class="alert-card-footer">
      <button
        type="button"
        class="secondary alert-card-action"
        onclick={() => handleAlertAction(alert)}
      >
        <span>{meta.actionLabel}</span>
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  </article>
{/snippet}

<main class="page-wide needs-page stack">
  <PageHeader title={i18n.m.home.needs.heading} />

  <div
    class="segmented two needs-tabs"
    role="group"
    aria-label={i18n.m.home.needs.viewAria}
  >
    <button
      type="button"
      aria-pressed={tab === "alerts"}
      use:tooltip={helpCopy.resolve.alertsTab}
      onclick={() => (tab = "alerts")}
    >
      {i18n.m.home.needs.alertsTab}
      {#if alerts.length > 0}
        <span class="tab-count">
          {formatNumber(alerts.length, i18n.locale)}
        </span>
      {/if}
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
      {i18n.m.home.needs.missingDetailsTab}
      {#if resolveCount > 0}
        <span class="tab-count">{formatNumber(resolveCount, i18n.locale)}</span>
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
        {i18n.m.home.needs.checkFailed}
      </p>
    {/if}

    {#if needs.offline}
      <p class="card notice">
        {checked
          ? i18n.t(i18n.m.home.needs.offlineCheckedAt, { checked })
          : i18n.m.home.needs.offlineNeedsSignal}
      </p>
    {/if}

    {#if alerts.length > 0}
      {#if hasBothGroups}
        <div class="needs-groups">
          <section class="needs-group" aria-labelledby="needs-urgent-heading">
            <div class="needs-group-head">
              <h2 id="needs-urgent-heading">
                {i18n.m.home.needs.needsAttention}
              </h2>
              <span class="needs-group-count" aria-hidden="true">
                {formatNumber(urgentAlerts.length, i18n.locale)}
              </span>
            </div>
            <div class="needs-list">
              {#each urgentAlerts as alert (alert.kind)}
                {@render alertCard(alert, true)}
              {/each}
            </div>
          </section>

          <section class="needs-group" aria-labelledby="needs-tidy-heading">
            <div class="needs-group-head">
              <h2 id="needs-tidy-heading">{i18n.m.home.needs.housekeeping}</h2>
              <span class="needs-group-count" aria-hidden="true">
                {formatNumber(tidyAlerts.length, i18n.locale)}
              </span>
            </div>
            <div class="needs-list">
              {#each tidyAlerts as alert (alert.kind)}
                {@render alertCard(alert, true)}
              {/each}
            </div>
          </section>
        </div>
      {:else}
        <div class="needs-list">
          {#each alerts as alert (alert.kind)}
            {@render alertCard(alert, false)}
          {/each}
        </div>
      {/if}
    {:else if needs.loaded}
      <div class="stack">
        <p class="note-empty muted">
          {isOwner
            ? i18n.m.home.needs.nothingNeedsALook
            : i18n.m.home.needs.nothingNeedsALookStaff}
        </p>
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
              {i18n.t(i18n.m.home.needs.openMissingDetails, {
                count: formatNumber(resolveCount, i18n.locale),
              })}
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

  .needs-tabs button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    white-space: nowrap;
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
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
  }

  /* On the narrowest phones the longer name takes the room it needs. */
  @container page (max-width: 21rem) {
    .needs-tabs.two {
      grid-template-columns: minmax(0, 1fr) auto;
    }
  }

  @container page (max-width: 26rem) {
    .needs-tabs button {
      gap: 0.3rem;
      padding-inline: 0.3rem;
    }

    .tab-count {
      min-width: 1.15rem;
      padding: 0 0.3rem;
      font-size: 0.72rem;
    }
  }
</style>
