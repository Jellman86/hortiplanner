<script lang="ts">
  import AlertTriangle from "@lucide/svelte/icons/alert-triangle";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import Mail from "@lucide/svelte/icons/mail";
  import Printer from "@lucide/svelte/icons/printer";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import Route from "@lucide/svelte/icons/route";
  import Send from "@lucide/svelte/icons/send";
  import Settings from "@lucide/svelte/icons/settings";
  import ShieldAlert from "@lucide/svelte/icons/shield-alert";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import { reveal } from "../../lib/reveal";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { helpCopy } from "../../lib/helpCopy";
  import {
    appendRecipient,
    emailPreviewGroups,
    isEmailSettings,
    isInspectionReport,
    parseEmailList,
    type EmailSettings,
    type InspectionReadinessReport,
  } from "../../lib/inspection";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import HelpTip from "../HelpTip.svelte";
  import HubNav from "../HubNav.svelte";
  import LoadError from "../LoadError.svelte";
  import PageHeader from "../PageHeader.svelte";
  import Loading from "../work/Loading.svelte";
  import { i18n } from "../../lib/i18n";

  let {
    onBack,
    onOpenTray,
    onOpenConsignments,
    onOpenRegister,
    onOpenTreatments,
    onOpenTrace,
    onOpenNurseryDetails,
    onOpenEmailSettings,
    onOpenResolve,
    onStartHealthCheck,
    onOpenSection,
  }: {
    onBack: () => void;
    onOpenTray?: (label: string) => void;
    onOpenConsignments?: (consignmentId?: string) => void;
    onOpenRegister?: () => void;
    onOpenTreatments?: () => void;
    onOpenTrace?: () => void;
    onOpenNurseryDetails?: () => void;
    onOpenEmailSettings?: () => void;
    onOpenResolve?: (category?: string) => void;
    onStartHealthCheck?: () => void;
    onOpenSection?: (
      section: "seed-stock" | "purchases" | "jobs" | "plants",
      id?: string,
    ) => void;
  } = $props();

  type Report = Schemas["WhereWeStandReport"];
  type Item = Schemas["WhereWeStandItem"];

  const loader = createLoader(i18n.m.compliance.whereWeStand.loadError);
  let report = $state<Report | null>(null);
  let whyOpen = $state<Record<string, boolean>>({});
  let inspectorOpen = $state(false);
  let worryingOpen = $state(false);
  let savingDeclKey = $state<string | null>(null);
  let declNotes = $state<Record<string, string>>({});
  let declProblem = $state("");
  let declSaved = $state("");

  // Email checklist composer (reuses existing inspection-readiness email endpoint).
  let composerOpen = $state(false);
  let emailSettings = $state<EmailSettings | null>(null);
  let emailReport = $state<InspectionReadinessReport | null>(null);
  let loadingEmail = $state(false);
  let recipientName = $state("");
  let recipientsText = $state("");
  let note = $state("");
  let includeOptionalTidying = $state(true);
  let sending = $state(false);
  let sendProblem = $state("");
  let sentNotice = $state("");

  async function load(reset = false) {
    await loader.run(
      async () => {
        const data = expectLoaded(
          await api.GET("/api/where-we-stand"),
          i18n.m.compliance.whereWeStand.loadError,
        );
        if (
          !data ||
          Array.isArray(data) ||
          !Array.isArray(data.needsDoingToday)
        ) {
          throw new Error("invalid report");
        }
        report = data;
      },
      { reset },
    );
  }

  onMount(() => void load());

  function timeOnly(iso: string): string {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return momentLabel(iso);
    return parsed.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function toggleWhy(id: string) {
    whyOpen = { ...whyOpen, [id]: !whyOpen[id] };
  }

  function basisLabel(basis: string): string {
    if (basis === "Law") return i18n.m.compliance.whereWeStand.theLaw;
    if (basis === "GoodPractice")
      return i18n.m.compliance.whereWeStand.goodPractice;
    return i18n.m.compliance.whereWeStand.ourSuggestion;
  }

  function actOn(item: Item) {
    switch (item.target) {
      case "tray":
        if (item.targetId) onOpenTray?.(item.targetId);
        break;
      case "nursery":
        onOpenNurseryDetails?.();
        break;
      case "consignments":
        onOpenConsignments?.(item.targetId ?? undefined);
        break;
      case "resolve":
        onOpenResolve?.(item.targetId ?? undefined);
        break;
      case "seed-stock":
        onOpenSection?.("seed-stock", item.targetId ?? undefined);
        break;
      case "purchases":
        onOpenSection?.("purchases");
        break;
      case "jobs":
        onOpenSection?.("jobs");
        break;
      case "health-check":
        onStartHealthCheck?.();
        break;
      default:
        onOpenRegister?.();
        break;
    }
  }

  function goComingUp(target: string) {
    if (target === "nursery") onOpenNurseryDetails?.();
    else if (target === "jobs") onOpenSection?.("jobs");
    else onOpenRegister?.();
  }

  async function confirmDeclaration(key: string) {
    savingDeclKey = key;
    declProblem = "";
    declSaved = "";
    try {
      const { data, response } = await api.PUT(
        "/api/settings/compliance-declarations",
        {
          body: { key, note: (declNotes[key] ?? "").trim() || null },
        },
      );
      if (response.ok && data && report) {
        report = { ...report, declarations: data };
        declSaved = i18n.m.compliance.whereWeStand.savedForYear;
      } else {
        declProblem = i18n.m.compliance.whereWeStand.declSaveError;
      }
    } catch {
      declProblem = i18n.m.compliance.whereWeStand.declSaveError;
    } finally {
      savingDeclKey = null;
    }
  }

  async function openComposer() {
    composerOpen = !composerOpen;
    sendProblem = "";
    sentNotice = "";
    if (!composerOpen) return;
    loadingEmail = true;
    try {
      if (emailSettings === null) {
        const { data, response } = await api.GET("/api/settings/email");
        if (response.ok && isEmailSettings(data)) {
          emailSettings = data;
        } else {
          sendProblem = i18n.m.compliance.inspection.emailSettingsError;
        }
      }
      if (emailReport === null) {
        const { data, response } = await api.GET("/api/inspection-readiness");
        if (response.ok && isInspectionReport(data)) {
          emailReport = data;
        }
      }
    } catch {
      sendProblem = i18n.m.compliance.inspection.emailSettingsError;
    } finally {
      loadingEmail = false;
    }
  }

  function addRecipient(address: string) {
    recipientsText = appendRecipient(recipientsText, address);
    sendProblem = "";
  }

  const parsedRecipients = $derived(parseEmailList(recipientsText));
  const preview = $derived(
    emailReport
      ? emailPreviewGroups(emailReport, includeOptionalTidying)
      : null,
  );
  const canSendEmail = $derived(
    !emailSettings?.disabledByEnvironment &&
      (emailSettings?.configured ?? true) &&
      parsedRecipients.valid.length > 0 &&
      parsedRecipients.invalid.length === 0,
  );

  async function sendChecklistEmail(event: SubmitEvent) {
    event.preventDefault();
    sendProblem = "";
    sentNotice = "";
    const { valid, invalid } = parseEmailList(recipientsText);
    if (invalid.length > 0) {
      sendProblem = i18n.t(
        i18n.m.compliance.whereWeStand.theseEmailAddressesDoNotLook,
        { invalid: invalid.join(", ") },
      );
      return;
    }
    if (valid.length === 0) {
      sendProblem = i18n.m.compliance.inspection.noEmails;
      return;
    }

    await attempt(
      async () => {
        sending = true;
        try {
          const { data, error, response } = await api.POST(
            "/api/inspection-readiness/email",
            {
              body: {
                recipients: valid,
                recipientName: recipientName.trim() || null,
                note: note.trim() || null,
                includeOptionalTidying,
              },
            },
          );
          if (!response.ok || !data) {
            sendProblem =
              (error as { problem?: string } | undefined)?.problem ??
              i18n.m.compliance.inspection.sendError;
            return;
          }
          sentNotice = i18n.t(i18n.m.compliance.inspection.sentNotice, {
            recipients: data.recipients.join(", "),
            sentAt: momentLabel(data.sentAt),
          });
          composerOpen = false;
        } finally {
          sending = false;
        }
      },
      (message) => (sendProblem = message),
    );
  }

  const confirmedSummary = $derived.by(() => {
    if (!report) return "";
    const parts: string[] = [];
    if (report.passportAuthorisationStatus === "Yes") {
      parts.push(i18n.m.compliance.whereWeStand.authorised);
    }
    for (const decl of report.declarations) {
      if (decl.confirmedThisYear) {
        parts.push(decl.title.split(/ ?[(（]/)[0]);
      }
    }
    return parts.length > 0
      ? parts.slice(0, 3).join(" · ")
      : i18n.m.compliance.whereWeStand.nothingConfirmedYet;
  });

  const externalRules = [
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.scotland;
      },
      href: "https://www.sasa.gov.uk/plant-health",
    },
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.northernIreland;
      },
      href: "https://www.daera-ni.gov.uk/topics/plant-and-tree-health",
    },
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.pesticideUser;
      },
      href: "https://www.gov.uk/government/publications/professional-plant-protection-products-ppps-register-as-a-user",
    },
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.waste;
      },
      href: "https://www.gov.uk/managing-your-waste-an-overview",
    },
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.water;
      },
      href: "https://www.gov.uk/guidance/check-if-you-need-a-licence-to-abstract-water",
    },
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.insurance;
      },
      href: "https://www.gov.uk/employers-liability-insurance",
    },
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.invasive;
      },
      href: "https://www.gov.uk/guidance/invasive-non-native-alien-plant-species-rules-in-england-and-wales",
    },
    {
      get label() {
        return i18n.m.compliance.whereWeStand.externalRules.alignment;
      },
      href: "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
    },
  ];
</script>

<main class="page-wide where-we-stand">
  <PageHeader title={i18n.m.compliance.whereWeStand.title}>
    {#snippet extra()}
      <!-- At the top, because when it's needed somebody is standing there waiting. -->
      <button
        type="button"
        aria-expanded={inspectorOpen}
        disabled={!report}
        onclick={() => {
          inspectorOpen = !inspectorOpen;
          if (inspectorOpen) worryingOpen = false;
        }}
      >
        <ClipboardCheck size={18} aria-hidden="true" />
        {i18n.m.compliance.whereWeStand.inspectorButton}
      </button>
    {/snippet}
  </PageHeader>
  <HubNav page="where-we-stand" />
  <div class="row wws-scope no-print">
    <p class="muted">
      {i18n.m.compliance.whereWeStand.scopeNote}
    </p>
    <button
      type="button"
      class="secondary"
      aria-expanded={worryingOpen}
      disabled={!report}
      onclick={() => {
        worryingOpen = !worryingOpen;
        if (worryingOpen) inspectorOpen = false;
      }}
    >
      <AlertTriangle size={18} aria-hidden="true" />
      {i18n.m.compliance.whereWeStand.worryingButton}
    </button>
  </div>

  {#if loader.loading && !report}
    <Loading text={i18n.m.compliance.whereWeStand.loading} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else if report}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}

    {#if inspectorOpen}
      <section
        class="card stack"
        aria-label={i18n.m.compliance.whereWeStand.inspectorSectionAria}
      >
        <h2>{i18n.m.compliance.whereWeStand.inspectorButton}</h2>
        <p class="muted">
          {i18n.m.compliance.whereWeStand.inspectorIntro}
        </p>
        <div class="row no-print">
          {#if onOpenTrace}
            <button type="button" onclick={onOpenTrace}>
              <Route size={16} aria-hidden="true" />
              {i18n.m.compliance.whereWeStand.traceBatch}
            </button>
          {/if}
          {#if onOpenRegister}
            <button type="button" class="secondary" onclick={onOpenRegister}>
              <ClipboardCheck size={16} aria-hidden="true" />
              {i18n.m.compliance.whereWeStand.plantHealthRegister}
            </button>
          {/if}
          {#if onOpenTreatments}
            <button type="button" class="secondary" onclick={onOpenTreatments}>
              {i18n.m.compliance.whereWeStand.treatmentsList}
            </button>
          {/if}
          <button
            type="button"
            class="secondary"
            onclick={() => window.print()}
          >
            <Printer size={16} aria-hidden="true" />
            {i18n.m.compliance.whereWeStand.printPestPlan}
          </button>
        </div>

        <div class="card stack tight wws-pest-plan">
          <h3>{i18n.m.compliance.whereWeStand.pestPlanHeading}</h3>
          <p>
            <strong>
              {i18n.m.compliance.whereWeStand.pestPlanNurseryLabel}
            </strong>
            {report.nurseryName || i18n.m.compliance.whereWeStand.notRecorded} ·
            <strong>{i18n.m.compliance.whereWeStand.pestPlanRegLabel}</strong>
            {report.registrationNumber ||
              i18n.m.compliance.whereWeStand.notRecorded}
          </p>
          <ol class="stack tight">
            <li>
              <strong>
                {i18n.m.compliance.whereWeStand.pestPlanStep1Lead}
              </strong>
              {i18n.m.compliance.whereWeStand.pestPlanStep1Body}
            </li>
            <li>
              <strong>
                {i18n.m.compliance.whereWeStand.pestPlanStep2}
              </strong>
            </li>
            <li>
              {#each i18n.parts( i18n.m.compliance.whereWeStand.onOrViaTheDefraPlant, { reportToAphaStraight: i18n.m.compliance.whereWeStand.pestPlanStep3Lead, n03001000313: "0300 1000 313" } ) as part, index (index)}{#if part.key === "reportToAphaStraight"}<strong>
                    {part.text}
                  </strong>{:else if part.key === "n03001000313"}<strong>
                    {part.text}
                  </strong>{:else}{part.text}{/if}{/each}
              {i18n.m.compliance.whereWeStand.recordWhoContactedAphaAndAny}
            </li>
            <li>
              {#each i18n.parts( i18n.m.compliance.whereWeStand.usingTraceABatchAndThe, { checkWhereRelatedPla: i18n.m.compliance.whereWeStand.pestPlanStep4Lead } ) as part, index (index)}{#if part.key === "checkWhereRelatedPla"}<strong>
                    {part.text}
                  </strong>{:else}{part.text}{/if}{/each}
            </li>
          </ol>
        </div>
      </section>
    {/if}

    {#if worryingOpen}
      <section
        class="card caution stack"
        aria-label={i18n.m.compliance.whereWeStand.worryingSectionAria}
      >
        <h2>{i18n.m.compliance.whereWeStand.worryingButton}</h2>
        <p>
          {i18n.m.compliance.whereWeStand.ifYouSuspectANotifiableOr}
          {i18n.m.compliance.whereWeStand.doNotMoveSellOrTreat}
          {#each i18n.parts( i18n.m.compliance.whereWeStand.contactAphaOn, { n03001000313: "0300 1000 313" } ) as part, index (index)}{#if part.key === "n03001000313"}<strong>
                {part.text}
              </strong>{:else}{part.text}{/if}{/each}
        </p>
        {#if report.activeHolds.length > 0}
          <div class="stack tight">
            <strong>
              {i18n.m.compliance.whereWeStand.activeHoldsHeading}
            </strong>
            {#each report.activeHolds as hold (hold.containerId)}
              <div class="card row">
                <span>
                  <strong>{hold.labelCode}</strong>{hold.place
                    ? ` (${hold.place})`
                    : ""}{hold.findings ? `: ${hold.findings}` : ""}
                </span>
                {#if onOpenTray}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => onOpenTray(hold.labelCode)}
                  >
                    {i18n.m.compliance.whereWeStand.openHoldSteps}
                  </button>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
        <div class="row no-print">
          {#if onStartHealthCheck}
            <button type="button" onclick={onStartHealthCheck}>
              {i18n.m.compliance.inspection.startHealthCheck}
            </button>
          {/if}
          <a
            class="button secondary"
            href="https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease"
            target="_blank"
            rel="noopener"
          >
            <ExternalLink size={16} aria-hidden="true" />
            {i18n.m.compliance.whereWeStand.aphaGuidance}
          </a>
        </div>
      </section>
    {/if}

    <!-- Primary status banner: legal duties ONLY -->
    <section
      class="card wws-hero stack"
      class:is-clear={report.needsDoingToday.length === 0}
      class:is-action={report.needsDoingToday.length > 0}
      aria-labelledby="wws-headline"
    >
      <div class="wws-hero-head">
        <span
          class="wws-hero-icon"
          class:is-clear={report.needsDoingToday.length === 0}
          class:is-action={report.needsDoingToday.length > 0}
          aria-hidden="true"
        >
          {#if report.needsDoingToday.length === 0}
            <ShieldCheck size={24} />
          {:else}
            <ShieldAlert size={24} />
          {/if}
        </span>
        <div class="stack tight">
          <h2 id="wws-headline" data-testid="wws-headline">
            {#if report.needsDoingToday.length === 0}
              {i18n.t(i18n.m.compliance.whereWeStand.heroClear, {
                time: timeOnly(report.checkedAt),
              })}
            {:else if report.needsDoingToday.length === 1}
              {i18n.m.compliance.whereWeStand.n1ThingNeedsDoingToday}
            {:else}
              {i18n.t(i18n.m.compliance.whereWeStand.thingsNeedDoingToday, {
                count: report.needsDoingToday.length,
              })}
            {/if}
          </h2>
          {#if report.needsDoingToday.length > 0}
            <p class="muted">
              {i18n.t(i18n.m.compliance.whereWeStand.heroActionSub, {
                time: timeOnly(report.checkedAt),
              })}
            </p>
          {:else}
            <p class="muted">
              {i18n.m.compliance.whereWeStand.heroClearSub}
            </p>
          {/if}
        </div>
      </div>

      {#if report.needsDoingToday.length > 0}
        <ol class="wws-list stack">
          {#each report.needsDoingToday as item (item.id)}
            <li class="card wws-item stack tight">
              <div class="wws-item-top">
                <p class="wws-sentence">{item.sentence}</p>
                <div class="wws-item-tags">
                  <span class="badge wws-law-badge">
                    {basisLabel(item.basis)}
                  </span>
                  <button
                    type="button"
                    class="link-button"
                    aria-expanded={Boolean(whyOpen[item.id])}
                    onclick={() => toggleWhy(item.id)}
                  >
                    {i18n.m.compliance.whereWeStand.whyButton}
                  </button>
                </div>
              </div>
              {#if whyOpen[item.id]}
                <div class="wws-why muted stack tight">
                  <p>{item.why}</p>
                  {#if item.ruleUrl}
                    <div class="row">
                      <a
                        class="small-button"
                        href={item.ruleUrl}
                        target="_blank"
                        rel="noopener"
                      >
                        <ExternalLink size={16} aria-hidden="true" />
                        {i18n.m.compliance.whereWeStand.readOfficialRule}
                      </a>
                    </div>
                  {/if}
                </div>
              {/if}
              <div class="row no-print">
                <button type="button" onclick={() => actOn(item)}>
                  {item.actionLabel}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          {/each}
        </ol>
      {/if}
    </section>

    <!-- Coming up -->
    {#if report.comingUp.length > 0}
      <section class="card stack" aria-labelledby="wws-coming-up">
        <h2 id="wws-coming-up">{i18n.m.compliance.whereWeStand.comingUp}</h2>
        <ul class="plain-list wws-upcoming">
          {#each report.comingUp as item, idx (`${item.date}-${item.target}-${item.title}-${idx}`)}
            <li class="wws-upcoming-row">
              <div class="wws-upcoming-date">
                <strong>{dayLabel(item.date)}</strong>
              </div>
              <div class="wws-upcoming-body stack tight">
                <div class="row">
                  <strong>{item.title}</strong>
                  <span
                    class="badge"
                    class:wws-law-badge={item.basis === "Law"}
                  >
                    {basisLabel(item.basis)}
                  </span>
                </div>
                <span class="muted">{item.detail}</span>
              </div>
              <button
                type="button"
                class="secondary no-print"
                onclick={() => goComingUp(item.target)}
              >
                {item.target === "nursery"
                  ? i18n.m.compliance.whereWeStand.nurseryDetails
                  : i18n.m.compliance.whereWeStand.openJobs}
              </button>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <!-- Collapsible Good practice -->
    <details class="card wws-disclosure">
      <summary class="wws-summary">
        <span class="wws-summary-words">
          <strong>{i18n.m.compliance.whereWeStand.goodPractice}</strong>
          <span class="muted">
            {report.goodPractice.length === 0
              ? i18n.m.compliance.whereWeStand.nothingToLookAt
              : i18n.t(i18n.m.compliance.whereWeStand.toLookAtCount, {
                  count: report.goodPractice.length,
                })}
          </span>
        </span>
        <ChevronRight size={18} aria-hidden="true" />
      </summary>
      <div class="stack wws-disclosure-body">
        <p class="muted">
          {i18n.m.compliance.whereWeStand.goodPracticeIntro}
        </p>
        {#if report.goodPractice.length === 0}
          <p class="muted">
            {i18n.m.compliance.whereWeStand.goodPracticeClear}
          </p>
        {:else}
          <ul class="plain-list stack">
            {#each report.goodPractice as item (item.id)}
              <li class="card stack tight">
                <div class="wws-item-top">
                  <p class="wws-sentence">{item.sentence}</p>
                  <span class="badge">{basisLabel(item.basis)}</span>
                </div>
                <p class="muted">{item.why}</p>
                <div class="row no-print">
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => actOn(item)}
                  >
                    {item.actionLabel}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  {#if item.ruleUrl}
                    <a
                      class="small-button"
                      href={item.ruleUrl}
                      target="_blank"
                      rel="noopener"
                    >
                      <ExternalLink size={16} aria-hidden="true" />
                      {i18n.m.compliance.whereWeStand.readOfficialRule}
                    </a>
                  {/if}
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </details>

    <!-- Collapsible What you've told us -->
    <details class="card wws-disclosure">
      <summary class="wws-summary">
        <span class="wws-summary-words">
          <strong>{i18n.m.compliance.whereWeStand.whatYouToldUs}</strong>
          <span class="muted">{confirmedSummary}</span>
        </span>
        <ChevronRight size={18} aria-hidden="true" />
      </summary>
      <div class="stack wws-disclosure-body">
        <div class="card stack tight">
          <p>
            {#if report.registrationNumber}
              {#each i18n.parts( i18n.m.compliance.whereWeStand.youToldUsHasAphaRegistration, { nurseryName: report.nurseryName || i18n.m.compliance.whereWeStand.theNursery, registrationNumber: report.registrationNumber } ) as part, index (index)}{#if part.key === "registrationNumber"}<strong>
                    {part.text}
                  </strong>{:else}{part.text}{/if}{/each}
            {:else}
              {i18n.m.compliance.whereWeStand.regMissing}
            {/if}
            {#if report.passportAuthorisationStatus === "Yes"}
              {report.authorisationRenewsOn
                ? i18n.t(i18n.m.compliance.whereWeStand.authYesUntil, {
                    day: dayLabel(report.authorisationRenewsOn),
                  })
                : i18n.m.compliance.whereWeStand.authYesBare}
            {:else}
              {i18n.m.compliance.whereWeStand.authNotConfirmed}
            {/if}
          </p>
          {#if onOpenNurseryDetails}
            <div class="no-print">
              <button
                type="button"
                class="secondary"
                onclick={onOpenNurseryDetails}
              >
                <Settings size={16} aria-hidden="true" />
                {i18n.m.compliance.whereWeStand.updateInNurseryDetails}
              </button>
            </div>
          {/if}
        </div>

        {#if declProblem}<p class="problem" role="alert">
            {declProblem}
          </p>{/if}
        {#if declSaved}<p class="card done" role="status">{declSaved}</p>{/if}

        <ul class="plain-list stack">
          {#each report.declarations as decl (decl.key)}
            <li class="card stack tight">
              <div class="row">
                <strong>{decl.title}</strong>
                {#if decl.confirmedThisYear}
                  <span class="badge wws-ok-badge">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    {i18n.m.compliance.whereWeStand.confirmedBadge}
                  </span>
                {:else}
                  <span class="badge">
                    {i18n.m.compliance.whereWeStand.needsConfirmingBadge}
                  </span>
                {/if}
              </div>
              <p class="muted">{decl.description}</p>
              {#if decl.confirmedOn}
                <p class="muted">
                  {decl.confirmedBy
                    ? decl.note
                      ? i18n.t(
                          i18n.m.compliance.whereWeStand.declConfirmedByNote,
                          {
                            day: dayLabel(decl.confirmedOn),
                            by: decl.confirmedBy,
                            note: decl.note,
                          },
                        )
                      : i18n.t(i18n.m.compliance.whereWeStand.declConfirmedBy, {
                          day: dayLabel(decl.confirmedOn),
                          by: decl.confirmedBy,
                        })
                    : decl.note
                      ? i18n.t(
                          i18n.m.compliance.whereWeStand.declConfirmedNote,
                          {
                            day: dayLabel(decl.confirmedOn),
                            note: decl.note,
                          },
                        )
                      : i18n.t(
                          i18n.m.compliance.whereWeStand.declConfirmedPlain,
                          { day: dayLabel(decl.confirmedOn) },
                        )}
                </p>
              {/if}
              <div class="row no-print">
                <input
                  aria-label={i18n.t(
                    i18n.m.compliance.whereWeStand.declNoteAria,
                    { title: decl.title },
                  )}
                  placeholder={i18n.m.compliance.whereWeStand
                    .declNotePlaceholder}
                  maxlength="500"
                  value={declNotes[decl.key] ?? ""}
                  oninput={(e) =>
                    (declNotes = {
                      ...declNotes,
                      [decl.key]: (e.currentTarget as HTMLInputElement).value,
                    })}
                />
                <button
                  type="button"
                  class="secondary"
                  disabled={savingDeclKey === decl.key}
                  onclick={() => void confirmDeclaration(decl.key)}
                >
                  {savingDeclKey === decl.key
                    ? i18n.m.common.saving
                    : decl.confirmedThisYear
                      ? i18n.m.compliance.whereWeStand.confirmAgain
                      : i18n.m.compliance.whereWeStand.confirmForYear}
                </button>
              </div>
            </li>
          {/each}
        </ul>
      </div>
    </details>

    <!-- Collapsible Past gaps (never deleted) -->
    {#if report.pastGaps.length > 0}
      <details class="card wws-disclosure">
        <summary class="wws-summary">
          <span class="wws-summary-words">
            <strong>{i18n.m.compliance.whereWeStand.pastGaps}</strong>
            <span class="muted">
              {i18n.plural(
                i18n.m.compliance.whereWeStand.records,
                report.pastGaps.length,
              )}
            </span>
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </summary>
        <div class="stack wws-disclosure-body">
          <p class="muted">
            {i18n.m.compliance.whereWeStand.pastGapsIntro}
          </p>
          <ul class="plain-list stack">
            {#each report.pastGaps as gap (gap.consignmentId)}
              <li class="card stack tight">
                <strong>
                  {i18n.t(i18n.m.compliance.whereWeStand.pastGapHeading, {
                    number: gap.number,
                    sentTo: gap.sentTo,
                    sentOn: dayLabel(gap.sentOn),
                  })}
                </strong>
                <span>
                  {gap.recordedBy
                    ? i18n.t(i18n.m.compliance.whereWeStand.pastGapActionBy, {
                        date: dayLabel(gap.actionDate),
                        by: gap.recordedBy,
                        note: gap.actionNote,
                      })
                    : i18n.t(
                        i18n.m.compliance.whereWeStand.pastGapActionPlain,
                        {
                          date: dayLabel(gap.actionDate),
                          note: gap.actionNote,
                        },
                      )}
                </span>
              </li>
            {/each}
          </ul>
        </div>
      </details>
    {/if}

    <!-- Collapsible What we don't check -->
    <details class="card wws-disclosure">
      <summary class="wws-summary">
        <span class="wws-summary-words">
          <strong>{i18n.m.compliance.whereWeStand.whatWeDontCheck}</strong>
          <span class="muted">
            {i18n.m.compliance.whereWeStand.whatWeDontCheckSummary}
          </span>
        </span>
        <ChevronRight size={18} aria-hidden="true" />
      </summary>
      <div class="stack wws-disclosure-body">
        <p>
          {i18n.m.compliance.whereWeStand.whatWeDontCheckBody}
        </p>
        <div class="row">
          {#each externalRules as link (link.href)}
            <a
              class="small-button"
              href={link.href}
              target="_blank"
              rel="noopener"
            >
              <ExternalLink size={16} aria-hidden="true" />
              {link.label}
            </a>
          {/each}
        </div>
      </div>
    </details>

    <div class="row wws-bottom-actions no-print">
      <button
        type="button"
        class="secondary"
        disabled={loader.loading}
        onclick={() => void load()}
      >
        <RefreshCw size={16} aria-hidden="true" />
        {i18n.m.compliance.whereWeStand.refresh}
      </button>
      <button
        type="button"
        class="secondary"
        aria-expanded={composerOpen}
        disabled={loader.loading}
        onclick={() => void openComposer()}
      >
        <Mail size={16} aria-hidden="true" />
        {i18n.m.compliance.inspection.emailChecklist}
      </button>
    </div>

    {#if sentNotice}
      <p class="card done no-print" role="status" use:reveal={sentNotice}>
        {sentNotice}
      </p>
    {/if}

    {#if composerOpen}
      <form
        class="card wws-composer no-print stack"
        use:reveal={"open"}
        onsubmit={sendChecklistEmail}
      >
        <div class="row">
          <h2>{i18n.m.compliance.inspection.composerHeading}</h2>
          <HelpTip
            topic={i18n.m.compliance.inspection.composerHelpTopic}
            text={helpCopy.email.sendChecklist}
          />
        </div>
        {#if loadingEmail}
          <p class="muted">{i18n.m.compliance.whereWeStand.checkingMail}</p>
        {:else if emailSettings?.disabledByEnvironment}
          <div class="card notice" role="status">
            <p>
              {i18n.m.compliance.inspection.mailDisabled}
            </p>
          </div>
        {:else if emailSettings && !emailSettings.configured}
          <div class="card notice" role="status">
            <p>
              {i18n.m.compliance.inspection.mailNotConfigured}
            </p>
            {#if onOpenEmailSettings}
              <button
                type="button"
                class="secondary"
                onclick={onOpenEmailSettings}
              >
                <Settings size={16} aria-hidden="true" />
                {i18n.m.compliance.inspection.setUpEmail}
              </button>
            {/if}
          </div>
        {/if}
        {#if sendProblem}<p class="problem" role="alert">
            {sendProblem}
          </p>{/if}
        <div class="field-grid">
          <label>
            {i18n.m.compliance.inspection.recipientName}
            <input
              bind:value={recipientName}
              maxlength="120"
              placeholder={i18n.m.compliance.whereWeStand.eGSam}
            />
          </label>
          <label>
            {i18n.m.compliance.inspection.emailAddresses}
            <input
              bind:value={recipientsText}
              placeholder={i18n.m.compliance.inspection
                .emailAddressesPlaceholder}
              autocomplete="email"
            />
          </label>
        </div>
        {#if emailSettings && emailSettings.knownRecipients.length > 0}
          <div
            class="row"
            role="group"
            aria-label={i18n.m.compliance.inspection.teamEmailsAria}
          >
            <span class="muted">
              {i18n.m.compliance.whereWeStand.quickPick}
            </span>
            {#each emailSettings.knownRecipients as person (person.userId)}
              <button
                type="button"
                class="link-button"
                onclick={() => addRecipient(person.email)}
              >
                {person.name} ({person.email})
              </button>
            {/each}
          </div>
        {/if}
        <label>
          {i18n.m.compliance.inspection.personalNote}
          <textarea
            bind:value={note}
            rows="3"
            maxlength="1000"
            placeholder={i18n.m.compliance.inspection.personalNotePlaceholder}
          ></textarea>
        </label>
        <label class="tick">
          <input type="checkbox" bind:checked={includeOptionalTidying} />
          {i18n.m.compliance.inspection.includeOptional}
        </label>
        {#if preview}
          <details>
            <summary>
              {i18n.m.compliance.inspection.previewSummary}
            </summary>
            <div class="stack tight" style="margin-top: 0.6rem">
              <p>
                {recipientName.trim()
                  ? i18n.t(i18n.m.compliance.whereWeStand.hi, {
                      recipientName: recipientName.trim(),
                    })
                  : i18n.m.compliance.whereWeStand.hello}
              </p>
              {#if note.trim()}<p class="muted">
                  {i18n.t(i18n.m.compliance.whereWeStand.note, {
                    note: note.trim(),
                  })}
                </p>{/if}
              <p>
                <strong>
                  {i18n.m.compliance.whereWeStand.previewNeedsDoingLabel}
                </strong>
                {i18n.plural(
                  i18n.m.compliance.whereWeStand.legalChecks,
                  preview.requiredTodo.length,
                )}
              </p>
            </div>
          </details>
        {/if}
        <div class="row">
          <button type="submit" disabled={sending || !canSendEmail}>
            <Send size={16} aria-hidden="true" />
            {sending
              ? i18n.m.compliance.whereWeStand.sending
              : i18n.m.compliance.inspection.sendButton}
          </button>
          <button
            type="button"
            class="secondary"
            onclick={() => (composerOpen = false)}
          >
            {i18n.m.common.cancel}
          </button>
        </div>
        {#if !sending && !canSendEmail}
          <p class="muted">
            {#if emailSettings?.disabledByEnvironment}
              {i18n.m.compliance.whereWeStand.blockedMailDisabled}
            {:else if emailSettings && !emailSettings.configured}
              {i18n.m.compliance.whereWeStand.blockedMailUnconfigured}
            {:else if parsedRecipients.invalid.length > 0}
              {i18n.m.compliance.whereWeStand.blockedInvalidEmail}
            {:else}
              {i18n.m.compliance.whereWeStand.blockedNoEmail}
            {/if}
          </p>
        {/if}
      </form>
    {/if}
  {/if}

  <button class="back mobile-only no-print" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .where-we-stand {
    overflow-wrap: anywhere;
  }

  .wws-scope {
    align-items: center;
    justify-content: space-between;
  }

  .wws-scope p {
    margin: 0;
  }

  .wws-hero.is-clear {
    border-color: var(--growing-border);
  }

  .wws-hero.is-action {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
  }

  .wws-hero-head {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
  }

  .wws-hero-head h2 {
    margin: 0;
  }

  /* With large text on a phone, the words go under the picture, so none is split in two. */
  @container page (max-width: 17em) {
    .wws-hero-head {
      flex-direction: column;
    }
  }

  .wws-hero-icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 2.6rem;
    height: 2.6rem;
    border-radius: 0.7rem;
    border: 1px solid var(--line);
  }

  .wws-hero-icon.is-clear {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .wws-hero-icon.is-action {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
    background: color-mix(in srgb, var(--problem) 10%, var(--surface));
    color: var(--problem);
  }

  .wws-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .wws-item-top {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.45rem 0.85rem;
  }

  .wws-sentence {
    flex: 1 1 16rem;
    margin: 0;
    font-weight: 500;
  }

  .wws-item-tags {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    flex: 0 1 auto;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.16rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.78rem;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;
  }

  .wws-law-badge {
    border-color: color-mix(in srgb, var(--problem) 40%, var(--line));
    background: color-mix(in srgb, var(--problem) 10%, var(--surface));
    color: var(--problem);
    font-weight: 700;
  }

  .wws-ok-badge {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .wws-why {
    padding: 0.65rem 0.8rem;
    border-radius: var(--radius);
    background: var(--surface-subtle);
    font-size: 0.9rem;
  }

  .wws-why p {
    margin: 0 0 0.35rem;
  }

  .wws-upcoming {
    gap: 0.65rem;
  }

  .wws-upcoming-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--line);
  }

  .wws-upcoming-row:first-child {
    padding-top: 0;
    border-top: 0;
  }

  .wws-upcoming-date {
    /* Wide enough for a day in another year, so every row starts at the same place. */
    min-width: 8.5rem;
  }

  .wws-upcoming-body {
    flex: 1 1 15rem;
    min-width: 0;
  }

  /* Without this, a closed heading keeps a strip of empty space beneath it. */
  .wws-disclosure {
    gap: 0;
    padding: 0;
  }

  .wws-summary {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.95rem 1.1rem;
    border-radius: inherit;
    cursor: pointer;
    list-style: none;
  }

  .wws-summary::-webkit-details-marker {
    display: none;
  }

  .wws-summary:hover {
    background: var(--surface-subtle);
  }

  .wws-summary-words {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem 1rem;
    min-width: 0;
  }

  .wws-summary :global(svg) {
    flex: none;
    color: var(--muted);
    transition: transform 0.15s ease;
  }

  .wws-disclosure[open] .wws-summary :global(svg) {
    transform: rotate(90deg);
  }

  .wws-disclosure-body {
    padding: 0 1.1rem 1.1rem;
    border-top: 1px solid var(--line);
    padding-top: 0.9rem;
  }

  .wws-bottom-actions {
    padding-top: 0.25rem;
  }

  .wws-composer {
    background: var(--surface-subtle);
  }
</style>
