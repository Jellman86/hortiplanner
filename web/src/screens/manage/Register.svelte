<script lang="ts">
  import Download from "@lucide/svelte/icons/download";
  import Printer from "@lucide/svelte/icons/printer";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import {
    countWords,
    csvLink,
    operatorSentences,
    receivedStatus,
    spanSentence,
    type Register,
  } from "../../lib/register";
  import { attempt } from "../../lib/types";
  import HubNav from "../HubNav.svelte";

  // The plant health register an inspector asks to see: the nursery's registration, then every passport issued,
  // every passport received and every examination, for a span of days. Owner only, as it names customers.
  let {
    onBack,
    onTrace,
  }: { onBack: () => void; onTrace: (batchId: string) => void } = $props();

  const today = new Date();
  // Three years back, as long as issued passports must be kept.
  const threeYearsAgo = new Date(
    today.getFullYear() - 3,
    today.getMonth(),
    today.getDate(),
  );

  let from = $state(isoDay(threeYearsAgo));
  let to = $state(isoDay(today));
  let register = $state<Register | null>(null);
  let problem = $state("");
  let busy = $state(false);

  const load = () =>
    attempt(
      async () => {
        busy = true;
        try {
          const { data } = await api.GET("/api/passport-register", {
            params: { query: { from, to } },
          });

          if (data) {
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

  const issuedOrigin = (row: Register["issued"][number]) =>
    row.activeGrowthConfirmed === true
      ? `${row.originRule} Active growth was confirmed.`
      : row.originRule;
</script>

<main class="register">
  <h1>Plant health register</h1>
  <HubNav page="register" />

  {#if register}
    <div class="card register-operator">
      {#each operatorSentences(register.operator) as sentence (sentence)}
        <p>{sentence}</p>
      {/each}
    </div>
  {/if}

  <form class="register-span no-print" onsubmit={show}>
    <label>From <input type="date" bind:value={from} max={to} required /></label
    >
    <label>To <input type="date" bind:value={to} min={from} required /></label>
    <button type="submit" class="secondary" disabled={busy}
      ><RefreshCw size={16} aria-hidden="true" /> Show these dates</button
    >
    <button type="button" class="secondary" onclick={() => window.print()}
      ><Printer size={16} aria-hidden="true" /> Print the register</button
    >
  </form>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if register}
    <p class="muted register-intro">
      {spanSentence(register.from, register.to)}
    </p>

    <section aria-labelledby="register-issued">
      <div class="register-heading">
        <h2 id="register-issued">Passports issued</h2>
        <span class="muted"
          >{countWords(register.issued.length, "passport", "passports")}</span
        >
        <a
          class="small-button no-print"
          href={csvLink("issued", register.from, register.to)}
          download
          ><Download size={16} aria-hidden="true" /> Download as a spreadsheet (CSV)</a
        >
      </div>
      {#if register.issued.length === 0}
        <p class="note-empty muted">No passports were issued in these dates.</p>
      {:else}
        <div class="narrow-only stack">
          {#each register.issued as row (row.id)}
            <div class="card register-card">
              <strong
                >{dayLabel(row.issuedOn)}: {row.quantity} to {row.issuedTo}</strong
              >
              <span>{row.plantName}, {row.partA}</span>
              <span class="muted"
                >B {row.partB} · C {row.partC} · D {row.partD}</span
              >
              {#if row.consignmentNumber}<span class="muted"
                  >Consignment {row.consignmentNumber}, package {row.packageNumber}</span
                >{/if}
              <span class="muted">{issuedOrigin(row)}</span>
              {#if row.examinedAt}<span class="muted"
                  >Examined {momentLabel(row.examinedAt)} by {row.examinedBy}: {row.findings}</span
                >{/if}
              {#if row.boughtFrom}<span class="muted"
                  >Bought from {row.boughtFrom}{row.supplierPassportCodes
                    ? `, passport ${row.supplierPassportCodes}`
                    : ""}</span
                >{/if}
              {#if row.batchId}
                <button
                  class="link-button"
                  onclick={() => onTrace(row.batchId!)}
                  >Trace batch {row.batchCode}</button
                >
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
                  <td
                    >{row.issuedTo}{#if row.consignmentNumber}<span
                        class="muted cell-note"
                        >Consignment {row.consignmentNumber}, package {row.packageNumber}</span
                      >{/if}</td
                  >
                  <td class="numeric">{row.quantity}</td>
                  <td
                    >{row.plantName}<span class="muted cell-note"
                      ><em>{row.partA}</em></span
                    ></td
                  >
                  <td
                    >{row.partB} · {row.partC} · {row.partD}<span
                      class="muted cell-note">{issuedOrigin(row)}</span
                    ></td
                  >
                  <td
                    >{#if row.examinedAt}{momentLabel(row.examinedAt)}, {row.examinedBy}<span
                        class="muted cell-note">{row.findings}</span
                      >{/if}</td
                  >
                  <td
                    >{row.boughtFrom ?? ""}{#if row.supplierPassportCodes}<span
                        class="muted cell-note"
                        >Passport {row.supplierPassportCodes}</span
                      >{/if}</td
                  >
                  <td>
                    {#if row.batchId}
                      <button
                        class="link-button"
                        onclick={() => onTrace(row.batchId!)}
                        >{row.batchCode}</button
                      >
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

    <section aria-labelledby="register-received">
      <div class="register-heading">
        <h2 id="register-received">Passports received</h2>
        <span class="muted"
          >{countWords(register.received.length, "passport", "passports")}</span
        >
        <a
          class="small-button no-print"
          href={csvLink("received", register.from, register.to)}
          download
          ><Download size={16} aria-hidden="true" /> Download as a spreadsheet (CSV)</a
        >
      </div>
      {#if register.received.length === 0}
        <p class="note-empty muted">
          No passports were received in these dates.
        </p>
      {:else}
        <div class="narrow-only stack">
          {#each register.received as row (row.id)}
            <div class="card register-card">
              <strong>{dayLabel(row.receivedOn)}: from {row.supplier}</strong>
              <span>{row.plantName}, {row.partA}</span>
              <span class="muted"
                >B {row.partB}{row.partC ? ` · C ${row.partC}` : ""} · D {row.partD}{row.partE
                  ? ` · E ${row.partE}`
                  : ""}</span
              >
              <span class="muted"
                >{receivedStatus(row.status)}. Recorded by {row.recordedBy}.</span
              >
              {#if row.batchId}
                <button
                  class="link-button"
                  onclick={() => onTrace(row.batchId!)}
                  >Trace batch {row.batchCode}</button
                >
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
                  <td
                    >{row.supplier}{#if row.supplierRegistration}<span
                        class="muted cell-note"
                        >Registration {row.supplierRegistration}</span
                      >{/if}</td
                  >
                  <td
                    >{row.plantName}<span class="muted cell-note"
                      ><em>{row.partA}</em></span
                    ></td
                  >
                  <td
                    >{row.partB} · {row.partC ?? "none"} · {row.partD}{row.partE
                      ? ` · ${row.partE}`
                      : ""}</td
                  >
                  <td
                    >{receivedStatus(row.status)}<span class="muted cell-note"
                      >Recorded by {row.recordedBy}</span
                    ></td
                  >
                  <td>
                    {#if row.batchId}
                      <button
                        class="link-button"
                        onclick={() => onTrace(row.batchId!)}
                        >{row.batchCode}</button
                      >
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

    <section aria-labelledby="register-examinations">
      <div class="register-heading">
        <h2 id="register-examinations">Examinations</h2>
        <span class="muted"
          >{countWords(
            register.examinations.length,
            "examination",
            "examinations",
          )}</span
        >
        <a
          class="small-button no-print"
          href={csvLink("examinations", register.from, register.to)}
          download
          ><Download size={16} aria-hidden="true" /> Download as a spreadsheet (CSV)</a
        >
      </div>
      {#if register.examinations.length === 0}
        <p class="note-empty muted">
          No examinations were recorded in these dates.
        </p>
      {:else}
        <div class="narrow-only stack">
          {#each register.examinations as row (row.id)}
            <div class="card register-card">
              <strong
                >{momentLabel(row.examinedAt)}{row.trayCode
                  ? `, tray ${row.trayCode}`
                  : ""}</strong
              >
              <span>{row.findings}</span>
              <span class="muted"
                >By {row.examinedBy}{row.forPassport
                  ? ", before issuing a passport"
                  : ""}.{row.batchCodes.length > 0
                  ? ` Batches in the tray: ${row.batchCodes.join(", ")}.`
                  : ""}</span
              >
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
                  <td
                    >{row.forPassport
                      ? "Before issuing a passport"
                      : "A routine check"}</td
                  >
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
  .register-operator p {
    margin: 0;
  }

  .register-operator {
    display: grid;
    gap: 0.35rem;
    margin-bottom: 1rem;
  }

  .register-span {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.6rem 0.75rem;
    margin-bottom: 0.75rem;
  }

  .register-span label {
    flex: 0 1 11rem;
  }

  .register-intro {
    max-width: 48rem;
  }

  section {
    margin-top: 1.5rem;
  }

  .register-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 0.9rem;
    margin-bottom: 0.6rem;
  }

  .register-heading h2 {
    margin: 0;
  }

  .register-heading .small-button {
    margin-left: auto;
  }

  .register-card {
    display: grid;
    gap: 0.25rem;
  }

  .register-table td {
    vertical-align: top;
  }

  @media print {
    .register :global(.narrow-only) {
      display: none !important;
    }

    .register :global(.wide-only) {
      display: block !important;
    }

    .register-table {
      font-size: 0.8rem;
    }

    section {
      break-inside: auto;
    }
  }
</style>
