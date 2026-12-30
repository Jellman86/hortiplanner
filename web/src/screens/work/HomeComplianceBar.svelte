<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
  import ShieldAlert from "@lucide/svelte/icons/shield-alert";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import { untrack } from "svelte";
  import { api } from "../../api/client";
  import { isOn } from "../../lib/features.svelte";
  import { formatNumber, formatTimeUk, i18n } from "../../lib/i18n";
  import {
    complianceCoveredAlertKeys,
    noCoveredAlerts,
    staffComplianceCoveredAlertKeys,
  } from "../../lib/needs";
  import type { Schemas } from "../../lib/types";

  let {
    isOwner,
    refreshKey = 0,
    unreachable = false,
    registrationNotAsked = false,
    onOpenWhereWeStand,
    onStartHealthCheck,
    onOpenTray,
    onHasWorkChange,
    onCoveredAlertsChange,
  }: {
    isOwner: boolean;
    refreshKey?: number;
    /** The screen already says Hortiplanner can't be reached, so this doesn't say it again. */
    unreachable?: boolean;
    /** A new nursery hasn't yet said whether it sells in a way that needs registering, so it isn't told it must. */
    registrationNotAsked?: boolean;
    onOpenWhereWeStand: () => void;
    onStartHealthCheck?: () => void;
    onOpenTray?: (label: string) => void;
    onHasWorkChange?: (hasWork: boolean) => void;
    onCoveredAlertsChange?: (covered: ReadonlySet<string>) => void;
  } = $props();

  let ownerReport = $state<Schemas["WhereWeStandReport"] | null>(null);
  let staffHealth = $state<Schemas["StaffHomeHealth"] | null>(null);
  let failed = $state(false);
  let loaded = $state(false);

  const doToday = $derived(
    (ownerReport?.needsDoingToday ?? []).filter(
      (item) => !registrationNotAsked || item.id !== "reg-missing",
    ),
  );
  // With only the registration left out, there's nothing true to say yet: not that it's needed, nor that all is well.
  const nothingAskedYet = $derived(
    registrationNotAsked &&
      doToday.length === 0 &&
      (ownerReport?.needsDoingToday.length ?? 0) > 0,
  );

  const hasWork = $derived(
    isOn("Passports") &&
      (!loaded ||
        failed ||
        (isOwner
          ? doToday.length > 0
          : Boolean(
              staffHealth &&
              (staffHealth.activeHolds.length > 0 ||
                Number(staffHealth.duePlacesCount) > 0),
            ))),
  );

  const coveredAlerts = $derived.by((): ReadonlySet<string> => {
    if (!isOn("Passports") || !loaded || failed) return noCoveredAlerts;
    if (isOwner) {
      if (!ownerReport) return noCoveredAlerts;
      return complianceCoveredAlertKeys(
        registrationNotAsked ? ownerReport.needsDoingToday : doToday,
      );
    }
    return staffHealth
      ? staffComplianceCoveredAlertKeys(staffHealth)
      : noCoveredAlerts;
  });

  $effect(() => {
    onHasWorkChange?.(hasWork);
  });

  $effect(() => {
    onCoveredAlertsChange?.(coveredAlerts);
  });

  function duePlacesWords(health: Schemas["StaffHomeHealth"]): string {
    const shown = health.duePlaces.slice(0, 3).map((place) => place.name);
    const more = Number(health.duePlacesCount) - shown.length;
    const names = shown.join(", ");
    return more > 0
      ? i18n.t(i18n.m.work.complianceBar.andMorePlaces, {
          names,
          count: formatNumber(more, i18n.locale),
        })
      : names;
  }

  function timeOnly(iso: string): string {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return "";
    return formatTimeUk(parsed, i18n.locale);
  }

  async function load() {
    if (!isOn("Passports")) {
      loaded = true;
      failed = false;
      ownerReport = null;
      staffHealth = null;
      return;
    }

    try {
      if (isOwner) {
        const { data, response } = await api.GET("/api/where-we-stand");
        if (
          response.ok &&
          data &&
          !Array.isArray(data) &&
          Array.isArray(data.needsDoingToday)
        ) {
          ownerReport = data;
          failed = false;
        } else if (response.ok && Array.isArray(data)) {
          ownerReport = null;
          failed = false;
        } else {
          failed = true;
        }
      } else {
        const { data, response } = await api.GET("/api/staff-home-health");
        if (
          response.ok &&
          data &&
          !Array.isArray(data) &&
          Array.isArray(data.activeHolds)
        ) {
          staffHealth = data;
          failed = false;
        } else if (response.ok && Array.isArray(data)) {
          staffHealth = null;
          failed = false;
        } else {
          // What was last known stays, so a hold isn't forgotten because the server didn't answer.
          failed = true;
        }
      }
    } catch {
      failed = true;
    } finally {
      loaded = true;
    }
  }

  // Fetched afresh when Record work is, and when UK plant passports are turned on or off.
  $effect(() => {
    void refreshKey;
    void isOn("Passports");
    untrack(() => void load());
  });
</script>

{#if isOn("Passports") && loaded}
  {#if isOwner}
    {#if failed && !unreachable}
      <section
        class="card notice home-compliance"
        aria-label={i18n.m.work.complianceBar.whereWeStandAria}
      >
        <div class="home-compliance-copy">
          <strong>{i18n.m.work.complianceBar.ownerLoadFailedTitle}</strong>
          <span class="muted">
            {i18n.m.work.complianceBar.ownerLoadFailedBody}
          </span>
        </div>
        <div class="row">
          <button type="button" class="secondary" onclick={() => void load()}>
            {i18n.m.common.tryAgain}
          </button>
          <button type="button" class="secondary" onclick={onOpenWhereWeStand}>
            {i18n.m.work.complianceBar.openWhereWeStand}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </section>
    {:else if ownerReport && !nothingAskedYet}
      {@const count = doToday.length}
      <div
        class="card home-compliance"
        class:is-action={count > 0}
        class:is-clear={count === 0}
      >
        <div class="home-compliance-lead">
          <span
            class="home-compliance-icon"
            class:is-action={count > 0}
            class:is-clear={count === 0}
            aria-hidden="true"
          >
            {#if count === 0}
              <ShieldCheck size={20} />
            {:else}
              <ShieldAlert size={20} />
            {/if}
          </span>
          <div class="home-compliance-copy">
            <strong>
              {#if count === 0}
                {i18n.t(i18n.m.work.complianceBar.nothingNeedsDoing, {
                  time: timeOnly(ownerReport.checkedAt),
                })}
              {:else}
                {i18n.plural(i18n.m.work.complianceBar.thingsNeedDoing, count)}
              {/if}
            </strong>
            {#if count === 1}
              <span class="muted">
                {doToday[0].sentence}
              </span>
            {:else if count > 1}
              <span class="muted">
                {i18n.m.work.complianceBar.englandWalesMeta}
              </span>
            {/if}
          </div>
        </div>
        <button
          type="button"
          class={count > 0 ? "" : "secondary"}
          onclick={onOpenWhereWeStand}
        >
          {i18n.m.work.complianceBar.openWhereWeStand}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    {/if}
  {:else if failed && !unreachable}
    <section
      class="card notice home-compliance"
      aria-label={i18n.m.work.complianceBar.staffLoadFailedAria}
    >
      <div class="home-compliance-copy">
        <strong>{i18n.m.work.complianceBar.staffLoadFailedTitle}</strong>
      </div>
      <button type="button" class="secondary" onclick={() => void load()}>
        {i18n.m.common.tryAgain}
      </button>
    </section>
  {:else if staffHealth && (staffHealth.activeHolds.length > 0 || Number(staffHealth.duePlacesCount) > 0)}
    <div class="stack tight">
      {#if staffHealth.activeHolds.length > 0}
        <div class="card problem home-compliance" role="alert">
          <div class="home-compliance-copy">
            <strong>
              {#if staffHealth.activeHolds.length === 1}
                {i18n.t(i18n.m.work.complianceBar.singleTrayOnHold, {
                  code: staffHealth.activeHolds[0].labelCode,
                })}
              {:else}
                {i18n.plural(
                  i18n.m.work.complianceBar.multipleTraysOnHold,
                  staffHealth.activeHolds.length,
                )}
              {/if}
            </strong>
            <span>
              {i18n.t(i18n.m.work.complianceBar.doNotMoveList, {
                list: staffHealth.activeHolds
                  .map((h) =>
                    h.place ? `${h.labelCode} (${h.place})` : h.labelCode,
                  )
                  .join(", "),
              })}
            </span>
          </div>
          {#if onOpenTray && staffHealth.activeHolds.length === 1}
            <button
              type="button"
              class="secondary"
              onclick={() => onOpenTray(staffHealth!.activeHolds[0].labelCode)}
            >
              {i18n.t(i18n.m.work.complianceBar.openTray, {
                code: staffHealth.activeHolds[0].labelCode,
              })}
            </button>
          {/if}
        </div>
      {/if}

      {#if Number(staffHealth.duePlacesCount) > 0}
        <div class="card notice home-compliance">
          <div class="home-compliance-lead">
            <span class="home-compliance-icon" aria-hidden="true">
              <ClipboardCheck size={20} />
            </span>
            <div class="home-compliance-copy">
              <strong>
                {i18n.plural(
                  i18n.m.work.complianceBar.benchesDueCheck,
                  Number(staffHealth.duePlacesCount),
                )}
              </strong>
              <span class="muted">
                {duePlacesWords(staffHealth)}
              </span>
            </div>
          </div>
          {#if onStartHealthCheck}
            <button
              type="button"
              class="secondary"
              onclick={onStartHealthCheck}
            >
              {i18n.m.work.complianceBar.checkPlantHealth}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          {/if}
        </div>
      {/if}
    </div>
  {/if}
{/if}

<style>
  .home-compliance {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1rem;
    padding: 0.8rem 1rem;
  }

  .home-compliance.is-clear {
    border-color: var(--growing-border);
  }

  .home-compliance.is-action {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
  }

  .home-compliance-lead {
    display: flex;
    align-items: flex-start;
    gap: 0.7rem;
    flex: 1 1 16rem;
    min-width: 0;
  }

  .home-compliance-icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 2.15rem;
    height: 2.15rem;
    border-radius: 0.55rem;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    color: var(--primary);
  }

  .home-compliance-icon.is-clear {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .home-compliance-icon.is-action {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
    background: color-mix(in srgb, var(--problem) 10%, var(--surface));
    color: var(--problem);
  }

  .home-compliance-copy {
    display: grid;
    /* A single line sits level with the picture beside it. */
    align-content: center;
    min-height: 2.15rem;
    gap: 0.15rem;
    min-width: 0;
    flex: 1 1 14rem;
    overflow-wrap: anywhere;
  }

  /* With large text on a phone, the words go under the picture, so none is split in two. */
  @container page (max-width: 17em) {
    .home-compliance-lead {
      flex-wrap: wrap;
    }

    .home-compliance-copy {
      flex-basis: 100%;
    }
  }
</style>
