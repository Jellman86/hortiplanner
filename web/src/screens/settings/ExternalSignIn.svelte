<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    readCredentialChallenge,
    type CredentialChallenge,
  } from "../../lib/credentialCheck";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import FormFooter from "../FormFooter.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import ConfirmSignIn from "./ConfirmSignIn.svelte";
  import CopyButton from "./CopyButton.svelte";
  import { i18n } from "../../lib/i18n";

  // Single sign-on through the nursery's OpenID Connect provider, such as Authentik.
  const problems: Record<string, string> = {
    get incomplete() {
      return i18n.m.settings.externalSignIn.enterAnHttpsAddressAClient;
    },
    get unreachable() {
      return i18n.m.settings.externalSignIn
        .hortiplannerCouldntReachThatProviderCheck;
    },
    get "wrong-issuer"() {
      return i18n.m.settings.externalSignIn.thatAddressAnsweredButAsA;
    },
    get "last-way-in"() {
      return i18n.m.settings.externalSignIn.giveAnOwnerAPasswordOr;
    },
  };

  const loader = createLoader(
    i18n.m.settings.externalSignIn.staffLoginSettingsCouldntBeLoaded,
  );
  let settings = $state<Schemas["ExternalSignInSettings"] | null>(null);
  let enabled = $state(false);
  let authority = $state("");
  let clientId = $state("");
  let clientSecret = $state("");
  let displayName = $state("");
  let ownerGroup = $state("");
  let problem = $state("");
  let saved = $state("");
  let busy = $state(false);
  let saveChallenge = $state<CredentialChallenge | null>(null);

  const authorityChanged = $derived(
    authority.trim().replace(/\/$/, "") !==
      (settings?.authority ?? "").replace(/\/$/, ""),
  );

  const setProblem = (message: string) => (problem = message);

  async function load(reset = false) {
    await loader.run(
      async () => {
        const data = expectLoaded(
          await api.GET("/api/external-sign-in"),
          i18n.m.settings.externalSignIn.staffLoginSettingsCouldntBeLoaded,
        );
        settings = data;
        enabled = data.enabled;
        authority = data.authority ?? "";
        clientId = data.clientId ?? "";
        displayName = data.displayName;
        ownerGroup = data.ownerGroup ?? "";
        clientSecret = "";
      },
      { reset },
    );
  }

  onMount(() => void load());

  const changingProvider = () =>
    settings?.enabled &&
    (!enabled ||
      authority.trim().replace(/\/$/, "") !==
        settings.authority?.replace(/\/$/, ""));

  const submitSave = () =>
    attempt(async () => {
      busy = true;
      saved = "";
      problem = "";

      try {
        const { error, response } = await api.PUT("/api/external-sign-in", {
          body: {
            enabled,
            authority: optional(authority),
            clientId: optional(clientId),
            clientSecret: optional(clientSecret),
            displayName: optional(displayName),
            ownerGroup: optional(ownerGroup),
          },
        });

        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          saveChallenge = challenge;
          return;
        }

        if (response.ok) {
          saveChallenge = null;
          saved = i18n.m.settings.externalSignIn.savedThisAppliesStraightAway;
          await load();
        } else {
          saveChallenge = null;
          problem =
            problems[error?.problem ?? ""] ??
            i18n.m.settings.externalSignIn.thatDidntSavePleaseTryAgain;
        }
      } finally {
        busy = false;
      }
    }, setProblem);

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    if (
      changingProvider() &&
      !confirm(i18n.m.settings.externalSignIn.everyoneWillNeedToConnectTheir)
    ) {
      return;
    }

    return submitSave();
  };
</script>

<section class="form-card stack">
  <h2 class="form-heading">{i18n.m.settings.externalSignIn.staffLogin}</h2>
  <p class="muted">
    {i18n.m.settings.externalSignIn.thisLetsStaffSignInWith}
  </p>

  {#if loader.loading}
    <Loading text={i18n.m.settings.externalSignIn.loadingStaffLoginSettings} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else if settings}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <form class="stack" onsubmit={save} oninput={() => (saved = "")}>
      <label class="tick">
        <input type="checkbox" bind:checked={enabled} />
        {i18n.m.settings.externalSignIn.offerThisOnTheSignIn}
      </label>
      <label>
        {i18n.m.settings.externalSignIn.providerAddress}
        <input
          bind:value={authority}
          inputmode="url"
          autocomplete="off"
          placeholder={i18n.m.settings.externalSignIn
            .httpsAuthExampleComApplicationO}
        />
      </label>
      <label>
        {i18n.m.settings.externalSignIn.clientId}
        <input bind:value={clientId} autocomplete="off" />
      </label>
      <label>
        {i18n.m.settings.externalSignIn.clientSecret}
        <input
          type="password"
          bind:value={clientSecret}
          autocomplete="new-password"
          placeholder={settings.hasClientSecret && !authorityChanged
            ? i18n.m.settings.assistantSettings.savedLeaveBlankToKeepIt
            : i18n.m.settings.externalSignIn.enterTheClientSecret}
        />
      </label>
      <label>
        {i18n.m.settings.externalSignIn.nameOnTheButton}
        <input bind:value={displayName} autocomplete="off" />
      </label>
      <label>
        {i18n.m.settings.externalSignIn.groupThatGetsOwnerRightsOptional}
        <input bind:value={ownerGroup} autocomplete="off" />
      </label>

      <div class="card">
        <strong>{i18n.m.settings.externalSignIn.redirectAddress}</strong>
        <p class="muted">
          {i18n.m.settings.externalSignIn.addThisToTheApplicationAt}
        </p>
        <p class="link" data-testid="redirect-uri">{settings.redirectUri}</p>
        <div class="row">
          <CopyButton
            text={settings.redirectUri}
            label={i18n.m.settings.sensors.copyThis}
          />
        </div>
      </div>

      {#if settings.fromDeployment}
        <p class="muted">
          {i18n.m.settings.externalSignIn.theseComeFromTheServersSettings}
        </p>
      {/if}

      <FormFooter
        primaryLabel={i18n.m.settings.externalSignIn.saveStaffLogin}
        primaryType="submit"
        saving={busy}
        {problem}
        {saved}
      />
    </form>
    {#if saveChallenge}
      <ConfirmSignIn
        challenge={saveChallenge}
        onConfirmed={async () => {
          saveChallenge = null;
          await submitSave();
        }}
        onCancel={() => (saveChallenge = null)}
      />
    {/if}
  {:else if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}
</section>
