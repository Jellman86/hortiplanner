<script lang="ts">
  import Copy from "@lucide/svelte/icons/copy";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import Printer from "@lucide/svelte/icons/printer";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { formatNumber, i18n } from "../../lib/i18n";
  import type { Schemas } from "../../lib/types";
  import { plantName } from "../../lib/work";
  import ActionFrame from "./ActionFrame.svelte";

  let {
    container,
    health,
    isOwner = false,
    onOpenTray,
    onSaved,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    health: Schemas["PlantHealthStatus"] | null;
    isOwner?: boolean;
    onOpenTray?: (label: string) => void;
    onSaved: (message: string) => void;
    onCancel: () => void;
  } = $props();

  let outcome = $state<Schemas["PlantHealthOutcome"]>("Clear");
  let releaseKind = $state<"InspectorCleared" | "Mistake">("InspectorCleared");
  let findings = $state("");
  let busy = $state(false);
  let problem = $state("");
  let copiedCallSheet = $state(false);
  let pending: Schemas["PlantHealthRequest"] | null = null;

  // APHA call recording state (origin tray only).
  let showAphaForm = $state(false);
  let aphaBy = $state("");
  let aphaOn = $state(isoDay(new Date()));
  let aphaReference = $state("");
  let aphaNotes = $state("");
  let aphaProblem = $state("");
  let aphaPendingId = $state<string | null>(null);

  const isOriginHold = $derived(
    Boolean(
      health?.onHold &&
      (!health.originContainerId || health.originContainerId === container.id),
    ),
  );
  const ownerDisplay = $derived(
    health?.ownerName || i18n.m.tray.plantHealth.theOwner,
  );

  const callSheetText = $derived.by(() => {
    const ph = i18n.m.tray.plantHealth;
    const lines: string[] = [
      i18n.t(ph.callSheetTray, {
        tray: `${container.labelCode}${container.locationName ? ` (${container.locationName})` : ""}`,
      }),
      i18n.t(ph.callSheetPlants, {
        plants:
          container.contents
            .map(
              (line) =>
                `${line.quantity} ${plantName(line.commonName, line.variety)} (${line.traceabilityCode})`,
            )
            .join("; ") || ph.callSheetEmpty,
      }),
    ];
    if (health?.holdFindings) {
      lines.push(
        i18n.t(ph.callSheetFindings, { findings: health.holdFindings }),
      );
    }
    if (health?.relatedTrays && health.relatedTrays.length > 1) {
      lines.push(
        i18n.t(ph.callSheetRelated, {
          trays: health.relatedTrays
            .map((t) => (t.place ? `${t.labelCode} (${t.place})` : t.labelCode))
            .join(", "),
        }),
      );
    }
    if (isOwner && health?.onwardRecipients?.length) {
      lines.push(
        i18n.t(ph.callSheetOnward, {
          recipients: health.onwardRecipients
            .map((r) =>
              i18n.t(ph.callSheetRecipientItem, {
                recipient: r.recipient,
                quantity: formatNumber(Number(r.quantity), i18n.locale),
                day: dayLabel(r.date),
                reference: r.reference,
              }),
            )
            .join("; "),
        }),
      );
    }
    return lines.join("\n");
  });

  async function copyCallSheet() {
    try {
      await navigator.clipboard.writeText(callSheetText);
      copiedCallSheet = true;
    } catch {
      copiedCallSheet = false;
    }
  }

  async function saveAphaReport(event: SubmitEvent) {
    event.preventDefault();
    if (busy || !health?.releaseHoldId) return;
    if (!aphaBy.trim()) {
      aphaProblem = i18n.m.tray.plantHealth.aphaWhoRequired;
      return;
    }

    busy = true;
    aphaProblem = "";
    const eventId = aphaPendingId ?? crypto.randomUUID();
    aphaPendingId = eventId;
    try {
      const { response, error } = await api.POST(
        "/api/containers/{id}/plant-health/apha-report",
        {
          params: { path: { id: container.id } },
          body: {
            eventId,
            holdId: health.releaseHoldId,
            reportedBy: aphaBy.trim(),
            reportedOn: aphaOn,
            reference: aphaReference.trim() || null,
            notes: aphaNotes.trim() || null,
          },
        },
      );
      if (response.ok) {
        aphaPendingId = null;
        showAphaForm = false;
        onSaved(i18n.m.tray.plantHealth.aphaSaved);
      } else if (
        (error as { problem?: string } | undefined)?.problem === "IdInUse"
      ) {
        // The first try got through but its reply was lost, and the form has changed since.
        aphaPendingId = null;
        showAphaForm = false;
        onSaved(i18n.m.tray.plantHealth.aphaAlreadySaved);
      } else {
        aphaProblem =
          response.status === 409
            ? i18n.m.tray.plantHealth.aphaHoldChanged
            : i18n.m.tray.plantHealth.aphaSaveFailed;
      }
    } catch {
      aphaProblem = i18n.m.tray.plantHealth.offline;
    } finally {
      busy = false;
    }
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    if (outcome !== "Clear" && !findings.trim()) {
      problem =
        outcome === "Released" && releaseKind === "Mistake"
          ? i18n.m.tray.plantHealth.mistakeFindingsRequired
          : i18n.m.tray.plantHealth.findingsRequired;
      return;
    }

    const notes = findings.trim() || null;
    const chosenReleaseKind = outcome === "Released" ? releaseKind : null;
    if (
      pending?.outcome !== outcome ||
      pending?.findings !== notes ||
      pending?.releaseKind !== chosenReleaseKind
    ) {
      pending = {
        eventId: crypto.randomUUID(),
        outcome,
        findings: notes,
        holdId: outcome === "Released" ? health?.releaseHoldId : null,
        releaseKind: chosenReleaseKind,
      };
    }

    busy = true;
    problem = "";
    try {
      const { response } = await api.POST("/api/containers/{id}/plant-health", {
        params: { path: { id: container.id } },
        body: pending,
      });
      if (response.ok) {
        onSaved(
          outcome === "Suspected"
            ? isOwner
              ? i18n.m.tray.plantHealth.savedSuspected
              : i18n.t(i18n.m.tray.plantHealth.savedSuspectedStaff, {
                  owner: ownerDisplay,
                })
            : outcome === "MinorProblem"
              ? i18n.m.tray.plantHealth.savedMinor
              : outcome === "Released"
                ? releaseKind === "Mistake"
                  ? i18n.m.tray.plantHealth.savedMistake
                  : i18n.m.tray.plantHealth.savedReleased
                : i18n.m.tray.plantHealth.savedClear,
        );
      } else {
        problem =
          response.status === 409 && outcome === "Released"
            ? i18n.m.tray.plantHealth.holdChanged
            : i18n.m.tray.plantHealth.saveFailed;
      }
    } catch {
      problem = i18n.m.tray.plantHealth.offline;
    } finally {
      busy = false;
    }
  }
</script>

<ActionFrame
  title={i18n.m.tray.plantHealth.title}
  {problem}
  {container}
  {onCancel}
  {busy}
>
  {#if health?.onHold}
    <section
      class="card notice stack"
      aria-label={i18n.m.tray.plantHealth.holdStepsHeading}
    >
      <h2>{i18n.m.tray.plantHealth.holdStepsHeading}</h2>
      {#if !isOriginHold && health.originTrayCode}
        <p>
          {#each i18n.parts( i18n.m.tray.plantHealth.heldBecauseOrigin, { code: health.originTrayCode } ) as part, index (index)}{#if part.key}<strong>
                {part.text}
              </strong>{:else}{part.text}{/if}{/each}
        </p>
        {#if onOpenTray}
          <div>
            <button
              type="button"
              class="secondary"
              onclick={() => onOpenTray(health!.originTrayCode!)}
            >
              {i18n.t(i18n.m.tray.plantHealth.openTrayButton, {
                code: health.originTrayCode,
              })}
            </button>
          </div>
        {/if}
      {/if}

      <div class="stack tight">
        <h3>{i18n.m.tray.plantHealth.step1Heading}</h3>
        <p>{i18n.m.tray.plantHealth.step1Body}</p>
        {#if health.holdFindings}
          <p class="muted">
            <strong>{i18n.m.tray.plantHealth.whatWasSeenLabel}</strong>
            {health.holdFindings}
          </p>
        {/if}
        {#if health.relatedTrays && health.relatedTrays.length > 0}
          <div class="stack tight">
            <p class="muted">
              <strong>
                {i18n.t(i18n.m.tray.plantHealth.relatedTraysHeading, {
                  count: formatNumber(health.relatedTrays.length, i18n.locale),
                })}
              </strong>
            </p>
            <ul class="detail-list">
              {#each health.relatedTrays as tray (tray.containerId)}
                <li class="row">
                  <span>
                    <strong>{tray.labelCode}</strong>
                    {tray.isOrigin
                      ? i18n.m.tray.plantHealth.holdStartedHere
                      : ""}
                    {tray.place ? ` · ${tray.place}` : ""}
                  </span>
                  {#if tray.labelCode !== container.labelCode && onOpenTray}
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => onOpenTray(tray.labelCode)}
                    >
                      {i18n.t(i18n.m.tray.plantHealth.openTrayButton, {
                        code: tray.labelCode,
                      })}
                    </button>
                  {/if}
                </li>
              {/each}
            </ul>
          </div>
        {/if}
        {#if isOwner && health.onwardRecipients && health.onwardRecipients.length > 0}
          <div class="stack tight">
            <p class="muted">
              <strong>{i18n.m.tray.plantHealth.alreadySentHeading}</strong>
            </p>
            <ul class="detail-list">
              {#each health.onwardRecipients as item, idx (`${item.date}-${item.recipient}-${item.reference}-${idx}`)}
                <li>
                  {#each i18n.parts( i18n.plural( i18n.m.tray.plantHealth.onwardRecipientLine, Number(item.quantity), { day: dayLabel(item.date), reference: item.reference } ), { recipient: item.recipient } ) as part, partIdx (partIdx)}{#if part.key}<strong>
                        {part.text}
                      </strong>{:else}{part.text}{/if}{/each}
                  {#if item.billedTo}
                    {i18n.t(i18n.m.tray.plantHealth.billedTo, {
                      name: item.billedTo,
                    })}
                  {/if}
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      </div>

      <div class="stack tight">
        <h3>
          {i18n.t(i18n.m.tray.plantHealth.step2Heading, {
            owner: ownerDisplay,
          })}
        </h3>
        {#if isOwner}
          <p>{i18n.m.tray.plantHealth.step2OwnerBody}</p>
        {:else}
          <p>
            {#each i18n.parts( i18n.m.tray.plantHealth.step2StaffBody, { owner: ownerDisplay } ) as part, index (index)}{#if part.key}<strong>
                  {part.text}
                </strong>{:else}{part.text}{/if}{/each}
          </p>
        {/if}
      </div>

      <div class="stack tight">
        <h3>{i18n.m.tray.plantHealth.step3Heading}</h3>
        <p>
          {#each i18n.parts( i18n.m.tray.plantHealth.step3Body, { phone: "0300 1000 313" } ) as part, index (index)}{#if part.key}<strong>
                {part.text}
              </strong>{:else}{part.text}{/if}{/each}
        </p>
        <div class="row">
          <a
            class="small-button"
            href="https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease"
            target="_blank"
            rel="noopener"
          >
            <ExternalLink size={16} aria-hidden="true" />{i18n.m.tray
              .plantHealth.aphaGuidanceShort}
          </a>
          <button
            type="button"
            class="secondary"
            onclick={() => void copyCallSheet()}
          >
            <Copy size={16} aria-hidden="true" />
            {copiedCallSheet
              ? i18n.m.tray.plantHealth.callNotesCopied
              : i18n.m.tray.plantHealth.copyCallNotes}
          </button>
          <button
            type="button"
            class="secondary"
            onclick={() => window.print()}
          >
            <Printer size={16} aria-hidden="true" />{i18n.m.tray.plantHealth
              .printButton}
          </button>
        </div>

        {#if health.aphaReport}
          <div class="card done stack tight">
            <p>
              {#each i18n.parts( health.aphaReport.reference ? i18n.m.tray.plantHealth.aphaReportedWithRef : i18n.m.tray.plantHealth.aphaReported, { lead: i18n.m.tray.plantHealth.aphaReportedLead, day: dayLabel(health.aphaReport.reportedOn), by: health.aphaReport.reportedBy, ...(health.aphaReport.reference ? { reference: health.aphaReport.reference } : {}) } ) as part, index (index)}{#if part.key === "lead" || part.key === "reference"}<strong>
                    {part.text}
                  </strong>{:else}{part.text}{/if}{/each}
            </p>
            {#if health.aphaReport.notes}
              <p class="muted">{health.aphaReport.notes}</p>
            {/if}
          </div>
        {:else}
          <p class="muted">{i18n.m.tray.plantHealth.noAphaReportYet}</p>
        {/if}

        {#if isOriginHold && health.releaseHoldId}
          {#if !showAphaForm}
            <div>
              <button
                type="button"
                class="secondary"
                onclick={() => {
                  showAphaForm = true;
                  aphaProblem = "";
                }}
              >
                {health.aphaReport
                  ? i18n.m.tray.plantHealth.recordAnotherAphaUpdate
                  : i18n.m.tray.plantHealth.recordAphaContacted}
              </button>
            </div>
          {:else}
            <form class="card stack" onsubmit={saveAphaReport}>
              <h4>{i18n.m.tray.plantHealth.aphaFormHeading}</h4>
              {#if aphaProblem}
                <p class="problem" role="alert">{aphaProblem}</p>
              {/if}
              <div class="field-row">
                <label>
                  {i18n.m.tray.plantHealth.aphaWhoLabel}
                  <input
                    bind:value={aphaBy}
                    required
                    maxlength="120"
                    placeholder={i18n.m.tray.plantHealth.aphaWhoPlaceholder}
                  />
                </label>
                <label>
                  {i18n.m.tray.plantHealth.aphaDateLabel}
                  <input
                    type="date"
                    bind:value={aphaOn}
                    max={isoDay(new Date())}
                    required
                  />
                </label>
              </div>
              <label>
                {i18n.m.tray.plantHealth.aphaReferenceLabel}
                <input
                  bind:value={aphaReference}
                  maxlength="120"
                  placeholder={i18n.m.tray.plantHealth.aphaReferencePlaceholder}
                />
              </label>
              <label>
                {i18n.m.tray.plantHealth.aphaNotesLabel}
                <textarea bind:value={aphaNotes} rows="2" maxlength="1000"
                ></textarea>
              </label>
              <div class="row">
                <button type="submit" disabled={busy}>
                  {i18n.m.tray.plantHealth.saveAphaReportButton}
                </button>
                <button
                  type="button"
                  class="secondary"
                  disabled={busy}
                  onclick={() => (showAphaForm = false)}
                >
                  {i18n.m.common.cancel}
                </button>
              </div>
            </form>
          {/if}
        {/if}
      </div>

      <div class="stack tight">
        <h3>{i18n.m.tray.plantHealth.step4Heading}</h3>
        {#if isOriginHold && isOwner && health.releaseHoldId}
          <p>{i18n.m.tray.plantHealth.step4OwnerOrigin}</p>
        {:else if !isOriginHold && health.originTrayCode}
          <p>
            {#each i18n.parts( i18n.m.tray.plantHealth.step4FromOrigin, { code: health.originTrayCode } ) as part, index (index)}{#if part.key}<strong>
                  {part.text}
                </strong>{:else}{part.text}{/if}{/each}
          </p>
        {:else}
          <p>
            {i18n.t(i18n.m.tray.plantHealth.step4Staff, {
              owner: ownerDisplay,
            })}
          </p>
        {/if}
      </div>
    </section>
  {/if}

  <form class="form-card stack" onsubmit={save}>
    <fieldset class="stack" disabled={busy}>
      <legend>{i18n.m.tray.plantHealth.whatFoundLegend}</legend>
      <label class="tick">
        <input type="radio" bind:group={outcome} value="Clear" />
        {i18n.m.tray.plantHealth.clearOption}
      </label>
      <label class="tick">
        <input type="radio" bind:group={outcome} value="MinorProblem" />
        {i18n.m.tray.plantHealth.minorOption}
      </label>
      <label class="tick">
        <input type="radio" bind:group={outcome} value="Suspected" />
        {i18n.m.tray.plantHealth.suspectedOption}
      </label>
      {#if health?.releaseHoldId && isOwner}
        <label class="tick">
          <input
            type="radio"
            name="releaseChoice"
            checked={outcome === "Released" &&
              releaseKind === "InspectorCleared"}
            onchange={() => {
              outcome = "Released";
              releaseKind = "InspectorCleared";
            }}
          />
          {i18n.m.tray.plantHealth.releasedOption}
        </label>
        <label class="tick">
          <input
            type="radio"
            name="releaseChoice"
            checked={outcome === "Released" && releaseKind === "Mistake"}
            onchange={() => {
              outcome = "Released";
              releaseKind = "Mistake";
            }}
          />
          {i18n.m.tray.plantHealth.mistakeOption}
        </label>
      {/if}
      {#if outcome === "Suspected"}
        <div class="card notice stack">
          {#if isOwner}
            <p>{i18n.m.tray.plantHealth.suspectedGuidance}</p>
            <a
              class="small-button"
              href="https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease"
              target="_blank"
              rel="noopener"
            >
              <ExternalLink size={16} aria-hidden="true" />{i18n.m.tray
                .plantHealth.aphaGuidanceLink}
            </a>
          {:else}
            <p>
              {#each i18n.parts( i18n.m.tray.plantHealth.suspectedNoticeStaff, { owner: ownerDisplay } ) as part, index (index)}{#if part.key}<strong>
                    {part.text}
                  </strong>{:else}{part.text}{/if}{/each}
            </p>
          {/if}
        </div>
      {:else if outcome === "Released" && releaseKind === "Mistake"}
        <div class="card caution stack tight">
          <p>{i18n.m.tray.plantHealth.mistakeCaution}</p>
        </div>
      {:else if health?.onHold && outcome === "Clear"}
        <p>{i18n.m.tray.plantHealth.holdStaysNotice}</p>
      {/if}
      <label>
        {outcome === "Released"
          ? releaseKind === "Mistake"
            ? i18n.m.tray.plantHealth.mistakeLabel
            : i18n.m.tray.plantHealth.clearedPrompt
          : i18n.m.tray.plantHealth.sawPrompt}
        <textarea
          bind:value={findings}
          maxlength="1000"
          required={outcome !== "Clear"}></textarea>
      </label>
    </fieldset>
    <button type="submit" disabled={busy}>
      {outcome === "Suspected"
        ? i18n.m.tray.plantHealth.saveHold
        : outcome === "Released"
          ? releaseKind === "Mistake"
            ? i18n.m.tray.plantHealth.submitMistake
            : i18n.m.tray.plantHealth.saveClearance
          : i18n.m.tray.plantHealth.saveExamination}
    </button>
  </form>
</ActionFrame>
