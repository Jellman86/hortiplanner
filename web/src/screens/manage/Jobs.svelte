<script lang="ts">
  import Archive from "@lucide/svelte/icons/archive";
  import ClipboardList from "@lucide/svelte/icons/clipboard-list";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import { showForm } from "../../lib/showForm";
  import type { Column } from "../../lib/table";
  import DataTable from "../DataTable.svelte";
  import EmptyState from "../EmptyState.svelte";
  import FormFooter from "../FormFooter.svelte";
  import FormPanel from "../FormPanel.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import { untrack, onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { workPlaces } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";
  import { i18n, monthNames } from "../../lib/i18n";

  // Repeating jobs: watering, feeding and spraying rotas. Anyone ticks them off on Record work; they're set up here.
  let { onBack, startNew = false }: { onBack: () => void; startNew?: boolean } =
    $props();

  type Job = Schemas["JobSummary"];

  const months = monthNames(i18n.locale);

  const daysInMonth = (month: number) =>
    [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 31;

  function nextYearlyIso(month: number, day: number): string {
    const now = new Date();
    const clampDay = (year: number) => {
      const maxDay = new Date(year, month, 0).getDate();
      return Math.min(day, maxDay);
    };
    const today = isoDay(now);
    const thisYear = isoDay(
      new Date(now.getFullYear(), month - 1, clampDay(now.getFullYear())),
    );
    if (thisYear >= today) return thisYear;
    const nextYear = now.getFullYear() + 1;
    return isoDay(new Date(nextYear, month - 1, clampDay(nextYear)));
  }

  const complianceTemplates = [
    {
      get label() {
        return i18n.m.settings.jobs.aphaRegistrationCheck30April;
      },
      get title() {
        return i18n.m.settings.jobs.checkYourRegistrationDetailsWithApha;
      },
      month: 4,
      day: 30,
      get notes() {
        return i18n.m.settings.jobs.confirmYourRegistrationDetailsPlantTypes;
      },
    },
    {
      get label() {
        return i18n.m.settings.jobs.staffPlantHealthTraining1March;
      },
      get title() {
        return i18n.m.settings.jobs.reviewStaffPlantHealthTraining;
      },
      month: 3,
      day: 1,
      get notes() {
        return i18n.m.settings.jobs.makeSureEveryoneHandlingPlantsKnows;
      },
    },
    {
      get label() {
        return i18n.m.settings.jobs.pestAndDiseasePlan1March;
      },
      get title() {
        return i18n.m.settings.jobs.reviewSuspectedPestAndDiseasePlan;
      },
      month: 3,
      day: 1,
      get notes() {
        return i18n.m.settings.jobs.reviewWhoContactsApha03001000;
      },
    },
  ];

  const empty = () => ({
    title: "",
    notes: "",
    schedule: "every" as "every" | "yearly",
    every: 7,
    unit: "days" as "days" | "weeks",
    yearlyMonth: 4,
    yearlyDay: 30,
    ownerOnly: false,
    nextDue: isoDay(new Date()),
    locationId: "",
  });

  const loader = createLoader(i18n.m.settings.jobs.jobsCouldntBeLoadedJustNow);
  let jobs = $state<Job[]>([]);
  let places = $state<{ id: string; label: string }[]>([]);
  let placesFailed = $state(false);
  let form = $state(empty());
  let editing = $state<string | null>(null);
  let formOpen = $state(untrack(() => startNew));
  let addButton = $state<HTMLButtonElement | null>(null);
  let shownCount = $state(25);
  let problem = $state("");
  let saved = $state("");

  const editingJob = $derived(
    editing ? (jobs.find((j) => j.id === editing) ?? null) : null,
  );
  const visibleJobs = $derived(jobs.slice(0, shownCount));

  const setProblem = (message: string) => (problem = message);
  const everyDays = $derived(
    form.schedule === "yearly"
      ? 365
      : form.unit === "weeks"
        ? Number(form.every) * 7
        : Number(form.every),
  );
  const maxYearlyDay = $derived(daysInMonth(Number(form.yearlyMonth)));
  const yearlyDayValid = $derived(
    form.schedule !== "yearly" ||
      (Number(form.yearlyMonth) >= 1 &&
        Number(form.yearlyMonth) <= 12 &&
        Number(form.yearlyDay) >= 1 &&
        Number(form.yearlyDay) <= maxYearlyDay),
  );
  const scheduleValid = $derived(
    form.schedule === "yearly"
      ? yearlyDayValid
      : everyDays >= 1 && everyDays <= 365,
  );

  function chooseTemplate(template: (typeof complianceTemplates)[number]) {
    editing = null;
    formOpen = true;
    form = {
      title: template.title,
      notes: template.notes,
      schedule: "yearly",
      every: 365,
      unit: "days",
      yearlyMonth: template.month,
      yearlyDay: template.day,
      ownerOnly: true,
      nextDue: nextYearlyIso(template.month, template.day),
      locationId: "",
    };
    saved = "";
    problem = "";
  }

  function updateYearlyDate(month: number, day: number) {
    const clamped = Math.min(Math.max(1, day), daysInMonth(month));
    form.yearlyMonth = month;
    form.yearlyDay = clamped;
    if (!editing) {
      form.nextDue = nextYearlyIso(month, clamped);
    }
  }

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [jobsRes, locRes] = await Promise.all([
          api.GET("/api/jobs"),
          api.GET("/api/locations"),
        ]);
        jobs = expectLoaded(
          jobsRes,
          i18n.m.settings.jobs.jobsCouldntBeLoadedJustNow,
        );
        placesFailed = !locRes.response.ok;
        places = workPlaces(locRes.response.ok ? (locRes.data ?? []) : []);
      },
      { reset },
    );
  }

  onMount(() => void load());

  function edit(job: Job) {
    editing = job.id;
    formOpen = true;
    void showForm();
    const isYearly = Boolean(job.yearlyMonth && job.yearlyDay);
    const weeks = Number(job.everyDays) % 7 === 0;
    form = {
      title: job.title,
      notes: job.notes ?? "",
      schedule: isYearly ? "yearly" : "every",
      every: weeks ? Number(job.everyDays) / 7 : Number(job.everyDays),
      unit: weeks ? "weeks" : "days",
      yearlyMonth: Number(job.yearlyMonth ?? 4),
      yearlyDay: Number(job.yearlyDay ?? 30),
      ownerOnly: Boolean(job.ownerOnly),
      nextDue: job.nextDue,
      locationId: job.locationId ?? "",
    };
    saved = "";
  }

  function openAdd() {
    if (formOpen) return;
    editing = null;
    form = empty();
    formOpen = true;
    problem = "";
    saved = "";
  }

  function reset() {
    editing = null;
    formOpen = false;
    form = empty();
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      const body = {
        title: form.title,
        notes: optional(form.notes),
        everyDays,
        firstDue: form.nextDue,
        locationId: form.locationId || null,
        yearlyMonth:
          form.schedule === "yearly" ? Number(form.yearlyMonth) : null,
        yearlyDay: form.schedule === "yearly" ? Number(form.yearlyDay) : null,
        ownerOnly: form.ownerOnly,
      };
      const { response } = editing
        ? await api.PUT("/api/jobs/{id}", {
            params: { path: { id: editing } },
            body,
          })
        : await api.POST("/api/jobs", { body });

      if (response.ok) {
        saved = i18n.t(i18n.m.settings.jobs.saved, {
          title: form.title.trim(),
        });
        problem = "";
        reset();
        await load();
      } else {
        problem = i18n.m.settings.jobs.pleaseGiveTheJobAName;
      }
    }, setProblem);
  };

  const stop = (job: Job) => {
    if (
      !confirm(
        i18n.t(i18n.m.settings.jobs.stopItWontComeUpAgain, {
          title: job.title,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      problem = "";
      const { response } = await api.POST("/api/jobs/{id}/stop", {
        params: { path: { id: job.id } },
      });
      if (!response.ok) {
        problem = i18n.m.settings.jobs.thatJobCouldntBeStoppedJust;
        return;
      }

      if (editing === job.id) {
        reset();
      }

      await load();
    }, setProblem);
  };

  const how = (job: Job) => {
    if (job.yearlyMonth && job.yearlyDay) {
      // 2028 is a leap year, so 29 February reads as itself.
      const date = new Intl.DateTimeFormat(i18n.bcp47, {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      }).format(
        new Date(
          Date.UTC(2028, Number(job.yearlyMonth) - 1, Number(job.yearlyDay)),
        ),
      );
      return i18n.t(i18n.m.settings.jobs.everyYearOn, { date });
    }
    const days = Number(job.everyDays);
    if (days % 7 === 0) {
      return days === 7
        ? i18n.m.settings.jobs.everyWeek
        : i18n.plural(i18n.m.settings.jobs.everyWeeks, days / 7);
    }

    return days < 2
      ? i18n.m.settings.jobs.everyDay
      : i18n.plural(i18n.m.settings.jobs.everyDays, days);
  };
  const columns: Column<Job>[] = $derived([
    {
      get label() {
        return i18n.m.settings.jobs.job;
      },
      value: (j) => j.title,
      text: (j) =>
        j.ownerOnly
          ? i18n.t(i18n.m.settings.jobs.ownerOnly, { title: j.title })
          : j.title,
      strong: true,
    },
    {
      get label() {
        return i18n.m.settings.jobs.howOften;
      },
      value: (j) => how(j),
    },
    {
      get label() {
        return i18n.m.settings.jobs.where;
      },
      value: (j) => j.locationName ?? i18n.m.settings.jobs.anywhere,
    },
    {
      get label() {
        return i18n.m.settings.jobs.nextDue;
      },
      value: (j) => j.nextDue,
      cell: dueCell,
      nowrap: true,
    },
    {
      get label() {
        return i18n.m.settings.jobs.lastDone;
      },
      value: (j) => j.lastDoneOn ?? "",
      text: (j) =>
        j.lastDoneOn
          ? j.lastDoneBy
            ? i18n.t(i18n.m.settings.jobs.dayByPerson, {
                day: dayLabel(j.lastDoneOn),
                person: j.lastDoneBy,
              })
            : dayLabel(j.lastDoneOn)
          : i18n.m.settings.jobs.notYet,
    },
  ]);
</script>

{#snippet duePill(job: Job)}
  {#if job.due}
    <span class="status-pill warning due-pill">
      {Number(job.daysLate) > 0
        ? i18n.plural(i18n.m.home.jobsDue.daysLate, Number(job.daysLate))
        : i18n.m.home.jobsDue.dueToday}
    </span>
  {/if}
{/snippet}

{#snippet dueCell(job: Job)}
  <span class="due-cell">{dayLabel(job.nextDue)}{@render duePill(job)}</span>
{/snippet}

{#snippet rowActions(job: Job)}
  <button
    type="button"
    class="link-button"
    aria-label={i18n.t(i18n.m.settings.jobs.change, { title: job.title })}
    onclick={() => edit(job)}
  >
    <Pencil size={16} aria-hidden="true" />{i18n.m.common.change}
  </button>
{/snippet}

<main class="page-wide">
  <PageHeader
    title={i18n.m.settings.jobs.jobs}
    helpTopic={i18n.m.settings.jobs.repeatingJobs}
    helpText={i18n.m.settings.jobs.jobsThatComeRoundAgainSuch}
    actionLabel={!loader.failed ? i18n.m.settings.jobs.addAJob : ""}
    actionDisabled={!loader.loaded}
    actionHidden={formOpen}
    actionExpanded={formOpen && !editing}
    bind:actionEl={addButton}
    onAction={openAdd}
  />
  {#if loader.loading}
    <Loading text={i18n.m.settings.jobs.loadingJobs} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if placesFailed}
      <LoadError
        message={i18n.m.settings.jobs.placesCouldntBeLoadedJustNow}
        onRetry={() => void load()}
      />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if saved}<p class="card done" role="status">{saved}</p>{/if}

    <FormPanel
      bind:open={formOpen}
      label={editing
        ? i18n.m.settings.jobs.changeTheJob
        : i18n.m.settings.jobs.addAJob}
      hideTrigger
      returnFocusTo={addButton}
    >
      <form class="form-card stack" onsubmit={save} data-edit-form>
        <h2 class="form-heading">
          {editing
            ? i18n.m.settings.jobs.changeTheJob
            : i18n.m.settings.jobs.addAJob}
        </h2>
        {#if !editing && isOn("Passports")}
          <div class="stack tight">
            <span class="muted">
              {i18n.m.settings.jobs.quickYearlyRemindersForTheOwner}
            </span>
            <div class="chips">
              {#each complianceTemplates as template (template.title)}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => chooseTemplate(template)}
                >
                  {template.label}
                </button>
              {/each}
            </div>
          </div>
        {/if}
        <label>
          {i18n.m.settings.jobs.what}
          <input
            bind:value={form.title}
            required
            maxlength="120"
            placeholder={i18n.m.settings.jobs.waterHouse1}
          />
        </label>
        <div
          class="chips"
          role="group"
          aria-label={i18n.m.settings.jobs.howOften}
        >
          <button
            type="button"
            aria-pressed={form.schedule === "every"}
            onclick={() => (form.schedule = "every")}
          >
            {i18n.m.settings.jobs.everyFewDaysOrWeeks}
          </button>
          <button
            type="button"
            aria-pressed={form.schedule === "yearly"}
            onclick={() => {
              form.schedule = "yearly";
              if (!editing) {
                form.nextDue = nextYearlyIso(
                  Number(form.yearlyMonth),
                  Number(form.yearlyDay),
                );
              }
            }}
          >
            {i18n.m.settings.jobs.everyYearOnADate}
          </button>
        </div>
        {#if form.schedule === "yearly"}
          <div class="field-grid pair">
            <label>
              {i18n.m.settings.jobs.day}
              <input
                type="number"
                min="1"
                max={maxYearlyDay}
                inputmode="numeric"
                value={form.yearlyDay}
                oninput={(e) =>
                  updateYearlyDate(
                    Number(form.yearlyMonth),
                    Number((e.currentTarget as HTMLInputElement).value),
                  )}
                required
              />
            </label>
            <label>
              {i18n.m.settings.jobs.month}
              <select
                value={form.yearlyMonth}
                onchange={(e) =>
                  updateYearlyDate(
                    Number((e.currentTarget as HTMLSelectElement).value),
                    Number(form.yearlyDay),
                  )}
              >
                {#each months as monthName, index (monthName)}
                  <option value={index + 1}>{monthName}</option>
                {/each}
              </select>
            </label>
          </div>
          {#if Number(form.yearlyMonth) === 2 && Number(form.yearlyDay) === 29}
            <p class="muted">
              {i18n.m.settings.jobs.n29FebruaryMovesTo28February}
            </p>
          {/if}
        {:else}
          <div class="field-grid pair">
            <label>
              {i18n.m.settings.jobs.every}
              <input
                type="number"
                min="1"
                max="365"
                inputmode="numeric"
                bind:value={form.every}
                required
              />
            </label>
            <label>
              &nbsp;<select
                bind:value={form.unit}
                aria-label={i18n.m.settings.jobs.daysOrWeeks}
              >
                <option value="days">{i18n.m.settings.jobs.days}</option>
                <option value="weeks">{i18n.m.settings.jobs.weeks}</option>
              </select>
            </label>
          </div>
        {/if}
        <DayPicker
          bind:value={form.nextDue}
          label={i18n.m.settings.jobs.nextDue}
          max={null}
        />
        <label class="tick">
          <input type="checkbox" bind:checked={form.ownerOnly} />
          {i18n.m.settings.jobs.onlyForTheOwner}
        </label>
        {#if form.ownerOnly}
          <p class="muted">
            {i18n.m.settings.jobs.staffWontSeeThisJobOn}
          </p>
        {/if}
        <label>
          {i18n.m.settings.jobs.whereOptional}
          <select bind:value={form.locationId}>
            <option value="">{i18n.m.settings.jobs.anywhere}</option>
            {#each places as place (place.id)}
              <option value={place.id}>{place.label}</option>
            {/each}
          </select>
        </label>
        <label>
          {i18n.m.settings.labelRolls.notesOptional}
          <textarea bind:value={form.notes} rows="2" maxlength="500"></textarea>
        </label>
        {#if !scheduleValid}
          <p class="muted">
            {form.schedule === "yearly"
              ? i18n.m.settings.jobs.pickAValidDayAndMonth
              : i18n.m.settings.jobs.enterHowOftenThisJobComes}
          </p>
        {/if}
        <FormFooter
          cancelLabel={i18n.m.common.cancel}
          onCancel={reset}
          primaryLabel={editing
            ? i18n.m.common.save
            : i18n.m.settings.jobs.addThisJob}
          primaryType="submit"
          primaryDisabled={!scheduleValid}
        />
        {#if editingJob}
          <div class="job-danger-zone">
            <button
              type="button"
              class="secondary destructive"
              aria-label={i18n.t(i18n.m.settings.jobs.stop, {
                title: editingJob.title,
              })}
              onclick={() => stop(editingJob)}
            >
              <Archive size={16} aria-hidden="true" />{i18n.m.settings.jobs
                .stopTheJob}
            </button>
          </div>
        {/if}
      </form>
    </FormPanel>

    <section class="stack">
      {#if jobs.length === 0}
        <EmptyState
          icon={ClipboardList}
          title={i18n.m.settings.jobs.emptyTitle}
          body={i18n.m.settings.jobs.emptyBody}
          actionLabel={!formOpen ? i18n.m.settings.jobs.addFirstJob : ""}
          actionIcon={Plus}
          onAction={openAdd}
        />
      {:else}
        <div class="wide-only">
          <DataTable
            rows={jobs}
            {columns}
            key={(j) => j.id}
            caption={i18n.m.settings.jobs.repeatingJobs2}
            limit={shownCount}
            actions={rowActions}
          />
        </div>
        <div class="narrow-only">
          <div class="card-grid">
            {#each visibleJobs as job (job.id)}
              <div class="card stack tight">
                <div class="job-head">
                  <strong>{job.title}</strong>
                  {@render duePill(job)}
                </div>
                <span class="muted">
                  {[
                    how(job),
                    job.locationName,
                    job.due
                      ? null
                      : i18n.t(i18n.m.settings.jobs.next, {
                          nextDue: dayLabel(job.nextDue),
                        }),
                    job.ownerOnly ? i18n.m.settings.jobs.ownerOnly2 : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                {#if job.lastDoneOn}
                  <span class="muted">
                    {job.lastDoneBy
                      ? i18n.t(i18n.m.settings.jobs.lastDoneBy, {
                          lastDoneOn: dayLabel(job.lastDoneOn),
                          lastDoneBy: job.lastDoneBy,
                        })
                      : i18n.t(i18n.m.settings.jobs.lastDone2, {
                          lastDoneOn: dayLabel(job.lastDoneOn),
                        })}
                  </span>
                {/if}
                <button
                  type="button"
                  class="secondary compact-btn"
                  aria-label={i18n.t(i18n.m.settings.jobs.change, {
                    title: job.title,
                  })}
                  onclick={() => edit(job)}
                >
                  <Pencil size={16} aria-hidden="true" />{i18n.m.common.change}
                </button>
              </div>
            {/each}
          </div>
        </div>
        <ShowMore
          total={jobs.length}
          shown={visibleJobs.length}
          noun={i18n.m.settings.jobs.jobs2}
          onMore={() => (shownCount += 25)}
        />
      {/if}
    </section>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .job-head {
    display: flex;
    gap: 0.5rem 0.75rem;
    align-items: flex-start;
    justify-content: space-between;
  }

  .job-head strong {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .due-pill {
    flex: none;
  }

  .due-cell {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
  }

  .job-danger-zone {
    padding-top: 0.65rem;
    border-top: 1px solid var(--line);
  }
</style>
