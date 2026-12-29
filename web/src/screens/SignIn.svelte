<script lang="ts">
  import KeyRound from "@lucide/svelte/icons/key-round";
  import AppLogo from "./AppLogo.svelte";
  import { onMount, tick } from "svelte";
  import Avatar from "./Avatar.svelte";
  import LanguagePicker from "./LanguagePicker.svelte";
  import { api } from "../api/client";
  import { externalSignInProblem, signInAsYourselfKey } from "../lib/boot";
  import { i18n } from "../lib/i18n";
  import { passkeyProblem, usePasskey } from "../lib/passkey";
  import { onQueueChange, waitingByOthers } from "../lib/queue";
  import { lookupTimeoutMs, withTimeout } from "../lib/timeout";
  import { playTune, rememberTuneForReturn, unlockTune } from "../lib/tune";
  import type { Schemas } from "../lib/types";

  type Person = Schemas["SignInPerson"];

  let {
    onSignedIn,
    signedOutOwner = null,
  }: { onSignedIn: () => void; signedOutOwner?: string | null } = $props();

  let people = $state<Person[]>([]);
  let peopleLoaded = $state(false);
  let external = $state<Schemas["ExternalSignInOptions"] | null>(null);
  let chosen = $state<Person | null>(null);
  let typedName = $state("");
  let password = $state("");
  let passwordBox = $state<HTMLInputElement | null>(null);
  let problem = $state("");
  let busy = $state(false);
  let open = $state(false);

  let queueRevision = $state(0);
  const waitingOnDevice = $derived.by(() => {
    void signedOutOwner;
    void queueRevision;
    return waitingByOthers(null);
  });
  const ownWaiting = $derived(
    signedOutOwner
      ? (waitingOnDevice.find((item) => item.owner === signedOutOwner)?.count ??
          0)
      : 0,
  );
  const otherWaiting = $derived(
    signedOutOwner
      ? waitingOnDevice.filter((item) => item.owner !== signedOutOwner)
      : waitingOnDevice,
  );

  onMount(() => {
    const unwatch = onQueueChange(() => {
      queueRevision += 1;
    });
    void (async () => {
      try {
        problem = externalSignInProblem(location.search);
        history.replaceState(null, "", location.pathname);
        const [peopleRes, externalRes, modeRes] = await Promise.all([
          withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/account/people", { signal }),
          ),
          withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/account/external", { signal }),
          ),
          withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/account/sign-in-mode", { signal }),
          ),
        ]);
        if (peopleRes.response.ok && peopleRes.data) {
          people = peopleRes.data;
          peopleLoaded = true;
        } else {
          problem ||= i18n.m.auth.signIn.loadFailed;
        }
        if (externalRes.response.ok) {
          external = externalRes.data ?? null;
        } else {
          problem ||= i18n.m.auth.signIn.loadFailed;
        }
        if (modeRes.response.ok) {
          open = modeRes.data?.level === "Open";
        } else {
          problem ||= i18n.m.auth.signIn.loadFailed;
        }
      } catch {
        problem = i18n.m.common.offline;
      }
    })();
    return unwatch;
  });

  // Every way of signing in here starts from a tap, which is what lets a sign-in tune play afterwards.
  async function during(work: () => Promise<void>) {
    unlockTune();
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

  // The nursery chose no signing in: go back in as the nursery team.
  function carryOn() {
    try {
      sessionStorage.removeItem(signInAsYourselfKey);
    } catch {
      // Nothing was kept, so there's nothing to clear.
    }

    onSignedIn();
  }

  const signInWithPasskey = () =>
    during(async () => {
      const options = await api.POST("/api/account/passkey-options", {
        parseAs: "text",
      });
      if (!options.response.ok || !options.data) {
        problem = i18n.m.auth.signIn.passkeyStartFailed;
        return;
      }
      let credential;

      try {
        credential = await usePasskey(options.data as unknown as string);
      } catch (error) {
        problem = passkeyProblem(error);
        return;
      }

      const { response } = await api.POST("/api/account/sign-in", {
        body: { credential: credential as never },
      });

      if (response.ok) {
        playTune();
        onSignedIn();
      } else {
        problem = i18n.m.auth.signIn.passkeyNotRecognised;
      }
    });

  const signInByName = (person: Person) =>
    during(async () => {
      const { response } = await api.POST("/api/account/sign-in/name", {
        body: { userId: person.id },
      });

      if (response.ok) {
        playTune();
        onSignedIn();
      } else {
        problem = i18n.m.auth.signIn.nameSignInFailed;
      }
    });

  function choose(person: Person) {
    problem = "";
    password = "";

    if (person.nameOnly) {
      void signInByName(person);
    } else if (person.hasPassword) {
      chosen = person;
      void tick().then(() => passwordBox?.focus());
    } else {
      void signInWithPasskey();
    }
  }

  const signInWithPassword = (event: SubmitEvent, person: Person) => {
    event.preventDefault();

    return during(async () => {
      const { response } = await api.POST("/api/account/sign-in/password", {
        body: { userId: person.id, password },
      });

      if (response.ok) {
        playTune();
        onSignedIn();
      } else {
        problem =
          response.status === 423
            ? i18n.m.auth.signIn.tooManyPasswordTries
            : response.status === 429
              ? i18n.m.auth.signIn.tooManyDeviceTries
              : i18n.m.auth.signIn.wrongPassword;
      }
    });
  };

  const signInWithTypedName = (event: SubmitEvent) => {
    event.preventDefault();
    const cleanedName = typedName.trim();
    if (!cleanedName) {
      problem = i18n.m.auth.signIn.enterName;
      return;
    }

    return during(async () => {
      const { response } = await api.POST("/api/account/sign-in/password", {
        body: { userId: null, name: cleanedName, password },
      });

      if (response.ok) {
        playTune();
        onSignedIn();
      } else {
        problem =
          response.status === 423
            ? i18n.m.auth.signIn.tooManyPasswordTries
            : response.status === 429
              ? i18n.m.auth.signIn.tooManyDeviceTries
              : i18n.m.auth.signIn.wrongNameOrPassword;
      }
    });
  };
</script>

{#snippet passkeyButton()}
  <button
    class={peopleLoaded ? "secondary" : ""}
    onclick={signInWithPasskey}
    disabled={busy}
  >
    <KeyRound size={18} aria-hidden="true" />
    {i18n.m.auth.signIn.signInWithPasskey}
  </button>
{/snippet}

<main>
  <LanguagePicker compact />
  <AppLogo class="hero-logo" size={96} />
  <h1>{i18n.m.auth.signIn.heading}</h1>
  {#if signedOutOwner}
    <p class="card notice" role="status">
      {#if ownWaiting > 0}
        {i18n.plural(i18n.m.auth.signIn.signedOutWaiting, ownWaiting)}
      {:else}
        {i18n.m.auth.signIn.signedOutAgain}
      {/if}
    </p>
  {/if}
  {#each otherWaiting as waiting (waiting.owner)}
    <p class="card notice">
      {#if waiting.name}
        {i18n.plural(i18n.m.auth.signIn.otherWaitingNamed, waiting.count, {
          name: waiting.name,
        })}
      {:else}
        {i18n.plural(i18n.m.auth.signIn.otherWaitingAnonymous, waiting.count)}
      {/if}
    </p>
  {/each}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if chosen}
    {@const person = chosen}
    <h2 class="person-heading">
      <Avatar
        id={person.id}
        name={person.name}
        pictureAt={person.pictureAt}
        size={48}
      />
      <span>{person.name}</span>
    </h2>
    <form class="stack" onsubmit={(event) => signInWithPassword(event, person)}>
      <!-- Lets a password manager tell people apart on a shared device. -->
      <input hidden autocomplete="username" value={person.name} readonly />
      <label>
        {i18n.m.auth.signIn.passwordLabel}
        <input
          bind:this={passwordBox}
          type="password"
          bind:value={password}
          autocomplete="current-password"
          required
        />
      </label>
      <button type="submit" disabled={busy}>
        {i18n.m.auth.signIn.signInButton}
      </button>
    </form>
    <button class="back" onclick={() => (chosen = null)}>
      {i18n.m.common.back}
    </button>
  {:else}
    {#if external?.enabled}
      <a
        class="button"
        href="/api/account/external/login"
        onclick={rememberTuneForReturn}
      >
        {i18n.t(i18n.m.auth.signIn.signInWithExternal, { name: external.name })}
      </a>
    {/if}
    {#if people.length > 0}
      <h2>{i18n.m.auth.signIn.whoIsSigningIn}</h2>
      <div class="card-grid">
        {#each people as person (person.id)}
          <button
            class="secondary person-button"
            disabled={busy}
            onclick={() => choose(person)}
          >
            <Avatar
              id={person.id}
              name={person.name}
              pictureAt={person.pictureAt}
            />
            <span>{person.name}</span>
          </button>
        {/each}
      </div>
    {:else if peopleLoaded}
      <!-- First, because on a phone the password form fills the screen and hid it underneath. -->
      {@render passkeyButton()}
      <form class="form-card stack" onsubmit={signInWithTypedName}>
        <h2 class="form-heading">{i18n.m.auth.signIn.passwordFormHeading}</h2>
        <label>
          {i18n.m.auth.signIn.yourNameLabel}
          <input
            bind:value={typedName}
            autocomplete="username"
            disabled={busy}
            required
          />
        </label>
        <label>
          {i18n.m.auth.signIn.passwordLabel}
          <input
            type="password"
            bind:value={password}
            autocomplete="current-password"
            disabled={busy}
            required
          />
        </label>
        <button type="submit" disabled={busy}>
          {i18n.m.auth.signIn.signInButton}
        </button>
        <p class="muted">
          {i18n.m.auth.signIn.tapNameFallbackHint}
        </p>
      </form>
    {/if}
    {#if people.length > 0 || !peopleLoaded}{@render passkeyButton()}{/if}
    {#if open}
      <button class="secondary" onclick={carryOn}>
        {i18n.m.auth.signIn.carryOnWithoutSigningIn}
      </button>
    {/if}
  {/if}
</main>
