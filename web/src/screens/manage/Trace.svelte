<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import HubNav from "../HubNav.svelte";
  import CertificateCorrection from "./CertificateCorrection.svelte";
  import TraceCost from "./TraceCost.svelte";
  import { aboutBatch, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Printer from "@lucide/svelte/icons/printer";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import Loading from "../work/Loading.svelte";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { i18n } from "../../lib/i18n";
  import {
    certificateChangeLine,
    containerOf,
    correctionValue,
    deliveryWords,
    describeStep,
    inspectorDayLabel,
    inspectorMomentLabel,
    inspectorReport,
    inspectorSeedOnly,
    originRows,
    passportStatusLabels,
    stillGrowing,
    type BatchTrace,
  } from "../../lib/trace";
  import { measured } from "../../lib/sowing";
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
  let shownCount = $state(25);
  let searched = $state(false);
  let loaded = $state(false);
  let trace = $state<BatchTrace | null>(null);
  let traceProblem = $state("");
  let traceRetryable = $state(false);
  let traceRequest = 0;
  let reportHeading = $state<HTMLHeadingElement>();
  const visibleMatches = $derived(matches.slice(0, shownCount));
  // Sales recorded from a tray, as invoices' sales are listed: how many, from which tray, and when.
  const traySales = $derived(
    trace?.steps.filter(
      (step) =>
        step.type === "Sold" &&
        (step.details as { sale?: string } | null)?.sale === "tray",
    ) ?? [],
  );

  crumbs(() =>
    trace
      ? [
          {
            label: i18n.t(i18n.m.production.trace.batchCrumb, {
              code: trace.traceabilityCode,
            }),
          },
        ]
      : [],
  );

  const now = new Date();

  const loader = createLoader(() => i18n.m.production.trace.loadFailed);

  let searching = 0;
  const find = (event?: SubmitEvent) => {
    const token = ++searching;
    const text = query;
    event?.preventDefault();

    return loader.run(
      async () => {
        const result = expectLoaded(
          await api.GET("/api/trace", { params: { query: { q: text } } }),
          i18n.m.production.trace.loadFailed,
        );
        if (token !== searching || query !== text) return;
        matches = result;
        shownCount = 25;
        searched = text.trim().length > 0;
        loaded = true;
      },
      { reset: true },
    );
  };

  onMount(() => void find());

  async function loadTrace(id: string) {
    const seq = ++traceRequest;
    trace = null;
    traceProblem = "";
    traceRetryable = false;
    await attempt(
      async () => {
        const { data, response } = await api.GET("/api/batches/{id}/trace", {
          params: { path: { id } },
        });
        if (seq !== traceRequest || batchId !== id) return;
        if (response.ok && data) {
          trace = data;
          void tick().then(() => reportHeading?.focus({ preventScroll: true }));
          return;
        }
        trace = null;
        if (response.status === 404) {
          traceProblem = i18n.m.production.trace.notFound;
          traceRetryable = false;
        } else {
          traceProblem = i18n.m.production.trace.reportLoadFailed;
          traceRetryable = true;
        }
      },
      (message) => {
        if (seq === traceRequest && batchId === id) {
          traceProblem = message;
          traceRetryable = true;
        }
      },
    );
  }

  $effect(() => {
    const id = batchId;
    if (id) {
      void loadTrace(id);
    } else {
      trace = null;
      traceProblem = "";
      traceRetryable = false;
    }
  });

  const xylella = (host: boolean | null) =>
    host === true
      ? inspectorReport.xylellaYes
      : host === false
        ? inspectorReport.xylellaNo
        : inspectorReport.xylellaUnknown;

  const origin = $derived(trace ? originRows(trace, now) : []);
  const subject = $derived(
    batchId && trace ? aboutBatch(batchId, trace.traceabilityCode) : null,
  );
  describePage(() => ({
    page: subject?.title ?? i18n.m.ask.page.traceability,
    about: subject,
    showing: null,
  }));
</script>

{#if batchId}
  <main class="page-wide">
    <div class="detail-top no-print">
      <button
        type="button"
        class="secondary detail-back"
        onclick={() => onChoose(null)}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {i18n.m.production.trace.backToTrace}
      </button>
    </div>
    {#if traceProblem && traceRetryable}
      <LoadError
        message={traceProblem}
        onRetry={() => batchId && void loadTrace(batchId)}
      />
    {:else if traceProblem}
      <p class="problem" role="alert">{traceProblem}</p>
    {/if}
    {#if trace}
      <header class="plant-title trace-report-head">
        <div class="trace-report-title">
          <h1 tabindex="-1" bind:this={reportHeading}>
            {inspectorReport.batchHeading(trace.traceabilityCode)}
          </h1>
          <p>
            <strong>
              {plantName(trace.plant.commonName, trace.plant.variety)}
            </strong>
            {#if trace.plant.botanicalName}<span class="plant-botanical">
                · <em>{trace.plant.botanicalName}</em>
              </span>{/if}
          </p>
        </div>
        <div class="row no-print trace-report-actions">
          {#if batchId}
            <AskAboutButton about={subject!} {onAsk} />
          {/if}
          <button
            type="button"
            class="secondary trace-print no-print"
            onclick={() => window.print()}
          >
            <Printer size={16} aria-hidden="true" />{i18n.m.production.trace
              .printReport}
          </button>
        </div>
      </header>

      <div class="split trace">
        <section class="stack">
          <h2>{inspectorReport.whereItCameFrom}</h2>
          <dl class="facts card">
            {#each origin as row (row.label)}
              <dt>{row.label}</dt>
              <dd class="origin-value" class:origin-lines={row.lines}>
                {row.value}
              </dd>
            {/each}
            {#if isOn("Passports")}
              <dt>{inspectorReport.xylellaHost}</dt>
              <dd>{xylella(trace.plant.xylellaHost ?? null)}</dd>
            {/if}
          </dl>
          {#if trace.parent}
            <p>
              {inspectorReport.grownFromBatch}
              <button
                class="link-button"
                onclick={() => onChoose(trace!.parent!.id)}
              >
                {trace.parent.traceabilityCode}
              </button>.
            </p>
          {/if}

          {#if isOn("Passports")}
            <h2>{inspectorReport.passportsReceivedHeading}</h2>
            {#if trace.phytosanitaryCertificateNumber}
              <div class="card stack tight">
                <strong>
                  {inspectorReport.phytoTitle(
                    trace.phytosanitaryCertificateNumber,
                  )}
                </strong>
                <span class="muted">
                  {trace.phytosanitaryCertificateDate
                    ? inspectorReport.phytoDirectImportDated(
                        inspectorDayLabel(
                          trace.phytosanitaryCertificateDate,
                          now,
                        ),
                      )
                    : inspectorReport.phytoDirectImport}
                </span>
                <CertificateCorrection
                  number={trace.phytosanitaryCertificateNumber}
                  date={trace.phytosanitaryCertificateDate ?? null}
                  batchId={trace.id}
                  onSaved={() => loadTrace(trace!.id)}
                />
              </div>
            {/if}
            {#if trace.certificateChanges?.length}
              <div class="card stack tight">
                <h3>{inspectorReport.certificateChangesHeading}</h3>
                <ul class="plain-list">
                  {#each trace.certificateChanges as change (change.changedAt)}
                    <li>{certificateChangeLine(change, now)}</li>
                  {/each}
                </ul>
              </div>
            {/if}
            {#if trace.supplierPassportAskedOn && trace.receivedPassports.length === 0 && !trace.phytosanitaryCertificateNumber}
              <p class="caution">
                {inspectorReport.askedSupplier(
                  inspectorDayLabel(trace.supplierPassportAskedOn, now),
                  trace.supplierPassportAskedNote,
                )}
              </p>
            {/if}
            <div class="passport-list">
              {#each trace.receivedPassports as passport, index (index)}
                <PassportCard
                  caption={inspectorReport.passportReceivedCaption(
                    passport.supplierName,
                  )}
                  partA={passport.partA}
                  partB={passport.partB}
                  partC={passport.partC}
                  partD={passport.partD}
                  partE={passport.partE}
                >
                  <span>
                    <strong>
                      {passportStatusLabels[passport.status]}
                    </strong>{inspectorReport.passportReceivedFoot(
                      passport.supplierName,
                      inspectorDayLabel(passport.receivedOn, now),
                    )}
                  </span>
                </PassportCard>
              {:else}
                <p class="note-empty muted">
                  {inspectorReport.noPassportsReceived}
                </p>
              {/each}
            </div>

            <h2>{inspectorReport.passportsIssuedHeading}</h2>
            <div class="passport-list">
              {#each trace.issuedPassports as passport (passport.id)}
                <div class="stack tight">
                  <PassportCard
                    caption={inspectorReport.passportIssuedCaption(
                      passport.issuedTo,
                    )}
                    partA={passport.partA}
                    partB={passport.partB}
                    partC={passport.partC}
                    partD={passport.partD}
                  >
                    <span>
                      {inspectorReport.passportIssuedFoot(
                        passport.quantity,
                        passport.issuedTo,
                        inspectorDayLabel(passport.issuedOn, now),
                        passport.labelCode,
                      )}
                    </span>
                    <span class="muted">
                      {inspectorReport.originRulePrefix(passport.originRule)}
                    </span>
                    {#if passport.voidedOn}
                      <span class="badge">{inspectorReport.notUsedBadge}</span>
                      <span class="muted">
                        {inspectorReport.markedNotUsed(
                          inspectorDayLabel(passport.voidedOn, now),
                          passport.voidReason,
                        )}
                      </span>
                    {/if}
                  </PassportCard>
                  {#if !passport.voidedOn}
                    <div class="no-print">
                      <PrintButton
                        href="/api/labels/passports/{passport.id}"
                        label={i18n.m.production.trace.printAgain}
                      />
                    </div>
                  {/if}
                </div>
              {:else}
                <p class="note-empty muted">
                  {inspectorReport.noPassportsIssued}
                </p>
              {/each}
            </div>
          {/if}

          <h2>{inspectorReport.nowHeading}</h2>
          <dl class="facts card">
            <dt>{inspectorReport.stillGrowingLabel}</dt>
            <dd>{trace.totals.now}</dd>
            <dt>{inspectorReport.lostLabel}</dt>
            <dd>{trace.totals.lost}</dd>
            <dt>{inspectorReport.soldLabel}</dt>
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
                      ? inspectorReport.sownInMeasured(
                          inspectorSeedOnly(trace),
                          container.labelCode,
                        )
                      : inspectorReport.sownInUnknown(container.labelCode)
                    : inspectorReport.nowInContainer(
                        container.now,
                        container.labelCode,
                      )}
                </strong>
                <em>{container.place ?? inspectorReport.noPlaceRecorded}</em>
              </span>
            </button>
          {/each}
        </section>

        <section class="stack">
          <h2>{inspectorReport.whereItWentHeading}</h2>
          {#each trace.deliveries ?? [] as delivery, index (index)}
            <div class="card stack tight">
              <strong>
                {inspectorReport.wentTo(delivery.quantity, delivery.recipient)}
              </strong>
              <span class="muted">
                {deliveryWords(delivery, isOn("Passports"), now)}
              </span>
            </div>
          {:else}
            {#if traySales.length === 0}
              <p class="note-empty muted">
                {inspectorReport.nothingSoldYet}
              </p>
            {/if}
          {/each}
          {#each traySales as sale (sale.eventId)}
            <div class="card stack tight">
              <strong>
                {inspectorReport.soldFromTray(
                  Math.abs(Number(sale.quantity ?? 0)),
                  sale.labelCode,
                )}
              </strong>
              <span class="muted">
                {inspectorMomentLabel(sale.occurredAt, now)}{sale.corrected
                  ? inspectorReport.correctedSuffix
                  : ""}
              </span>
            </div>
          {/each}
          {#if trace.descendants && trace.descendants.length > 0}
            <h3>{inspectorReport.propagatedBatchesHeading}</h3>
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
                      <span class="muted">
                        {inspectorReport.fromParentCode(descendant.parentCode)}
                      </span>
                    {/if}
                  </div>
                  <span class="muted">
                    {descendant.notCounted
                      ? inspectorReport.descendantGrowingUncounted
                      : Number(descendant.now) > 0
                        ? inspectorReport.descendantStillGrowing(descendant.now)
                        : inspectorReport.descendantNoneLeft}{descendant.places
                      .length > 0
                      ? ` · ${descendant.places.join(", ")}`
                      : ""}{descendant.recipients.length > 0
                      ? inspectorReport.descendantWentTo(descendant.recipients)
                      : ""}
                  </span>
                </div>
              {/each}
            </div>
          {:else if trace.children.length > 0}
            <p>
              {inspectorReport.splitIntoBatch(trace.children.length > 1)}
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
            <h2>{inspectorReport.correctionsHeading}</h2>
            <ol class="timeline">
              {#each trace.corrections as correction, index (index)}
                <li>
                  <span class="timeline-what">
                    {correction.field}: {correctionValue(correction, "before")} →
                    {correctionValue(correction, "after")}
                  </span>
                  <span class="muted credit">
                    {inspectorMomentLabel(
                      correction.changedAt,
                      now,
                    )}{correction.changedBy ? `, ${correction.changedBy}` : ""}
                  </span>
                </li>
              {/each}
            </ol>
          {/if}

          {#if isOn("BatchPhotos")}
            <h2>{inspectorReport.photosHeading}</h2>
            {#key trace.id}<BatchPhotos
                batchId={trace.id}
                emptyText={inspectorReport.noPhotos}
                of={plantName(trace.plant.commonName, trace.plant.variety)}
                askWith={{ plantId: trace.plant.id }}
                {onAsk}
              />{/key}
          {/if}

          <h2>{inspectorReport.whatWasDoneHeading}</h2>
          <ol class="timeline">
            {#each trace.steps as step (step.eventId)}
              <li>
                <span class="timeline-what">{describeStep(step)}</span>
                <span class="muted credit">
                  {inspectorMomentLabel(step.occurredAt, now)}{step.recordedBy
                    ? `, ${step.recordedBy}`
                    : ""}{containerOf(step)
                    ? ` · ${containerOf(step)}`
                    : ""}{step.corrected ? inspectorReport.correctedSuffix : ""}
                </span>
              </li>
            {/each}
          </ol>
          <p class="muted">{inspectorReport.undoneLeftOut}</p>
        </section>
      </div>
    {/if}
  </main>
{:else}
  <main class="page-wide">
    <PageHeader
      title={i18n.m.production.trace.title}
      helpTopic={i18n.m.production.trace.helpTopic}
      helpText={i18n.m.production.trace.helpText}
    />
    <HubNav page="trace" />
    {#if traceProblem && traceRetryable}
      <LoadError
        message={traceProblem}
        onRetry={() => batchId && void loadTrace(batchId)}
      />
    {:else if traceProblem}
      <p class="problem" role="alert">{traceProblem}</p>
    {/if}
    <form class="row trace-search" onsubmit={find}>
      <label class="grow trace-search-field">
        {i18n.m.production.trace.searchLabel}
        <input
          bind:value={query}
          autocomplete="off"
          placeholder={i18n.m.production.trace.searchPlaceholder}
          aria-describedby="trace-search-hint"
        />
      </label>
      <button type="submit" class="trace-find-btn">{i18n.m.common.find}</button>
    </form>
    <p class="muted trace-search-hint" id="trace-search-hint">
      {i18n.m.production.trace.searchHint}
    </p>

    {#if loader.loading}
      <Loading text={i18n.m.production.trace.loadingBatches} />
    {:else if loader.failed}
      <LoadError message={loader.problem} onRetry={() => void find()} />
    {:else}
      {#if !searched && matches.length > 0}
        <h2>{i18n.m.production.trace.newestBatchesHeading}</h2>
      {/if}
      {#if loaded && matches.length === 0}
        <p class="note-empty muted">
          {searched
            ? i18n.m.production.trace.noBatchMatches
            : i18n.m.production.trace.noBatchesYet}
        </p>
      {/if}
      <ul class="place-tree batch-grid">
        {#each visibleMatches as match (match.batchId)}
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
                  {i18n.m.production.trace.sourceLabels[match.source]}, {match.startedAt
                    ? dayLabel(isoDay(new Date(match.startedAt)), now)
                    : i18n.m.production.trace.startDateNotKnownLower}
                </em>
              </span>
            </button>
          </li>
        {/each}
      </ul>
      <ShowMore
        total={matches.length}
        shown={visibleMatches.length}
        noun={i18n.m.production.trace.batchesNoun}
        onMore={() => (shownCount += 25)}
      />
    {/if}
    <button class="back mobile-only" onclick={onBack}>
      {i18n.m.common.back}
    </button>
  </main>
{/if}

<style>
  .trace-report-head {
    display: flex;
    flex-flow: row wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem 1rem;
  }

  .trace-report-title {
    min-width: 0;
    flex: 1 1 16rem;
  }

  .trace-report-actions {
    flex: 0 1 auto;
    align-items: center;
  }

  .trace-search {
    align-items: flex-end;
    flex-wrap: wrap;
    min-width: 0;
  }

  .trace-search-field {
    flex: 1 1 14rem;
    min-width: 0;
  }

  :global(.with-sidebar) form.trace-search button.trace-find-btn,
  form.trace-search button.trace-find-btn {
    flex: 0 0 auto;
    align-self: flex-end;
    width: auto;
  }

  /* Long registration lists and lot numbers wrap inside their column on a phone rather than pushing the card wider. */
  .origin-value {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  /* Registrations typed one per line keep their line breaks. */
  .origin-lines {
    white-space: pre-line;
  }

  .trace-search-hint {
    margin: 0;
  }
</style>
