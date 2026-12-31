<script lang="ts">
  import { onMount } from "svelte";
  import AppLogo from "./AppLogo.svelte";
  import { api } from "../api/client";
  import type { Invite } from "../lib/boot";
  import { readProblemDetail } from "../lib/credentialCheck";
  import { i18n } from "../lib/i18n";
  import { createPasskey, passkeyProblem } from "../lib/passkey";
  import LanguagePicker from "./LanguagePicker.svelte";

  let { invite, onDone }: { invite: Invite; onDone: () => void } = $props();

  interface InviteDetails {
    inviteeName: string;
    nurseryName: string | null;
    inviterName: string | null;
  }

  let details = $state<InviteDetails | null>(null);
  let inviteExpired = $state(false);
  let password = $state("");
  let problem = $state("");
  let busy = $state(false);

  const intro = $derived.by(() => {
    const inviter = details?.inviterName?.trim();
    const nursery = details?.nurseryName?.trim();
    if (inviter && nursery) {
      return i18n.t(i18n.m.auth.invite.introInviterNursery, {
        inviter,
        nursery,
      });
    }
    if (nursery) {
      return i18n.t(i18n.m.auth.invite.introNursery, { nursery });
    }
    if (inviter) {
      return i18n.t(i18n.m.auth.invite.introInviter, { inviter });
    }
    return i18n.m.auth.invite.introGeneric;
  });

  onMount(async () => {
    try {
      const { data, response } = await api.POST("/api/invites/details", {
        body: invite,
      });
      if (response.ok && data) {
        details = data;
      } else if (response.status === 403) {
        inviteExpired = true;
        problem = i18n.m.auth.invite.expired;
      }
    } catch {
      // Offline or unreachable: keep the generic welcome text until they submit.
    }
  });

  async function during(work: () => Promise<void>) {
    busy = true;
    problem = "";

    try {
      await work();
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      busy = false;
    }
  }

  const usePassword = (event: SubmitEvent) => {
    event.preventDefault();

    return during(async () => {
      const { error, response } = await api.POST(
        "/api/invites/complete-with-password",
        { body: { ...invite, password } },
      );

      if (response.ok) {
        onDone();
      } else {
        problem =
          response.status === 403
            ? i18n.m.auth.invite.expired
            : (readProblemDetail(error) ?? i18n.m.auth.invite.passwordTooShort);
      }
    });
  };

  const setUpPasskey = () =>
    during(async () => {
      const options = await api.POST("/api/invites/passkey-options", {
        body: invite,
        parseAs: "text",
      });

      if (!options.response.ok) {
        problem = i18n.m.auth.invite.expired;
        return;
      }

      let credential;

      try {
        credential = await createPasskey(options.data as unknown as string);
      } catch (error) {
        problem = passkeyProblem(error);
        return;
      }

      const { response } = await api.POST("/api/invites/complete", {
        body: { ...invite, credential: credential as never },
      });

      if (response.ok) {
        onDone();
      } else {
        problem = i18n.m.auth.invite.didntFinish;
      }
    });
</script>

<main class="own-device">
  <LanguagePicker compact />
  <AppLogo class="hero-logo" size={96} />
  <h1>{i18n.m.auth.invite.heading}</h1>
  <p>{intro}</p>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  <button onclick={setUpPasskey} disabled={busy || inviteExpired}>
    {i18n.m.auth.invite.setUpPasskeyButton}
  </button>

  <form class="stack" onsubmit={usePassword}>
    <label>
      {i18n.m.auth.invite.passwordLabel}
      <input
        type="password"
        bind:value={password}
        autocomplete="new-password"
        disabled={inviteExpired}
        required
      />
    </label>
    <button type="submit" class="secondary" disabled={busy || inviteExpired}>
      {i18n.m.auth.invite.usePasswordButton}
    </button>
  </form>
</main>
