<script lang="ts">
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { issueHint, passportProblems } from "../../lib/passports";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import { isRecorded, work } from "../../lib/work";
  import type { Schemas } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import PrintButton from "../PrintButton.svelte";
  import PassportCard from "./PassportCard.svelte";
  import Stepper from "./Stepper.svelte";
  import { i18n } from "../../lib/i18n";

  // Issuing a UK plant passport for plants of one batch in this tray. Hortiplanner fills in every part; the
  // person examines the plants, says so, and says where they're going.
  let {
    containerId,
    batchId,
    isOwner = false,
    labelCode = "",
    plantLabel = "",
    pendingSale = null,
    when,
    workDay,
    onSaleDone,
  }: {
    containerId: string;
    batchId: string;
    isOwner?: boolean;
    labelCode?: string;
    plantLabel?: string;
    pendingSale?: {
      batchId: string;
      quantity: number;
      priceEach: number | null;
    } | null;
    when?: string;
    workDay?: string;
    onSaleDone?: (message: string, eventId: string) => void;
  } = $props();

  const screenWork = useScreenWork();
  let alsoRecordSale = $state(false);
  let saleNote = $state("");

  let draft = $state<Schemas["IssueDraft"] | null>(null);
  let draftFailed = $state(false);
  let issued = $state<Schemas["PassportSummary"][]>([]);
  let issuedFailed = $state(false);
  let loaded = $state(false);
  let customers = $state<string[]>([]);
  let issuing = $state(false);
  let quantity = $state(1);
  let invalidQuantity = $state<string | null>(null);
  let issuedTo = $state("");
  let activeGrowthConfirmed = $state(false);
  let authorisationConfirmed = $state(false);
  let missingReceivedPassportConfirmed = $state(false);
  let examined = $state(false);
  let findings = $state("");
  let voidingId = $state<string | null>(null);
  let voidReason = $state("");
  let voidDate = $state(isoDay(new Date()));
  let problem = $state("");
  let busy = $state(false);
  let justIssued = $state<string | null>(null);
  // Made once per passport, so a retry after a lost reply finds the one already issued.
  let passportId = crypto.randomUUID();

  const available = $derived(Number(draft?.available ?? 0));
  const hint = $derived(
    issueHint({
      examined,
      issuedTo,
      quantity,
      available,
      blocked: (draft?.problems.length ?? 0) > 0,
      authorisationNeedsConfirmation:
        draft?.authorisationNeedsConfirmation ?? false,
      authorisationConfirmed,
      missingReceivedPassportNeedsConfirmation:
        draft?.missingReceivedPassportNeedsConfirmation ?? false,
      missingReceivedPassportConfirmed,
    }),
  );

  async function loadDraft(): Promise<boolean> {
    try {
      const { data, response } = await api.GET(
        "/api/batches/{id}/passport-draft",
        {
          params: { path: { id: batchId }, query: { containerId } },
        },
      );
      if (response.ok && data) {
        draft = data;
        draftFailed = false;
        return true;
      }
      draft = null;
      draftFailed = true;
      return false;
    } catch {
      draft = null;
      draftFailed = true;
      return false;
    }
  }

  async function loadIssued(): Promise<boolean> {
    try {
      const { data, response } = await api.GET("/api/passports", {
        params: { query: { batchId } },
      });
      if (response.ok && data) {
        issued = data;
        issuedFailed = false;
        return true;
      }
      issuedFailed = true;
      return false;
    } catch {
      issuedFailed = true;
      return false;
    }
  }

  async function loadAll() {
    problem = "";
    await Promise.all([loadDraft(), loadIssued()]);
    loaded = true;
    // Only the owner keeps customers; for anyone else this is refused, and a name is typed instead.
    try {
      const { data, response } = await api.GET("/api/customers");
      if (response.ok && data) {
        customers = data.map((customer) => customer.name);
      }
    } catch {
      // Typing a customer name still works without suggestions.
    }
  }

  onMount(() => {
    void loadAll().then(() => {
      if (pendingSale && draft && !issuing) {
        alsoRecordSale = true;
        quantity = Math.max(
          1,
          Math.min(pendingSale.quantity, available || pendingSale.quantity),
        );
        invalidQuantity = null;
        issuedTo = "";
        examined = false;
        activeGrowthConfirmed = false;
        authorisationConfirmed = false;
        missingReceivedPassportConfirmed = false;
        findings = "";
        passportId = crypto.randomUUID();
        issuing = true;
      }
    });
  });

  // Worked out afresh each time, as Part D can change with time.
  async function start() {
    problem = "";
    justIssued = null;

    const ok = await loadDraft();
    if (!ok || !draft) {
      problem = i18n.m.compliance.passports.draftLoadError;
      return;
    }

    quantity = Math.max(1, available);
    invalidQuantity = null;
    issuedTo = "";
    examined = false;
    activeGrowthConfirmed = false;
    authorisationConfirmed = false;
    missingReceivedPassportConfirmed = false;
    findings = "";
    passportId = crypto.randomUUID();
    issuing = true;
  }

  async function showIssued(id: string) {
    issuing = false;
    justIssued = id;
    await loadIssued();
    await tick();
    document
      .getElementById(`passport-${id}`)
      ?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  async function issue() {
    if (invalidQuantity != null) {
      return;
    }
    busy = true;
    problem = "";

    try {
      const { data, error, response } = await api.POST("/api/passports", {
        body: {
          passportId,
          batchId,
          containerId,
          quantity,
          customerId: null,
          issuedTo: issuedTo.trim(),
          examined,
          findings: findings.trim() || null,
          expectedPartD:
            activeGrowthConfirmed && draft?.needsActiveGrowthConfirmation
              ? "GB"
              : (draft?.partD ?? null),
          activeGrowthConfirmed,
          authorisationConfirmed,
          missingReceivedPassportConfirmed,
        },
      });

      if (data) {
        if (alsoRecordSale && pendingSale) {
          const what = `${quantity} ${plantLabel || "plants"}`;
          const baseDescription = i18n.t(
            i18n.m.compliance.issuePassport.soldFrom,
            { what, labelCode },
          );
          const description = workDay
            ? withRecordedDay(baseDescription, workDay)
            : baseDescription;
          const saleOutcome = await screenWork.record(
            work.sell(
              containerId,
              { batchId, quantity, priceEach: pendingSale.priceEach },
              when,
            ),
            description,
          );
          saleNote = isRecorded(saleOutcome)
            ? i18n.t(i18n.m.compliance.issuePassport.recordedAsSoldTo, {
                what,
                issuedTo: issuedTo.trim(),
              })
            : i18n.m.compliance.passports.saleFailedAfterPassport;
          if (isRecorded(saleOutcome)) {
            onSaleDone?.(description, saleOutcome.eventId);
            await loadDraft();
          }
          await showIssued(data.id);
          return;
        }
        await showIssued(data.id);
        return;
      }

      const reason = (error as { problem?: string } | undefined)?.problem;
      problem = passportProblems(response.status, reason);

      if (
        reason === "Changed" ||
        reason === "AuthorisationUnconfirmed" ||
        reason === "MissingReceivedPassportUnconfirmed"
      ) {
        await loadDraft();
      }
    } catch {
      // The reply may have been lost after it was issued, so look before saying it wasn't.
      try {
        await loadIssued();
      } catch {
        // Still no signal: the message below says so.
      }

      if (issued.some((passport) => passport.id === passportId)) {
        await showIssued(passportId);
      } else {
        problem = i18n.m.compliance.passports.issueNetworkError;
      }
    } finally {
      busy = false;
    }
  }

  async function markNotUsed(event: SubmitEvent, id: string) {
    event.preventDefault();
    if (busy || !voidReason.trim()) return;
    busy = true;
    problem = "";
    try {
      const { error, response } = await api.POST(
        "/api/passports/{id}/not-used",
        {
          params: { path: { id } },
          body: { reason: voidReason.trim(), date: voidDate },
        },
      );
      if (response.ok) {
        voidingId = null;
        voidReason = "";
        await loadIssued();
      } else {
        problem = passportProblems(
          response.status,
          (error as { problem?: string } | undefined)?.problem,
        );
      }
    } catch {
      problem = i18n.m.compliance.whereWeStand.declSaveError;
    } finally {
      busy = false;
    }
  }
</script>

<section class="stack">
  <h2>{i18n.m.compliance.passports.issueHeading}</h2>

  {#if issuing && draft}
    <PassportCard
      caption={i18n.m.compliance.passports.previewCaption}
      partA={draft.partA}
      partB={draft.partB}
      partC={draft.partC}
      partD={activeGrowthConfirmed && draft.needsActiveGrowthConfirmation
        ? "GB"
        : draft.partD}
    >
      <span class="muted">D: {draft.originRule}</span>
    </PassportCard>

    {#if draft.propagatingMaterial}
      <p class="caution">
        {i18n.m.compliance.consignments.propagatingWarningDetail}
      </p>
    {/if}
    {#if draft.pestFreeAreaWarning}
      <p class="card caution" role="status">{draft.pestFreeAreaWarning}</p>
    {/if}
    {#if draft.missingReceivedPassportWarning}
      <div class="card caution stack tight" role="status">
        <p>{draft.missingReceivedPassportWarning}</p>
        <label class="tick">
          <input
            type="checkbox"
            bind:checked={missingReceivedPassportConfirmed}
          />
          {i18n.m.compliance.consignments.confirmMissingReceivedPassport}
        </label>
      </div>
    {/if}
    {#if draft.authorisationWarning}
      <p class="caution">{draft.authorisationWarning}</p>
    {/if}
    {#if draft.authorisationNeedsConfirmation}
      <label class="tick">
        <input type="checkbox" bind:checked={authorisationConfirmed} />
        {i18n.m.compliance.consignments.confirmAuthorisation}
      </label>
    {/if}
    {#if draft.needsActiveGrowthConfirmation}
      <label class="tick">
        <input type="checkbox" bind:checked={activeGrowthConfirmed} />
        {i18n.m.compliance.passports.confirmActiveGrowth}
      </label>
    {/if}
    {#if draft.problems.length > 0}
      <div class="caution stack tight" role="alert">
        {#each draft.problems as reason (reason)}<p>{reason}</p>{/each}
      </div>
    {:else}
      {#if draft.xylellaHost === null}
        <p class="caution">
          {i18n.m.compliance.passports.xylellaUncheckedCaution}
        </p>
      {/if}
      <p class="field-label">
        {i18n.m.compliance.passports.howManyLabel}
      </p>
      <Stepper
        bind:value={quantity}
        bind:invalidEntry={invalidQuantity}
        max={available}
        overMaxMessage={i18n.t(i18n.m.compliance.passports.overMaxMessage, {
          available: available.toLocaleString("en-GB"),
        })}
      />
      <p class="muted">
        {i18n.t(i18n.m.compliance.passports.trayHas, { available })}
      </p>
      <label>
        {i18n.m.compliance.issuePassport.goingTo}
        <input
          bind:value={issuedTo}
          list="passport-customers"
          autocomplete="off"
          autocapitalize="words"
          enterkeyhint="done"
          maxlength="200"
          placeholder={i18n.m.compliance.passports.goingToPlaceholder}
        />
      </label>
      <datalist id="passport-customers">
        {#each customers as name (name)}<option value={name}></option>{/each}
      </datalist>
      <label class="tick">
        <input type="checkbox" bind:checked={examined} />
        {i18n.m.compliance.passports.confirmExamined}
      </label>
      <label>
        {i18n.m.compliance.consignments.findingsLabel}
        <input
          bind:value={findings}
          maxlength="200"
          enterkeyhint="done"
          placeholder={i18n.m.compliance.consignments.findingsPlaceholder}
        />
      </label>
      {#if pendingSale}
        <label class="tick">
          <input type="checkbox" bind:checked={alsoRecordSale} />
          {i18n.plural(
            i18n.m.compliance.issuePassport.alsoTakeThesePlantsOffThe,
            quantity,
          )}
        </label>
      {/if}
      <p class="muted">
        {i18n.m.compliance.passports.previewFootnote}
      </p>
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if hint && !problem}<p class="muted">{hint}</p>{/if}
    <div class="row">
      <button
        disabled={busy || !!hint || invalidQuantity != null}
        onclick={issue}
      >
        {i18n.m.compliance.issuePassport.issuePassport}
      </button>
      <button class="secondary" onclick={() => (issuing = false)}>
        {i18n.m.common.cancel}
      </button>
    </div>
  {:else}
    {#if draftFailed || issuedFailed}
      <LoadError
        message={draftFailed && issuedFailed
          ? i18n.m.compliance.passports.loadBothError
          : draftFailed
            ? i18n.m.compliance.passports.loadDraftError
            : i18n.m.compliance.passports.loadIssuedError}
        onRetry={() => void loadAll()}
      />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <button onclick={start} disabled={!draft}>
      {i18n.m.compliance.passports.issueStartButton}
    </button>
    {#if !draft && !draftFailed && !loaded}
      <p class="muted">
        {i18n.m.compliance.passports.checkingCanIssue}
      </p>
    {/if}
  {/if}

  {#if !issuedFailed}
    <div class="passport-list">
      {#each issued as passport (passport.id)}
        <div class="stack tight" id="passport-{passport.id}">
          {#if justIssued === passport.id}
            <p class="card done" role="status">
              {i18n.m.compliance.issuePassport.thePassportHasBeenIssued}
              {saleNote
                ? i18n.t(i18n.m.compliance.issuePassport.printItToGoWithThe, {
                    saleNote,
                  })
                : i18n.m.compliance.issuePassport.printItToGoWithThe2}
            </p>
          {/if}
          <PassportCard
            caption={i18n.t(i18n.m.compliance.issuePassport.passportIssued, {
              issuedOn: dayLabel(passport.issuedOn),
            })}
            partA={passport.partA}
            partB={passport.partB}
            partC={passport.partC}
            partD={passport.partD}
          >
            <span>
              {passport.issuedTo
                ? i18n.plural(
                    i18n.m.compliance.issuePassport.plantsTo,
                    passport.quantity,
                    {
                      issuedTo: passport.issuedTo,
                      issuedOn: dayLabel(passport.issuedOn),
                    },
                  )
                : i18n.plural(
                    i18n.m.compliance.issuePassport.plants,
                    passport.quantity,
                    {
                      issuedOn: dayLabel(passport.issuedOn),
                    },
                  )}
            </span>
            <span class="muted">
              {passport.issuedBy
                ? i18n.t(i18n.m.compliance.issuePassport.fromIssuedBy, {
                    labelCode: passport.labelCode,
                    issuedBy: passport.issuedBy,
                  })
                : i18n.t(i18n.m.compliance.issuePassport.from, {
                    labelCode: passport.labelCode,
                  })}
            </span>
            {#if passport.voidedOn}
              <span class="badge">
                {i18n.m.compliance.issuePassport.notUsed}
              </span>
              <span class="muted">
                {i18n.t(i18n.m.compliance.issuePassport.markedNotUsedOn, {
                  voidedOn: dayLabel(passport.voidedOn),
                  voidReason: passport.voidReason,
                })}
              </span>
            {/if}
          </PassportCard>
          {#if !passport.voidedOn}
            <div class="row">
              <PrintButton
                href="/api/labels/passports/{passport.id}"
                label={i18n.m.compliance.issuePassport.printPassport}
              />
              {#if isOwner}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => {
                    voidingId = voidingId === passport.id ? null : passport.id;
                    voidReason = "";
                    voidDate = isoDay(new Date());
                  }}
                >
                  {voidingId === passport.id
                    ? i18n.m.common.cancel
                    : i18n.m.compliance.issuePassport.markNotUsed}
                </button>
              {/if}
            </div>
            {#if voidingId === passport.id}
              <form
                class="card stack tight"
                onsubmit={(event) => void markNotUsed(event, passport.id)}
              >
                <label>
                  {i18n.m.compliance.consignments.voidReasonLabel}
                  <input
                    bind:value={voidReason}
                    maxlength="500"
                    required
                    placeholder={i18n.m.compliance.passports
                      .voidReasonPlaceholder}
                  />
                </label>
                <label>
                  {i18n.m.compliance.issuePassport.date}
                  <input
                    type="date"
                    bind:value={voidDate}
                    min={passport.issuedOn}
                    max={isoDay(new Date())}
                    required
                  />
                </label>
                <p class="muted">
                  {i18n.m.compliance.passports.voidKeepNote}
                </p>
                <div class="row">
                  <button type="submit" disabled={busy || !voidReason.trim()}>
                    {i18n.m.compliance.consignments.saveAsNotUsed}
                  </button>
                </div>
                {#if !busy && !voidReason.trim()}
                  <p class="muted">
                    {i18n.m.compliance.consignments.voidReasonRequired}
                  </p>
                {/if}
              </form>
            {/if}
          {/if}
        </div>
      {:else}
        {#if loaded && !issuing}<p class="muted">
            {i18n.m.compliance.passports.noneIssuedYet}
          </p>{/if}
      {/each}
    </div>
  {/if}
</section>
