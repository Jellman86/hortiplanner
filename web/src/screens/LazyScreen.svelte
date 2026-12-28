<script lang="ts" generics="C">
  import type { Snippet } from "svelte";
  import { registerReopenPrompt } from "../lib/appUpdate.svelte";
  import { i18n } from "../lib/i18n";
  import {
    classifyChunkLoadFailure,
    loadLazy,
    peekLazy,
    reopenForUpdate,
    type ChunkLoadFailure,
    type LazyLoader,
  } from "../lib/lazy";
  import Loading from "./work/Loading.svelte";

  let {
    load,
    children,
    loadingText,
    inline = false,
  }: {
    load: LazyLoader<C>;
    children: Snippet<[C]>;
    loadingText?: string;
    /** Omit the outer <main> wrapper when rendered inside a side panel or card. */
    inline?: boolean;
  } = $props();
  const resolvedLoadingText = $derived(loadingText ?? i18n.m.common.loading);

  // svelte-ignore state_referenced_locally
  let Loaded = $state<C | null>(peekLazy(load));
  let error = $state<ChunkLoadFailure | null>(null);
  let reopening = $state(false);
  let reopenFailed = $state(false);
  let seq = 0;

  async function handleReopen() {
    if (reopening) {
      return;
    }
    reopening = true;
    reopenFailed = false;
    const result = await reopenForUpdate();
    if (!result.ok) {
      reopening = false;
      reopenFailed = true;
    }
  }

  async function run(loader: LazyLoader<C>) {
    const cached = peekLazy(loader);
    if (cached !== null) {
      seq += 1;
      Loaded = cached;
      error = null;
      return;
    }

    const id = ++seq;
    Loaded = null;
    error = null;
    reopening = false;
    reopenFailed = false;

    try {
      const component = await loadLazy(loader);
      if (id === seq) {
        Loaded = component;
      }
    } catch (err) {
      if (id !== seq) {
        return;
      }
      Loaded = null;
      const reason = await classifyChunkLoadFailure(err);
      if (id !== seq) {
        return;
      }
      error = reason;
    }
  }

  $effect(() => {
    void run(load);
  });

  $effect(() => {
    if (error === "stale") {
      return registerReopenPrompt();
    }
  });
</script>

{#snippet problemCard()}
  {#if error === "stale"}
    <section class="card stack" role="alert">
      <p>
        {#if reopening}
          {i18n.m.common.lazy.fetchingUpdate}
        {:else if reopenFailed}
          {i18n.m.common.lazy.reopenFailed}
        {:else}
          {i18n.m.common.lazy.staleChunk}
        {/if}
      </p>
      <div class="row">
        <button type="button" disabled={reopening} onclick={handleReopen}>
          {#if reopening}
            {i18n.m.common.lazy.fetchingUpdate}
          {:else if reopenFailed}
            {i18n.m.common.tryAgain}
          {:else}
            {i18n.m.common.lazy.reopenApp}
          {/if}
        </button>
      </div>
    </section>
  {:else if error === "unavailable"}
    <section class="card stack" role="alert">
      <p>{i18n.m.common.lazy.screenUnavailable}</p>
      <div class="row">
        <button type="button" onclick={() => void run(load)}>
          {i18n.m.common.tryAgain}
        </button>
      </div>
    </section>
  {:else if error === "offline"}
    <section class="card stack" role="alert">
      <p>{i18n.m.common.lazy.screenNeedsConnection}</p>
      <div class="row">
        <button type="button" onclick={() => void run(load)}>
          {i18n.m.common.tryAgain}
        </button>
      </div>
    </section>
  {/if}
{/snippet}

{#if Loaded !== null}
  {@render children(Loaded)}
{:else if error !== null}
  {#if inline}
    {@render problemCard()}
  {:else}
    <main>{@render problemCard()}</main>
  {/if}
{:else if inline}
  <Loading text={resolvedLoadingText} />
{:else}
  <main><Loading text={resolvedLoadingText} /></main>
{/if}
