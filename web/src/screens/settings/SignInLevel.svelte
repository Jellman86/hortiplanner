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
  import SaveResult from "./SaveResult.svelte";
  import { i18n } from "../../lib/i18n";

  // How much signing in the nursery wants. Only Hortiplanner's own sign-in is affected.
  const loader = createLoader(
    i18n.m.settings.signInLevel.signInSettingsCouldntBeLoaded,
  );
  let level = $state<Schemas["SignInLevel"] | null>(null);
  // The radio that's pressed, which goes back to the saved one when a change is refused or called off.
  let picked = $state<Schemas["SignInLevel"] | null>(null);
  // The choice last pressed, which is where its answer is shown.
  let answering = $state<Schemas["SignInLevel"] | null>(null);
  let problem = $state("");
  let saved = $state("");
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
        picked = level;
      },
      { reset },
    );
  }

  onMount(() => void load());

  const saveLevel = (chosen: Schemas["SignInLevel"]) =>
    attempt(async () => {
      problem = "";
      saved = "";
      answering = chosen;
      picked = chosen;
      try {
        const { error, response } = await api.PUT(
          "/api/staff/sign-in-settings",
          {
            body: { level: chosen },
          },
        );
        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          picked = level;
          pendingLevel = { level: chosen, challenge };
          return;
        }
        if (!response.ok) {
          pendingLevel = null;
          picked = level;
          problem = i18n.m.settings.signInLevel.thatSignInSettingCouldntBe;
          return;
        }
        pendingLevel = null;
        level = chosen;
        saved = i18n.m.settings.externalSignIn.savedThisAppliesStraightAway;
      } catch (error) {
        pendingLevel = null;
        picked = level;
        throw error;
      }
      await load();
    }, setProblem);

  const setLevel = (chosen: Schemas["SignInLevel"]) => {
    // Another choice replaces the one that was waiting for a password.
    pendingLevel = null;
    if (
      level !== null &&
      looser[chosen] < looser[level] &&
      !confirm(
        chosen === "Open"
          ? i18n.m.settings.signInLevel.letAnyDeviceOnTheNurserys
          : i18n.m.settings.signInLevel.letStaffSignInByTapping,
      )
    ) {
      picked = level;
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
  <div class="stack">
    {#each levels as option (option.level)}
      <label class="level-choice" class:chosen={picked === option.level}>
        <input
          type="radio"
          name="sign-in-level"
          value={option.level}
          bind:group={picked}
          disabled={level === null || !loader.loaded}
          onchange={() => setLevel(option.level)}
        />
        <span class="stack-tight">
          <strong>{option.title}</strong>
          <span class="muted">{option.detail}</span>
        </span>
      </label>
      {#if answering === option.level}
        <SaveResult {problem} {saved} />
      {/if}
      {#if pendingLevel?.level === option.level}
        <ConfirmSignIn
          challenge={pendingLevel.challenge}
          onConfirmed={async () => {
            pendingLevel = null;
            await saveLevel(option.level);
          }}
          onCancel={() => (pendingLevel = null)}
        />
      {/if}
    {/each}
    <p class="muted">
      {i18n.m.settings.signInLevel.yourOwnAccountAlwaysNeedsYour}
    </p>
  </div>
</fieldset>
