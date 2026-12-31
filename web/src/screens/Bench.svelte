<script lang="ts">
  import Delete from "@lucide/svelte/icons/delete";
  import { playTune, unlockTune } from "../lib/tune";
  import { api } from "../api/client";
  import { clearAllPurchaseDrafts } from "../lib/purchaseDraft";
  import { clearAllStartBatchDrafts } from "../lib/startBatchDraft";
  import Avatar from "./Avatar.svelte";
  import LanguagePicker from "./LanguagePicker.svelte";
  import { onMount } from "svelte";
  import type { Person } from "../lib/boot";
  import { i18n } from "../lib/i18n";

  let { people, onSignedIn }: { people: Person[]; onSignedIn: () => void } =
    $props();

  const maxPinLength = 6;
  const minPinLength = 4;

  let person = $state<Person | null>(null);
  let pin = $state("");
  let problem = $state("");
  let busy = $state(false);
  let needsPin = $state(true);

  // Some nurseries choose tapping a name at the bench, with no PIN.
  onMount(async () => {
    clearAllStartBatchDrafts();
    clearAllPurchaseDrafts();
    try {
      needsPin =
        (await api.GET("/api/account/sign-in-mode")).data?.benchNeedsPin ??
        true;
    } catch {
      needsPin = true;
    }
  });

  // Lets the owner sign in on this device again, rather than being stuck on an empty list.
  async function leave() {
    problem = "";
    try {
      const { response } = await api.POST("/api/bench/leave");
      if (!response.ok) {
        problem = i18n.m.auth.bench.leaveFailed;
        return;
      }
      location.reload();
    } catch {
      problem = i18n.m.common.offline;
    }
  }

  function choose(chosen: Person) {
    person = chosen;
    pin = "";
    problem = "";

    if (!needsPin) {
      void submit();
    }
  }

  function press(digit: number) {
    if (pin.length < maxPinLength) {
      pin += digit;
    }
  }

  async function submit() {
    if (!person) {
      return;
    }

    // Still inside the tap, so a sign-in tune is allowed to play once the PIN is accepted.
    unlockTune();

    // Taken now, so digits pressed while it's checked start the next try rather than being wiped.
    const entered = pin;
    pin = "";
    busy = true;
    problem = "";

    try {
      const { response } = await api.POST("/api/bench/sign-in", {
        body: { userId: person.id, pin: entered },
      });

      if (response.ok) {
        playTune();
        onSignedIn();
      } else if (response.status === 423) {
        problem = i18n.m.auth.bench.tooManyPinTries;
      } else {
        problem = needsPin
          ? i18n.m.auth.bench.wrongPin
          : i18n.m.auth.bench.signInFailed;
      }
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      busy = false;
    }
  }
</script>

{#if person && needsPin}
  <main>
    <LanguagePicker compact />
    <h1>{person.name}</h1>
    <p class="pin-display" aria-live="polite">
      <span aria-hidden="true">{"•".repeat(pin.length)}</span>
      <span class="visually-hidden">
        {i18n.plural(i18n.m.auth.bench.digitsEntered, pin.length)}
      </span>
    </p>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    <div class="pin-pad">
      {#each [1, 2, 3, 4, 5, 6, 7, 8, 9] as digit (digit)}
        <button class="secondary" onclick={() => press(digit)}>{digit}</button>
      {/each}
      <button
        class="secondary"
        onclick={() => (pin = pin.slice(0, -1))}
        aria-label={i18n.m.auth.bench.deleteLastDigit}
      >
        <Delete size={30} aria-hidden="true" />
      </button>
      <button class="secondary" onclick={() => press(0)}>0</button>
      <button
        class="pin-enter"
        onclick={submit}
        disabled={busy || pin.length < minPinLength}
      >
        {i18n.m.auth.bench.signInButton}
      </button>
    </div>

    <button class="secondary" onclick={() => (person = null)}>
      {i18n.m.auth.bench.thatsNotMe}
    </button>
  </main>
{:else}
  <main>
    <LanguagePicker compact />
    <h1>{i18n.m.auth.bench.whoIsWorking}</h1>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if people.length === 0}
      <p class="muted">{i18n.m.auth.bench.noBenchPins}</p>
      <button class="secondary" onclick={leave}>
        {i18n.m.auth.bench.stopBeingStation}
      </button>
    {/if}
    <div class="stack">
      {#each people as entry (entry.id)}
        <button class="secondary person-button" onclick={() => choose(entry)}>
          <Avatar id={entry.id} name={entry.name} pictureAt={entry.pictureAt} />
          <span>{entry.name}</span>
        </button>
      {/each}
    </div>
  </main>
{/if}
