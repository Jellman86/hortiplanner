<script lang="ts">
  import CalendarRange from "@lucide/svelte/icons/calendar-range";
  import Download from "@lucide/svelte/icons/download";
  import Printer from "@lucide/svelte/icons/printer";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { isOn } from "../../lib/features.svelte";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import {
    registerDatePresets,
    type RegisterDatePreset,
  } from "../../lib/register";
  import type { Schemas } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import HubNav from "../HubNav.svelte";
  import PageHeader from "../PageHeader.svelte";
  import Loading from "../work/Loading.svelte";
  import { i18n } from "../../lib/i18n";

  let {
    onBack,
    onOpenTray,
  }: {
    onBack: () => void;
    onOpenTray?: (label: string) => void;
  } = $props();

  const today = new Date();
  const presets = registerDatePresets(today);
  let from = $state(presets[0].from);
  let to = $state(presets[0].to);
  let choosingDates = $state(false);
  type TreatmentRow = Schemas["TreatmentRecord"] & {
    inspectorWho?: string | null;
    inspectorInstructedOn?: string | null;
    inspectorNote?: string | null;
  };
  let rows = $state<TreatmentRow[]>([]);
  let problem = $state("");
  let busy = $state(false);

  function inspectorSummary(row: TreatmentRow): string {
    const parts = [
      row.inspectorWho,
      row.inspectorInstructedOn ? dayLabel(row.inspectorInstructedOn) : null,
    ].filter(Boolean);
    if (parts.length === 0 && !row.inspectorNote) return "";
    const head = parts.join(", ");
    return row.inspectorNote
      ? head
        ? `${head}: ${row.inspectorNote}`
        : row.inspectorNote
      : head;
  }

  const activePreset = $derived(
    presets.find((preset) => preset.from === from && preset.to === to)?.key ??
      null,
  );
  const csvHref = $derived(
    `/api/treatments/export.csv?${new URLSearchParams({ from, to })}`,
  );

  const loader = createLoader(i18n.m.compliance.treatments.loadError);

  async function load(reset = false) {
    busy = true;
    problem = "";
    try {
      await loader.run(
        async () => {
          rows = expectLoaded(
            await api.GET("/api/treatments", {
              params: { query: { from, to } },
            }),
            i18n.m.compliance.treatments.loadError,
          );
        },
        { reset },
      );
    } finally {
      busy = false;
    }
  }

  onMount(() => void load());

  function show(event: SubmitEvent) {
    event.preventDefault();
    if (from > to) {
      problem = i18n.m.compliance.register.dateOrderError;
      return;
    }
    void load(true);
  }

  function applyPreset(preset: RegisterDatePreset) {
    from = preset.from;
    to = preset.to;
    void load(true);
  }
</script>

<main class="page-wide treatments-page">
  <PageHeader
    title={i18n.m.compliance.treatments.title}
    helpTopic={i18n.m.compliance.treatments.helpTopic}
    helpText={i18n.m.compliance.treatments.helpText}
  >
    {#snippet extra()}
      <button type="button" class="secondary" onclick={() => window.print()}>
        <Printer size={16} aria-hidden="true" />
        {i18n.m.compliance.treatments.print}
      </button>
    {/snippet}
  </PageHeader>
  {#if !isOn("Passports")}
    <HubNav page="treatments" />
  {/if}

  <div class="card treatments-toolbar no-print">
    <div
      class="chips"
      role="group"
      aria-label={i18n.m.compliance.register.quickDateRangesAria}
    >
      {#each presets as preset (preset.key)}
        <button
          type="button"
          aria-pressed={activePreset === preset.key}
          disabled={busy}
          onclick={() => applyPreset(preset)}
        >
          {preset.label}
        </button>
      {/each}
    </div>

    <div class="row treatments-tools">
      <a class="button secondary" href={csvHref} download>
        <Download size={16} aria-hidden="true" />
        {i18n.m.compliance.register.downloadCsv}
      </a>
      <button
        type="button"
        class="secondary"
        aria-expanded={choosingDates}
        aria-controls="treatments-dates"
        onclick={() => (choosingDates = !choosingDates)}
      >
        <CalendarRange size={16} aria-hidden="true" />
        {choosingDates
          ? i18n.m.compliance.treatments.hideTheDates
          : i18n.m.compliance.register.chooseOtherDates}
      </button>
    </div>

    {#if choosingDates}
      <form id="treatments-dates" class="field-row" onsubmit={show}>
        <label>
          {i18n.m.compliance.treatments.from}
          <input type="date" bind:value={from} max={to} required />
        </label>
        <label>
          {i18n.m.compliance.treatments.to}
          <input type="date" bind:value={to} min={from} required />
        </label>
        <button type="submit" class="secondary" disabled={busy}>
          <RefreshCw size={16} aria-hidden="true" />
          {i18n.m.compliance.register.showDates}
        </button>
      </form>
    {/if}
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if loader.loading && rows.length === 0}
    <Loading text={i18n.m.compliance.treatments.loading} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}

    <p class="muted">
      {i18n.plural(i18n.m.compliance.treatments.showing, rows.length)}
    </p>

    {#if rows.length === 0}
      <p class="note-empty muted">
        {i18n.m.compliance.treatments.empty}
      </p>
    {:else}
      <div class="narrow-only stack">
        {#each rows as row (row.eventId)}
          <div class="card stack tight">
            <strong>
              {momentLabel(row.treatedAt)}: {row.product}
            </strong>
            <span>
              {row.crop || i18n.m.compliance.treatments.noCropRecorded}
              {#if row.trayCode}
                ·
                {#if onOpenTray}
                  <button
                    type="button"
                    class="link-button"
                    onclick={() => onOpenTray(row.trayCode!)}
                  >
                    {row.trayCode}
                  </button>
                {:else}
                  {row.trayCode}
                {/if}
              {/if}
            </span>
            <span class="muted">
              {[
                i18n.t(i18n.m.compliance.treatments.dose, { dose: row.dose }),
                i18n.t(i18n.m.compliance.treatments.area, { area: row.area }),
                ...(row.mappNumber
                  ? [
                      i18n.t(i18n.m.compliance.treatments.mapp, {
                        mapp: row.mappNumber,
                      }),
                    ]
                  : []),
              ].join(" · ")}
            </span>
            <span class="muted">
              {i18n.t(i18n.m.compliance.register.recordedBy, {
                by: row.recordedBy,
              })}
            </span>
            {#if inspectorSummary(row)}
              <span class="muted">
                {i18n.t(i18n.m.compliance.treatments.inspectorInstruction, {
                  summary: inspectorSummary(row),
                })}
              </span>
            {/if}
          </div>
        {/each}
      </div>

      <div class="wide-only table-wrap">
        <table class="data-table">
          <caption class="visually-hidden">
            {i18n.m.compliance.treatments.title}
          </caption>
          <thead>
            <tr>
              <th scope="col">
                {i18n.m.compliance.treatments.columns.dateAndTime}
              </th>
              <th scope="col">{i18n.m.compliance.treatments.columns.tray}</th>
              <th scope="col">{i18n.m.compliance.treatments.columns.crop}</th>
              <th scope="col">
                {i18n.m.compliance.treatments.columns.product}
              </th>
              <th scope="col">
                {i18n.m.compliance.treatments.columns.mappNumber}
              </th>
              <th scope="col">{i18n.m.compliance.treatments.columns.dose}</th>
              <th scope="col">
                {i18n.m.compliance.treatments.columns.areaTreated}
              </th>
              <th scope="col">
                {i18n.m.compliance.treatments.columns.recordedBy}
              </th>
              <th scope="col">
                {i18n.m.compliance.treatments.columns.inspectorInstruction}
              </th>
            </tr>
          </thead>
          <tbody>
            {#each rows as row (row.eventId)}
              <tr>
                <td class="nowrap">{momentLabel(row.treatedAt)}</td>
                <td>
                  {#if row.trayCode && onOpenTray}
                    <button
                      type="button"
                      class="link-button"
                      onclick={() => onOpenTray(row.trayCode!)}
                    >
                      {row.trayCode}
                    </button>
                  {:else}
                    {row.trayCode ?? ""}
                  {/if}
                </td>
                <td>{row.crop}</td>
                <td>{row.product}</td>
                <td>{row.mappNumber ?? ""}</td>
                <td>{row.dose}</td>
                <td>{row.area}</td>
                <td>{row.recordedBy}</td>
                <td>{inspectorSummary(row)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  {/if}

  <button class="back mobile-only no-print" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .treatments-toolbar {
    display: grid;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  @container page (min-width: 38rem) {
    .treatments-tools :global(:is(a.button, button)) {
      flex: 0 1 auto;
      width: auto;
    }
  }
</style>
