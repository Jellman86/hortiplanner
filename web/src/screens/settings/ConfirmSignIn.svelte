<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    readCredentialProblem,
    type CredentialChallenge,
  } from "../../lib/credentialCheck";
  import { reveal } from "../../lib/reveal";
  import { attempt } from "../../lib/types";
  import { i18n } from "../../lib/i18n";

  let {
    challenge,
    onConfirmed,
    onCancel,
  }: {
    challenge: CredentialChallenge;
    onConfirmed: () => Promise<void> | void;
    onCancel: () => void;
  } = $props();

  let password = $state("");
  let problem = $state("");
  let busy = $state(false);
  let cardEl = $state<HTMLDivElement>();
  let cameFrom: Element | null = null;

  // It opens under a long form, so it comes into view by itself with the cursor ready in the password box.
  onMount(() => {
    cameFrom = document.activeElement;
    if (!cardEl) return;
    reveal(cardEl, challenge.reason);
    cardEl.querySelector("input")?.focus({ preventScroll: true });
  });

  function cancel() {
    onCancel();
    if (cameFrom instanceof HTMLElement && cameFrom.isConnected) {
      cameFrom.focus({ preventScroll: true });
    }
  }

  const setProblem = (message: string) => (problem = message);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!password.trim()) {
      problem = i18n.m.settings.confirmSignIn.pleaseEnterYourPassword;
      return;
    }

    void attempt(async () => {
      busy = true;
      problem = "";
      try {
        const { error, response } = await api.POST(
          "/api/account/confirm-password",
          {
            body: { password },
          },
        );

        if (response.ok) {
          password = "";
          await onConfirmed();
        } else if (response.status === 423 || response.status === 429) {
          problem = i18n.m.settings.confirmSignIn.tooManyWrongTriesWait15;
        } else if (response.status === 400) {
          problem = i18n.m.settings.confirmSignIn.pleaseEnterYourPassword;
        } else if (response.status === 403) {
          const reason = readCredentialProblem(error);
          if (reason === "WrongPassword") {
            problem =
              i18n.m.settings.confirmSignIn.thatPasswordIsntRightPleaseTry;
          } else if (reason === "PersonalSignInRequired") {
            problem = i18n.m.settings.confirmSignIn.youSignedInByTappingYour;
          } else if (reason === "NoPassword") {
            problem =
              i18n.m.settings.confirmSignIn.thisAccountDoesntHaveAPassword;
          } else {
            problem =
              i18n.m.settings.confirmSignIn.thisSessionCantConfirmYourPassword;
          }
        } else {
          problem =
            i18n.m.settings.confirmSignIn.weCouldntConfirmYourPasswordJust;
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  }
</script>

<div class="card caution stack tight" role="alert" bind:this={cardEl}>
  {#if challenge.reason === "PersonalSignInRequired"}
    <p>
      {i18n.m.settings.confirmSignIn.youSignedInByTappingYour2}
    </p>
    <div>
      <button type="button" class="secondary" onclick={cancel}>
        {i18n.m.common.close}
      </button>
    </div>
  {:else if challenge.hasPassword}
    <p>
      {i18n.m.settings.confirmSignIn.itsMoreThanTenMinutesSince}
    </p>
    <form class="stack tight" onsubmit={submit}>
      <label>
        {i18n.m.settings.confirmSignIn.yourPassword}
        <input
          type="password"
          data-testid="reconfirm-password"
          bind:value={password}
          autocomplete="current-password"
          disabled={busy}
          required
        />
      </label>
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
      <div class="row">
        <button type="submit" disabled={busy}>
          {busy
            ? i18n.m.settings.confirmSignIn.checking
            : i18n.m.settings.confirmSignIn.confirmAndCarryOn}
        </button>
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={cancel}
        >
          {i18n.m.common.cancel}
        </button>
      </div>
    </form>
  {:else}
    <p>
      {i18n.m.settings.confirmSignIn.itsMoreThanTenMinutesSince2}
    </p>
    <div>
      <button type="button" class="secondary" onclick={cancel}>
        {i18n.m.common.close}
      </button>
    </div>
  {/if}
</div>
