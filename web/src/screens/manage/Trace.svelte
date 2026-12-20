<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import HubNav from "../HubNav.svelte";
  import TraceCost from "./TraceCost.svelte";
  import { aboutBatch, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Printer from "@lucide/svelte/icons/printer";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import {
    containerOf,
    correctionValue,
    describeStep,
    passportStatusLabels,
    sourceLabels,
    stillGrowing,
    type BatchTrace,
  } from "../../lib/trace";
  import { sowByPassed, sowByWords } from "../../lib/sowBy";
  import { measured, seedOnly, sowingWords } from "../../lib/sowing";
  import { attempt, type Schemas } from "../../lib/types";
  import PrintButton from "../PrintButton.svelte";
  import BatchPhotos from "../work/BatchPhotos.svelte";
  import PassportCard from "../work/PassportCard.svelte";
  import { plantName } from "../../lib/work";

  // Trace-back and trace-forward for one batch: what a plant health inspector asks to see.
  let {
    batchId,
    onChoose,
    onBack,
    onOpenTray,
    onAsk,
  }: {
    batchId: string | null;
    onChoose: (id: string | null) => void;
    onBack: () => void;
    onOpenTray: (label: string) => void;
    /** Asks Ask Hortiplanner about one of the batch's photos, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
  } = $props();

  let query = $state("");
  let matches = $state<Schemas["TraceMatch"][]>([]);
  let searched = $state(false);
  let loaded = $state(false);
  let trace = $state<BatchTrace | null>(null);
  // Sales recorded from a tray, as invoices' sales are listed: how many, from which tray, and when.
  const traySales = $derived(
    trace?.steps.filter(
      (step) =>
        step.type === "Sold" &&
        (step.details as { sale?: string } | null)?.sale === "tray",
    ) ?? [],
  );

  crumbs(() => (trace ? [{ label: `Batch ${trace.traceabilityCode}` }] : []));
  let problem = $state("");

  const now = new Date();
  const setProblem = (message: string) => (problem = message);

  let searching = 0;
  const find = (event?: SubmitEvent) => {
    const token = ++searching;
    const text = query;
    event?.preventDefault();

    return attempt(async () => {
      const result =
        (await api.GET("/api/trace", { params: { query: { q: text } } }))
          .data ?? [];
      if (token !== searching || query !== text) return;
      matches = result;
      searched = text.trim().length > 0;
      loaded = true;
    }, setProblem);
  };

  onMount(() => void find());

  $effect(() => {
    const id = batchId;
    let current = true;
    trace = null;

    if (id) {
      void attempt(
        async () => {
          const { data, response } = await api.GET("/api/batches/{id}/trace", {
            params: { path: { id } },
          });
          if (!current) return;
          trace = data ?? null;
          problem = response.ok ? "" : "That batch couldn't be found.";
        },
        (message) => {
          if (current) setProblem(message);
        },
      );
    }
    return () => {
      current = false;
    };
  });

  const xylella = (host: boolean | null) =>
    host === true ? "Yes" : host === false ? "No" : "Not checked";

  const ordinal = (n: number) =>
    n % 100 >= 11 && n % 100 <= 13
      ? `${n}th`
      : `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

  const origin = $derived.by(() => {
    if (!trace) {
      return [];
    }

    const rows: [string, string][] = [
      ["How it started", sourceLabels[trace.source]],
      ["Started", dayLabel(isoDay(new Date(trace.startedAt)), now)],
      ["Country of origin", trace.originCountry],
    ];

    if (trace.mother) {
      rows.push([
        "Cuttings from",
        `${trace.mother.name}, the ${ordinal(Number(trace.mother.round))} batch taken from it`,
      ]);
    }

    if (sowingWords(trace)) {
      rows.push(["Seed sown", sowingWords(trace)]);
    }

    if (trace.sowBy) {
      rows.push([
        "Sow by, from the packet",
        `${sowByWords(trace.sowBy)}${sowByPassed(trace.sowBy, now) ? " (passed)" : ""}`,
      ]);
    }

    if (trace.sourceReference) {
      rows.push(["Seed lot or reference", trace.sourceReference]);
    }

    if (trace.motherPlant && !trace.mother) {
      rows.push(["Mother plant", trace.motherPlant]);
    }

    if (trace.supplier) {
      rows.push([
        "Supplier",
        trace.supplier.passportRegistrationNumber
          ? `${trace.supplier.name} (registration ${trace.supplier.passportRegistrationNumber})`
          : trace.supplier.name,
      ]);
    }

    if (trace.purchase) {
      rows.push([
        "Bought",
        trace.purchase.reference
          ? `${dayLabel(trace.purchase.purchasedOn, now)}, ${trace.purchase.reference}`
          : dayLabel(trace.purchase.purchasedOn, now),
      ]);
    }

    return rows;
  });
  const subject = $derived(
    batchId && trace ? aboutBatch(batchId, trace.traceabilityCode) : null,
  );
  describePage(() => ({
    page: subject?.title ?? "Traceability",
    about: subject,
    showing: null,
  }));
</script>

{#if batchId}
  <main>
    <div class="detail-top no-print">
      <button
        type="button"
        class="secondary detail-back"
        onclick={() => onChoose(null)}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to trace a batch
      </button>
    </div>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if trace}
      <header class="plant-title">
        <h1>Batch {trace.traceabilityCode}</h1>
        <p>
          <strong>
            {plantName(trace.plant.commonName, trace.plant.variety)}
          </strong>
          {#if trace.plant.botanicalName}<span class="plant-botanical">
              · <em>{trace.plant.botanicalName}</em>
            </span>{/if}
        </p>
      </header>

      <div class="row no-print">
        <button
          class="link-button trace-print no-print"
          onclick={() => window.print()}
        >
          <Printer size={16} aria-hidden="true" />Print this report
        </button>
        {#if batchId}
          <AskAboutButton about={subject!} {onAsk} />
        {/if}
      </div>

      <div class="split trace">
        <section class="stack">
          <h2>Where it came from</h2>
          <dl class="facts card">
            {#each origin as [name, value] (name)}
              <dt>{name}</dt>
              <dd>{value}</dd>
            {/each}
            <dt>Xylella host</dt>
            <dd>{xylella(trace.plant.xylellaHost ?? null)}</dd>
          </dl>
          {#if trace.parent}
            <p>
              Grown from batch
              <button
                class="link-button"
                onclick={() => onChoose(trace!.parent!.id)}
              >
                {trace.parent.traceabilityCode}
              </button>.
            </p>
          {/if}

          {#if isOn("Passports")}
            <h2>Plant passports received</h2>
            <div class="passport-list">
              {#each trace.receivedPassports as passport, index (index)}
                <PassportCard
                  caption="Passport received from {passport.supplierName}"
                  partA={passport.partA}
                  partB={passport.partB}
                  partC={passport.partC}
                  partD={passport.partD}
                  partE={passport.partE}
                >
                  <span>
                    <strong>{passportStatusLabels[passport.status]}</strong> ·
                    from
                    {passport.supplierName}, {dayLabel(
                      passport.receivedOn,
                      now,
                    )}
                  </span>
                </PassportCard>
              {:else}
                <p class="note-empty muted">
                  No passports were received with this batch.
                </p>
              {/each}
            </div>

            <h2>Plant passports issued</h2>
            <div class="passport-list">
              {#each trace.issuedPassports as passport (passport.id)}
                <div class="stack tight">
                  <PassportCard
                    caption="Passport issued to {passport.issuedTo}"
                    partA={passport.partA}
                    partB={passport.partB}
                    partC={passport.partC}
                    partD={passport.partD}
                  >
                    <span>
                      {passport.quantity} to {passport.issuedTo}, {dayLabel(
                        passport.issuedOn,
                        now,
                      )}, from {passport.labelCode}
                    </span>
                    <span class="muted">D: {passport.originRule}</span>
                  </PassportCard>
                  <div class="no-print">
                    <PrintButton
                      href="/api/labels/passports/{passport.id}"
                      label="Print again"
                    />
                  </div>
                </div>
              {:else}
                <p class="note-empty muted">
                  No passports have been issued for this batch.
                </p>
              {/each}
            </div>
          {/if}

          <h2>Now</h2>
          <dl class="facts card">
            <dt>Still growing</dt>
            <dd>{trace.totals.now}</dd>
            <dt>Lost</dt>
            <dd>{trace.totals.lost}</dd>
            <dt>Sold</dt>
            <dd>{trace.totals.sold}</dd>
          </dl>
          {#each stillGrowing(trace) as container (container.labelCode)}
            <button
              class="place-row"
              onclick={() => onOpenTray(container.labelCode)}
            >
              <span class="plant-names">
                <strong>
                  {container.notCounted
                    ? measured(trace)
                      ? `${seedOnly(trace)} sown in ${container.labelCode}`
                      : `Sown in ${container.labelCode}, amount not known`
                    : `${container.now} in ${container.labelCode}`}
                </strong>
                <em>{container.place ?? "No place recorded"}</em>
              </span>
            </button>
          {/each}
        </section>

        <section class="stack">
          <h2>Where it went</h2>
          {#each trace.sales as sale (sale.invoiceId)}
            <div class="card stack tight">
              <strong>{sale.quantity} to {sale.customerName}</strong>
              <span class="muted">
                Invoice {sale.number}, {dayLabel(
                  sale.issuedOn,
                  now,
                )}{sale.cancelled ? " · cancelled by a credit note" : ""}
              </span>
            </div>
          {:else}
            {#if traySales.length === 0}
              <p class="note-empty muted">
                Nothing from this batch has been sold yet.
              </p>
            {/if}
          {/each}
          {#each traySales as sale (sale.eventId)}
            <div class="card stack tight">
              <strong>
                {Math.abs(Number(sale.quantity ?? 0))} sold from {sale.labelCode ??
                  "a tray"}
              </strong>
              <span class="muted">
                {momentLabel(sale.occurredAt, now)}{sale.corrected
                  ? " · corrected"
                  : ""}
              </span>
            </div>
          {/each}
          {#if trace.descendants && trace.descendants.length > 0}
            <h3>Propagated batches</h3>
            <div class="stack tight">
              {#each trace.descendants as descendant (descendant.id)}
                <div class="card stack tight">
                  <div class="row">
                    <button
                      type="button"
                      class="link-button"
                      onclick={() => onChoose(descendant.id)}
                    >
                      {descendant.traceabilityCode}
                    </button>
                    <strong>
                      {plantName(descendant.commonName, descendant.variety)}
                    </strong>
                    {#if Number(descendant.depth) > 1 && descendant.parentCode}
                      <span class="muted">from {descendant.parentCode}</span>
                    {/if}
                  </div>
                  <span class="muted">
                    {descendant.notCounted
                      ? "Growing (not counted yet)"
                      : Number(descendant.now) > 0
                        ? `${descendant.now} still growing`
                        : "None left in trays"}{descendant.places.length > 0
                      ? ` · ${descendant.places.join(", ")}`
                      : ""}{descendant.recipients.length > 0
                      ? ` · Went to ${descendant.recipients.join(", ")}`
                      : ""}
                  </span>
                </div>
              {/each}
            </div>
          {:else if trace.children.length > 0}
            <p>
              Split into batch{trace.children.length > 1 ? "es" : ""}
              {#each trace.children as child, index (child.id)}{index > 0
                  ? ", "
                  : " "}<button
                  class="link-button"
                  onclick={() => onChoose(child.id)}
                >
                  {child.traceabilityCode}
                </button>{/each}.
            </p>
          {/if}

          {#if isOn("Costs")}
            {#key trace.id}<TraceCost batchId={trace.id} />{/key}
          {/if}

          {#if trace.corrections.length > 0}
            <h2>Corrections to its details</h2>
            <ol class="timeline">
              {#each trace.corrections as correction, index (index)}
                <li>
                  <span class="timeline-what">
                    {correction.field}: {correctionValue(correction, "before")} →
                    {correctionValue(correction, "after")}
                  </span>
                  <span class="muted credit">
                    {momentLabel(
                      correction.changedAt,
                      now,
                    )}{correction.changedBy ? `, ${correction.changedBy}` : ""}
                  </span>
                </li>
              {/each}
            </ol>
          {/if}

          {#if isOn("BatchPhotos")}
            <h2>Photos</h2>
            {#key trace.id}<BatchPhotos
                batchId={trace.id}
                emptyText="Nobody has taken a photo of this batch yet."
                of={plantName(trace.plant.commonName, trace.plant.variety)}
                askWith={{ plantId: trace.plant.id }}
                {onAsk}
              />{/key}
          {/if}

          <h2>What was done to it</h2>
          <ol class="timeline">
            {#each trace.steps as step (step.eventId)}
              <li>
                <span class="timeline-what">{describeStep(step)}</span>
                <span class="muted credit">
                  {momentLabel(step.occurredAt, now)}{step.recordedBy
                    ? `, ${step.recordedBy}`
                    : ""}{containerOf(step)
                    ? ` · ${containerOf(step)}`
                    : ""}{step.corrected ? " · corrected" : ""}
                </span>
              </li>
            {/each}
          </ol>
          <p class="muted">Work that was undone is left out.</p>
        </section>
      </div>
    {/if}
  </main>
{:else}
  <main>
    <h1>Trace a batch</h1>
    <HubNav page="trace" />
    <p class="muted">
      This shows where a batch came from, every passport received with it, what
      was done to it and who bought it, which is what a plant health inspector
      asks to see. Find a batch by its code, a tray or pot it has been in, the
      plant, a supplier's passport code, the supplier, or who the plants went
      to.
    </p>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <form class="row trace-search" onsubmit={find}>
      <label class="grow">
        Batch, tray, plant, supplier or customer <input
          bind:value={query}
          autocomplete="off"
          placeholder="B000012"
        />
      </label>
      <button type="submit">Find</button>
    </form>

    {#if !searched && matches.length > 0}
      <h2>Newest batches</h2>
    {/if}
    {#if loaded && matches.length === 0}
      <p class="note-empty muted">
        {searched ? "No batch matches that." : "There are no batches yet."}
      </p>
    {/if}
    <ul class="place-tree batch-grid">
      {#each matches as match (match.batchId)}
        <li>
          <button class="place-row" onclick={() => onChoose(match.batchId)}>
            <span class="plant-names">
              <strong>
                {match.traceabilityCode} · {plantName(
                  match.commonName,
                  match.variety,
                )}
              </strong>
              <em>
                {sourceLabels[match.source]}, {dayLabel(
                  isoDay(new Date(match.startedAt)),
                  now,
                )}
              </em>
            </span>
          </button>
        </li>
      {/each}
    </ul>
    <button class="back" onclick={onBack}>Back</button>
  </main>
{/if}
