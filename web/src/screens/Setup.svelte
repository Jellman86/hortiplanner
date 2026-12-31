<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import AppLogo from "./AppLogo.svelte";
  import { api } from "../api/client";
  import { readProblemDetail } from "../lib/credentialCheck";
  import { i18n } from "../lib/i18n";
  import { createPasskey, passkeyProblem } from "../lib/passkey";
  import LanguagePicker from "./LanguagePicker.svelte";

  let {
    onDone,
    setupCodeConfigured = true,
  }: { onDone: () => void; setupCodeConfigured?: boolean } = $props();

  const setupGuide =
    "https://github.com/Jellman86/hortiplanner/blob/main/docs/setup/getting-started.md";

  let token = $state("");
  let name = $state("");
  let password = $state("");
  let problem = $state("");
  // Setting up can take a while on a small server, so the button that was pressed says what's happening.
  let busyWith = $state<"password" | "passkey" | null>(null);
  const busy = $derived(busyWith !== null);

  async function during(
    way: "password" | "passkey",
    work: () => Promise<void>,
  ) {
    busyWith = way;
    problem = "";

    try {
      await work();
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      busyWith = null;
    }
  }

  function forbiddenMessage(error: unknown): string {
    const code =
      typeof error === "object" && error !== null && "problem" in error
        ? String((error as { problem?: unknown }).problem ?? "")
        : typeof error === "string"
          ? (() => {
              try {
                const parsed = JSON.parse(error) as { problem?: unknown };
                return String(parsed?.problem ?? "");
              } catch {
                return "";
              }
            })()
          : "";
    if (code === "SetupCodeNotSet" || !setupCodeConfigured) {
      return i18n.m.auth.setup.missingCode;
    }
    if (code === "SetupClosed") {
      return i18n.m.auth.setup.alreadySetUp;
    }
    return i18n.m.auth.setup.wrongSetupCode;
  }

  const useAPassword = (event: SubmitEvent) => {
    event.preventDefault();

    return during("password", async () => {
      const { response, error } = await api.POST(
        "/api/setup/complete-with-password",
        {
          body: { token, name, password },
        },
      );

      if (response.ok) {
        onDone();
      } else {
        problem =
          response.status === 403
            ? forbiddenMessage(error)
            : (readProblemDetail(error) ??
              i18n.m.auth.setup.enterNameAndPassword);
      }
    });
  };

  const useAPasskey = () =>
    during("passkey", async () => {
      const options = await api.POST("/api/setup/passkey-options", {
        body: { token, name },
        parseAs: "text",
      });

      if (!options.response.ok) {
        problem =
          options.response.status === 403
            ? forbiddenMessage(options.error)
            : i18n.m.auth.setup.enterName;
        return;
      }

      let credential;

      try {
        credential = await createPasskey(options.data as unknown as string);
      } catch (error) {
        problem = passkeyProblem(error);
        return;
      }

      const { response, error } = await api.POST("/api/setup/complete", {
        body: { token, credential: credential as never },
      });

      if (response.ok) {
        onDone();
      } else {
        problem =
          response.status === 403
            ? forbiddenMessage(error)
            : i18n.m.auth.setup.didntFinish;
      }
    });
</script>

<main class="own-device">
  <LanguagePicker compact />
  <AppLogo class="hero-logo" size={96} />
  <h1>{i18n.m.auth.setup.heading}</h1>
  <p>{i18n.m.auth.setup.intro}</p>
  <p class="muted">{i18n.m.auth.setup.rulesNote}</p>

  {#if !setupCodeConfigured}
    <p class="problem" role="alert">{i18n.m.auth.setup.missingCode}</p>
    <a
      class="button secondary"
      href={setupGuide}
      target="_blank"
      rel="noopener"
    >
      <ExternalLink size={18} aria-hidden="true" />
      {i18n.m.auth.setup.openSetupGuide}
    </a>
  {/if}

  <form class="stack" onsubmit={useAPassword}>
    <label>
      {i18n.m.auth.setup.setupCodeLabel}
      <input
        bind:value={token}
        autocomplete="off"
        required
        aria-describedby="setup-code-hint"
      />
      <small id="setup-code-hint" class="muted">
        {i18n.m.auth.setup.setupCodeHint}
      </small>
    </label>
    <label>
      {i18n.m.auth.setup.yourNameLabel}
      <input bind:value={name} autocomplete="name" required />
    </label>
    <label>
      {i18n.m.auth.setup.passwordLabel}
      <input
        type="password"
        bind:value={password}
        autocomplete="new-password"
      />
    </label>

    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    <button type="submit" disabled={busy || !setupCodeConfigured}>
      {busyWith === "password"
        ? i18n.m.common.saving
        : i18n.m.auth.setup.usePasswordButton}
    </button>
    <button
      type="button"
      class="secondary"
      disabled={busy || !setupCodeConfigured}
      onclick={useAPasskey}
    >
      {busyWith === "passkey"
        ? i18n.m.common.saving
        : i18n.m.auth.setup.createPasskeyButton}
    </button>
  </form>
</main>

<style>
  label small {
    font-weight: 400;
  }
</style>
