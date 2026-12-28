<script lang="ts">
  import { onMount } from "svelte";
  import { api, sessionEnded } from "./api/client";
  import { clearTemporaryAskState } from "./lib/assistant.svelte";
  import { rememberMe, rememberedMe } from "./lib/offline";
  import { resumeQueue } from "./lib/queue";
  import { bootTimeoutMs, withTimeout } from "./lib/timeout";
  import { forgetReturn, playTuneOnFirstTapIfReturning } from "./lib/tune";
  import {
    chooseStart,
    readInvite,
    resolveMeResponse,
    signInAsYourselfKey,
    type Start,
  } from "./lib/boot";
  import Home from "./screens/Home.svelte";
  import LanguagePicker from "./screens/LanguagePicker.svelte";
  import LazyScreen from "./screens/LazyScreen.svelte";
  import TooltipHost from "./screens/TooltipHost.svelte";
  import { i18n } from "./lib/i18n";

  const loadBench = () => import("./screens/Bench.svelte");
  const loadInvite = () => import("./screens/Invite.svelte");
  const loadSetup = () => import("./screens/Setup.svelte");
  const loadSignIn = () => import("./screens/SignIn.svelte");

  let start = $state<Start | null>(null);
  let unreachable = $state(false);
  let signedOutOwner = $state<string | null>(null);
  let loadSeq = 0;
  let recheckingSession = false;

  async function load(
    invite = readInvite(location.pathname, location.search, location.hash),
  ) {
    const seq = ++loadSeq;
    try {
      unreachable = false;
      const next = await chooseStart(
        {
          me: async () => {
            try {
              const { data, response } = await withTimeout(
                bootTimeoutMs,
                (signal) => api.GET("/api/account/me", { signal }),
              );
              return resolveMeResponse(
                { data, status: response.status },
                rememberMe,
                rememberedMe,
              );
            } catch {
              return rememberedMe();
            }
          },
          benchPeople: async () => {
            try {
              const { data, response } = await withTimeout(
                bootTimeoutMs,
                (signal) => api.GET("/api/bench/people", { signal }),
              );
              return response.ok ? (data ?? null) : null;
            } catch {
              return null;
            }
          },
          setupStatus: async () => {
            const { data, response } = await withTimeout(
              bootTimeoutMs,
              (signal) => api.GET("/api/setup/status", { signal }),
            );
            if (!response.ok) {
              throw new Error(`Setup status failed: ${response.status}`);
            }
            const raw = data as
              | { needsSetup?: boolean; setupCodeConfigured?: boolean }
              | undefined;
            return {
              needsSetup: raw?.needsSetup ?? false,
              setupCodeConfigured: raw?.setupCodeConfigured ?? true,
            };
          },
          teamSignIn: async () => {
            try {
              if (sessionStorage.getItem(signInAsYourselfKey)) {
                return false;
              }
            } catch {
              // Storage can be unavailable; going straight in is still fine.
            }

            const { response } = await withTimeout(bootTimeoutMs, (signal) =>
              api.POST("/api/account/sign-in/team", { signal }),
            );
            if (response.ok) {
              return true;
            }
            if (
              response.status >= 500 ||
              response.status === 408 ||
              response.status === 429
            ) {
              throw new Error(`Team sign-in failed: ${response.status}`);
            }
            return false;
          },
        },
        invite,
      );

      if (seq !== loadSeq) {
        return;
      }

      if (next.screen === "home") {
        // Re-enable the queue if Home stayed mounted after a 401 followed by a 502 or timeout on /api/account/me.
        resumeQueue(next.me.id, next.me.name);
        signedOutOwner = null;
        playTuneOnFirstTapIfReturning();
      } else if (next.screen !== "signIn") {
        forgetReturn();
      }
      start = next;
    } catch {
      if (seq === loadSeq) {
        unreachable = true;
      }
    } finally {
      if (seq === loadSeq) {
        recheckingSession = false;
      }
    }
  }

  function finished() {
    recheckingSession = false;
    signedOutOwner = null;
    history.replaceState(null, "", "/");
    void load(null);
  }

  function onSessionEnded() {
    if (start?.screen === "home" && !recheckingSession) {
      recheckingSession = true;
      signedOutOwner = start.me.id;
      clearTemporaryAskState();
      void load(null);
    }
  }

  onMount(() => {
    void load();
    window.addEventListener(sessionEnded, onSessionEnded);
    return () => window.removeEventListener(sessionEnded, onSessionEnded);
  });
</script>

{#if unreachable}
  <main>
    <LanguagePicker compact />
    <h1>{i18n.m.common.appName}</h1>
    <p class="problem">{i18n.m.common.offline}</p>
    <button onclick={() => load()}>{i18n.m.common.tryAgain}</button>
  </main>
{:else if start?.screen === "home"}
  {#key start.me.id}
    <Home
      me={start.me}
      atBench={start.atBench}
      onSignedOut={finished}
      onMeChanged={(updated) => {
        if (start?.screen === "home") {
          start = { ...start, me: updated };
          rememberMe(updated);
        }
      }}
    />
  {/key}
{:else if start?.screen === "bench"}
  {@const current = start}
  <LazyScreen load={loadBench}>
    {#snippet children(Bench)}
      <Bench people={current.people} onSignedIn={finished} />
    {/snippet}
  </LazyScreen>
{:else if start?.screen === "setup"}
  {@const current = start}
  <LazyScreen load={loadSetup}>
    {#snippet children(Setup)}
      <Setup
        setupCodeConfigured={current.setupCodeConfigured}
        onDone={finished}
      />
    {/snippet}
  </LazyScreen>
{:else if start?.screen === "signIn"}
  <LazyScreen load={loadSignIn}>
    {#snippet children(SignIn)}
      <SignIn onSignedIn={finished} {signedOutOwner} />
    {/snippet}
  </LazyScreen>
{:else if start?.screen === "invite"}
  {@const current = start}
  <LazyScreen load={loadInvite}>
    {#snippet children(Invite)}
      <Invite invite={current.invite} onDone={finished} />
    {/snippet}
  </LazyScreen>
{:else}
  <main><p class="muted">{i18n.m.common.loading}</p></main>
{/if}

<TooltipHost />
