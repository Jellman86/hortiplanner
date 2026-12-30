<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import CalendarRange from "@lucide/svelte/icons/calendar-range";
  import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
  import Download from "@lucide/svelte/icons/download";
  import Inbox from "@lucide/svelte/icons/inbox";
  import Printer from "@lucide/svelte/icons/printer";
  import Route from "@lucide/svelte/icons/route";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import Send from "@lucide/svelte/icons/send";
  import Settings from "@lucide/svelte/icons/settings";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import SprayCan from "@lucide/svelte/icons/spray-can";
  import ShieldExclamationPoint from "@lucide/svelte/icons/shield-exclamation-point";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import {
    csvLink,
    examinationKindLabel,
    groupRegisterByDay,
    operatorAuthorisationState,
    operatorSentences,
    type OperatorAuthorisationState,
    receivedStatus,
    registerDatePresets,
    registerLegalColumns as legal,
    spanSentence,
    type Register,
    type RegisterDatePreset,
  } from "../../lib/register";
  import { helpCopy } from "../../lib/helpCopy";
  import HelpTip from "../HelpTip.svelte";
  import HubNav from "../HubNav.svelte";
  import PageHeader from "../PageHeader.svelte";
  import { formatTimeUk, i18n } from "../../lib/i18n";
  import { dateChangeWords } from "../../lib/consignments";
  import { certificateChangeWords } from "../../lib/passports";

  // The plant health register an inspector asks to see: the nursery's registration, then every passport issued,
  // every passport received and every examination, for a span of days. Owner only, as it names customers.
  let {
    onBack,
    onTrace,
    onOpenTrace,
    onOpenTreatments,
    onOpenNurseryDetails,
    onOpenConsignments,
    onStartHealthCheck,
  }: {
    onBack: () => void;
    onTrace: (batchId: string) => void;
    /** Opens Trace a batch, to look one up. */
    onOpenTrace?: () => void;
    /** Opens the three-year Treatments list for inspections. */
    onOpenTreatments?: () => void;
    onOpenNurseryDetails?: () => void;
    onOpenConsignments?: () => void;
    onStartHealthCheck?: () => void;
  } = $props();

  const today = new Date();
  const todayIso = isoDay(today);
  const presets = registerDatePresets(today);

  let from = $state(presets[0].from);
  let to = $state(presets[0].to);
  let register = $state<Register | null>(null);
  let problem = $state("");
  let busy = $state(false);
  // On a phone the two date boxes wait behind a button, as one of the usual spans is nearly always enough.
  let choosingDates = $state(false);

  const authState = $derived(
    register ? operatorAuthorisationState(register.operator, todayIso) : null,
  );

  const activePreset = $derived(
    presets.find((preset) => preset.from === from && preset.to === to)?.key ??
      null,
  );

  const loader = createLoader(i18n.m.compliance.register.loadError);

  const load = async (reset = false) => {
    busy = true;
    problem = "";
    if (reset) {
      register = null;
    }
    try {
      await loader.run(
        async () => {
          const data = expectLoaded(
            await api.GET("/api/passport-register", {
              params: { query: { from, to } },
            }),
            i18n.m.compliance.register.loadError,
          );
          if (!data.operator) {
            throw new Error("missing operator");
          }
          register = data;
        },
        { reset },
      );
    } finally {
      busy = false;
    }
  };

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

  function jumpTo(sectionId: string) {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const issuedOrigin = (row: Register["issued"][number]) =>
    row.activeGrowthConfirmed === true
      ? i18n.t(i18n.m.compliance.register.activeGrowthConfirmed, {
          rule: row.originRule,
        })
      : row.originRule;

  const examTime = (moment: string) => {
    const parsed = new Date(moment);
    return Number.isNaN(parsed.getTime())
      ? momentLabel(moment)
      : formatTimeUk(parsed, i18n.locale);
  };

  const issuedByDay = $derived(
    register ? groupRegisterByDay(register.issued, (row) => row.issuedOn) : [],
  );
  const receivedByDay = $derived(
    register
      ? groupRegisterByDay(register.received, (row) => row.receivedOn)
      : [],
  );
  const phytoByDay = $derived(
    register
      ? groupRegisterByDay(
          register.phytosanitaryCertificates ?? [],
          (cert) => cert.certificateDate,
        )
      : [],
  );
  const examsByDay = $derived(
    register
      ? groupRegisterByDay(register.examinations, (row) => row.examinedAt)
      : [],
  );
</script>

{#snippet operatorCard(shown: Register, state: OperatorAuthorisationState)}
  <section
    class="card register-operator"
    class:is-attention={state.kind === "attention"}
    aria-label={i18n.m.compliance.register.operatorAria}
  >
    <div class="register-operator-head">
      <div class="register-operator-identity">
        <span
          class="register-operator-badge"
          class:is-authorised={state.kind === "authorised"}
          class:is-attention={state.kind === "attention"}
          aria-hidden="true"
        >
          {#if state.kind === "authorised"}
            <ShieldCheck size={22} />
          {:else}
            <ShieldExclamationPoint size={22} />
          {/if}
        </span>
        <div class="register-operator-titles">
          <span class="kicker-with-help">
            <span class="register-operator-kicker">
              {i18n.m.compliance.register.operatorKicker}
            </span>
            <HelpTip
              topic={i18n.m.compliance.register.operatorHelpTopic}
              text={helpCopy.terms.operatorRegistration}
            />
          </span>
          <strong class="register-operator-number">
            {shown.operator.registrationNumber?.trim() ||
              i18n.m.compliance.register.regNumberNotRecorded}
          </strong>
        </div>
      </div>

      <div class="register-operator-actions">
        <span
          class="register-status-pill"
          class:is-authorised={state.kind === "authorised"}
          class:is-attention={state.kind === "attention"}
        >
          {state.label}
        </span>
        {#if onOpenNurseryDetails}
          <button
            type="button"
            class="link-button no-print"
            onclick={onOpenNurseryDetails}
          >
            <Settings size={16} aria-hidden="true" />
            {i18n.m.compliance.whereWeStand.updateInNurseryDetails}
          </button>
        {/if}
      </div>
    </div>

    <div class="register-operator-copy">
      {#each operatorSentences(shown.operator) as sentence (sentence)}
        <p>{sentence}</p>
      {/each}
    </div>
  </section>
{/snippet}

<main class="page-wide register">
  <PageHeader
    title={i18n.m.compliance.whereWeStand.plantHealthRegister}
    helpTopic={i18n.m.compliance.register.helpTopic}
    helpText={i18n.m.compliance.register.helpText}
    actionLabel={onStartHealthCheck
      ? i18n.m.compliance.inspection.startHealthCheck
      : ""}
    actionIcon="none"
    onAction={onStartHealthCheck}
  >
    {#snippet extra()}
      <button type="button" class="secondary" onclick={() => window.print()}>
        <Printer size={16} aria-hidden="true" />
        <span>
          {i18n.m.compliance.register.printShort}
          <span class="wide-label">
            {i18n.m.compliance.register.printWideSuffix}
          </span>
        </span>
      </button>
    {/snippet}
  </PageHeader>
  <HubNav page="register" />

  <!-- A missing or overdue registration comes first. One in good order can wait beneath the figures. -->
  {#if register && authState?.kind === "attention"}
    {@render operatorCard(register, authState)}
  {/if}

  <div class="card register-toolbar no-print">
    <div class="register-toolbar-top">
      <div
        class="chips register-presets"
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

      <div class="register-tools">
        {#if onOpenTrace}
          <button type="button" class="secondary" onclick={onOpenTrace}>
            <Route size={16} aria-hidden="true" />
            {i18n.m.compliance.register.traceBatch}
          </button>
        {/if}
        {#if onOpenTreatments}
          <button type="button" class="secondary" onclick={onOpenTreatments}>
            <SprayCan size={16} aria-hidden="true" />
            {i18n.m.compliance.register.treatmentsList}
          </button>
        {/if}
        <button
          type="button"
          class="secondary register-dates-toggle"
          aria-expanded={choosingDates}
          aria-controls="register-dates"
          onclick={() => (choosingDates = !choosingDates)}
        >
          <CalendarRange size={16} aria-hidden="true" />
          {choosingDates
            ? i18n.m.compliance.register.hideDates
            : i18n.m.compliance.register.chooseOtherDates}
        </button>
      </div>
    </div>

    <form
      id="register-dates"
      class="register-span"
      class:open={choosingDates}
      onsubmit={show}
    >
      <label class="register-date-field">
        {i18n.m.compliance.register.from}
        <input type="date" bind:value={from} max={to} required />
      </label>
      <label class="register-date-field">
        {i18n.m.compliance.register.to}
        <input type="date" bind:value={to} min={from} required />
      </label>
      <div class="register-span-actions">
        <button type="submit" class="secondary" disabled={busy}>
          <RefreshCw size={16} aria-hidden="true" />
          {i18n.m.compliance.register.showDates}
        </button>
      </div>
    </form>
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if loader.loading && !register}
    <Loading text={i18n.m.compliance.register.loading} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else if register}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <div
      class="register-summary"
      role="region"
      aria-label={i18n.m.compliance.register.summaryAria}
    >
      <button
        type="button"
        class="register-kpi"
        onclick={() => jumpTo("register-section-issued")}
      >
        <span class="register-kpi-label">
          <Send size={17} aria-hidden="true" />
          {i18n.m.compliance.register.passportsIssued}
        </span>
        <strong class="register-kpi-value">{register.issued.length}</strong>
        <span class="register-kpi-note">
          {i18n.plural(
            i18n.m.compliance.register.counts.passportsInDates,
            register.issued.length,
          )}
        </span>
      </button>

      <button
        type="button"
        class="register-kpi"
        onclick={() => jumpTo("register-section-received")}
      >
        <span class="register-kpi-label">
          <Inbox size={17} aria-hidden="true" />
          {i18n.m.compliance.register.passportsReceived}
        </span>
        <strong class="register-kpi-value">{register.received.length}</strong>
        <span class="register-kpi-note">
          {i18n.plural(
            i18n.m.compliance.register.counts.passportsInDates,
            register.received.length,
          )}
        </span>
      </button>

      <button
        type="button"
        class="register-kpi"
        onclick={() => jumpTo("register-section-examinations")}
      >
        <span class="register-kpi-label">
          <ClipboardCheck size={17} aria-hidden="true" />
          {i18n.m.compliance.register.examinations}
        </span>
        <strong class="register-kpi-value">
          {register.examinations.length}
        </strong>
        <span class="register-kpi-note">
          {i18n.plural(
            i18n.m.compliance.register.counts.examinationsInDates,
            register.examinations.length,
          )}
        </span>
      </button>
    </div>
  {/if}

  {#if register}
    <p class="muted register-intro">
      {spanSentence(register.from, register.to)}
    </p>

    {#if authState?.kind === "authorised"}
      {@render operatorCard(register, authState)}
    {/if}

    <section
      id="register-section-issued"
      class="card register-section"
      aria-labelledby="register-issued"
    >
      <div class="register-heading">
        <div class="register-heading-title">
          <Send size={18} aria-hidden="true" class="register-section-icon" />
          <h2 id="register-issued">
            {i18n.m.compliance.register.passportsIssued}
          </h2>
          <span class="register-count-pill">
            {i18n.plural(
              i18n.m.compliance.register.counts.passports,
              register.issued.length,
            )}
          </span>
          <HelpTip
            topic={i18n.m.compliance.register.issuedHelpTopic}
            text={helpCopy.terms.issuedPassports}
          />
        </div>
        {#if register.issued.length > 0}
          <a
            class="small-button no-print"
            href={csvLink("issued", register.from, register.to)}
            download
          >
            <Download size={16} aria-hidden="true" />
            {i18n.m.compliance.register.downloadCsv}
          </a>
        {/if}
      </div>

      {#if register.issued.length === 0}
        <div class="register-empty">
          <p class="register-empty-title">
            {i18n.m.compliance.register.noIssuedTitle}
          </p>
          <p class="muted">
            {i18n.m.compliance.register.noIssuedBody}
          </p>
          {#if onOpenConsignments}
            <button
              type="button"
              class="link-button no-print"
              onclick={onOpenConsignments}
            >
              <ArrowRight size={16} aria-hidden="true" />
              {i18n.m.compliance.register.openConsignments}
            </button>
          {/if}
        </div>
      {:else}
        <div class="narrow-only stack">
          {#each issuedByDay as group (group.day)}
            <div class="register-day-group stack tight">
              <h3 class="register-day-heading">
                <span>{dayLabel(group.day)}</span>
                {#if group.items.length > 1}
                  <span class="register-count-pill">{group.items.length}</span>
                {/if}
              </h3>
              {#each group.items as row (row.id)}
                <div class="register-row-card">
                  <strong>
                    {i18n.t(i18n.m.compliance.register.issuedCardHead, {
                      qty: row.quantity,
                      to: row.issuedTo,
                    })}
                    {#if row.voidedOn}<span class="badge">
                        {i18n.m.compliance.register.notUsedBadge}
                      </span>{/if}
                  </strong>
                  {#if row.voidedOn}
                    <span class="muted">
                      {row.voidedBy
                        ? i18n.t(i18n.m.compliance.register.markedNotUsedBy, {
                            day: dayLabel(row.voidedOn),
                            by: row.voidedBy,
                            reason: row.voidReason,
                          })
                        : i18n.t(
                            i18n.m.compliance.register.markedNotUsedPlain,
                            {
                              day: dayLabel(row.voidedOn),
                              reason: row.voidReason,
                            },
                          )}
                    </span>
                  {/if}
                  <span class="muted">
                    {i18n.t(i18n.m.compliance.register.sentDay, {
                      day: dayLabel(row.sentOn ?? row.issuedOn),
                    })}
                  </span>
                  {#each row.sentOnChanges as change (change.changedAt)}
                    <span class="muted">{dateChangeWords(change)}</span>
                  {/each}
                  <span>{row.plantName}, {row.partA}</span>
                  <span class="muted">
                    B {row.partB} · C {row.partC} · D {row.partD}
                  </span>
                  {#if row.consignmentNumber}<span class="muted">
                      {i18n.t(i18n.m.compliance.register.consignmentPackage, {
                        consignment: row.consignmentNumber,
                        pack: row.packageNumber,
                      })}
                    </span>{/if}
                  <span class="muted">{issuedOrigin(row)}</span>
                  {#if row.examinedAt}<span class="muted">
                      {i18n.t(i18n.m.compliance.register.examinedBy, {
                        at: momentLabel(row.examinedAt),
                        by: row.examinedBy,
                        findings: row.findings,
                      })}
                    </span>{/if}
                  {#if row.boughtFrom}<span class="muted">
                      {row.supplierPassportCodes
                        ? i18n.t(
                            i18n.m.compliance.register.boughtFromWithCodes,
                            {
                              supplier: row.boughtFrom,
                              codes: row.supplierPassportCodes,
                            },
                          )
                        : i18n.t(i18n.m.compliance.register.boughtFromPlain, {
                            supplier: row.boughtFrom,
                          })}
                    </span>{/if}
                  {#if row.batchId}
                    <button
                      class="link-button"
                      onclick={() => onTrace(row.batchId!)}
                    >
                      {i18n.t(i18n.m.compliance.register.traceBatchCode, {
                        code: row.batchCode,
                      })}
                    </button>
                  {:else}
                    <span class="muted">
                      {i18n.m.compliance.register.inSeedStore}
                    </span>
                  {/if}
                </div>
              {/each}
            </div>
          {/each}
        </div>
        <div class="wide-only table-wrap">
          <table class="data-table register-table">
            <caption class="visually-hidden">{legal.issued.caption}</caption>
            <thead>
              <tr>
                <th scope="col">{legal.issued.issued}</th>
                <th scope="col">{legal.issued.sent}</th>
                <th scope="col">{legal.issued.to}</th>
                <th scope="col" class="numeric">{legal.issued.quantity}</th>
                <th scope="col">{legal.issued.plantAndPartA}</th>
                <th scope="col">{legal.issued.partsBcd}</th>
                <th scope="col">{legal.issued.examined}</th>
                <th scope="col">{legal.issued.boughtFrom}</th>
                <th scope="col">{legal.issued.batch}</th>
              </tr>
            </thead>
            <tbody>
              {#each register.issued as row (row.id)}
                <tr>
                  <td class="nowrap">{dayLabel(row.issuedOn)}</td>
                  <td>
                    <span class="nowrap">
                      {dayLabel(row.sentOn ?? row.issuedOn)}
                    </span>{#each row.sentOnChanges as change (change.changedAt)}<span
                        class="muted cell-note"
                      >
                        {dateChangeWords(change)}
                      </span>{/each}
                  </td>
                  <td>
                    {row.issuedTo}{#if row.voidedOn}
                      <span class="badge">
                        {i18n.m.compliance.register.notUsedBadge}
                      </span>
                      <span class="muted cell-note">
                        {i18n.t(i18n.m.compliance.register.notUsedShort, {
                          day: dayLabel(row.voidedOn),
                          reason: row.voidReason,
                        })}
                      </span>
                    {/if}{#if row.consignmentNumber}<span
                        class="muted cell-note"
                      >
                        {i18n.t(i18n.m.compliance.register.consignmentPackage, {
                          consignment: row.consignmentNumber,
                          pack: row.packageNumber,
                        })}
                      </span>{/if}
                  </td>
                  <td class="numeric">{row.quantity}</td>
                  <td>
                    {row.plantName}<span class="muted cell-note">
                      <em>{row.partA}</em>
                    </span>
                  </td>
                  <td>
                    {row.partB} · {row.partC} · {row.partD}<span
                      class="muted cell-note"
                    >
                      {issuedOrigin(row)}
                    </span>
                  </td>
                  <td>
                    {#if row.examinedAt}{momentLabel(row.examinedAt)}, {row.examinedBy}<span
                        class="muted cell-note"
                      >
                        {row.findings}
                      </span>{/if}
                  </td>
                  <td>
                    {row.boughtFrom ?? ""}{#if row.supplierPassportCodes}<span
                        class="muted cell-note"
                      >
                        {i18n.t(i18n.m.compliance.register.passportCodes, {
                          codes: row.supplierPassportCodes,
                        })}
                      </span>{/if}
                  </td>
                  <td>
                    {#if row.batchId}
                      <button
                        class="link-button"
                        onclick={() => onTrace(row.batchId!)}
                      >
                        {row.batchCode}
                      </button>
                    {:else}
                      <span class="muted">
                        {i18n.m.compliance.register.seedStore}
                      </span>
                    {/if}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>

    <section
      id="register-section-received"
      class="card register-section"
      aria-labelledby="register-received"
    >
      <div class="register-heading">
        <div class="register-heading-title">
          <Inbox size={18} aria-hidden="true" class="register-section-icon" />
          <h2 id="register-received">
            {i18n.m.compliance.register.passportsReceived}
          </h2>
          <span class="register-count-pill">
            {i18n.plural(
              i18n.m.compliance.register.counts.passports,
              register.received.length,
            )}
          </span>
          <HelpTip
            topic={i18n.m.compliance.register.receivedHelpTopic}
            text={helpCopy.terms.receivedPassports}
          />
        </div>
        {#if register.received.length > 0 || (register.phytosanitaryCertificates?.length ?? 0) > 0}
          <a
            class="small-button no-print"
            href={csvLink("received", register.from, register.to)}
            download
          >
            <Download size={16} aria-hidden="true" />
            {i18n.m.compliance.register.downloadCsv}
          </a>
        {/if}
      </div>

      {#if register.received.length === 0}
        <div class="register-empty">
          <p class="register-empty-title">
            {i18n.m.compliance.register.noReceivedTitle}
          </p>
          <p class="muted">
            {i18n.m.compliance.register.noReceivedBody}
          </p>
        </div>
      {:else}
        <div class="narrow-only stack">
          {#each receivedByDay as group (group.day)}
            <div class="register-day-group stack tight">
              <h3 class="register-day-heading">
                <span>{dayLabel(group.day)}</span>
                {#if group.items.length > 1}
                  <span class="register-count-pill">{group.items.length}</span>
                {/if}
              </h3>
              {#each group.items as row (row.id)}
                <div class="register-row-card">
                  <strong>
                    {i18n.t(i18n.m.compliance.register.receivedCardHead, {
                      supplier: row.supplier,
                    })}
                  </strong>
                  <span>{row.plantName}, {row.partA}</span>
                  <span class="muted">
                    B {row.partB}{row.partC ? ` · C ${row.partC}` : ""} · D {row.partD}{row.partE
                      ? ` · E ${row.partE}`
                      : ""}
                  </span>
                  <span class="muted">
                    {i18n.t(i18n.m.compliance.register.receivedStatusBy, {
                      status: receivedStatus(row.status),
                      by: row.recordedBy,
                    })}
                  </span>
                  {#if row.batchId}
                    <button
                      class="link-button"
                      onclick={() => onTrace(row.batchId!)}
                    >
                      {i18n.t(i18n.m.compliance.register.traceBatchCode, {
                        code: row.batchCode,
                      })}
                    </button>
                  {:else}
                    <span class="muted">
                      {i18n.m.compliance.register.inSeedStore}
                    </span>
                  {/if}
                </div>
              {/each}
            </div>
          {/each}
        </div>
        <div class="wide-only table-wrap">
          <table class="data-table register-table">
            <caption class="visually-hidden">{legal.received.caption}</caption>
            <thead>
              <tr>
                <th scope="col">{legal.received.received}</th>
                <th scope="col">{legal.received.supplier}</th>
                <th scope="col">{legal.received.plantAndPartA}</th>
                <th scope="col">{legal.received.partsBcde}</th>
                <th scope="col">{legal.received.howItStands}</th>
                <th scope="col">{legal.received.batch}</th>
              </tr>
            </thead>
            <tbody>
              {#each register.received as row (row.id)}
                <tr>
                  <td class="nowrap">{dayLabel(row.receivedOn)}</td>
                  <td>
                    {row.supplier}{#if row.supplierRegistration}<span
                        class="muted cell-note"
                      >
                        {i18n.t(i18n.m.compliance.register.registrationNumber, {
                          number: row.supplierRegistration,
                        })}
                      </span>{/if}
                  </td>
                  <td>
                    {row.plantName}<span class="muted cell-note">
                      <em>{row.partA}</em>
                    </span>
                  </td>
                  <td>
                    {row.partB} · {row.partC ?? "none"} · {row.partD}{row.partE
                      ? ` · ${row.partE}`
                      : ""}
                  </td>
                  <td>
                    {receivedStatus(row.status)}<span class="muted cell-note">
                      {i18n.t(i18n.m.compliance.register.recordedBy, {
                        by: row.recordedBy,
                      })}
                    </span>
                  </td>
                  <td>
                    {#if row.batchId}
                      <button
                        class="link-button"
                        onclick={() => onTrace(row.batchId!)}
                      >
                        {row.batchCode}
                      </button>
                    {:else}
                      <span class="muted">
                        {i18n.m.compliance.register.seedStore}
                      </span>
                    {/if}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}

      {#if (register.phytosanitaryCertificates?.length ?? 0) > 0}
        {@const certs = register.phytosanitaryCertificates ?? []}
        <div class="stack tight" style="margin-top: 1rem">
          <div class="register-heading-title">
            <h3>{i18n.m.compliance.register.phytoHeading}</h3>
            <span class="register-count-pill">
              {i18n.plural(
                i18n.m.compliance.register.counts.certificates,
                certs.length,
              )}
            </span>
          </div>
          <p class="muted">
            {i18n.m.compliance.register.phytoNote}
          </p>
          <div class="narrow-only stack">
            {#each phytoByDay as group (group.day)}
              <div class="register-day-group stack tight">
                <h4 class="register-day-heading">
                  <span>{dayLabel(group.day)}</span>
                  {#if group.items.length > 1}
                    <span class="register-count-pill">
                      {group.items.length}
                    </span>
                  {/if}
                </h4>
                {#each group.items as cert (cert.certificateNumber + cert.certificateDate + cert.batchCode)}
                  <div class="register-row-card">
                    <strong>
                      {i18n.t(i18n.m.compliance.register.phytoCardHead, {
                        number: cert.certificateNumber,
                      })}
                    </strong>
                    <span>{cert.plantName}</span>
                    <span class="muted">
                      {cert.supplier
                        ? i18n.t(i18n.m.compliance.register.phytoFromOrigin, {
                            supplier: cert.supplier,
                            origin: cert.originCountry,
                          })
                        : i18n.t(i18n.m.compliance.register.phytoOrigin, {
                            origin: cert.originCountry,
                          })}
                    </span>
                    {#if cert.batchId}
                      <button
                        class="link-button"
                        onclick={() => onTrace(cert.batchId!)}
                      >
                        {i18n.t(i18n.m.compliance.register.traceBatchCode, {
                          code: cert.batchCode,
                        })}
                      </button>
                    {:else}
                      <span class="muted">{cert.batchCode}</span>
                    {/if}
                  </div>
                {/each}
              </div>
            {/each}
          </div>
          <div class="wide-only table-wrap">
            <table class="data-table register-table">
              <caption class="visually-hidden">{legal.phyto.caption}</caption>
              <thead>
                <tr>
                  <th scope="col">{legal.phyto.certificateDate}</th>
                  <th scope="col">{legal.phyto.certificateNumber}</th>
                  <th scope="col">{legal.phyto.supplier}</th>
                  <th scope="col">{legal.phyto.plant}</th>
                  <th scope="col">{legal.phyto.origin}</th>
                  <th scope="col">{legal.phyto.batch}</th>
                </tr>
              </thead>
              <tbody>
                {#each certs as cert (cert.certificateNumber + cert.certificateDate + cert.batchCode)}
                  <tr>
                    <td class="nowrap">{dayLabel(cert.certificateDate)}</td>
                    <td>{cert.certificateNumber}</td>
                    <td>{cert.supplier ?? ""}</td>
                    <td>{cert.plantName}</td>
                    <td>{cert.originCountry}</td>
                    <td>
                      {#if cert.batchId}
                        <button
                          class="link-button"
                          onclick={() => onTrace(cert.batchId!)}
                        >
                          {cert.batchCode}
                        </button>
                      {:else}
                        <span class="muted">{cert.batchCode}</span>
                      {/if}
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </div>
      {/if}

      {#if register.certificateChanges?.length}
        <div class="stack tight" style="margin-top: 1rem">
          <h3>{i18n.m.compliance.passports.certificate.changesHeading}</h3>
          <ul class="plain-list">
            {#each register.certificateChanges as change (change.changedAt)}
              <li class="certificate-change">
                <span>
                  <strong>{change.plantName}</strong>
                  {certificateChangeWords(change)}
                </span>
                {#if change.batchId}
                  <button
                    class="link-button"
                    onclick={() => onTrace(change.batchId!)}
                  >
                    {i18n.t(i18n.m.compliance.register.traceBatchCode, {
                      code: change.batchCode,
                    })}
                  </button>
                {/if}
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </section>

    <section
      id="register-section-examinations"
      class="card register-section"
      aria-labelledby="register-examinations"
    >
      <div class="register-heading">
        <div class="register-heading-title">
          <ClipboardCheck
            size={18}
            aria-hidden="true"
            class="register-section-icon"
          />
          <h2 id="register-examinations">
            {i18n.m.compliance.register.examinations}
          </h2>
          <span class="register-count-pill">
            {i18n.plural(
              i18n.m.compliance.register.counts.examinations,
              register.examinations.length,
            )}
          </span>
          <HelpTip topic="examinations" text={helpCopy.terms.examinations} />
        </div>
        {#if register.examinations.length > 0}
          <a
            class="small-button no-print"
            href={csvLink("examinations", register.from, register.to)}
            download
          >
            <Download size={16} aria-hidden="true" />
            {i18n.m.compliance.register.downloadCsv}
          </a>
        {/if}
      </div>

      <div class="register-holds-bar no-print">
        <span class="muted">{i18n.m.compliance.register.holdsLabel}</span>
        <HelpTip
          topic={i18n.m.compliance.register.holdsHelpTopic}
          text={helpCopy.terms.plantHealthHolds}
        />
      </div>

      {#if register.examinations.length === 0}
        <div class="register-empty">
          <p class="register-empty-title">
            {i18n.m.compliance.register.noExamsTitle}
          </p>
          <p class="muted">
            {i18n.m.compliance.register.noExamsBody}
          </p>
          {#if onStartHealthCheck}
            <div class="no-print">
              <button
                type="button"
                class="secondary"
                onclick={onStartHealthCheck}
              >
                <ClipboardCheck size={16} aria-hidden="true" />
                {i18n.m.compliance.inspection.startHealthCheck}
              </button>
            </div>
          {/if}
        </div>
      {:else}
        <div class="narrow-only stack">
          {#each examsByDay as group (group.day)}
            <div class="register-day-group stack tight">
              <h3 class="register-day-heading">
                <span>{dayLabel(group.day)}</span>
                {#if group.items.length > 1}
                  <span class="register-count-pill">{group.items.length}</span>
                {/if}
              </h3>
              {#each group.items as row (row.id)}
                <div class="register-row-card">
                  <strong>
                    {row.trayCode
                      ? i18n.t(i18n.m.compliance.register.examCardHeadTray, {
                          at: examTime(row.examinedAt),
                          code: row.trayCode,
                        })
                      : examTime(row.examinedAt)}
                  </strong>
                  <span>{row.findings}</span>
                  <span class="muted">
                    {i18n.t(i18n.m.compliance.register.by, {
                      examinedBy: row.examinedBy,
                    })} · {row.batchCodes.length > 0
                      ? i18n.t(i18n.m.compliance.register.batchesInTheTray, {
                          kind: examinationKindLabel(row.kind, row.forPassport),
                          batchCodes: row.batchCodes.join(", "),
                        })
                      : `${examinationKindLabel(row.kind, row.forPassport)}.`}
                  </span>
                </div>
              {/each}
            </div>
          {/each}
        </div>
        <div class="wide-only table-wrap">
          <table class="data-table register-table">
            <caption class="visually-hidden">
              {legal.examinations.caption}
            </caption>
            <thead>
              <tr>
                <th scope="col">{legal.examinations.examined}</th>
                <th scope="col">{legal.examinations.tray}</th>
                <th scope="col">{legal.examinations.batchesInTray}</th>
                <th scope="col">{legal.examinations.by}</th>
                <th scope="col">{legal.examinations.findings}</th>
                <th scope="col">{legal.examinations.why}</th>
              </tr>
            </thead>
            <tbody>
              {#each register.examinations as row (row.id)}
                <tr>
                  <td class="nowrap">{momentLabel(row.examinedAt)}</td>
                  <td>{row.trayCode ?? ""}</td>
                  <td>{row.batchCodes.join(", ")}</td>
                  <td>{row.examinedBy}</td>
                  <td>{row.findings}</td>
                  <td>
                    {examinationKindLabel(row.kind, row.forPassport)}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>
  {/if}

  <button class="back mobile-only no-print" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .certificate-change {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  .certificate-change > span {
    flex: 1 1 20rem;
  }

  .register-operator {
    display: grid;
    gap: 0.85rem;
    margin-bottom: 1rem;
    padding: 1.1rem 1.2rem;
    border: 1px solid var(--line);
  }

  .register-operator.is-attention {
    border-color: var(--callout-warm-border);
    background: var(--callout-warm);
  }

  .register-operator-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
  }

  .register-operator-identity {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    min-width: 0;
  }

  .register-operator-badge {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 2.65rem;
    height: 2.65rem;
    border: 1px solid var(--line);
    border-radius: 0.65rem;
    background: var(--surface-subtle);
    color: var(--primary);
  }

  .register-operator-badge.is-authorised {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .register-operator-badge.is-attention {
    border-color: var(--callout-icon-border);
    background: var(--callout-icon-bg);
    color: var(--warning);
  }

  .register-operator-titles {
    display: grid;
    gap: 0.1rem;
    min-width: 0;
  }

  .kicker-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    flex-wrap: wrap;
  }

  .register-holds-bar {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.88rem;
  }

  .register-operator-kicker {
    color: var(--muted);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .register-operator-number {
    font-family: var(--heading);
    font-size: 1.25rem;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  .register-operator-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem 0.75rem;
  }

  .register-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    padding: 0.25rem 0.72rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.82rem;
    font-weight: 600;
  }

  .register-status-pill::before {
    content: "";
    flex: none;
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 999px;
    background: currentcolor;
  }

  .register-status-pill.is-authorised {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .register-status-pill.is-attention {
    border-color: var(--callout-warm-border);
    background: var(--callout-icon-bg);
    color: var(--warning);
  }

  .register-operator-copy {
    display: grid;
    gap: 0.3rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .register-operator-copy p {
    margin: 0;
  }

  .register-summary {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.65rem;
    margin-bottom: 1rem;
  }

  @media (min-width: 600px) {
    .register-summary {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.8rem;
    }
  }

  .register-kpi {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.2rem 0.75rem;
    width: 100%;
    min-height: 0;
    padding: 0.9rem 1.05rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    color: var(--text);
    font-weight: 400;
    text-align: left;
    transition:
      border-color 0.14s ease,
      background-color 0.14s ease,
      box-shadow 0.14s ease;
  }

  @media (min-width: 600px) {
    .register-kpi {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.3rem;
      padding: 1rem 1.15rem;
    }
  }

  .register-kpi:hover:not(:disabled) {
    border-color: var(--primary);
    background: var(--surface-subtle);
    box-shadow: var(--shadow-lift);
    color: var(--text);
  }

  .register-kpi-label {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--muted);
    font-size: 0.85rem;
    font-weight: 600;
  }

  .register-kpi-value {
    font-family: var(--heading);
    font-size: 1.75rem;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }

  .register-kpi:hover:not(:disabled) .register-kpi-value {
    color: var(--primary);
  }

  .register-kpi-note {
    grid-column: 1 / -1;
    color: var(--muted);
    font-size: 0.82rem;
  }

  .register-toolbar {
    display: grid;
    gap: 0.85rem;
    margin-bottom: 0.85rem;
    padding: 1rem 1.15rem;
  }

  .register-toolbar-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1rem;
  }

  .register-presets {
    align-items: center;
  }

  .register-tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
  }

  .register-dates-toggle {
    display: none;
  }

  .register-presets :global(button) {
    min-height: 2.5rem;
    padding: 0.3rem 0.78rem;
  }

  .register-span {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.65rem 0.85rem;
    padding-top: 0.8rem;
    border-top: 1px solid var(--line);
  }

  .register-date-field {
    flex: 1 1 9.5rem;
    min-width: 0;
    max-width: 12.5rem;
  }

  .register-date-field input {
    width: 100%;
    min-width: 0;
  }

  .register-span-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    margin-left: auto;
  }

  @container page (max-width: 44rem) {
    .register-span-actions {
      margin-left: 0;
    }
  }

  @media (max-width: 639.98px) {
    main.register {
      gap: 0.5rem;
    }

    /* A little smaller where the letters are wide, so its ? stays beside it, and just as tall as the title on the next tab. */
    .register :global(.page-header h1) {
      font-size: min(1.7rem, 7vw);
      line-height: 2.04rem;
    }

    main.register
      > :global(:is(.hub-nav, .hub-nav-shell, .readiness-panel, .card)),
    .register-summary {
      margin-block: 0;
    }

    .register-operator,
    .register-section {
      padding: 0.75rem 0.85rem;
    }

    .register-date-field {
      max-width: none;
    }

    .register-toolbar {
      gap: 0.45rem;
      padding: 0.6rem 0.7rem;
    }

    .register-toolbar-top {
      display: contents;
    }

    /* The spans share the width, so all three stay on one line. */
    .register-presets {
      display: grid;
      grid-template-columns: repeat(3, auto);
      gap: 0.4rem;
    }

    .register-presets :global(button) {
      min-height: 2.6rem;
      padding-inline: 0.4rem;
    }

    /* Trace and Treatments share a line whatever the letters' width, with the dates beneath. */
    .register-tools {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.45rem;
    }

    .register-tools > button {
      width: 100%;
      min-width: 0;
      min-height: 2.75rem;
      gap: 0.35rem;
      padding: 0.35rem 0.4rem;
      font-size: 0.86rem;
      line-height: 1.25;
    }

    .register-dates-toggle {
      display: inline-flex;
      grid-column: 1 / -1;
    }

    .register-span:not(.open) {
      display: none;
    }

    .register-span-actions {
      width: 100%;
      margin-left: 0;
    }

    .register-span-actions button {
      flex: 1 1 auto;
    }
  }

  .register-intro {
    max-width: 52rem;
    margin: 0.25rem 0 1.1rem;
  }

  .register-section {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.9rem;
    margin-top: 1.1rem;
    padding: 1.15rem 1.2rem;
    min-width: 0;
  }

  .register-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem 0.9rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--line);
    min-width: 0;
  }

  .register-heading-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem 0.65rem;
    min-width: 0;
  }

  .register-heading :global(.register-section-icon) {
    flex: none;
    color: var(--primary);
  }

  .register-heading h2 {
    margin: 0;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .register-count-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.16rem 0.62rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--muted);
    font-size: 0.8rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .register-empty {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: start;
    gap: 0.35rem;
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .register-empty p {
    margin: 0;
  }

  .register-empty-title {
    font-weight: 600;
    color: var(--text);
  }

  .register-empty .link-button {
    margin-top: 0.35rem;
  }

  .register-day-group {
    gap: 0.45rem;
  }

  .register-day-heading {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin: 0.15rem 0 0;
    color: var(--muted);
    font-size: 0.86rem;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  .register-row-card {
    display: grid;
    gap: 0.25rem;
    min-width: 0;
    overflow-wrap: anywhere;
    padding: 0.75rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .register-table td {
    vertical-align: top;
  }

  /* On a phone's screen the figures sit side by side and what the page is for gives way to what's on it. */
  @media screen and (max-width: 639.98px) {
    .register-operator {
      gap: 0.6rem;
    }

    .register-operator.is-attention .register-operator-copy,
    .register-operator.is-attention .register-operator-badge {
      display: none;
    }

    .register-summary {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.5rem;
    }

    .register-kpi {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.12rem;
      padding: 0.5rem 0.6rem;
    }

    .register-kpi-value {
      font-size: 1.45rem;
      line-height: 1.1;
    }

    .register-kpi-label {
      font-size: 0.8rem;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }

    .register-kpi-label :global(svg),
    .register-kpi-note {
      display: none;
    }
  }

  /* Room for "Examinations" on one line on a narrow phone. */
  @media screen and (max-width: 379.98px) {
    .register-kpi {
      padding-inline: 0.5rem;
    }

    .register-kpi-label {
      font-size: 0.74rem;
    }
  }

  @media print {
    .register :global(.hub-nav),
    .register :global(.hub-nav-shell),
    .register :global(.narrow-only) {
      display: none !important;
    }

    .register :global(.wide-only) {
      display: block !important;
    }

    .register-operator,
    .register-kpi,
    .register-section,
    .register-empty {
      box-shadow: none;
      background: #ffffff;
    }

    .register-summary {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .register-operator {
      break-inside: avoid;
    }

    .register-table {
      font-size: 0.8rem;
    }

    .register-table tr {
      break-inside: avoid;
    }

    .register-section {
      break-inside: auto;
    }
  }

  @media (max-width: 899.98px) {
    .wide-label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }
</style>
