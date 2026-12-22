<script lang="ts">
  import AlertTriangle from "@lucide/svelte/icons/alert-triangle";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ChevronUp from "@lucide/svelte/icons/chevron-up";
  import Mail from "@lucide/svelte/icons/mail";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import Send from "@lucide/svelte/icons/send";
  import Settings from "@lucide/svelte/icons/settings";
  import ShieldAlert from "@lucide/svelte/icons/shield-alert";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { momentLabel } from "../../lib/dates";
  import { helpCopy } from "../../lib/helpCopy";
  import {
    appendRecipient,
    checkStatusLabel,
    emailPreviewGroups,
    isEmailSettings,
    isInspectionReport,
    overallHeadline,
    parseEmailList,
    urgentChecks,
    whereButtonLabel,
    type EmailSettings,
    type InspectionCheck,
    type InspectionReadinessReport,
  } from "../../lib/inspection";
  import { attempt } from "../../lib/types";
  import HelpTip from "../HelpTip.svelte";

  let {
    onGo,
    onOpenEmailSettings,
  }: {
    onGo?: (where: string) => void;
    onOpenEmailSettings?: () => void;
  } = $props();

  let report = $state<InspectionReadinessReport | null>(null);
  let loading = $state(false);
  let problem = $state("");
  let expanded = $state<Record<string, boolean>>({});
  // The checklist is for getting ready for a visit. Day to day the register below it matters more, so it opens on asking.
  let open = $state(false);

  let composerOpen = $state(false);
  let emailSettings = $state<EmailSettings | null>(null);
  let loadingEmailSettings = $state(false);
  let recipientName = $state("");
  let recipientsText = $state("");
  let note = $state("");
  let includeOptionalTidying = $state(true);
  let sending = $state(false);
  let sendProblem = $state("");
  let sentNotice = $state("");

  async function loadReport() {
    loading = true;
    try {
      const { data, response } = await api.GET("/api/inspection-readiness");
      if (!response.ok) {
        problem =
          "Inspection readiness could not be checked right now. Please try again in a minute.";
        return;
      }

      if (isInspectionReport(data)) {
        report = data;
        problem = "";
      } else {
        report = null;
      }
    } finally {
      loading = false;
    }
  }

  onMount(() => void attempt(loadReport, (message) => (problem = message)));

  async function loadEmailSettings() {
    loadingEmailSettings = true;
    try {
      const { data, response } = await api.GET("/api/settings/email");
      if (response.ok && isEmailSettings(data)) {
        emailSettings = data;
      }
    } finally {
      loadingEmailSettings = false;
    }
  }

  function openComposer() {
    composerOpen = !composerOpen;
    sendProblem = "";
    sentNotice = "";
    if (composerOpen && emailSettings === null) {
      void attempt(loadEmailSettings, (message) => (sendProblem = message));
    }
  }

  /** Opens the checklist at one check, with everything it found. */
  async function showCheck(key: string) {
    open = true;
    expanded = { ...expanded, [key]: true };
    await tick();
    const heading = document.getElementById(`readiness-${key}`);
    heading?.scrollIntoView({ block: "center" });
    heading?.focus({ preventScroll: true });
  }

  function toggleExpanded(key: string) {
    expanded = { ...expanded, [key]: !expanded[key] };
  }

  function addRecipient(address: string) {
    recipientsText = appendRecipient(recipientsText, address);
    sendProblem = "";
  }

  const parsedRecipients = $derived(parseEmailList(recipientsText));
  const preview = $derived(
    report ? emailPreviewGroups(report, includeOptionalTidying) : null,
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
      sendProblem = `These email addresses do not look right: ${invalid.join(", ")}.`;
      return;
    }

    if (valid.length === 0) {
      sendProblem = "Enter at least one colleague's email address.";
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
              "The checklist email could not be sent right now. Check your email settings and try again.";
            return;
          }

          sentNotice = `Inspection checklist emailed to ${data.recipients.join(", ")} (${momentLabel(data.sentAt)}).`;
          composerOpen = false;
        } finally {
          sending = false;
        }
      },
      (message) => (sendProblem = message),
    );
  }

  function checkItemCountText(check: InspectionCheck): string {
    const count = Number(check.count) || check.items.length;
    return count === 1 ? "1 item" : `${count} items`;
  }
</script>

{#if problem}
  <p class="problem no-print" role="alert">{problem}</p>
{/if}

{#if report}
  <section
    class="card readiness-panel is-{report.overallStatus.toLowerCase()}"
    aria-labelledby="inspection-readiness-heading"
  >
    <div class="readiness-head">
      <div class="readiness-title-group">
        <span
          class="readiness-badge is-{report.overallStatus.toLowerCase()}"
          aria-hidden="true"
        >
          {#if report.overallStatus === "Ready"}
            <ShieldCheck size={22} />
          {:else if report.overallStatus === "NeedsAttention"}
            <AlertTriangle size={22} />
          {:else}
            <ShieldAlert size={22} />
          {/if}
        </span>
        <div class="readiness-titles">
          <span class="kicker-with-help">
            <h2 id="inspection-readiness-heading">Inspection readiness</h2>
            <HelpTip
              topic="APHA inspection readiness"
              text={helpCopy.terms.inspectionReadiness}
            />
          </span>
          <p class="muted readiness-meta" class:folded={!open}>
            Checked {momentLabel(report.generatedAt)}. {report.readyCount} ready,
            {report.attentionCount} worth checking, {report.actionNeededCount} needing
            action.
          </p>
        </div>
      </div>

      <div class="readiness-actions">
        <span
          class="readiness-pill is-{report.overallStatus.toLowerCase()}"
          data-testid="inspection-overall-pill"
        >
          {overallHeadline(report)}
        </span>
        <button
          type="button"
          class="secondary readiness-toggle no-print"
          aria-expanded={open}
          aria-controls={open ? "readiness-checklist" : undefined}
          onclick={() => (open = !open)}
        >
          {#if open}
            <ChevronUp size={16} aria-hidden="true" />
            Hide the checklist
          {:else}
            <ChevronDown size={16} aria-hidden="true" />
            Show the checklist
          {/if}
        </button>
      </div>
    </div>

    {#if !open}
      {#each urgentChecks(report) as check (check.key)}
        <div class="readiness-urgent is-{check.status.toLowerCase()}">
          <p>
            <strong class="readiness-urgent-title">{check.title}:</strong>
            {check.summary}
          </p>
          <button
            type="button"
            class="link-button no-print"
            onclick={() => void showCheck(check.key)}
          >
            See which trays
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      {/each}
    {/if}

    {#if open}
      <div id="readiness-checklist" class="readiness-checklist">
        <div class="readiness-buttons no-print">
          <button
            type="button"
            class="secondary"
            disabled={loading}
            onclick={() =>
              void attempt(loadReport, (message) => (problem = message))}
          >
            <RefreshCw size={16} aria-hidden="true" />
            Refresh
          </button>
          <button type="button" onclick={openComposer}>
            <Mail size={16} aria-hidden="true" />
            Email this checklist
          </button>
        </div>

        {#if sentNotice}
          <p class="card done no-print" role="status">{sentNotice}</p>
        {/if}

        {#if composerOpen}
          <form
            class="card readiness-composer no-print stack"
            onsubmit={sendChecklistEmail}
          >
            <div class="readiness-composer-head">
              <h3>Email pre-inspection checklist</h3>
              <HelpTip
                topic="Emailing the inspection checklist"
                text={helpCopy.email.sendChecklist}
              />
            </div>

            {#if loadingEmailSettings}
              <p class="muted">Checking outgoing mail settings...</p>
            {:else if emailSettings?.disabledByEnvironment}
              <div class="card notice" role="status">
                <p>
                  Sending email is turned off on this server, so checklist
                  emails cannot go out from here.
                </p>
              </div>
            {:else if emailSettings && !emailSettings.configured}
              <div class="card notice" role="status">
                <p>
                  Outgoing mail is not set up yet. Configure your SMTP server
                  first so Hortiplanner can email colleagues.
                </p>
                {#if onOpenEmailSettings}
                  <button
                    type="button"
                    class="secondary"
                    onclick={onOpenEmailSettings}
                  >
                    <Settings size={16} aria-hidden="true" />
                    Set up email in Settings
                  </button>
                {/if}
              </div>
            {/if}

            {#if sendProblem}
              <p class="problem" role="alert">{sendProblem}</p>
            {/if}

            <div class="field-grid">
              <label>
                Recipient name (optional)
                <input
                  bind:value={recipientName}
                  maxlength="120"
                  placeholder="e.g. Steve"
                />
              </label>
              <label>
                Email address(es)
                <input
                  bind:value={recipientsText}
                  placeholder="steve@example.com"
                  autocomplete="email"
                />
              </label>
            </div>

            {#if emailSettings && emailSettings.knownRecipients.length > 0}
              <div
                class="recipient-picks"
                role="group"
                aria-label="Team email addresses"
              >
                <span class="muted recipient-picks-label">Quick pick:</span>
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
              Personal note (optional)
              <textarea
                bind:value={note}
                rows="3"
                maxlength="1000"
                placeholder="Please sort these items before the APHA visit."
              ></textarea>
            </label>

            <label class="tick">
              <input type="checkbox" bind:checked={includeOptionalTidying} />
              Include optional tidy-up items (missing invoice PDFs and packet balances)
            </label>

            {#if preview}
              <details class="readiness-preview">
                <summary>Preview what will be sent</summary>
                <div class="readiness-preview-body stack">
                  <p>
                    {recipientName.trim()
                      ? `Hi ${recipientName.trim()},`
                      : "Hello,"}
                  </p>
                  {#if note.trim()}
                    <p class="muted">Note: {note.trim()}</p>
                  {/if}
                  <div>
                    <strong>Needs doing before the inspection</strong>
                    {#if preview.requiredTodo.length === 0}
                      <p class="muted">
                        All required inspection checks are currently clear.
                      </p>
                    {:else}
                      <ul>
                        {#each preview.requiredTodo as check (check.key)}
                          <li>
                            <strong>{check.title}:</strong>
                            {check.summary}
                            {#if check.items.length > 0}
                              <ul>
                                {#each check.items as item, idx (`${check.key}-${idx}`)}
                                  <li>
                                    {#if item.code}<code>{item.code}</code>{/if}
                                    <strong>{item.label}:</strong>
                                    {item.detail}
                                  </li>
                                {/each}
                              </ul>
                            {/if}
                          </li>
                        {/each}
                      </ul>
                    {/if}
                  </div>

                  {#if includeOptionalTidying}
                    <div>
                      <strong>Worth tidying up</strong>
                      {#if preview.optionalTodo.length === 0}
                        <p class="muted">
                          No optional tidy-up items are waiting.
                        </p>
                      {:else}
                        <ul>
                          {#each preview.optionalTodo as check (check.key)}
                            <li>
                              <strong>{check.title}:</strong>
                              {check.summary}
                              {#if check.items.length > 0}
                                <ul>
                                  {#each check.items as item, idx (`${check.key}-${idx}`)}
                                    <li>
                                      {#if item.code}<code>
                                          {item.code}
                                        </code>{/if}
                                      <strong>{item.label}:</strong>
                                      {item.detail}
                                    </li>
                                  {/each}
                                </ul>
                              {/if}
                            </li>
                          {/each}
                        </ul>
                      {/if}
                    </div>
                  {/if}

                  <div>
                    <strong>Already in good shape</strong>
                    {#if preview.alreadyGood.length === 0}
                      <p class="muted">Nothing has passed yet.</p>
                    {:else}
                      <ul>
                        {#each preview.alreadyGood as check (check.key)}
                          <li>
                            <strong>{check.title}:</strong>
                            {check.summary}
                          </li>
                        {/each}
                      </ul>
                    {/if}
                  </div>
                </div>
              </details>
            {/if}

            <div class="form-actions">
              <button type="submit" disabled={sending || !canSendEmail}>
                <Send size={16} aria-hidden="true" />
                {sending ? "Sending..." : "Send checklist email"}
              </button>
              <button
                type="button"
                class="secondary"
                onclick={() => (composerOpen = false)}
              >
                Cancel
              </button>
            </div>
          </form>
        {/if}

        <div class="readiness-grid">
          {#each report.checks as check (check.key)}
            <article
              class="card readiness-check is-{check.status.toLowerCase()}"
            >
              <div class="readiness-check-head">
                <div class="readiness-check-title">
                  <span
                    class="readiness-check-icon is-{check.status.toLowerCase()}"
                    aria-hidden="true"
                  >
                    {#if check.status === "Pass"}
                      <CheckCircle2 size={18} />
                    {:else if check.status === "Warn"}
                      <AlertTriangle size={18} />
                    {:else}
                      <ShieldAlert size={18} />
                    {/if}
                  </span>
                  <h3 id="readiness-{check.key}" tabindex="-1">
                    {check.title}
                  </h3>
                </div>
                <span
                  class="readiness-check-pill is-{check.status.toLowerCase()}"
                >
                  {checkStatusLabel(check.status)}
                </span>
              </div>

              <p class="readiness-check-summary">{check.summary}</p>

              <div class="readiness-check-meta muted">
                <span>
                  {check.priority === "Required"
                    ? "Required for inspection"
                    : "Recommended tidy-up"}
                </span>
                {#if Number(check.count) > 0}
                  <span>· {checkItemCountText(check)}</span>
                {/if}
              </div>

              {#if check.items.length > 0}
                <div class="readiness-check-actions no-print">
                  <button
                    type="button"
                    class="link-button"
                    aria-expanded={!!expanded[check.key]}
                    onclick={() => toggleExpanded(check.key)}
                  >
                    {#if expanded[check.key]}
                      <ChevronUp size={16} aria-hidden="true" />
                      Hide details
                    {:else}
                      <ChevronDown size={16} aria-hidden="true" />
                      Show {check.items.length === 1
                        ? "1 item"
                        : `${check.items.length} items`}
                    {/if}
                  </button>

                  {#if onGo}
                    <button
                      type="button"
                      class="link-button"
                      onclick={() => onGo(check.where)}
                    >
                      {whereButtonLabel(check.where)}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  {/if}
                </div>

                {#if expanded[check.key]}
                  <ul class="readiness-items">
                    {#each check.items as item, idx (`${check.key}-item-${idx}`)}
                      <li class="readiness-item">
                        <div class="readiness-item-top">
                          <strong>{item.label}</strong>
                          {#if item.code}
                            <code class="readiness-code">{item.code}</code>
                          {/if}
                        </div>
                        <span class="muted">{item.detail}</span>
                      </li>
                    {/each}
                  </ul>
                  {#if Number(check.count) > check.items.length}
                    <p class="muted readiness-more">
                      Showing the first {check.items.length} of {check.count} items.
                    </p>
                  {/if}
                {/if}
              {:else if onGo && check.status !== "Pass"}
                <div class="readiness-check-actions no-print">
                  <button
                    type="button"
                    class="link-button"
                    onclick={() => onGo(check.where)}
                  >
                    {whereButtonLabel(check.where)}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              {/if}
            </article>
          {/each}
        </div>
      </div>
    {/if}
  </section>
{/if}

<style>
  .readiness-panel {
    display: grid;
    gap: 0.95rem;
    margin-bottom: 1rem;
    padding: 1.1rem 1.2rem;
    border: 1px solid var(--line);
  }

  .readiness-panel.is-actionneeded {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
  }

  .readiness-panel.is-needsattention {
    border-color: var(--callout-warm-border);
  }

  .readiness-panel.is-ready {
    border-color: var(--growing-border);
  }

  .readiness-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem 1rem;
  }

  .readiness-title-group {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    min-width: 0;
  }

  .readiness-badge {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 1px solid var(--line);
    border-radius: 0.65rem;
    background: var(--surface-subtle);
    color: var(--primary);
  }

  .readiness-badge.is-ready {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .readiness-badge.is-needsattention {
    border-color: var(--callout-icon-border);
    background: var(--callout-icon-bg);
    color: var(--warning);
  }

  .readiness-badge.is-actionneeded {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
    background: color-mix(in srgb, var(--problem) 10%, var(--surface));
    color: var(--problem);
  }

  .readiness-titles {
    display: grid;
    gap: 0.2rem;
    min-width: 0;
  }

  .readiness-titles h2 {
    margin: 0;
  }

  .kicker-with-help {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .readiness-meta {
    margin: 0;
    font-size: 0.88rem;
  }

  .readiness-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem 0.75rem;
  }

  .readiness-checklist {
    display: grid;
    gap: 0.95rem;
    min-width: 0;
  }

  /* A hold or an overdue check stays in view while the rest is folded away. */
  .readiness-urgent {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--callout-warm-border);
    border-radius: var(--radius);
    background: var(--callout-warm);
  }

  .readiness-urgent.is-fail {
    border-color: var(--callout-problem-border);
    background: var(--callout-problem);
  }

  .readiness-urgent p {
    flex: 1 1 15rem;
    margin: 0;
    font-size: 0.92rem;
    overflow-wrap: anywhere;
  }

  .readiness-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .readiness-pill,
  .readiness-check-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    padding: 0.22rem 0.7rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.82rem;
    font-weight: 600;
  }

  .readiness-pill.is-ready,
  .readiness-check-pill.is-pass {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .readiness-pill.is-needsattention,
  .readiness-check-pill.is-warn {
    border-color: var(--callout-warm-border);
    background: var(--callout-icon-bg);
    color: var(--warning);
  }

  .readiness-pill.is-actionneeded,
  .readiness-check-pill.is-fail {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
    background: color-mix(in srgb, var(--problem) 10%, var(--surface));
    color: var(--problem);
  }

  .readiness-composer {
    padding: 1rem;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
  }

  .readiness-composer-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }

  .readiness-composer-head h3 {
    margin: 0;
  }

  .recipient-picks {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }

  .recipient-picks-label {
    font-size: 0.86rem;
  }

  .readiness-preview {
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
  }

  .readiness-preview summary {
    cursor: pointer;
    font-weight: 600;
  }

  .readiness-preview-body {
    margin-top: 0.75rem;
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .readiness-preview-body ul {
    margin: 0.35rem 0 0;
    padding-left: 1.2rem;
  }

  .readiness-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  @media (min-width: 700px) {
    .readiness-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .readiness-check {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-width: 0;
    padding: 0.9rem 1rem;
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    box-shadow: none;
  }

  .readiness-check.is-fail {
    border-color: color-mix(in srgb, var(--problem) 34%, var(--line));
    background: color-mix(in srgb, var(--problem) 5%, var(--surface));
  }

  .readiness-check.is-warn {
    border-color: var(--callout-warm-border);
    background: var(--callout-warm);
  }

  .readiness-check-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.45rem;
  }

  .readiness-check-title {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    min-width: 0;
  }

  .readiness-check-title h3 {
    margin: 0;
    font-size: 1rem;
  }

  .readiness-check-icon {
    display: inline-flex;
    flex: none;
  }

  .readiness-check-icon.is-pass {
    color: var(--success);
  }

  .readiness-check-icon.is-warn {
    color: var(--warning);
  }

  .readiness-check-icon.is-fail {
    color: var(--problem);
  }

  .readiness-check-summary {
    margin: 0;
    font-size: 0.92rem;
    overflow-wrap: anywhere;
  }

  .readiness-check-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    font-size: 0.8rem;
  }

  .readiness-check-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-top: 0.15rem;
  }

  .readiness-items {
    display: grid;
    gap: 0.45rem;
    margin: 0.25rem 0 0;
    padding: 0.6rem 0 0;
    border-top: 1px solid var(--line);
    list-style: none;
  }

  .readiness-item {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
    font-size: 0.86rem;
    overflow-wrap: anywhere;
  }

  .readiness-item-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem 0.5rem;
  }

  .readiness-code {
    padding: 0.08rem 0.4rem;
    border: 1px solid var(--line);
    border-radius: 0.35rem;
    background: var(--surface);
    font-size: 0.78rem;
  }

  .readiness-more {
    margin: 0;
    font-size: 0.82rem;
  }

  @media (max-width: 639.98px) {
    .readiness-panel {
      gap: 0.6rem;
      padding: 0.95rem 0.9rem;
    }

    /* The summary keeps to what needs doing, so the register itself starts on the first screen. */
    .readiness-meta.folded,
    .readiness-urgent-title {
      display: none;
    }

    /* Beside its button where there's room for the words, and above it where there isn't. */
    .readiness-urgent p {
      flex-basis: 6.5rem;
    }

    .readiness-head,
    .readiness-actions {
      gap: 0.5rem;
    }

    .readiness-badge {
      display: none;
    }

    .readiness-actions {
      width: 100%;
      justify-content: space-between;
    }

    .readiness-toggle {
      flex: 1 1 auto;
    }

    .readiness-buttons {
      width: 100%;
    }

    .readiness-buttons button {
      flex: 1 1 auto;
    }
  }
</style>
