<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    readCredentialChallenge,
    type CredentialChallenge,
  } from "../../lib/credentialCheck";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import ConfirmSignIn from "./ConfirmSignIn.svelte";
  import { i18n } from "../../lib/i18n";

  // How much signing in the nursery wants. Only Hortiplanner's own sign-in is affected.
  const loader = createLoader(
    i18n.m.settings.signInLevel.signInSettingsCouldntBeLoaded,
  );
  let level = $state<Schemas["SignInLevel"] | null>(null);
  let problem = $state("");
  let pendingLevel = $state<{
    level: Schemas["SignInLevel"];
    challenge: CredentialChallenge;
  } | null>(null);

  const levels: {
    level: Schemas["SignInLevel"];
    title: string;
    detail: string;
  }[] = [
    {
      level: "Open",
      get title() {
        return i18n.m.settings.signInLevel.noSigningIn;
      },
      get detail() {
        return i18n.m.settings.signInLevel.devicesGoStraightInWorkIs;
      },
    },
    {
      level: "Names",
      get title() {
        return i18n.m.settings.signInLevel.tapYourName;
      },
      get detail() {
        return i18n.m.settings.signInLevel.everyoneTapsTheirNameWithNothing;
      },
    },
    {
      level: "Personal",
      get title() {
        return i18n.m.settings.signInLevel.eachPersonsOwnWay;
      },
      get detail() {
        return i18n.m.settings.signInLevel.eachPersonSignsInTheWay;
      },
    },
    {
      level: "Strict",
      get title() {
        return i18n.m.settings.signInLevel.strict;
      },
      get detail() {
        return i18n.m.settings.signInLevel.everyoneNeedsAPasswordPasskeyOr;
      },
    },
  ];

  const looser: Record<string, number> = {
    Open: 0,
    Names: 1,
    Personal: 2,
    Strict: 3,
  };

  const setProblem = (message: string) => (problem = message);

  async function load(reset = false) {
    await loader.run(
      async () => {
        level = expectLoaded(
          await api.GET("/api/staff/sign-in-settings"),
          i18n.m.settings.signInLevel.signInSettingsCouldntBeLoaded,
        ).level;
      },
      { reset },
    );
  }

  onMount(() => void load());

  const saveLevel = (chosen: Schemas["SignInLevel"]) =>
    attempt(async () => {
      const previous = level;
      problem = "";
      level = chosen;
      try {
        const { error, response } = await api.PUT(
          "/api/staff/sign-in-settings",
          {
            body: { level: chosen },
          },
        );
        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          level = previous;
          pendingLevel = { level: chosen, challenge };
          return;
        }
        if (!response.ok) {
          pendingLevel = null;
          level = previous;
          problem = i18n.m.settings.signInLevel.thatSignInSettingCouldntBe;
          return;
        }
        pendingLevel = null;
      } catch (error) {
        level = previous;
        throw error;
      }
      await load();
    }, setProblem);

  const setLevel = (chosen: Schemas["SignInLevel"]) => {
    if (
      level !== null &&
      looser[chosen] < looser[level] &&
      !confirm(
        chosen === "Open"
          ? i18n.m.settings.signInLevel.letAnyDeviceOnTheNurserys
          : i18n.m.settings.signInLevel.letStaffSignInByTapping,
      )
    ) {
      void load();
      return;
    }

    return saveLevel(chosen);
  };
</script>

<fieldset class="form-card sign-in-levels">
  <legend>{i18n.m.settings.signInLevel.howMuchSigningIn}</legend>
  {#if loader.loading}
    <Loading text={i18n.m.settings.signInLevel.loadingSignInSettings} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else if loader.reloadFailed}
    <LoadError message={loader.problem} onRetry={() => void load()} />
  {/if}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if pendingLevel}
    <ConfirmSignIn
      challenge={pendingLevel.challenge}
      onConfirmed={async () => {
        const nextChoice = pendingLevel?.level;
        pendingLevel = null;
        if (nextChoice) {
          await saveLevel(nextChoice);
        }
      }}
      onCancel={() => (pendingLevel = null)}
    />
  {/if}
  <div class="stack">
    {#each levels as option (option.level)}
      <label class="level-choice" class:chosen={level === option.level}>
        <input
          type="radio"
          name="sign-in-level"
          checked={level === option.level}
          disabled={level === null || !loader.loaded}
          onchange={() => setLevel(option.level)}
        />
        <span class="stack-tight">
          <strong>{option.title}</strong>
          <span class="muted">{option.detail}</span>
        </span>
      </label>
    {/each}
  </div>
  <p class="muted credit">
    {i18n.m.settings.signInLevel.yourOwnAccountAlwaysNeedsYour}
  </p>
</fieldset>
