<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import BellRing from "@lucide/svelte/icons/bell-ring";
  import ClipboardList from "@lucide/svelte/icons/clipboard-list";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
  import {
    alertDestination,
    alertMeta,
    forRecordWork,
    isUrgent,
    levelClass,
    placeNames,
    type Alert,
  } from "../../lib/needs";
  import { loadNeeds, needs } from "../../lib/needs.svelte";
  import type { Schemas } from "../../lib/types";

  // Jobs due today or late, to tick off; and anything in the records that wants this person's look, with why. Each
  // person gets their own list from the server: staff what is theirs to do, the owner the whole nursery's.
  let {
    onGo,
    owner = false,
    hasOtherWork = false,
    coveredByComplianceBar,
    unreachable = false,
    onAllJobs,
  }: {
    onGo: (where: string) => void;
    /** The owner always sees Jobs due, with a way to every job, so setting them up has a home. */
    owner?: boolean;
    /** Something else on Record work already needs doing (such as a plant health hold or due benches). */
    hasOtherWork?: boolean;
    /** Alert keys already summarised in Record work's plant health compliance bar, so they aren't repeated here. */
    coveredByComplianceBar?: ReadonlySet<string>;
    /** The screen already says Hortiplanner can't be reached, so this doesn't say it again. */
    unreachable?: boolean;
    onAllJobs?: () => void;
  } = $props();

  let jobs = $state<Schemas["JobSummary"][]>([]);
  // The same list as the bell, so ticking a job off here lowers its number straight away.
  const alerts = $derived(
    forRecordWork(needs.alerts, coveredByComplianceBar).filter(
      (a) =>
        a.kind !== "JobsLate" || !due.some((job) => Number(job.daysLate) > 0),
    ),
  );
  const byLevel = (a: Alert) =>
    a.level === "Problem" ? 0 : a.level === "Soon" ? 1 : 2;
  const urgent = $derived(
    alerts.filter(isUrgent).sort((a, b) => byLevel(a) - byLevel(b)),
  );
  // The owner's setting up waits here too, below the jobs, so it never pushes today's work down the screen.
  const reminders = $derived(
    alerts.filter((a) => !isUrgent(a)).sort((a, b) => byLevel(a) - byLevel(b)),
  );
  let unavailable = $state(false);
  let loaded = $state(false);
  let allDue = $state(false);
  let busyId = $state<string | null>(null);
  let problem = $state("");
  // The job last ticked off here, so a tap by mistake can be taken back.
  let lastDone = $state<{ id: string; title: string } | null>(null);

  const due = $derived(
    isOn("Jobs")
      ? jobs
          .filter((job) => job.due)
          .sort((a, b) => Number(b.daysLate) - Number(a.daysLate))
      : [],
  );

  async function load() {
    try {
      // With jobs turned off only the reminders show here.
      if (!isOn("Jobs")) {
        jobs = [];
        unavailable = false;
      } else {
        const { data, response } = await api.GET("/api/jobs");
        unavailable = !response.ok || !data;
        if (response.ok && data) jobs = data;
      }
    } catch {
      unavailable = true;
    } finally {
      loaded = true;
    }
  }

  onMount(load);

  async function done(job: Schemas["JobSummary"]) {
    busyId = job.id;
    problem = "";

    try {
      const { response } = await api.POST("/api/jobs/{id}/done", {
        params: { path: { id: job.id } },
        body: { doneOn: null },
      });
      problem = response.ok ? "" : i18n.m.home.jobsDue.markDoneFailed;
      lastDone = response.ok ? { id: job.id, title: job.title } : null;
      await Promise.all([load(), loadNeeds()]);
    } catch {
      problem = i18n.m.home.jobsDue.markDoneOffline;
    } finally {
      busyId = null;
    }
  }

  async function undo() {
    if (!lastDone) {
      return;
    }

    const job = lastDone;
    busyId = job.id;

    try {
      const { response } = await api.POST("/api/jobs/{id}/undo-done", {
        params: { path: { id: job.id } },
        body: { doneOn: null },
      });
      problem = response.ok ? "" : i18n.m.home.jobsDue.undoTooLate;
      lastDone = null;
      await Promise.all([load(), loadNeeds()]);
    } catch {
      problem = i18n.m.home.jobsDue.undoOffline;
    } finally {
      busyId = null;
    }
  }
</script>

{#snippet reminder(alert: Alert)}
  {@const meta = alertMeta(alert)}
  <div class="card alert-card {levelClass(alert)}">
    <div class="alert-card-head">
      <span class="alert-card-icon" aria-hidden="true">
        <BellRing size={17} />
      </span>
      <div class="alert-card-copy">
        <span class="alert-card-kicker">{meta.kicker}</span>
        <strong>{alert.title}</strong>
        <span class="muted">{alert.why}</span>
      </div>
    </div>
    <button class="link-button" onclick={() => onGo(alertDestination(alert))}>
      {isUrgent(alert)
        ? meta.actionLabel
        : i18n.t(i18n.m.home.jobsDue.goTo, {
            place: placeNames[alert.where] ?? alert.where,
          })}
      <ArrowRight size={16} aria-hidden="true" />
    </button>
  </div>
{/snippet}

{#if urgent.length}
  <div class="priority-alerts stack">
    <h2 class="home-col-heading">{i18n.m.home.jobsDue.needsAttention}</h2>
    {#each urgent as alert (alert.kind)}{@render reminder(alert)}{/each}
  </div>
{/if}
<div class="daily-tasks stack">
  {#if (needs.failed || needs.offline) && !unreachable}
    <p class="muted">
      {i18n.m.home.jobsDue.alertsRefreshFailed}
    </p>
  {/if}
  {#if unavailable && !unreachable}
    <p class="muted">
      {i18n.m.home.jobsDue.jobsRefreshFailed}
    </p>
  {/if}

  {#if lastDone}
    <p class="card done row" role="status">
      <span class="grow">
        {i18n.t(i18n.m.home.jobsDue.jobDoneStatus, { title: lastDone.title })}
      </span>
      <button
        class="link-button"
        disabled={busyId === lastDone.id}
        onclick={undo}
      >
        <Undo2 size={16} aria-hidden="true" />{i18n.m.common.undo}
      </button>
    </p>
  {/if}
  {#if problem}<p class="problem" role="alert">
      {problem}
    </p>{/if}

  {#if due.length > 0 || (owner && onAllJobs && isOn("Jobs"))}
    <h2 class="home-col-heading">{i18n.m.home.jobsDue.heading}</h2>
    {#if loaded && !unavailable && due.length === 0}<p class="muted">
        {i18n.m.home.jobsDue.noneDueToday}
      </p>{/if}
    {#each allDue ? due : due.slice(0, 3) as job (job.id)}
      <div class="card recent" class:overdue={Number(job.daysLate) > 0}>
        <span class="plant-names">
          <strong>{job.title}</strong>
          <em>
            {job.locationName ? `${job.locationName} · ` : ""}{Number(
              job.daysLate,
            ) > 0
              ? i18n.plural(i18n.m.home.jobsDue.daysLate, Number(job.daysLate))
              : i18n.m.home.jobsDue.dueToday}{job.lastDoneOn
              ? ` · ${
                  job.lastDoneBy
                    ? i18n.t(i18n.m.home.jobsDue.lastDoneBy, {
                        day: dayLabel(job.lastDoneOn),
                        by: job.lastDoneBy,
                      })
                    : i18n.t(i18n.m.home.jobsDue.lastDone, {
                        day: dayLabel(job.lastDoneOn),
                      })
                }`
              : ""}
          </em>
          {#if job.notes}<span class="job-notes">{job.notes}</span>{/if}
        </span>
        <div class="row">
          <button
            class="secondary"
            disabled={busyId === job.id}
            onclick={() => done(job)}
          >
            {i18n.m.common.done}
          </button>
        </div>
      </div>
    {/each}
    {#if due.length > 3}
      <button
        class="link-button"
        aria-expanded={allDue}
        onclick={() => (allDue = !allDue)}
      >
        {allDue
          ? i18n.m.home.jobsDue.showFewerJobs
          : i18n.plural(i18n.m.home.jobsDue.showAllJobsDue, due.length)}
      </button>
    {/if}
    {#if owner && onAllJobs}
      <div>
        <button class="link-button" onclick={onAllJobs}>
          <ClipboardList size={16} aria-hidden="true" />
          {i18n.m.home.jobsDue.seeAllJobs}
        </button>
      </div>
    {/if}
  {/if}

  {#if loaded && !unavailable && needs.loaded && !needs.failed && !needs.offline && !alerts.length && !due.length && !lastDone && !hasOtherWork && !(owner && isOn("Jobs"))}
    <h2 class="home-col-heading">{i18n.m.home.jobsDue.todayHeading}</h2>
    <p class="muted">
      {owner ? i18n.m.home.jobsDue.upToDate : i18n.m.home.jobsDue.upToDateStaff}
    </p>
  {/if}
</div>
{#if reminders.length}
  <div class="daily-reminders stack">
    <h2 class="home-col-heading">{i18n.m.home.jobsDue.needsALook}</h2>
    {#each reminders as alert (alert.kind)}{@render reminder(alert)}{/each}
  </div>
{/if}

<style>
  .daily-tasks,
  .daily-reminders,
  .priority-alerts {
    gap: 0.65rem;
  }
  .daily-tasks h2:not(:first-child) {
    margin-top: 0.55rem;
  }
  .daily-tasks:not(:empty) + .daily-reminders {
    margin-top: 0.2rem;
  }
  .daily-tasks:empty {
    display: none;
  }

  .card.recent,
  .alert-card {
    padding: 0.8rem 0.9rem;
    gap: 0.45rem;
  }
  .overdue {
    border-color: var(--callout-warm-border);
    background: var(--callout-warm);
  }
  .overdue em {
    font-style: normal;
    font-weight: 600;
  }
  .alert-card-copy .muted,
  .recent em {
    font-size: 0.89rem;
  }
  .alert-card .link-button {
    align-self: flex-start;
    margin-left: 2.95rem;
  }

  /* On a phone the title stands beside the icon, and the sentence below has the card's whole width rather than a thin
     column of its own. */
  @media (max-width: 639.98px) {
    .alert-card-head {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.1rem 0.7rem;
    }

    .alert-card-icon {
      grid-row: 1 / span 2;
    }

    .alert-card-copy {
      display: contents;
    }

    .alert-card-kicker {
      align-self: end;
    }

    .alert-card-copy > strong {
      grid-column: 2;
    }

    .alert-card-copy > .muted {
      grid-column: 1 / -1;
      margin-top: 0.3rem;
    }

    .alert-card .link-button {
      margin-left: 0;
    }
  }
</style>
