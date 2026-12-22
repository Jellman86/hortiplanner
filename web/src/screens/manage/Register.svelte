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
  import ShieldExclamationPoint from "@lucide/svelte/icons/shield-exclamation-point";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import {
    countWords,
    csvLink,
    operatorAuthorisationState,
    operatorSentences,
    type OperatorAuthorisationState,
    receivedStatus,
    registerDatePresets,
    spanSentence,
    type Register,
    type RegisterDatePreset,
  } from "../../lib/register";
  import { attempt } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import HelpTip from "../HelpTip.svelte";
  import HubNav from "../HubNav.svelte";
  import InspectionReadiness from "./InspectionReadiness.svelte";

  // The plant health register an inspector asks to see: the nursery's registration, then every passport issued,
  // every passport received and every examination, for a span of days. Owner only, as it names customers.
  let {
    onBack,
    onTrace,
    onOpenTrace,
    onOpenNurseryDetails,
    onOpenConsignments,
    onNavigate,
    onOpenEmailSettings,
  }: {
    onBack: () => void;
    onTrace: (batchId: string) => void;
    /** Opens Trace a batch, to look one up. */
    onOpenTrace?: () => void;
    onOpenNurseryDetails?: () => void;
    onOpenConsignments?: () => void;
    onNavigate?: (where: string) => void;
    onOpenEmailSettings?: () => void;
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

  const load = () =>
    attempt(
      async () => {
        busy = true;
        try {
          const { data } = await api.GET("/api/passport-register", {
            params: { query: { from, to } },
          });

          if (data && data.operator) {
            register = data;
            problem = "";
          } else {
            problem =
              "The register couldn't be fetched just now. Please try again in a minute.";
          }
        } finally {
          busy = false;
        }
      },
      (message) => (problem = message),
    );

  onMount(load);

  function show(event: SubmitEvent) {
    event.preventDefault();
    if (from > to) {
      problem = "The first day must be on or before the last day.";
      return;
    }
    void load();
  }

  function applyPreset(preset: RegisterDatePreset) {
    from = preset.from;
    to = preset.to;
    void load();
  }

  function jumpTo(sectionId: string) {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const issuedOrigin = (row: Register["issued"][number]) =>
    row.activeGrowthConfirmed === true
      ? `${row.originRule} Active growth was confirmed.`
      : row.originRule;
</script>

{#snippet operatorCard(shown: Register, state: OperatorAuthorisationState)}
  <section
    class="card register-operator"
    class:is-attention={state.kind === "attention"}
    aria-label="Operator registration"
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
              APHA professional operator
            </span>
            <HelpTip
              topic="APHA operator registration"
              text={helpCopy.terms.operatorRegistration}
            />
          </span>
          <strong class="register-operator-number">
            {shown.operator.registrationNumber?.trim() ||
              "Registration number not recorded"}
          </strong>
        </div>
      </div>

      <div class="register-operator-actions">
        <span
          class="register-status-pill"
          class:is-authorised={state.kind === "authorised"}
          class:is-attention={state.kind === "attention"}
          use:tooltip={helpCopy.terms.operatorRegistration}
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
            Update in Nursery details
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

<main class="register">
  <h1>Plant health register</h1>
  <HubNav page="register" />
  <p class="muted register-subtitle">
    This is the nursery's plant health register for APHA inspections. It brings
    together the plant passports you have issued, the passports you have
    received and the examinations you have recorded, kept for at least three
    years.
  </p>

  <!-- A missing or overdue registration comes first. One in good order can wait beneath the figures. -->
  {#if register && authState?.kind === "attention"}
    {@render operatorCard(register, authState)}
  {/if}

  <InspectionReadiness
    onGo={(where) => {
      if (where === "nursery") {
        onOpenNurseryDetails?.();
      } else if (where === "register") {
        jumpTo("register-section-examinations");
      } else {
        onNavigate?.(where);
      }
    }}
    {onOpenEmailSettings}
  />

  <div class="card register-toolbar no-print">
    <div
      class="chips register-presets"
      role="group"
      aria-label="Quick date ranges"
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
      <button type="button" class="secondary" onclick={() => window.print()}>
        <Printer size={16} aria-hidden="true" /> Print the register
      </button>
      {#if onOpenTrace}
        <button type="button" class="secondary" onclick={onOpenTrace}>
          <Route size={16} aria-hidden="true" /> Trace a batch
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
        {choosingDates ? "Hide the dates" : "Choose other dates"}
      </button>
    </div>

    <form
      id="register-dates"
      class="register-span"
      class:open={choosingDates}
      onsubmit={show}
    >
      <label class="register-date-field">
        From <input type="date" bind:value={from} max={to} required />
      </label>
      <label class="register-date-field">
        To <input type="date" bind:value={to} min={from} required />
      </label>
      <div class="register-span-actions">
        <button type="submit" class="secondary" disabled={busy}>
          <RefreshCw size={16} aria-hidden="true" /> Show these dates
        </button>
      </div>
    </form>
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if register}
    <div class="register-summary" role="region" aria-label="Register summary">
      <button
        type="button"
        class="register-kpi"
        use:tooltip={helpCopy.terms.issuedPassports}
        onclick={() => jumpTo("register-section-issued")}
      >
        <span class="register-kpi-label">
          <Send size={17} aria-hidden="true" />
          Passports issued
        </span>
        <strong class="register-kpi-value">{register.issued.length}</strong>
        <span class="register-kpi-note">
          {countWords(register.issued.length, "passport", "passports")} in these dates
        </span>
      </button>

      <button
        type="button"
        class="register-kpi"
        use:tooltip={helpCopy.terms.receivedPassports}
        onclick={() => jumpTo("register-section-received")}
      >
        <span class="register-kpi-label">
          <Inbox size={17} aria-hidden="true" />
          Passports received
        </span>
        <strong class="register-kpi-value">{register.received.length}</strong>
        <span class="register-kpi-note">
          {countWords(register.received.length, "passport", "passports")} in these
          dates
        </span>
      </button>

      <button
        type="button"
        class="register-kpi"
        use:tooltip={helpCopy.terms.examinations}
        onclick={() => jumpTo("register-section-examinations")}
      >
        <span class="register-kpi-label">
          <ClipboardCheck size={17} aria-hidden="true" />
          Examinations
        </span>
        <strong class="register-kpi-value">
          {register.examinations.length}
        </strong>
        <span class="register-kpi-note">
          {countWords(
            register.examinations.length,
            "examination",
            "examinations",
          )} in these dates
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
          <h2 id="register-issued">Passports issued</h2>
          <span class="register-count-pill">
            {countWords(register.issued.length, "passport", "passports")}
          </span>
          <HelpTip
            topic="issued plant passports"
            text={helpCopy.terms.issuedPassports}
          />
        </div>
        {#if register.issued.length > 0}
          <a
            class="small-button no-print"
            href={csvLink("issued", register.from, register.to)}
            download
          >
            <Download size={16} aria-hidden="true" /> Download as a spreadsheet (CSV)
          </a>
        {/if}
      </div>

      {#if register.issued.length === 0}
        <div class="register-empty">
          <p class="register-empty-title">
            No passports were issued in these dates.
          </p>
          <p class="muted">
            When you issue a plant passport for a consignment package, it will
            appear here automatically.
          </p>
          {#if onOpenConsignments}
            <button
              type="button"
              class="link-button no-print"
              onclick={onOpenConsignments}
            >
              <ArrowRight size={16} aria-hidden="true" />
              Open consignments
            </button>
          {/if}
        </div>
      {:else}
        <div class="narrow-only stack">
          {#each register.issued as row (row.id)}
            <div class="register-row-card">
              <strong>
                {dayLabel(row.issuedOn)}: {row.quantity} to {row.issuedTo}
              </strong>
              <span>{row.plantName}, {row.partA}</span>
              <span class="muted">
                B {row.partB} · C {row.partC} · D {row.partD}
              </span>
              {#if row.consignmentNumber}<span class="muted">
                  Consignment {row.consignmentNumber}, package {row.packageNumber}
                </span>{/if}
              <span class="muted">{issuedOrigin(row)}</span>
              {#if row.examinedAt}<span class="muted">
                  Examined {momentLabel(row.examinedAt)} by {row.examinedBy}: {row.findings}
                </span>{/if}
              {#if row.boughtFrom}<span class="muted">
                  Bought from {row.boughtFrom}{row.supplierPassportCodes
                    ? `, passport ${row.supplierPassportCodes}`
                    : ""}
                </span>{/if}
              {#if row.batchId}
                <button
                  class="link-button"
                  onclick={() => onTrace(row.batchId!)}
                >
                  Trace batch {row.batchCode}
                </button>
              {:else}
                <span class="muted">Held in seed stock</span>
              {/if}
            </div>
          {/each}
        </div>
        <div class="wide-only table-wrap">
          <table class="data-table register-table">
            <caption class="visually-hidden">Passports issued</caption>
            <thead>
              <tr>
                <th scope="col">Issued</th>
                <th scope="col">To</th>
                <th scope="col" class="numeric">Quantity</th>
                <th scope="col">Plant and Part A</th>
                <th scope="col">B · C · D</th>
                <th scope="col">Examined</th>
                <th scope="col">Bought from</th>
                <th scope="col">Batch</th>
              </tr>
            </thead>
            <tbody>
              {#each register.issued as row (row.id)}
                <tr>
                  <td class="nowrap">{dayLabel(row.issuedOn)}</td>
                  <td>
                    {row.issuedTo}{#if row.consignmentNumber}<span
                        class="muted cell-note"
                      >
                        Consignment {row.consignmentNumber}, package {row.packageNumber}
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
                        Passport {row.supplierPassportCodes}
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
                      <span class="muted">Seed stock</span>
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
          <h2 id="register-received">Passports received</h2>
          <span class="register-count-pill">
            {countWords(register.received.length, "passport", "passports")}
          </span>
          <HelpTip
            topic="received plant passports"
            text={helpCopy.terms.receivedPassports}
          />
        </div>
        {#if register.received.length > 0}
          <a
            class="small-button no-print"
            href={csvLink("received", register.from, register.to)}
            download
          >
            <Download size={16} aria-hidden="true" /> Download as a spreadsheet (CSV)
          </a>
        {/if}
      </div>

      {#if register.received.length === 0}
        <div class="register-empty">
          <p class="register-empty-title">
            No passports were received in these dates.
          </p>
          <p class="muted">
            Record a supplier's plant passport on a tray or in Seed store when
            bought-in plants or regulated seed arrive.
          </p>
        </div>
      {:else}
        <div class="narrow-only stack">
          {#each register.received as row (row.id)}
            <div class="register-row-card">
              <strong>{dayLabel(row.receivedOn)}: from {row.supplier}</strong>
              <span>{row.plantName}, {row.partA}</span>
              <span class="muted">
                B {row.partB}{row.partC ? ` · C ${row.partC}` : ""} · D {row.partD}{row.partE
                  ? ` · E ${row.partE}`
                  : ""}
              </span>
              <span class="muted">
                {receivedStatus(row.status)}. Recorded by {row.recordedBy}.
              </span>
              {#if row.batchId}
                <button
                  class="link-button"
                  onclick={() => onTrace(row.batchId!)}
                >
                  Trace batch {row.batchCode}
                </button>
              {:else}
                <span class="muted">Held in seed stock</span>
              {/if}
            </div>
          {/each}
        </div>
        <div class="wide-only table-wrap">
          <table class="data-table register-table">
            <caption class="visually-hidden">Passports received</caption>
            <thead>
              <tr>
                <th scope="col">Received</th>
                <th scope="col">Supplier</th>
                <th scope="col">Plant and Part A</th>
                <th scope="col">B · C · D · E</th>
                <th scope="col">Status</th>
                <th scope="col">Batch</th>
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
                        Registration {row.supplierRegistration}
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
                      Recorded by {row.recordedBy}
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
                      <span class="muted">Seed stock</span>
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
          <h2 id="register-examinations">Examinations</h2>
          <span class="register-count-pill">
            {countWords(
              register.examinations.length,
              "examination",
              "examinations",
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
            <Download size={16} aria-hidden="true" /> Download as a spreadsheet (CSV)
          </a>
        {/if}
      </div>

      <div class="register-holds-bar no-print">
        <span class="muted">Plant health holds</span>
        <HelpTip
          topic="plant health holds"
          text={helpCopy.terms.plantHealthHolds}
        />
      </div>

      {#if register.examinations.length === 0}
        <div class="register-empty">
          <p class="register-empty-title">
            No examinations were recorded in these dates.
          </p>
          <p class="muted">
            You can record routine checks and pre-passport examinations on any
            tray's page.
          </p>
        </div>
      {:else}
        <div class="narrow-only stack">
          {#each register.examinations as row (row.id)}
            <div class="register-row-card">
              <strong>
                {momentLabel(row.examinedAt)}{row.trayCode
                  ? `, tray ${row.trayCode}`
                  : ""}
              </strong>
              <span>{row.findings}</span>
              <span class="muted">
                By {row.examinedBy}{row.forPassport
                  ? ", before issuing a passport"
                  : ""}.{row.batchCodes.length > 0
                  ? ` Batches in the tray: ${row.batchCodes.join(", ")}.`
                  : ""}
              </span>
            </div>
          {/each}
        </div>
        <div class="wide-only table-wrap">
          <table class="data-table register-table">
            <caption class="visually-hidden">Examinations</caption>
            <thead>
              <tr>
                <th scope="col">Examined</th>
                <th scope="col">Tray</th>
                <th scope="col">Batches in the tray</th>
                <th scope="col">By</th>
                <th scope="col">Findings</th>
                <th scope="col">Why</th>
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
                    {row.forPassport
                      ? "Before issuing a passport"
                      : "A routine check"}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>
  {/if}

  <button class="back mobile-only no-print" onclick={onBack}>Back</button>
</main>

<style>
  .register-subtitle {
    max-width: 50rem;
    margin: 0 0 1.1rem;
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

    main.register > :global(:is(.hub-nav, .readiness-panel, .card)),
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

    .register-tools {
      display: grid;
      grid-template-columns: minmax(0, 1.28fr) minmax(0, 1fr);
      gap: 0.35rem;
    }

    .register-tools > button {
      width: 100%;
      min-width: 0;
      min-height: 2.6rem;
      gap: 0.25rem;
      padding: 0.3rem 0.25rem;
      font-size: 0.78rem;
      line-height: 1.2;
    }

    .register-tools > button:first-child:nth-last-child(2),
    .register-dates-toggle {
      grid-column: 1 / -1;
    }

    .register-dates-toggle {
      display: inline-flex;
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
    gap: 0.9rem;
    margin-top: 1.1rem;
    padding: 1.15rem 1.2rem;
  }

  .register-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem 0.9rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--line);
  }

  .register-heading-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem 0.65rem;
  }

  .register-heading :global(.register-section-icon) {
    flex: none;
    color: var(--primary);
  }

  .register-heading h2 {
    margin: 0;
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
    justify-items: start;
    gap: 0.35rem;
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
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

  .register-row-card {
    display: grid;
    gap: 0.25rem;
    min-width: 0;
    overflow-wrap: anywhere;
    padding: 0.85rem 0.95rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .register-table td {
    vertical-align: top;
  }

  /* On a phone's screen the figures sit side by side and what the page is for gives way to what's on it. */
  @media screen and (max-width: 639.98px) {
    .register-subtitle {
      display: none;
    }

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

  @media print {
    .register :global(.hub-nav),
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
</style>
