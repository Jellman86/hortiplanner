<script lang="ts">
  import BellRing from "@lucide/svelte/icons/bell-ring";
  import Mail from "@lucide/svelte/icons/mail";
  import Save from "@lucide/svelte/icons/save";
  import Send from "@lucide/svelte/icons/send";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { momentLabel } from "../../lib/dates";
  import { helpCopy } from "../../lib/helpCopy";
  import {
    appendRecipient,
    deliveryKindLabel,
    isEmailSettings,
    parseEmailList,
    type EmailSettings,
  } from "../../lib/inspection";
  import { attempt } from "../../lib/types";
  import HelpTip from "../HelpTip.svelte";

  let { onBack }: { onBack: () => void } = $props();

  let settings = $state<EmailSettings | null>(null);
  let smtpHost = $state("");
  let smtpPort = $state("587");
  let smtpSecurity = $state("StartTls");
  let smtpUsername = $state("");
  let smtpPassword = $state("");
  let fromAddress = $state("");
  let fromName = $state("");
  let digestEnabled = $state(false);
  let digestFrequency = $state("Weekly");
  let digestRecipients = $state("");
  let testRecipient = $state("");

  let loading = $state(false);
  let saving = $state(false);
  let testing = $state(false);
  let sendingDigest = $state(false);
  let problem = $state("");
  let saved = $state("");

  const setProblem = (message: string) => (problem = message);

  function applySettings(data: EmailSettings) {
    settings = data;
    smtpHost = data.smtpHost ?? "";
    smtpPort = String(data.smtpPort ?? 587);
    smtpSecurity = data.smtpSecurity || "StartTls";
    smtpUsername = data.smtpUsername ?? "";
    fromAddress = data.fromAddress ?? "";
    fromName = data.fromName ?? "";
    digestEnabled = data.digestEnabled;
    digestFrequency = data.digestFrequency || "Weekly";
    digestRecipients = data.digestRecipients ?? "";

    if (!testRecipient.trim() && data.fromAddress) {
      testRecipient = data.fromAddress;
    }
  }

  async function load() {
    loading = true;
    try {
      const { data, response } = await api.GET("/api/settings/email");
      if (!response.ok || !isEmailSettings(data)) {
        problem = "Email settings could not be loaded right now.";
        return;
      }

      applySettings(data);
    } finally {
      loading = false;
    }
  }

  onMount(() => void attempt(load, setProblem));

  async function save(clearPassword = false, successText?: string) {
    problem = "";
    saved = "";

    const parsedPort = smtpPort.trim() === "" ? null : Number(smtpPort.trim());
    if (
      parsedPort !== null &&
      (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535)
    ) {
      problem = "The SMTP port must be a whole number between 1 and 65535.";
      return;
    }

    const { invalid } = parseEmailList(digestRecipients);
    if (invalid.length > 0) {
      problem = `These digest email addresses do not look right: ${invalid.join(", ")}.`;
      return;
    }

    await attempt(async () => {
      saving = true;
      try {
        const { error, response } = await api.PUT("/api/settings/email", {
          body: {
            smtpHost: smtpHost.trim() || null,
            smtpPort: parsedPort,
            smtpSecurity,
            smtpUsername: smtpUsername.trim() || null,
            smtpPassword: clearPassword ? null : smtpPassword || null,
            clearPassword,
            fromAddress: fromAddress.trim() || null,
            fromName: fromName.trim() || null,
            digestEnabled,
            digestFrequency,
            digestRecipients: digestRecipients.trim() || null,
          },
        });

        if (!response.ok) {
          problem =
            (error as { problem?: string } | undefined)?.problem ??
            "Those email settings could not be saved.";
          return;
        }

        smtpPassword = "";
        saved =
          successText ??
          (clearPassword
            ? "The saved SMTP password has been cleared."
            : "Your email and alert settings have been saved.");
        await load();
      } finally {
        saving = false;
      }
    }, setProblem);
  }

  function handleSmtpSubmit(event: SubmitEvent) {
    event.preventDefault();
    void save(false, "Your outgoing mail settings have been saved.");
  }

  function handleTestSubmit(event: SubmitEvent) {
    event.preventDefault();
    problem = "";
    saved = "";

    const trimmed = testRecipient.trim();
    if (!trimmed) {
      problem = "Enter an email address to send the test message to.";
      return;
    }

    void attempt(async () => {
      testing = true;
      try {
        const { data, error, response } = await api.POST(
          "/api/settings/email/test",
          {
            body: { to: trimmed },
          },
        );

        if (!response.ok || !data) {
          problem =
            (error as { problem?: string } | undefined)?.problem ??
            "Could not send the test email.";
          await load();
          return;
        }

        saved = `Test email sent to ${data.recipients.join(", ")} (${momentLabel(data.sentAt)}).`;
        await load();
      } finally {
        testing = false;
      }
    }, setProblem);
  }

  function sendDigestNow() {
    problem = "";
    saved = "";

    const { valid, invalid } = parseEmailList(digestRecipients);
    if (invalid.length > 0) {
      problem = `These digest email addresses do not look right: ${invalid.join(", ")}.`;
      return;
    }

    void attempt(async () => {
      sendingDigest = true;
      try {
        const { data, error, response } = await api.POST(
          "/api/email/send-digest",
          {
            body: valid.length > 0 ? { recipients: valid } : {},
          },
        );

        if (!response.ok || !data) {
          problem =
            (error as { problem?: string } | undefined)?.problem ??
            "Could not send the alert digest.";
          await load();
          return;
        }

        saved = `Alert digest sent to ${data.recipients.join(", ")} (${momentLabel(data.sentAt)}).`;
        await load();
      } finally {
        sendingDigest = false;
      }
    }, setProblem);
  }
</script>

<main>
  <h1>Email & alerts</h1>
  <p class="muted">
    Connect an outgoing mail server so Hortiplanner can email APHA inspection
    checklists to colleagues and send weekly or daily alert digests.
  </p>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if saved}<p class="card done" role="status">{saved}</p>{/if}

  {#if settings?.disabledByEnvironment}
    <div class="card notice" role="status">
      <p>
        Sending email is turned off on this server by environment configuration
        (<code>Email:Disabled=true</code>), so outgoing messages are blocked
        until it is turned back on.
      </p>
    </div>
  {:else if settings?.usingEnvironmentFallback}
    <div class="card notice" role="status">
      <p>
        Outgoing mail is currently using the server's environment settings.
        Saving settings below will store your nursery's own SMTP details
        instead.
      </p>
    </div>
  {/if}

  <div class="split even">
    <form class="form-card stack" onsubmit={handleSmtpSubmit}>
      <div class="email-heading-row">
        <h2 class="form-heading">Outgoing mail (SMTP)</h2>
        <HelpTip topic="SMTP mail server" text={helpCopy.email.smtpServer} />
      </div>

      <label>
        SMTP host
        <input
          bind:value={smtpHost}
          maxlength="255"
          placeholder="smtp.example.com"
          autocomplete="off"
        />
      </label>

      <div class="field-grid connection">
        <label>
          Port
          <input
            type="number"
            min="1"
            max="65535"
            bind:value={smtpPort}
            inputmode="numeric"
          />
        </label>
        <div class="field-with-help">
          <div class="label-with-help">
            <label for="email-smtp-security">Security</label>
            <HelpTip topic="SMTP security" text={helpCopy.email.smtpSecurity} />
          </div>
          <select id="email-smtp-security" bind:value={smtpSecurity}>
            <option value="StartTls">StartTLS (port 587)</option>
            <option value="SslOnConnect">SSL on connect (port 465)</option>
            <option value="None">Unencrypted (local relay only)</option>
          </select>
        </div>
      </div>

      <label>
        Username (optional)
        <input
          bind:value={smtpUsername}
          maxlength="255"
          placeholder="nursery@example.com"
          autocomplete="username"
        />
      </label>

      <label>
        Password
        <input
          type="password"
          bind:value={smtpPassword}
          autocomplete="new-password"
          placeholder={settings?.hasPassword
            ? "Leave blank to keep it."
            : "Enter SMTP password"}
        />
      </label>

      <div class="email-password-row">
        <span class={settings?.hasPassword ? "backup-ok" : "muted"}>
          {settings?.hasPassword ? "Password saved." : "No password saved yet."}
        </span>
        {#if settings?.hasPassword}
          <button
            type="button"
            class="link-button danger-link"
            disabled={saving}
            onclick={() => void save(true)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Clear saved password
          </button>
        {/if}
      </div>

      <div class="field-grid">
        <label>
          From address
          <input
            type="email"
            bind:value={fromAddress}
            maxlength="255"
            placeholder="nursery@example.com"
          />
        </label>
        <label>
          From name (optional)
          <input
            bind:value={fromName}
            maxlength="120"
            placeholder="Croft View Nursery"
          />
        </label>
      </div>

      <button type="submit" disabled={saving || loading}>
        <Save size={16} aria-hidden="true" />
        {saving ? "Saving..." : "Save email settings"}
      </button>
    </form>

    <section class="stack">
      <form class="form-card stack" onsubmit={handleTestSubmit}>
        <div class="email-heading-row">
          <h2 class="form-heading">Send a test email</h2>
          <Mail size={18} aria-hidden="true" />
        </div>
        <p class="muted">
          Send a quick test message to make sure your mail server settings work
          as expected.
        </p>
        <label>
          Test recipient
          <input
            type="email"
            bind:value={testRecipient}
            placeholder="owner@example.com"
            autocomplete="email"
          />
        </label>
        {#if settings && settings.knownRecipients.length > 0}
          <div class="recipient-picks">
            {#each settings.knownRecipients as person (person.userId)}
              <button
                type="button"
                class="link-button"
                onclick={() => (testRecipient = person.email)}
              >
                {person.name}
              </button>
            {/each}
          </div>
        {/if}
        <button
          type="submit"
          class="secondary"
          disabled={testing || settings?.disabledByEnvironment}
        >
          <Send size={16} aria-hidden="true" />
          {testing ? "Sending test..." : "Send test email"}
        </button>
      </form>

      <div class="form-card stack">
        <div class="email-heading-row">
          <h2 class="form-heading">Scheduled alert & inspection digests</h2>
          <HelpTip
            topic="Scheduled alert digests"
            text={helpCopy.email.digestSchedule}
          />
        </div>

        <label class="tick">
          <input type="checkbox" bind:checked={digestEnabled} />
          Email automatic alerts and inspection summaries
        </label>

        <div class="stack tight">
          <span class="field-caption">How often</span>
          <div class="segmented two" role="group" aria-label="Digest frequency">
            <button
              type="button"
              aria-pressed={digestFrequency === "Weekly"}
              onclick={() => (digestFrequency = "Weekly")}
            >
              Weekly
            </button>
            <button
              type="button"
              aria-pressed={digestFrequency === "Daily"}
              onclick={() => (digestFrequency = "Daily")}
            >
              Daily
            </button>
          </div>
        </div>

        <label>
          Digest recipients
          <input
            bind:value={digestRecipients}
            placeholder="owner@example.com, steve@example.com"
          />
        </label>

        {#if settings && settings.knownRecipients.length > 0}
          <div class="recipient-picks">
            {#each settings.knownRecipients as person (person.userId)}
              <button
                type="button"
                class="link-button"
                onclick={() =>
                  (digestRecipients = appendRecipient(
                    digestRecipients,
                    person.email,
                  ))}
              >
                Add {person.name}
              </button>
            {/each}
          </div>
        {/if}

        {#if settings?.lastDigestSentAt}
          <p class="muted">
            Last digest sent {momentLabel(settings.lastDigestSentAt)}.
          </p>
        {/if}

        <div class="form-actions">
          <button
            type="button"
            disabled={saving || loading}
            onclick={() =>
              void save(
                false,
                "Your scheduled digest settings have been saved.",
              )}
          >
            <Save size={16} aria-hidden="true" />
            Save digest settings
          </button>
          <button
            type="button"
            class="secondary"
            disabled={sendingDigest || settings?.disabledByEnvironment}
            onclick={sendDigestNow}
          >
            <BellRing size={16} aria-hidden="true" />
            {sendingDigest ? "Sending digest..." : "Send digest now"}
          </button>
        </div>
      </div>
    </section>
  </div>

  <section class="card stack" aria-labelledby="recent-emails-heading">
    <h2 class="form-heading" id="recent-emails-heading">Recent emails sent</h2>
    {#if !settings || settings.recentDeliveries.length === 0}
      <p class="note-empty muted">
        No emails have been sent from Hortiplanner yet.
      </p>
    {:else}
      <ul class="delivery-list">
        {#each settings.recentDeliveries as item (item.id)}
          <li class="delivery-row">
            <div class="delivery-top">
              <strong>{deliveryKindLabel(item.kind)}</strong>
              <span
                class="delivery-pill {item.status === 'Sent'
                  ? 'is-sent'
                  : 'is-failed'}"
              >
                {item.status === "Sent" ? "Sent" : "Failed"}
              </span>
            </div>
            <p class="delivery-subject">{item.subject}</p>
            <p class="muted delivery-meta">
              To {item.recipients} · {momentLabel(item.sentAt)}
            </p>
            {#if item.errorSummary}
              <p class="problem delivery-error">{item.errorSummary}</p>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <button type="button" class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  .connection {
    grid-template-columns: minmax(5rem, 1fr) minmax(0, 2fr);
    align-items: end;
  }

  .label-with-help {
    display: flex;
    gap: 0.35rem;
    align-items: center;
    margin-bottom: 0.25rem;
  }

  .field-with-help {
    min-width: 0;
  }

  @media (max-width: 370px) {
    .connection {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .email-heading-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }

  .email-heading-row h2 {
    margin: 0;
  }

  .field-caption {
    font-weight: 600;
  }

  .email-password-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .recipient-picks {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .delivery-list {
    display: grid;
    gap: 0.65rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .delivery-row {
    display: grid;
    gap: 0.25rem;
    min-width: 0;
    padding: 0.75rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    overflow-wrap: anywhere;
  }

  .delivery-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
  }

  .delivery-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
  }

  .delivery-pill.is-sent {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .delivery-pill.is-failed {
    border-color: color-mix(in srgb, var(--problem) 36%, var(--line));
    background: color-mix(in srgb, var(--problem) 10%, var(--surface));
    color: var(--problem);
  }

  .delivery-subject {
    font-weight: 600;
  }

  .delivery-meta,
  .delivery-error {
    font-size: 0.88rem;
  }
</style>
