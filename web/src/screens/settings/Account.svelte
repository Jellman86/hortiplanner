<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import PageHeader from "../PageHeader.svelte";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import type { Me } from "../../lib/boot";
  import {
    readCredentialChallenge,
    readCredentialProblem,
    readProblemDetail,
    type CredentialChallenge,
  } from "../../lib/credentialCheck";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { createPasskey, passkeyProblem } from "../../lib/passkey";
  import { shrinkPhoto } from "../../lib/photo";
  import { themes, type Theme } from "../../lib/theme";
  import { playTune, stopTune, unlockTune } from "../../lib/tune";
  import { attempt, type Schemas } from "../../lib/types";
  import Avatar from "../Avatar.svelte";
  import LanguagePicker from "../LanguagePicker.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import ConfirmSignIn from "./ConfirmSignIn.svelte";

  let {
    me,
    theme,
    onTheme,
    onPictureChanged = () => {},
    onSignOutEverywhere,
    onBack,
  }: {
    me: Me;
    theme: Theme;
    onTheme: (theme: Theme) => void;
    // Tells the rest of the app, so the sidebar and a later visit here show the new picture.
    onPictureChanged?: (pictureAt: string | null) => void;
    onSignOutEverywhere?: () => Promise<string | null>;
    onBack: () => void;
  } = $props();

  const loader = createLoader(i18n.m.account.loadFailed);

  let settings = $state<Schemas["AccountSettings"] | null>(null);
  let currentPassword = $state("");
  let newPassword = $state("");
  let pin = $state("");

  let pictureProblem = $state("");
  let pictureSaved = $state("");
  let tuneProblem = $state("");
  let passwordProblem = $state("");
  let passwordSaved = $state("");
  let passwordChallenge = $state<CredentialChallenge | null>(null);
  let passkeyProblemMsg = $state("");
  let passkeySaved = $state("");
  let passkeyChallenge = $state<CredentialChallenge | null>(null);
  let pinProblemMsg = $state("");
  let pinSaved = $state("");
  let pinChallenge = $state<CredentialChallenge | null>(null);
  let signingOutEverywhere = $state(false);
  let signOutEverywhereProblem = $state("");

  async function load(reset = false) {
    if (me.isTeam) {
      loader.markLoaded();
      return;
    }
    await loader.run(
      async () => {
        settings = expectLoaded(
          await api.GET("/api/account/settings"),
          i18n.m.account.loadFailed,
        );
      },
      { failedMessage: i18n.m.account.loadFailed, reset },
    );
  }

  onMount(() => void load());

  const minPasswordLength = $derived(me.isOwner ? 12 : 8);

  async function submitPassword() {
    passwordSaved = "";
    if (settings?.hasPassword && !currentPassword.trim()) {
      passwordProblem = i18n.m.account.enterCurrentPassword;
      return;
    }
    if (!newPassword.trim()) {
      passwordProblem = i18n.t(i18n.m.account.passwordTooShort, {
        min: minPasswordLength,
      });
      return;
    }
    await attempt(
      async () => {
        const { error, response } = await api.POST(
          "/api/account/settings/password",
          {
            body: {
              currentPassword: settings?.hasPassword ? currentPassword : null,
              newPassword,
            },
          },
        );

        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          passwordProblem = "";
          passwordChallenge = challenge;
          return;
        }

        if (response.ok) {
          passwordChallenge = null;
          passwordProblem = "";
          passwordSaved = i18n.m.account.passwordSaved;
          currentPassword = "";
          newPassword = "";
          await load();
        } else if (response.status === 423 || response.status === 429) {
          passwordProblem = i18n.m.account.tooManyWrongTries;
        } else if (response.status === 403) {
          passwordProblem =
            readCredentialProblem(error) === "WrongCurrentPassword"
              ? !currentPassword.trim()
                ? i18n.m.account.enterCurrentPassword
                : i18n.m.account.currentPasswordWrong
              : i18n.m.account.passwordSessionDenied;
        } else if (response.status === 400) {
          passwordProblem =
            readProblemDetail(error) ??
            (newPassword.length < minPasswordLength
              ? i18n.t(i18n.m.account.passwordTooShort, {
                  min: minPasswordLength,
                })
              : i18n.t(i18n.m.account.passwordRejected, {
                  min: minPasswordLength,
                }));
        } else {
          passwordProblem = i18n.m.account.passwordSaveFailed;
        }
      },
      (message) => (passwordProblem = message),
    );
  }

  const savePassword = (event: SubmitEvent) => {
    event.preventDefault();
    void submitPassword();
  };

  async function submitPin() {
    pinSaved = "";
    await attempt(
      async () => {
        const { error, response } = await api.POST(
          "/api/account/settings/pin",
          {
            body: { pin },
          },
        );

        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          pinProblemMsg = "";
          pinChallenge = challenge;
          return;
        }

        if (response.ok) {
          pinChallenge = null;
          pinProblemMsg = "";
          pinSaved = i18n.m.account.pinSaved;
          pin = "";
          await load();
        } else if (response.status === 400) {
          pinProblemMsg = i18n.m.account.pinInvalid;
        } else {
          pinProblemMsg = i18n.m.account.pinSaveFailed;
        }
      },
      (message) => (pinProblemMsg = message),
    );
  }

  const savePin = (event: SubmitEvent) => {
    event.preventDefault();
    void submitPin();
  };

  // Their own picture; shown beside their name. Kept here so it changes on this page straight away.
  let pictureAt = $derived<string | null>(me.pictureAt ?? null);

  // The server's own timestamp, so the picture's address changes exactly when the picture does.
  async function refreshPicture() {
    const { data, response } = await api.GET("/api/account/me");
    if (response.ok && data) {
      pictureAt = data.pictureAt ?? null;
      onPictureChanged(pictureAt);
    }
  }

  const choosePicture = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";

    if (!file) {
      return;
    }

    pictureSaved = "";
    return attempt(
      async () => {
        const response = await fetch("/api/account/picture", {
          method: "PUT",
          body: await shrinkPhoto(file, 512),
        });

        if (response.ok) {
          await refreshPicture();
          pictureProblem = "";
          pictureSaved = i18n.m.account.pictureSaved;
        } else {
          pictureProblem = i18n.m.account.pictureFailed;
        }
      },
      (message) => (pictureProblem = message),
    );
  };

  const removePicture = () => {
    pictureSaved = "";
    return attempt(
      async () => {
        const { response } = await api.DELETE("/api/account/picture");
        if (response.ok) {
          await refreshPicture();
          pictureProblem = "";
          pictureSaved = i18n.m.account.pictureRemoved;
        } else {
          pictureProblem = i18n.m.account.pictureRemoveFailed;
        }
      },
      (message) => (pictureProblem = message),
    );
  };

  const switchTune = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const on = input.checked;
    const previous = settings?.tuneOn ?? !on;

    // Still inside the tap, so the tune may play once it's switched on.
    unlockTune();

    return attempt(
      async () => {
        const { response } = await api.PUT("/api/account/tune/on", {
          body: { on },
        });
        if (!response.ok) {
          input.checked = previous;
          tuneProblem = i18n.m.account.tuneSaveFailed;
          return;
        }
        tuneProblem = "";

        if (on) {
          playTune();
        } else {
          stopTune();
        }

        await load();
      },
      (message) => {
        if (message) input.checked = previous;
        tuneProblem = message;
      },
    );
  };

  async function signOutEverywhere() {
    if (signingOutEverywhere) {
      return;
    }

    signOutEverywhereProblem = "";
    signingOutEverywhere = true;
    try {
      if (onSignOutEverywhere) {
        const failedMessage = await onSignOutEverywhere();
        if (failedMessage) {
          signOutEverywhereProblem = failedMessage;
        }
        return;
      }

      if (!confirm(i18n.m.account.signOutEverywhereConfirm)) {
        return;
      }

      const { response } = await api.POST("/api/account/sign-out-everywhere");
      if (!response.ok) {
        signOutEverywhereProblem = i18n.m.account.signOutEverywhereFailed;
      }
    } catch {
      signOutEverywhereProblem = i18n.m.account.signOutEverywhereOffline;
    } finally {
      signingOutEverywhere = false;
    }
  }

  async function addPasskey() {
    passkeySaved = "";
    await attempt(
      async () => {
        const options = await api.POST(
          "/api/account/settings/passkey-options",
          {
            parseAs: "text",
          },
        );

        const optionsChallenge = readCredentialChallenge(
          options.response,
          options.error ?? options.data,
        );
        if (optionsChallenge) {
          passkeyProblemMsg = "";
          passkeyChallenge = optionsChallenge;
          return;
        }

        if (!options.response.ok || !options.data) {
          passkeyProblemMsg = i18n.m.account.passkeyStartFailed;
          return;
        }

        let credential;

        try {
          credential = await createPasskey(options.data as unknown as string);
        } catch (error) {
          passkeyProblemMsg = passkeyProblem(error);
          return;
        }

        const { error, response } = await api.POST(
          "/api/account/settings/passkey",
          {
            body: { credential: credential as never },
          },
        );

        const saveChallenge = readCredentialChallenge(response, error);
        if (saveChallenge) {
          passkeyProblemMsg = "";
          passkeyChallenge = saveChallenge;
          return;
        }

        if (response.ok) {
          passkeyChallenge = null;
          passkeyProblemMsg = "";
          passkeySaved = i18n.m.account.passkeySaved;
          await load();
        } else {
          passkeyProblemMsg = i18n.m.account.passkeyFailed;
        }
      },
      (message) => (passkeyProblemMsg = message),
    );
  }
</script>

<main>
  <PageHeader title={i18n.m.account.heading} />
  <p class="muted">
    {i18n.t(i18n.m.nav.settings.signedInAs, { name: me.name })}
  </p>

  <div class="split even">
    <section class="stack">
      <div class="form-card stack">
        <h2 class="form-heading">{i18n.m.account.appearanceHeading}</h2>
        <div class="segmented">
          {#each themes as item (item.theme)}
            <button
              class={theme === item.theme ? "" : "secondary"}
              aria-pressed={theme === item.theme}
              onclick={() => onTheme(item.theme)}
            >
              {item.label}
            </button>
          {/each}
        </div>
      </div>

      <LanguagePicker />

      {#if !me.isTeam}
        <section class="form-card stack">
          <h2 class="form-heading">{i18n.m.account.pictureHeading}</h2>
          <div class="person-heading">
            <Avatar id={me.id} name={me.name} {pictureAt} size={64} />
            <span class="muted">
              {i18n.m.account.pictureHint}
            </span>
          </div>
          <label class="file-link">
            <Camera size={16} aria-hidden="true" />
            <span>
              {pictureAt
                ? i18n.m.account.changePicture
                : i18n.m.account.choosePicture}
            </span>
            <input type="file" accept="image/*" onchange={choosePicture} />
          </label>
          {#if pictureAt}
            <button class="secondary destructive" onclick={removePicture}>
              {i18n.m.account.removePicture}
            </button>
          {/if}
          {#if pictureProblem}<p class="problem" role="alert">
              {pictureProblem}
            </p>{/if}
          {#if pictureSaved}<p class="card done" role="status">
              {pictureSaved}
            </p>{/if}
        </section>
      {/if}
    </section>
    <section class="stack">
      {#if me.isTeam}
        <p class="card muted">
          {i18n.m.account.teamNote}
        </p>
      {:else if loader.loading}
        <Loading text={i18n.m.account.loadingSignInSettings} />
      {:else if loader.failed || !settings}
        <LoadError message={loader.problem} onRetry={() => void load(true)} />
      {:else}
        {#if loader.reloadFailed}
          <LoadError message={loader.problem} onRetry={() => void load()} />
        {/if}
        {#if settings.hasTune}
          <section class="form-card stack tight">
            <h2 class="form-heading">{i18n.m.account.tuneHeading}</h2>
            <label class="tick">
              <input
                type="checkbox"
                checked={settings.tuneOn}
                onchange={switchTune}
              />
              {i18n.m.account.playTuneLabel}
            </label>
            {#if tuneProblem}<p class="problem" role="alert">
                {tuneProblem}
              </p>{/if}
            <p class="muted">
              {me.isOwner
                ? i18n.m.account.tuneOwnerHint
                : i18n.m.account.tuneStaffHint}
            </p>
          </section>
        {/if}

        <section class="form-card stack">
          <h2 class="form-heading">{i18n.m.account.signingInHeading}</h2>
          {#if settings.nameOnly}
            <p class="muted">
              {i18n.m.account.nameOnlyHint}
            </p>
          {/if}

          <div class="stack tight">
            <form class="stack" onsubmit={savePassword}>
              {#if settings.hasPassword}
                <label>
                  {i18n.m.account.currentPasswordLabel}
                  <input
                    type="password"
                    bind:value={currentPassword}
                    autocomplete="current-password"
                    required
                  />
                </label>
              {/if}
              <label>
                {i18n.t(i18n.m.account.newPasswordLabel, {
                  min: minPasswordLength,
                })}
                <input
                  type="password"
                  bind:value={newPassword}
                  autocomplete="new-password"
                  required
                />
              </label>
              <button type="submit" class="secondary">
                {settings.hasPassword
                  ? i18n.m.account.changePasswordButton
                  : i18n.m.account.setPasswordButton}
              </button>
            </form>
            {#if passwordChallenge}
              <ConfirmSignIn
                challenge={passwordChallenge}
                onConfirmed={async () => {
                  passwordChallenge = null;
                  await submitPassword();
                }}
                onCancel={() => (passwordChallenge = null)}
              />
            {/if}
            {#if passwordProblem}<p class="problem" role="alert">
                {passwordProblem}
              </p>{/if}
            {#if passwordSaved}<p class="card done" role="status">
                {passwordSaved}
              </p>{/if}
          </div>

          {#if settings.externalSignInName}
            {#if settings.hasExternalLogin}
              <p class="muted">
                {i18n.t(i18n.m.account.externalConnected, {
                  name: settings.externalSignInName,
                })}
              </p>
            {:else}
              <a class="button secondary" href="/api/account/external/link">
                {i18n.t(i18n.m.account.externalConnect, {
                  name: settings.externalSignInName,
                })}
              </a>
            {/if}
          {/if}

          <div class="stack tight">
            <button class="secondary" onclick={() => void addPasskey()}>
              {settings.hasPasskey
                ? i18n.m.account.addPasskeyToo
                : i18n.m.account.addPasskey}
            </button>
            {#if passkeyChallenge}
              <ConfirmSignIn
                challenge={passkeyChallenge}
                onConfirmed={async () => {
                  passkeyChallenge = null;
                  await addPasskey();
                }}
                onCancel={() => (passkeyChallenge = null)}
              />
            {/if}
            {#if passkeyProblemMsg}<p class="problem" role="alert">
                {passkeyProblemMsg}
              </p>{/if}
            {#if passkeySaved}<p class="card done" role="status">
                {passkeySaved}
              </p>{/if}
          </div>

          {#if isOn("BenchStations")}
            <div class="stack tight">
              <form class="stack" onsubmit={savePin}>
                <label>
                  {settings.hasPin
                    ? i18n.m.account.newBenchPinLabel
                    : i18n.m.account.benchPinLabel}
                  <input
                    bind:value={pin}
                    inputmode="numeric"
                    autocomplete="off"
                    required
                  />
                </label>
                <button type="submit" class="secondary">
                  {i18n.m.account.savePinButton}
                </button>
              </form>
              {#if pinChallenge}
                <ConfirmSignIn
                  challenge={pinChallenge}
                  onConfirmed={async () => {
                    pinChallenge = null;
                    await submitPin();
                  }}
                  onCancel={() => (pinChallenge = null)}
                />
              {/if}
              {#if pinProblemMsg}<p class="problem" role="alert">
                  {pinProblemMsg}
                </p>{/if}
              {#if pinSaved}<p class="card done" role="status">
                  {pinSaved}
                </p>{/if}
            </div>
          {/if}
        </section>

        <section class="form-card stack tight">
          <h2 class="form-heading">{i18n.m.account.otherDevicesHeading}</h2>
          <p class="muted">{i18n.m.account.otherDevicesHint}</p>
          <button
            type="button"
            class="secondary"
            disabled={signingOutEverywhere}
            onclick={() => void signOutEverywhere()}
          >
            {signingOutEverywhere
              ? i18n.m.account.signingOut
              : i18n.m.account.signOutEverywhereButton}
          </button>
          {#if signOutEverywhereProblem}<p class="problem" role="alert">
              {signOutEverywhereProblem}
            </p>{/if}
        </section>
      {/if}
    </section>
  </div>

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
