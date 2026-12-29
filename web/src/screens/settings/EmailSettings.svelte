<script lang="ts">
  import { isOn } from "../../lib/features.svelte";
  import BellRing from "@lucide/svelte/icons/bell-ring";
  import Mail from "@lucide/svelte/icons/mail";
  import Save from "@lucide/svelte/icons/save";
  import FormFooter from "../FormFooter.svelte";
  import PageHeader from "../PageHeader.svelte";
  import Send from "@lucide/svelte/icons/send";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    readCredentialChallenge,
    type CredentialChallenge,
  } from "../../lib/credentialCheck";
  import { momentLabel } from "../../lib/dates";
  import { helpCopy } from "../../lib/helpCopy";
  import {
    appendRecipient,
    deliveryKindLabel,
    isEmailSettings,
    parseEmailList,
    type EmailSettings,
  } from "../../lib/inspection";
  import { LoadFailure } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt } from "../../lib/types";
  import HelpTip from "../HelpTip.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import ConfirmSignIn from "./ConfirmSignIn.svelte";
  import { i18n } from "../../lib/i18n";

  let { onBack }: { onBack: () => void } = $props();

  const loader = createLoader(
    i18n.m.settings.emailSettings.theEmailSettingsCouldntBeLoaded,
  );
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

  let saving = $state(false);
  let testing = $state(false);
  let sendingDigest = $state(false);
  let smtpProblem = $state("");
  let smtpSaved = $state("");
  let testProblem = $state("");
  let testSaved = $state("");
  let digestProblem = $state("");
  let digestSaved = $state("");
  let pendingSave = $state<{
    section: "smtp" | "digest";
    challenge: CredentialChallenge;
    retry: () => Promise<void>;
  } | null>(null);

  const smtpNeedsPasswordAgain = $derived.by(() => {
    if (!settings?.hasPassword) return false;
    const hostChanged =
      smtpHost.trim().toLowerCase() !==
      (settings.smtpHost ?? "").trim().toLowerCase();
    const usernameChanged =
      smtpUsername.trim() !== (settings.smtpUsername ?? "").trim();
    const droppedEncryption =
      (settings.smtpSecurity || "StartTls") !== "None" &&
      smtpSecurity === "None";
    return (
      Boolean(smtpHost.trim()) &&
      (hostChanged || usernameChanged || droppedEncryption)
    );
  });

  const smtpDirty = $derived.by(() => {
    if (!settings) return false;
    return (
      smtpHost.trim() !== (settings.smtpHost ?? "").trim() ||
      String(smtpPort ?? "").trim() !== String(settings.smtpPort ?? 587) ||
      smtpSecurity !== (settings.smtpSecurity || "StartTls") ||
      smtpUsername.trim() !== (settings.smtpUsername ?? "").trim() ||
      smtpPassword !== "" ||
      fromAddress.trim() !== (settings.fromAddress ?? "").trim() ||
      fromName.trim() !== (settings.fromName ?? "").trim()
    );
  });

  function applySmtpFields(data: EmailSettings) {
    smtpHost = data.smtpHost ?? "";
    smtpPort = String(data.smtpPort ?? 587);
    smtpSecurity = data.smtpSecurity || "StartTls";
    smtpUsername = data.smtpUsername ?? "";
    fromAddress = data.fromAddress ?? "";
    fromName = data.fromName ?? "";

    if (!testRecipient.trim() && data.fromAddress) {
      testRecipient = data.fromAddress;
    }
  }

  function applyDigestFields(data: EmailSettings) {
    digestEnabled = data.digestEnabled;
    digestFrequency =
      data.digestFrequency || i18n.m.settings.emailSettings.weekly;
    digestRecipients = data.digestRecipients ?? "";
  }

  function applySettings(data: EmailSettings) {
    settings = data;
    applySmtpFields(data);
    applyDigestFields(data);
  }

  /** Refreshes recent deliveries and timestamps without overwriting unsaved form fields. */
  async function refreshDeliveries() {
    try {
      const { data, response } = await api.GET("/api/settings/email");
      if (response.ok && isEmailSettings(data) && settings) {
        settings = {
          ...settings,
          recentDeliveries: data.recentDeliveries,
          lastDigestSentAt: data.lastDigestSentAt,
        };
      }
    } catch {
      // Keep the current page state if delivery history refresh fails.
    }
  }

  /** Reloads settings after saving one card without clobbering unsaved fields on the other card. */
  async function reloadSection(section: "smtp" | "digest") {
    await loader.run(async () => {
      const { data, response } = await api.GET("/api/settings/email");
      if (!response.ok || !isEmailSettings(data)) {
        throw new LoadFailure(
          i18n.m.settings.emailSettings.theEmailSettingsCouldntBeLoaded,
          response.status,
        );
      }

      settings = data;
      if (section === "smtp") {
        applySmtpFields(data);
      } else {
        applyDigestFields(data);
      }
    });
  }

  async function load(reset = false) {
    await loader.run(
      async () => {
        const { data, response } = await api.GET("/api/settings/email");
        if (!response.ok || !isEmailSettings(data)) {
          throw new LoadFailure(
            i18n.m.settings.emailSettings.theEmailSettingsCouldntBeLoaded,
            response.status,
          );
        }

        applySettings(data);
      },
      { reset },
    );
  }

  onMount(() => void load());

  async function save(
    clearPassword = false,
    section: "smtp" | "digest" = "smtp",
    successText?: string,
  ) {
    if (section === "smtp") {
      smtpProblem = "";
      smtpSaved = "";
    } else {
      digestProblem = "";
      digestSaved = "";
    }

    const setSectionProblem = (message: string) => {
      if (section === "smtp") smtpProblem = message;
      else digestProblem = message;
    };

    let body: {
      smtpHost: string | null;
      smtpPort: number | null;
      smtpSecurity: string;
      smtpUsername: string | null;
      smtpPassword: string | null;
      clearPassword: boolean;
      fromAddress: string | null;
      fromName: string | null;
      digestEnabled: boolean;
      digestFrequency: string;
      digestRecipients: string | null;
    };

    if (section === "smtp") {
      const rawPort = String(smtpPort ?? "").trim();
      const parsedPort = rawPort === "" ? null : Number(rawPort);
      if (
        parsedPort !== null &&
        (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535)
      ) {
        smtpProblem = i18n.m.settings.emailSettings.theSmtpPortMustBeA;
        return;
      }

      body = {
        smtpHost: smtpHost.trim() || null,
        smtpPort: parsedPort,
        smtpSecurity,
        smtpUsername: smtpUsername.trim() || null,
        smtpPassword: clearPassword ? null : smtpPassword || null,
        clearPassword,
        fromAddress: fromAddress.trim() || null,
        fromName: fromName.trim() || null,
        digestEnabled: settings?.digestEnabled ?? false,
        digestFrequency:
          settings?.digestFrequency || i18n.m.settings.emailSettings.weekly,
        digestRecipients: settings?.digestRecipients ?? null,
      };
    } else {
      const { invalid } = parseEmailList(digestRecipients);
      if (invalid.length > 0) {
        digestProblem = i18n.t(
          i18n.m.settings.emailSettings.theseDigestEmailAddressesDoNot,
          { invalid: invalid.join(", ") },
        );
        return;
      }

      const envFallback = Boolean(settings?.usingEnvironmentFallback);
      const savedHost = envFallback ? null : (settings?.smtpHost ?? null);
      body = {
        smtpHost: savedHost,
        smtpPort: savedHost ? Number(settings?.smtpPort ?? 587) : null,
        smtpSecurity: envFallback
          ? "StartTls"
          : settings?.smtpSecurity || "StartTls",
        smtpUsername: envFallback ? null : (settings?.smtpUsername ?? null),
        smtpPassword: null,
        clearPassword: false,
        fromAddress: envFallback ? null : (settings?.fromAddress ?? null),
        fromName: envFallback ? null : (settings?.fromName ?? null),
        digestEnabled,
        digestFrequency,
        digestRecipients: digestRecipients.trim() || null,
      };
    }

    await attempt(async () => {
      saving = true;
      try {
        const { error, response } = await api.PUT("/api/settings/email", {
          body,
        });

        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          pendingSave = {
            section,
            challenge,
            retry: async () => {
              pendingSave = null;
              await save(clearPassword, section, successText);
            },
          };
          return;
        }

        if (!response.ok) {
          pendingSave = null;
          setSectionProblem(
            (error as { problem?: string } | undefined)?.problem ??
              i18n.m.settings.emailSettings.thoseEmailSettingsCouldNotBe,
          );
          return;
        }

        pendingSave = null;
        const doneText =
          successText ??
          (clearPassword
            ? i18n.m.settings.emailSettings.theSavedSmtpPasswordHasBeen
            : i18n.m.settings.emailSettings.yourEmailAndAlertSettingsHave);
        if (section === "smtp") {
          smtpPassword = "";
          smtpSaved = doneText;
        } else {
          digestSaved = doneText;
        }
        await reloadSection(section);
      } finally {
        saving = false;
      }
    }, setSectionProblem);
  }

  function handleSmtpSubmit(event: SubmitEvent) {
    event.preventDefault();
    void save(
      false,
      "smtp",
      i18n.m.settings.emailSettings.yourOutgoingMailSettingsHaveBeen,
    );
  }

  function handleTestSubmit(event: SubmitEvent) {
    event.preventDefault();
    testProblem = "";
    testSaved = "";

    if (smtpDirty) {
      testProblem =
        i18n.m.settings.emailSettings.saveYourEmailSettingsFirstThen;
      return;
    }

    const trimmed = testRecipient.trim();
    if (!trimmed) {
      testProblem = i18n.m.settings.emailSettings.enterAnEmailAddressToSend;
      return;
    }

    void attempt(
      async () => {
        testing = true;
        try {
          const { data, error, response } = await api.POST(
            "/api/settings/email/test",
            {
              body: { to: trimmed },
            },
          );

          if (!response.ok || !data) {
            testProblem =
              (error as { problem?: string } | undefined)?.problem ??
              i18n.m.settings.emailSettings.couldNotSendTheTestEmail;
            await refreshDeliveries();
            return;
          }

          testSaved = i18n.t(i18n.m.settings.emailSettings.testEmailSentTo, {
            recipients: data.recipients.join(", "),
            sentAt: momentLabel(data.sentAt),
          });
          await refreshDeliveries();
        } finally {
          testing = false;
        }
      },
      (message) => (testProblem = message),
    );
  }

  function sendDigestNow() {
    digestProblem = "";
    digestSaved = "";

    const { valid, invalid } = parseEmailList(digestRecipients);
    if (invalid.length > 0) {
      digestProblem = i18n.t(
        i18n.m.settings.emailSettings.theseDigestEmailAddressesDoNot,
        { invalid: invalid.join(", ") },
      );
      return;
    }

    void attempt(
      async () => {
        sendingDigest = true;
        try {
          const { data, error, response } = await api.POST(
            "/api/email/send-digest",
            {
              body: valid.length > 0 ? { recipients: valid } : {},
            },
          );

          if (!response.ok || !data) {
            digestProblem =
              (error as { problem?: string } | undefined)?.problem ??
              i18n.m.settings.emailSettings.couldNotSendTheAlertDigest;
            await refreshDeliveries();
            return;
          }

          digestSaved = i18n.t(
            i18n.m.settings.emailSettings.alertDigestSentTo,
            {
              recipients: data.recipients.join(", "),
              sentAt: momentLabel(data.sentAt),
            },
          );
          await refreshDeliveries();
        } finally {
          sendingDigest = false;
        }
      },
      (message) => (digestProblem = message),
    );
  }
</script>

<main>
  <PageHeader title={i18n.m.settings.emailSettings.emailAlerts} />
  <p class="muted">
    {isOn("Passports")
      ? i18n.m.settings.emailSettings.connectAnOutgoingMailServerSo
      : i18n.m.settings.emailSettings.connectAMailServerForAlerts}
  </p>

  {#if loader.loading}
    <Loading text={i18n.m.settings.emailSettings.loadingEmailSettings} />
  {:else if loader.failed || !settings}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if settings?.disabledByEnvironment}
      <div class="card notice" role="status">
        <p>
          {#each i18n.parts( i18n.m.settings.emailSettings.sendingEmailIsTurnedOffOn, { emailDisabledTrue: i18n.m.settings.emailSettings.emailDisabledTrue } ) as part, index (index)}{#if part.key === "emailDisabledTrue"}<code>
                {part.text}
              </code>{:else}{part.text}{/if}{/each}
        </p>
      </div>
    {:else if settings?.usingEnvironmentFallback}
      <div class="card notice" role="status">
        <p>
          {i18n.m.settings.emailSettings.outgoingMailIsCurrentlyUsingThe}
        </p>
      </div>
    {/if}

    <div class="split even">
      <div class="form-card stack">
        <form class="stack" onsubmit={handleSmtpSubmit}>
          <div class="email-heading-row">
            <h2 class="form-heading">
              {i18n.m.settings.emailSettings.outgoingMailSmtp}
            </h2>
            <HelpTip
              topic={i18n.m.settings.emailSettings.smtpMailServer}
              text={helpCopy.email.smtpServer}
            />
          </div>

          <label>
            {i18n.m.settings.emailSettings.smtpHost}
            <input
              bind:value={smtpHost}
              maxlength="255"
              placeholder={i18n.m.settings.emailSettings.smtpExampleCom}
              autocomplete="off"
            />
          </label>

          <div class="field-grid connection">
            <label>
              {i18n.m.settings.emailSettings.port}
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
                <label for="email-smtp-security">
                  {i18n.m.settings.emailSettings.security}
                </label>
                <HelpTip
                  topic={i18n.m.settings.emailSettings.smtpSecurity}
                  text={helpCopy.email.smtpSecurity}
                />
              </div>
              <select id="email-smtp-security" bind:value={smtpSecurity}>
                <option value="StartTls">
                  {i18n.m.settings.emailSettings.starttlsPort587}
                </option>
                <option value="SslOnConnect">
                  {i18n.m.settings.emailSettings.sslOnConnectPort465}
                </option>
                <option value="None">
                  {i18n.m.settings.emailSettings.unencryptedLocalRelayOnly}
                </option>
              </select>
            </div>
          </div>

          <label>
            {i18n.m.settings.emailSettings.usernameOptional}
            <input
              bind:value={smtpUsername}
              maxlength="255"
              placeholder={i18n.m.settings.emailSettings.nurseryExampleCom}
              autocomplete="username"
            />
          </label>

          <label>
            {i18n.m.settings.emailSettings.password}
            <input
              type="password"
              bind:value={smtpPassword}
              autocomplete="new-password"
              placeholder={smtpNeedsPasswordAgain
                ? i18n.m.settings.emailSettings.enterThePasswordAgainOrClear
                : settings?.hasPassword
                  ? i18n.m.settings.emailSettings.leaveBlankToKeepIt
                  : i18n.m.settings.emailSettings.enterSmtpPassword}
            />
          </label>

          <div class="email-password-row">
            <span class={settings?.hasPassword ? "backup-ok" : "muted"}>
              {settings?.hasPassword
                ? i18n.m.settings.emailSettings.passwordSaved
                : i18n.m.settings.emailSettings.noPasswordSavedYet}
            </span>
            {#if settings?.hasPassword}
              <button
                type="button"
                class="link-button danger-link"
                disabled={saving}
                onclick={() => void save(true)}
              >
                <Trash2 size={16} aria-hidden="true" />
                {i18n.m.settings.emailSettings.clearSavedPassword}
              </button>
            {/if}
          </div>

          <div class="field-grid">
            <label>
              {i18n.m.settings.emailSettings.fromAddress}
              <input
                type="email"
                bind:value={fromAddress}
                maxlength="255"
                placeholder={i18n.m.settings.emailSettings.nurseryExampleCom}
              />
            </label>
            <label>
              {i18n.m.settings.emailSettings.fromNameOptional}
              <input
                bind:value={fromName}
                maxlength="120"
                placeholder={i18n.m.settings.emailSettings.yourNurseryName}
              />
            </label>
          </div>

          <FormFooter
            primaryType="submit"
            primaryLabel={saving
              ? i18n.m.settings.emailSettings.saving
              : i18n.m.settings.emailSettings.saveEmailSettings}
            primaryDisabled={saving}
            problem={smtpProblem}
          />
          {#if smtpSaved}<p class="card done" role="status">{smtpSaved}</p>{/if}
        </form>
        {#if pendingSave?.section === "smtp"}
          <ConfirmSignIn
            challenge={pendingSave.challenge}
            onConfirmed={pendingSave.retry}
            onCancel={() => (pendingSave = null)}
          />
        {/if}
      </div>

      <section class="stack">
        <form class="form-card stack" onsubmit={handleTestSubmit}>
          <div class="email-heading-row">
            <h2 class="form-heading">
              {i18n.m.settings.emailSettings.sendATestEmail}
            </h2>
            <Mail size={18} aria-hidden="true" />
          </div>
          <p class="muted">
            {i18n.m.settings.emailSettings.sendAQuickTestMessageTo}
          </p>
          <label>
            {i18n.m.settings.emailSettings.testRecipient}
            <input
              type="email"
              bind:value={testRecipient}
              placeholder={i18n.m.settings.emailSettings.ownerExampleCom}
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
            disabled={testing || settings?.disabledByEnvironment || smtpDirty}
          >
            <Send size={16} aria-hidden="true" />
            {testing
              ? i18n.m.settings.emailSettings.sendingTest
              : i18n.m.settings.emailSettings.sendTestEmail}
          </button>
          {#if settings?.disabledByEnvironment}
            <p class="muted">
              {i18n.m.settings.emailSettings.sendingEmailIsTurnedOffOn2}
            </p>
          {:else if smtpDirty}
            <p class="muted">
              {i18n.m.settings.emailSettings.saveYourEmailSettingsFirstThen}
            </p>
          {/if}
          {#if testProblem}<p class="problem" role="alert">
              {testProblem}
            </p>{/if}
          {#if testSaved}<p class="card done" role="status">{testSaved}</p>{/if}
        </form>

        <div class="form-card stack">
          <div class="email-heading-row">
            <h2 class="form-heading">
              {i18n.m.settings.emailSettings.scheduledAlertInspectionDigests}
            </h2>
            <HelpTip
              topic={i18n.m.settings.emailSettings.scheduledAlertDigests}
              text={helpCopy.email.digestSchedule}
            />
          </div>

          <label class="tick">
            <input type="checkbox" bind:checked={digestEnabled} />
            {i18n.m.settings.emailSettings
              .emailAutomaticAlertsAndInspectionSummaries}
          </label>

          <div class="stack tight">
            <span class="field-caption">
              {i18n.m.settings.emailSettings.howOften}
            </span>
            <div
              class="segmented two"
              role="group"
              aria-label={i18n.m.settings.emailSettings.digestFrequency}
            >
              <button
                type="button"
                aria-pressed={digestFrequency === "Weekly"}
                onclick={() => (digestFrequency = "Weekly")}
              >
                {i18n.m.settings.emailSettings.weekly}
              </button>
              <button
                type="button"
                aria-pressed={digestFrequency === "Daily"}
                onclick={() => (digestFrequency = "Daily")}
              >
                {i18n.m.settings.emailSettings.daily}
              </button>
            </div>
          </div>

          <label>
            {i18n.m.settings.emailSettings.digestRecipients}
            <input
              bind:value={digestRecipients}
              placeholder={i18n.m.settings.emailSettings
                .ownerExampleComColleagueExampleCom}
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
                  {i18n.t(i18n.m.settings.emailSettings.add, {
                    name: person.name,
                  })}
                </button>
              {/each}
            </div>
          {/if}

          {#if settings?.lastDigestSentAt}
            <p class="muted">
              {i18n.t(i18n.m.settings.emailSettings.lastDigestSent, {
                lastDigestSentAt: momentLabel(settings.lastDigestSentAt),
              })}
            </p>
          {/if}

          <div class="form-actions">
            <button
              type="button"
              disabled={saving}
              onclick={() =>
                void save(
                  false,
                  "digest",
                  i18n.m.settings.emailSettings
                    .yourScheduledDigestSettingsHaveBeen,
                )}
            >
              <Save size={16} aria-hidden="true" />
              {i18n.m.settings.emailSettings.saveDigestSettings}
            </button>
            <button
              type="button"
              class="secondary"
              disabled={sendingDigest || settings?.disabledByEnvironment}
              onclick={sendDigestNow}
            >
              <BellRing size={16} aria-hidden="true" />
              {sendingDigest
                ? i18n.m.settings.emailSettings.sendingDigest
                : i18n.m.settings.emailSettings.sendDigestNow}
            </button>
          </div>
          {#if settings?.disabledByEnvironment}
            <p class="muted">
              {i18n.m.settings.emailSettings.sendingEmailIsTurnedOffOn2}
            </p>
          {/if}
          {#if pendingSave?.section === "digest"}
            <ConfirmSignIn
              challenge={pendingSave.challenge}
              onConfirmed={pendingSave.retry}
              onCancel={() => (pendingSave = null)}
            />
          {/if}
          {#if digestProblem}<p class="problem" role="alert">
              {digestProblem}
            </p>{/if}
          {#if digestSaved}<p class="card done" role="status">
              {digestSaved}
            </p>{/if}
        </div>
      </section>
    </div>

    <section class="card stack" aria-labelledby="recent-emails-heading">
      <h2 class="form-heading" id="recent-emails-heading">
        {i18n.m.settings.emailSettings.recentEmailsSent}
      </h2>
      {#if !settings || settings.recentDeliveries.length === 0}
        <p class="note-empty muted">
          {i18n.m.settings.emailSettings.noEmailsHaveBeenSentFrom}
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
                  {item.status === "Sent"
                    ? i18n.m.settings.emailSettings.sent
                    : i18n.m.settings.emailSettings.failed}
                </span>
              </div>
              <p class="delivery-subject">{item.subject}</p>
              <p class="muted delivery-meta">
                {i18n.t(i18n.m.settings.emailSettings.to, {
                  recipients: item.recipients,
                })} · {momentLabel(item.sentAt)}
              </p>
              {#if item.errorSummary}
                <p class="problem delivery-error">{item.errorSummary}</p>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}

  <button type="button" class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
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

  @container page (max-width: 17em) {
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
